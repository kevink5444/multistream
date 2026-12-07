/* =========================================================
   DESTINATION CONTROLLER
   ========================================================= */

const destinationService = require("../services/destinationService");
const activityLogService = require("../services/activityLogService");

const {
  stopForwardersByDestination,
} = require("../services/streamForwarder");
const {
  syncDestinationForActiveSources,
} = require("../services/rtmpServer");

/* =========================================================
   ACTIVITY LOG HELPER
   ========================================================= */

const createActivityLog = (logData) => {
  try {
    activityLogService.createLog(logData);
  } catch (error) {
    console.error(
      "[Destination Controller] Failed to create activity log:",
      error.message
    );
  }
};

/* =========================================================
   ERROR HANDLER HELPER
   ========================================================= */

const getErrorStatus = (error) => {
  if (error?.code === "CHANNEL_LIMIT_REACHED") {
    return 409;
  }

  const message = String(
    error?.message || ""
  ).toLowerCase();

  /* VALIDATION ERRORS */

  if (
    message.includes("required") ||
    message.includes("invalid") ||
    message.includes("unsupported") ||
    message.includes("not supported") ||
    message.includes("must") ||
    message.includes("cannot") ||
    message.includes("url") ||
    message.includes("platform") ||
    message.includes("status")
  ) {
    return 400;
  }

  /* AUTHORIZATION ERRORS */

  if (
    message.includes("unauthorized") ||
    message.includes("forbidden") ||
    message.includes("permission") ||
    message.includes("access denied")
  ) {
    return 403;
  }

  return 500;
};

const getErrorResponseMessage = (
  error,
  statusCode
) => {
  if (
    statusCode === 409 &&
    error?.code === "CHANNEL_LIMIT_REACHED"
  ) {
    return "Channel limit reached. Upgrade your limit or remove an existing destination.";
  }

  if (
    statusCode === 400 ||
    statusCode === 403
  ) {
    return error.message;
  }

  return "An internal server error occurred";
};

/* =========================================================
   DESTINATION ID HELPER
   ========================================================= */

const getDestinationId = (id) => {
  const parsedId = Number(id);

  return Number.isFinite(parsedId)
    ? parsedId
    : null;
};

/* =========================================================
   PUBLIC DESTINATION RESPONSE
   Never expose RTMP stream keys through the API.
   ========================================================= */

const toPublicDestination = (destination) => {
  if (!destination) {
    return destination;
  }

  const {
    streamKey,
    ...safeDestination
  } = destination;

  return {
    ...safeDestination,
    hasStreamKey: Boolean(
      typeof streamKey === "string" && streamKey.trim()
    ),
  };
};

/* =========================================================
   GET CHANNEL LIMIT USAGE
   ========================================================= */

const getChannelLimitUsage = (req, res) => {
  try {
    const usage =
      destinationService.getChannelLimitUsage(
        req.session.user
      );

    return res.status(200).json({
      success: true,
      message:
        "Channel limit usage retrieved successfully",
      data: usage,
    });
  } catch (error) {
    console.error(
      "[Destination Controller] Channel limit usage error:",
      error.message
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        "Failed to retrieve channel limit usage",
    });
  }
};

/* =========================================================
   GET ALL DESTINATIONS
   ========================================================= */

const getAllDestinations = (req, res) => {
  try {
    const destinations =
      destinationService.getAllDestinations(
        req.session.user
      );

    return res.status(200).json({
      success: true,
      message:
        "Destinations retrieved successfully",
      total: destinations.length,
      data: destinations.map(toPublicDestination),
    });
  } catch (error) {
    console.error(
      "[Destination Controller] Get all error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve destinations",
    });
  }
};

/* =========================================================
   GET DESTINATION BY ID
   ========================================================= */

const getDestinationById = (req, res) => {
  try {
    const { id } = req.params;

    const destination =
      destinationService.getDestinationById(
        id,
        req.session.user
      );

    if (!destination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Destination retrieved successfully",
      data: toPublicDestination(destination),
    });
  } catch (error) {
    console.error(
      "[Destination Controller] Get by ID error:",
      error.message
    );

    const statusCode =
      getErrorStatus(error);

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 403
          ? "You are not allowed to access this destination"
          : "Failed to retrieve destination",
    });
  }
};

/* =========================================================
   CREATE DESTINATION
   ========================================================= */

const createDestination = (req, res) => {
  try {
    const {
      name,
      platform,
      status,
      streamKey,
      streamUrl,
      connectionMethod,
      metadata,
    } = req.body || {};

    /* =====================================================
       BASIC VALIDATION
       ===================================================== */

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof platform !== "string" ||
      !platform.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name and platform are required",
      });
    }

    /* =====================================================
       CREATE DESTINATION
       ===================================================== */

    const newDestination =
      destinationService.createDestination(
        {
          name: name.trim(),
          platform: platform
            .trim()
            .toLowerCase(),
          status,
          streamKey,
          streamUrl,
          connectionMethod,
          metadata,
        },
        req.session.user
      );

    // If an OBS source is already live, start forwarding this new destination immediately.
    try {
      syncDestinationForActiveSources(
        newDestination,
        newDestination.userId
      );
    } catch (error) {
      console.error(
        "[Destination Controller] Live destination synchronization failed:",
        error.message
      );
    }

    /* =====================================================
       ACTIVITY LOG
       ===================================================== */

    createActivityLog({
      type: "success",
      category: "destination",
      title: "Destination created",
      description:
        `${newDestination.name} (${newDestination.platform}) was successfully added.`,
      destination: newDestination.name,
      metadata: {
        destinationId: newDestination.id,
        platform: newDestination.platform,
        status: newDestination.status,
      },
    });

    /* =====================================================
       RESPONSE
       ===================================================== */

    return res.status(201).json({
      success: true,
      message:
        "Destination created successfully",
      data: toPublicDestination(newDestination),
    });
  } catch (error) {
    console.error(
      "[Destination Controller] Create error:",
      error.message
    );

    /* ACTIVITY LOG */

    createActivityLog({
      type: "error",
      category: "destination",
      title: "Destination creation failed",
      description: error.message,
      destination:
        req.body?.name ||
        "Unknown Destination",
      metadata: {
        platform:
          req.body?.platform || null,
      },
    });

    /* ERROR RESPONSE */

    const statusCode =
      getErrorStatus(error);

    return res.status(statusCode).json({
      success: false,
      message:
        getErrorResponseMessage(
          error,
          statusCode
        ),

      ...(error?.code ===
      "CHANNEL_LIMIT_REACHED"
        ? {
            code: error.code,
            details: error.details,
          }
        : {}),
    });
  }
};

