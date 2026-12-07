
const crypto = require("crypto");

const {
  generateAuthUrl,
  exchangeCode,
  getChannelInfo,
} = require("../services/youtubeOAuthService");

const {
  saveTokens,
  loadTokens,
  deleteTokens,
} = require("../services/tokenStorageService");

const FRONTEND_URL = String(
  process.env.FRONTEND_URL ||
    process.env.APP_URL ||
    "http://localhost:5173"
).replace(/\/+$/, "");

const STATE_TTL_MS = 10 * 60 * 1000;

// Prevent duplicate callback processing within this backend process.
const processingOAuthStates = new Set();
const consumedOAuthStates = new Map();

const pruneOAuthStates = () => {
  const now = Date.now();

  for (const [state, consumedAt] of consumedOAuthStates.entries()) {
    if (now - consumedAt > STATE_TTL_MS) {
      consumedOAuthStates.delete(state);
    }
  }

  while (consumedOAuthStates.size > 5000) {
    const oldestState = consumedOAuthStates.keys().next().value;
    consumedOAuthStates.delete(oldestState);
  }
};

const redirectResult = (res, status, message) => {
  const params = new URLSearchParams({ status });

  if (message) {
    params.set("message", message);
  }

  return res.redirect(
    `${FRONTEND_URL}/oauth/youtube/callback?${params.toString()}`
  );
};

const saveSession = (req) =>
  new Promise((resolve, reject) => {
    if (!req.session) {
      return reject(new Error("OAuth session is unavailable."));
    }

    req.session.save((error) => {
      if (error) {
        return reject(error);
      }

      resolve();
    });
  });

/**
 * CONNECT YOUTUBE
 */
const connectYouTube = (req, res) => {
  try {
    const userId = req.session?.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const state = crypto.randomBytes(32).toString("hex");

    req.session.youtubeOAuthState = {
      state,
      userId: String(userId),
      createdAt: Date.now(),
    };

    const authUrl = generateAuthUrl(state);

    req.session.save((error) => {
      if (error) {
        console.error(
          "[YouTube OAuth] Failed to save session:",
          error.message
        );

        return res.status(500).json({
          success: false,
          message: "Failed to initiate YouTube connection.",
        });
      }

      return res.redirect(authUrl);
    });
  } catch (error) {
    console.error(
      "[YouTube OAuth] Connect error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to initiate YouTube connection.",
    });
  }
};

/**
 * YOUTUBE OAUTH CALLBACK
 */
const youtubeCallback = async (req, res) => {
  try {
    const { code, state, error } = req.query || {};

    if (error) {
      return redirectResult(
        res,
        "error",
        "YouTube authorization was denied."
      );
    }

    if (
      typeof code !== "string" ||
      typeof state !== "string"
    ) {
      return redirectResult(
        res,
        "error",
        "Missing OAuth code or state."
      );
    }

    const savedState = req.session?.youtubeOAuthState;

    if (!savedState || savedState.state !== state) {
      return redirectResult(
        res,
        "error",
        "Invalid OAuth state. Please reconnect YouTube."
      );
    }

    pruneOAuthStates();

    // Claim the state synchronously before asynchronous operations.
    if (
      processingOAuthStates.has(state) ||
      consumedOAuthStates.has(state)
    ) {
      return redirectResult(
        res,
        "error",
        "This YouTube authorization callback has already been processed. Please reconnect if needed."
      );
    }

    processingOAuthStates.add(state);
    consumedOAuthStates.set(state, Date.now());

    // Consume OAuth state and persist the session first.
    delete req.session.youtubeOAuthState;

    try {
      await saveSession(req);
    } catch (sessionError) {
      processingOAuthStates.delete(state);

      console.error(
        "[YouTube OAuth] Failed to persist consumed state:",
        sessionError.message
      );

      return redirectResult(
        res,
        "error",
        "Failed to secure the OAuth session. Please reconnect YouTube."
      );
    }

    processingOAuthStates.delete(state);

    if (Date.now() - savedState.createdAt > STATE_TTL_MS) {
      return redirectResult(
        res,
        "error",
        "OAuth session expired. Please try again."
      );
    }

    const currentUserId = req.session?.user?.id;

    if (
      !currentUserId ||
      String(currentUserId) !== String(savedState.userId)
    ) {
      return redirectResult(
        res,
        "error",
        "OAuth user session mismatch. Please sign in again."
      );
    }

    const userId = String(savedState.userId);

    // Exchange authorization code with Google.
    const tokens = await exchangeCode(code);

    // Preserve existing refresh token when Google does not return a new one.
    const existingTokens = loadTokens(userId) || {};

    if (
      !tokens.refresh_token &&
      existingTokens.refresh_token
    ) {
      tokens.refresh_token = existingTokens.refresh_token;
    }

    // Verify the authenticated YouTube channel.
    const channelInfo = await getChannelInfo(tokens);

    // Persist tokens using encrypted storage.
    saveTokens(userId, {
      ...existingTokens,
      ...tokens,
      channel_id: channelInfo.id,
      channel_title: channelInfo.title,
    });

    return redirectResult(res, "success");
  } catch (error) {
    console.error(
      "[YouTube OAuth] Callback error:",
      error.message
    );

    return redirectResult(
      res,
      "error",
      "Failed to connect YouTube account."
    );
  }
};

/**
 * GET YOUTUBE CONNECTION STATUS
 */
const getYouTubeConnectionStatus = (req, res) => {
  try {
    const userId = req.session?.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        connected: false,
        message: "Authentication required.",
      });
    }

    const tokens = loadTokens(String(userId));

    if (!tokens) {
      return res.json({
        success: true,
        connected: false,
        message: "YouTube is not connected.",
      });
    }

    return res.json({
      success: true,
      connected: true,
      message: "YouTube is connected.",
      tokenInfo: {
        hasAccessToken: Boolean(tokens.access_token),
        hasRefreshToken: Boolean(tokens.refresh_token),
        expiryDate: tokens.expiry_date || null,
        channelId: tokens.channel_id || null,
        channelTitle: tokens.channel_title || null,
      },
    });
  } catch (error) {
    console.error(
      "[YouTube OAuth] Status error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      connected: false,
      message: "Failed to check YouTube connection.",
    });
  }
};

/**
 * DISCONNECT YOUTUBE
 */
const disconnectYouTube = (req, res) => {
  try {
    const userId = req.session?.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    deleteTokens(String(userId));

    return res.json({
      success: true,
      connected: false,
      message: "YouTube disconnected successfully.",
    });
  } catch (error) {
    console.error(
      "[YouTube OAuth] Disconnect error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to disconnect YouTube.",
    });
  }
};

module.exports = {
  connectYouTube,
  youtubeCallback,
  getYouTubeConnectionStatus,
  disconnectYouTube,
};
