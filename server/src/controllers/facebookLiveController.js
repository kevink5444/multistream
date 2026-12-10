/* =========================================================
   FACEBOOK LIVE CONTROLLER
   ========================================================= */

const facebookOAuthService = require("../services/facebookOAuthService");
const facebookTokenStorageService = require("../services/facebookTokenStorageService");
const destinationService = require("../services/destinationService");
const activityLogService = require("../services/activityLogService");
const {
  stopForwardersByDestinationAndWait,
} = require("../services/streamForwarder");
const {
  syncDestinationForActiveSources,
} = require("../services/rtmpServer");

/* =========================================================
   CREATE FACEBOOK LIVE CONFIGURATION
   POST /api/facebook/live/configuration
   ========================================================= */

const createLiveConfiguration = async (req, res) => {
  try {
    const userId = req.session?.user?.id || req.session?.user?._id || null;
    const {
      title,
      description = "",
      targetType = "page",
      pageId = "",
      status = "LIVE_NOW",
    } = req.body || {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Live stream title is required.",
      });
    }

    const normalizedTargetType =
      String(targetType || "page").toLowerCase().trim();

    if (!["page", "profile"].includes(normalizedTargetType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Facebook target type. Use 'page' or 'profile'.",
      });
    }

    const normalizedStatus =
      String(status || "LIVE_NOW").toUpperCase().trim();

    if (!["LIVE_NOW", "UNPUBLISHED"].includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Facebook live status. Use 'LIVE_NOW' or 'UNPUBLISHED'.",
      });
    }

    if (normalizedTargetType === "page" && !String(pageId || "").trim()) {
      return res.status(400).json({
        success: false,
        message: "Please select a Facebook Page.",
      });
    }

    const tokens = facebookTokenStorageService.loadTokens(userId);

    if (!tokens || !tokens.access_token) {
      return res.status(401).json({
        success: false,
        message: "Facebook is not connected. Please connect Facebook first.",
      });
    }

    if (tokens.expires_at && Date.now() >= tokens.expires_at) {
      return res.status(401).json({
        success: false,
        message:
          "Facebook access token has expired. Please reconnect Facebook.",
      });
    }

    let targetAccessToken = tokens.access_token;
    let targetName = tokens.facebook_user_name || "Facebook Profile";
    let resolvedPageId = null;

    if (normalizedTargetType === "page") {
      const pagesResult = await facebookOAuthService.getFacebookPages(
        tokens.access_token
      );

      const selectedPage = (pagesResult.data || []).find(
        (page) => String(page.id) === String(pageId).trim()
      );

      if (!selectedPage) {
        return res.status(404).json({
          success: false,
          message:
            "Selected Facebook Page was not found or you do not have access to it.",
        });
      }

      if (!selectedPage.access_token) {
        return res.status(403).json({
          success: false,
          message:
            "Missing Page Access Token for the selected Facebook Page.",
        });
      }

      targetAccessToken = selectedPage.access_token;
      targetName = selectedPage.name || `Page ${selectedPage.id}`;
      resolvedPageId = selectedPage.id;
    }

    const configuration = await facebookOAuthService.createLiveVideo({
      targetType: normalizedTargetType,
      pageId: resolvedPageId,
      accessToken: targetAccessToken,
      title: title.trim(),
      description: typeof description === "string" ? description : "",
      status: normalizedStatus,
    });

    const destination = destinationService.createDestination(
      {
        name: title.trim(),
        platform: "facebook",
        connectionMethod: "automatic",
        status: "connected",
        streamUrl: configuration.rtmp.serverUrl,
        streamKey: configuration.rtmp.streamKey,
        metadata: {
          facebookTargetType: normalizedTargetType,
          facebookPageId: resolvedPageId,
          facebookTargetName: targetName,
          facebookLiveVideoId: configuration.liveVideo.id,
        },
      },
      req.session.user
    );

    // Capture the previous automatic Facebook destinations before
    // retiring them. Manual Facebook and all other platforms remain intact.
    const previousFacebookDestinations =
      destinationService.getAutomaticFacebookDestinations(
        userId,
        destination.id
      );

    const disabledPreviousCount =
      destinationService.disablePreviousFacebookDestinations(
        userId,
        destination.id
      );

    // Stop old FFmpeg processes and wait for their close events before
    // allowing the replacement Facebook relay to start.
    const stopResults = await Promise.all(
      previousFacebookDestinations.map((previousDestination) =>
        stopForwardersByDestinationAndWait(previousDestination.id)
      )
    );

    const failedStops = stopResults.filter((result) => !result.complete);

    if (failedStops.length > 0) {
      // Do not start a second Facebook relay while an old process may
      // still be alive. Disable the new destination so it cannot retry.
      destinationService.updateDestination(
        destination.id,
        { status: "disabled" },
        req.session.user
      );

      return res.status(503).json({
        success: false,
        message:
          "The new Facebook Live was created, but an older Facebook relay could not be confirmed stopped. The new destination has been disabled to prevent duplicate relays.",
        data: {
          destinationId: destination.id,
          previousFacebookDestinationsDisabled: disabledPreviousCount,
          stopResults,
        },
      });
    }

    // If OBS is already publishing, immediately attach the new destination
    // to each active source owned by this user. If no source is live yet,
    // the RTMP postPublish handler will pick up this destination later.
    const synchronizedActiveSources =
      syncDestinationForActiveSources(destination, userId);

    try {
      activityLogService.createLog({
        type: "success",
        category: "destination",
        title: "Facebook Live created",
        description: `${destination.name} (${targetName}) was created automatically via Facebook Graph API.`,
        destination: destination.name,
        metadata: {
          destinationId: destination.id,
          platform: "facebook",
          targetType: normalizedTargetType,
          targetName,
          liveVideoId: configuration.liveVideo.id,
          disabledPreviousFacebookDestinations: disabledPreviousCount,
          synchronizedActiveSources,
        },
      });
    } catch (logError) {
      console.error(
        "[Facebook Live] Failed to write activity log:",
        logError.message
      );
    }

    return res.status(201).json({
      success: true,
      message:
        "Facebook Live configuration created. Previous automatic Facebook Live destinations have been disabled.",
      data: {
        liveVideo: configuration.liveVideo,
        previousFacebookDestinationsDisabled: disabledPreviousCount,
        synchronizedActiveSources,
        target: {
          type: normalizedTargetType,
          id: resolvedPageId || tokens.facebook_user_id || "me",
          name: targetName,
        },
        rtmp: {
          serverUrl: configuration.rtmp.serverUrl,
        },
        liveProducerUrl: configuration.liveVideo.liveProducerUrl,
        permalinkUrl: configuration.liveVideo.permalinkUrl,
        destination,
      },
    });
  } catch (error) {
    console.error(
      "[Facebook Live] Create configuration error:",
      error.message
    );

    const statusCode =
      error.message?.toLowerCase().includes("not connected") ||
      error.message?.toLowerCase().includes("expired")
        ? 401
        : 500;

    return res.status(statusCode).json({
      success: false,
      message:
        error.message || "Failed to create Facebook Live configuration.",
    });
  }
};

module.exports = {
  createLiveConfiguration,
};