/* =========================================================
   UPDATE DESTINATION
   ========================================================= */

const updateDestination = (req, res) => {
  try {
    const { id } = req.params;

    const previousDestination =
      destinationService.getDestinationById(
        id,
        req.session.user
      );

    const updatedDestination =
      destinationService.updateDestination(
        id,
        req.body || {},
        req.session.user
      );

    if (!updatedDestination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found",
      });
    }

    const connectionConfigurationChanged =
      Boolean(previousDestination) &&
      (
        previousDestination.platform !== updatedDestination.platform ||
        previousDestination.streamUrl !== updatedDestination.streamUrl ||
        previousDestination.streamKey !== updatedDestination.streamKey
      );

    /*
      Stop the previous FFmpeg process when disabled or when its RTMP
      configuration changes. Then synchronize the updated destination
      against every currently live source owned by this account.
    */
    if (
      updatedDestination.status === "disabled" ||
      connectionConfigurationChanged
    ) {
      try {
        stopForwardersByDestination(
          updatedDestination.id
        );
      } catch (error) {
        console.error(
          "[Destination Controller] Failed to stop forwarders:",
          error.message
        );
      }
    }

    try {
      syncDestinationForActiveSources(
        updatedDestination,
        updatedDestination.userId
      );
    } catch (error) {
      console.error(
        "[Destination Controller] Live destination synchronization failed:",
        error.message
      );
    }

    /* =====================================================
       ACTIVITY LOG
       ===================================================== */

    createActivityLog({
      type: "info",
      category: "destination",
      title: "Destination updated",
      description:
        `${updatedDestination.name} (${updatedDestination.platform}) was successfully updated.`,
      destination:
        updatedDestination.name,
      metadata: {
        destinationId:
          updatedDestination.id,
        platform:
          updatedDestination.platform,
        status:
          updatedDestination.status,
      },
    });

    /* =====================================================
       RESPONSE
       ===================================================== */

    return res.status(200).json({
      success: true,
      message:
        "Destination updated successfully",
      data: toPublicDestination(updatedDestination),
    });
  } catch (error) {
    console.error(
      "[Destination Controller] Update error:",
      error.message
    );

    /* ACTIVITY LOG */

    createActivityLog({
      type: "error",
      category: "destination",
      title: "Destination update failed",
      description: error.message,
      destination:
        `Destination ID ${req.params.id}`,
      metadata: {
        destinationId:
          getDestinationId(req.params.id),
      },
    });

    /* ERROR RESPONSE */

    const statusCode =
      getErrorStatus(error);

    return res.status(statusCode).json({
      success: false,
      message:
        getErrorResponseMessage(
          error,
          statusCode
        ),
    });
  }
};

/* =========================================================
   DELETE DESTINATION
   ========================================================= */

const deleteDestination = (req, res) => {
  try {
    const { id } = req.params;

    const deletedDestination =
      destinationService.deleteDestination(
        id,
        req.session.user
      );

    if (!deletedDestination) {
      return res.status(404).json({
        success: false,
        message: "Destination not found",
      });
    }

    /* =====================================================
       STOP FORWARDER AFTER DELETION
       ===================================================== */

    try {
      stopForwardersByDestination(
        deletedDestination.id
      );
    } catch (error) {
      console.error(
        "[Destination Controller] Failed to stop forwarders:",
        error.message
      );
    }

    /* =====================================================
       ACTIVITY LOG
       ===================================================== */

    createActivityLog({
      type: "warning",
      category: "destination",
      title: "Destination deleted",
      description:
        `${deletedDestination.name} (${deletedDestination.platform}) was removed.`,
      destination:
        deletedDestination.name,
      metadata: {
        destinationId:
          deletedDestination.id,
        platform:
          deletedDestination.platform,
        previousStatus:
          deletedDestination.status,
      },
    });

    /* =====================================================
       RESPONSE
       ===================================================== */

    return res.status(200).json({
      success: true,
      message:
        "Destination deleted successfully",
      data: toPublicDestination(deletedDestination),
    });
  } catch (error) {
    console.error(
      "[Destination Controller] Delete error:",
      error.message
    );

    /* ACTIVITY LOG */

    createActivityLog({
      type: "error",
      category: "destination",
      title: "Destination deletion failed",
      description: error.message,
      destination:
        `Destination ID ${req.params.id}`,
      metadata: {
        destinationId:
          getDestinationId(req.params.id),
      },
    });

    /* ERROR RESPONSE */

    const statusCode =
      getErrorStatus(error);

    return res.status(statusCode).json({
      success: false,
      message:
        getErrorResponseMessage(
          error,
          statusCode
        ),
    });
  }
};

/* =========================================================
   EXPORT CONTROLLER
   ========================================================= */

module.exports = {
  getChannelLimitUsage,
  getAllDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
};