
/* =========================================================
   SOURCE CONTROLLER
   ========================================================= */

const sourceService = require("../services/sourceService");

const SUPPORTED_SOURCE_TYPES = new Set(["camera", "rtmp"]);

/* =========================================================
   GET ALL SOURCES
   GET /api/sources
   ========================================================= */

const getAllSources = (req, res) => {
  try {
    const user = req.session.user;

    const sources = sourceService.getAllSources(user);

    res.status(200).json({
      success: true,
      total: sources.length,
      data: sources,
    });
  } catch (error) {
    console.error(
      "[Source Controller] Get all error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to retrieve sources",
    });
  }
};

/* =========================================================
   GET SOURCE BY ID
   GET /api/sources/:id
   ========================================================= */

const getSourceById = (req, res) => {
  try {
    const { id } = req.params;
    const user = req.session.user;

    const source = sourceService.getSourceById(id, user);

    if (!source) {
      return res.status(404).json({
        success: false,
        message: "Source not found",
      });
    }

    res.status(200).json({
      success: true,
      data: source,
    });
  } catch (error) {
    console.error(
      "[Source Controller] Get by ID error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to retrieve source",
    });
  }
};

/* =========================================================
   CREATE SOURCE
   POST /api/sources
   ========================================================= */

const createSource = (req, res) => {
  try {
    const user = req.session.user;

    const {
      name,
      type,
      settings,
    } = req.body;

    /* =====================================================
       VALIDATION
       ===================================================== */

    if (
      !name ||
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Source name is required",
      });
    }

    if (
      !type ||
      typeof type !== "string" ||
      !type.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Source type is required",
      });
    }

    if (!SUPPORTED_SOURCE_TYPES.has(type.trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        code: "UNSUPPORTED_SOURCE_TYPE",
        message: "Unsupported source type. Only Camera and RTMP Input are supported.",
      });
    }

    if (
      settings !== undefined &&
      (
        typeof settings !== "object" ||
        settings === null ||
        Array.isArray(settings)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid source settings",
      });
    }

    /* =====================================================
       CREATE SOURCE
       ===================================================== */

    const newSource = sourceService.createSource(
      {
        name: name.trim(),
        type: type.trim(),
        settings: settings || {},
      },
      user
    );

    /* =====================================================
       RESPONSE
       ===================================================== */

    res.status(201).json({
      success: true,
      message: "Source created successfully",
      data: newSource,
    });
  } catch (error) {
    console.error(
      "[Source Controller] Create error:",
      error.message
    );

    /* =====================================================
       CHANNEL LIMIT REACHED
       ===================================================== */

    if (error.code === "CHANNEL_LIMIT_REACHED") {
      return res.status(409).json({
        success: false,
        code: error.code,
        message: error.message,
        details: error.details,
      });
    }

    /* =====================================================
       GENERAL ERROR
       ===================================================== */

    res.status(500).json({
      success: false,
      message: "Failed to create source",
    });
  }
};

/* =========================================================
   UPDATE SOURCE
   PUT /api/sources/:id
   ========================================================= */

const updateSource = (req, res) => {
  try {
    const { id } = req.params;
    const user = req.session.user;

    const {
      name,
      type,
      settings,
    } = req.body;

    /* =====================================================
       VALIDATION
       ===================================================== */

    if (
      name !== undefined &&
      (
        typeof name !== "string" ||
        !name.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid source name",
      });
    }

    if (
      type !== undefined &&
      (
        typeof type !== "string" ||
        !type.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid source type",
      });
    }

    if (
      type !== undefined &&
      !SUPPORTED_SOURCE_TYPES.has(type.trim().toLowerCase())
    ) {
      return res.status(400).json({
        success: false,
        code: "UNSUPPORTED_SOURCE_TYPE",
        message: "Unsupported source type. Only Camera and RTMP Input are supported.",
      });
    }

    if (
      settings !== undefined &&
      (
        typeof settings !== "object" ||
        settings === null ||
        Array.isArray(settings)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid source settings",
      });
    }

    /* =====================================================
       UPDATE SOURCE
       ===================================================== */

    const updatedSource = sourceService.updateSource(
      id,
      {
        name:
          name !== undefined
            ? name.trim()
            : undefined,

        type:
          type !== undefined
            ? type.trim()
            : undefined,

        settings,
      },
      user
    );

    if (!updatedSource) {
      return res.status(404).json({
        success: false,
        message: "Source not found",
      });
    }

    /* =====================================================
       RESPONSE
       ===================================================== */

    res.status(200).json({
      success: true,
      message: "Source updated successfully",
      data: updatedSource,
    });
  } catch (error) {
    console.error(
      "[Source Controller] Update error:",
      error.message
    );

    if (error.code === "UNSUPPORTED_SOURCE_TYPE") {
      return res.status(error.statusCode || 409).json({
        success: false,
        code: error.code,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update source",
    });
  }
};

/* =========================================================
   DELETE SOURCE
   DELETE /api/sources/:id
   ========================================================= */

const deleteSource = (req, res) => {
  try {
    const { id } = req.params;
    const user = req.session.user;

    const deleted = sourceService.deleteSource(
      id,
      user
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Source not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Source deleted successfully",
    });
  } catch (error) {
    console.error(
      "[Source Controller] Delete error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Failed to delete source",
    });
  }
};



/* =========================================================
   ACCOUNT RTMP STREAM KEY
   GET /api/sources/stream-key
   POST /api/sources/stream-key/reset
   ========================================================= */

const getAccountStreamKey = (req, res) => {
  try {
    const userId = req.session.user.id;
    const streamKey = sourceService.getAccountStreamKey(userId);
    return res.status(200).json({ success: true, data: { streamKey, serverUrl: process.env.RTMP_SERVER_URL || `rtmp://${process.env.RTMP_PUBLIC_HOST || "rtmp.multistreams.id"}:${process.env.RTMP_PORT || "1935"}/live` } });
  } catch (error) {
    console.error("[Source Controller] Stream key retrieval failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to retrieve account Stream Key" });
  }
};

const resetAccountStreamKey = (req, res) => {
  try {
    const userId = req.session.user.id;
    const streamKey = sourceService.resetAccountStreamKey(userId);
    return res.status(200).json({ success: true, message: "Account Stream Key has been reset. The previous key is no longer valid.", data: { streamKey, serverUrl: process.env.RTMP_SERVER_URL || `rtmp://${process.env.RTMP_PUBLIC_HOST || "rtmp.multistreams.id"}:${process.env.RTMP_PORT || "1935"}/live` } });
  } catch (error) {
    console.error("[Source Controller] Stream key reset failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to reset account Stream Key" });
  }
};



/* =========================================================
   EXPORT CONTROLLER
   ========================================================= */

module.exports = {
  getAllSources,
  getSourceById,
  createSource,
  updateSource,
  deleteSource,
  getAccountStreamKey,
  resetAccountStreamKey,
};
