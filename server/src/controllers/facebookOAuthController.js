/* =========================================================
   FACEBOOK OAUTH CONTROLLER
   ========================================================= */

const crypto = require("crypto");

const facebookOAuthService = require(
  "../services/facebookOAuthService"
);

const facebookTokenStorageService = require(
  "../services/facebookTokenStorageService"
);

const FRONTEND_URL =
  process.env.FRONTEND_URL ||
  "http://localhost:5173";

/* =========================================================
   CONNECT FACEBOOK
   ========================================================= */

const connectFacebook = (req, res) => {
  try {
    const state = crypto
      .randomBytes(32)
      .toString("hex");

    req.session.facebookOAuthState = {
      state,
      userId: req.session?.user?.id || null,
      createdAt: Date.now(),
    };

    const authUrl =
      facebookOAuthService.generateAuthUrl(
        state
      );

    req.session.save((saveError) => {
      if (saveError) {
        console.error(
          "[Facebook OAuth] Session save error:",
          saveError.message
        );
        return res.status(500).json({
          success: false,
          message: "Failed to initiate Facebook OAuth.",
        });
      }

      return res.redirect(authUrl);
    });
  } catch (error) {
    console.error(
      "[Facebook OAuth] Connect error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to initiate Facebook OAuth.",
    });
  }
};

/* =========================================================
   FACEBOOK OAUTH CALLBACK
   ========================================================= */

const facebookCallback = async (
  req,
  res
) => {
  try {
    const {
      code,
      state,
      error,
      error_description,
    } = req.query;

    /* ==========================================
       FACEBOOK AUTHORIZATION ERROR
       ========================================== */

    if (error) {
      const errorMessage =
        error_description ||
        "Facebook authorization was denied.";

      return res.redirect(
        `${FRONTEND_URL}/oauth/facebook/callback?status=error&message=${encodeURIComponent(
          errorMessage
        )}`
      );
    }

    /* ==========================================
       VALIDATE CALLBACK PARAMETERS
       ========================================== */

    if (!code || !state) {
      return res.redirect(
        `${FRONTEND_URL}/oauth/facebook/callback?status=error&message=${encodeURIComponent(
          "Missing Facebook OAuth parameters."
        )}`
      );
    }

    /* ==========================================
       VALIDATE SESSION STATE
       ========================================== */

    const sessionState =
      req.session.facebookOAuthState;

    if (!sessionState) {
      return res.redirect(
        `${FRONTEND_URL}/oauth/facebook/callback?status=error&message=${encodeURIComponent(
          "Facebook OAuth session is invalid."
        )}`
      );
    }

    if (sessionState.state !== state) {
      delete req.session.facebookOAuthState;

      return res.redirect(
        `${FRONTEND_URL}/oauth/facebook/callback?status=error&message=${encodeURIComponent(
          "Invalid Facebook OAuth state."
        )}`
      );
    }

    /* ==========================================
       VALIDATE STATE EXPIRATION
       ========================================== */

    const stateAge =
      Date.now() - sessionState.createdAt;

    const STATE_EXPIRATION =
      10 * 60 * 1000;

    if (stateAge > STATE_EXPIRATION) {
      delete req.session.facebookOAuthState;

      return res.redirect(
        `${FRONTEND_URL}/oauth/facebook/callback?status=error&message=${encodeURIComponent(
          "Facebook OAuth session expired."
        )}`
      );
    }

    delete req.session.facebookOAuthState;

    /* ==========================================
       EXCHANGE AUTHORIZATION CODE
       ========================================== */

    const tokenResponse =
      await facebookOAuthService.exchangeCode(
        code
      );

    let accessToken =
      tokenResponse.access_token;

    let expiresIn =
      tokenResponse.expires_in || null;

    /* ==========================================
       EXCHANGE LONG-LIVED TOKEN
       ========================================== */

    try {
      const longLivedToken =
        await facebookOAuthService.exchangeLongLivedToken(
          accessToken
        );

      accessToken =
        longLivedToken.access_token;

      expiresIn =
        longLivedToken.expires_in ||
        expiresIn;
    } catch (longTokenError) {
      console.warn(
        "[Facebook OAuth] Long-lived token exchange failed. Using initial token:",
        longTokenError.message
      );
    }

    /* ==========================================
       GET FACEBOOK USER INFORMATION
       ========================================== */

    const userInfo =
      await facebookOAuthService.getUserInfo(
        accessToken
      );

    /* ==========================================
       SAVE ENCRYPTED TOKEN
       ========================================== */

    const ownerUserId =
      sessionState.userId ||
      req.session?.user?.id ||
      null;

    facebookTokenStorageService.saveTokens(
      {
        access_token: accessToken,

        token_type: "bearer",

        expires_in: expiresIn,

        expires_at: expiresIn
          ? Date.now() + expiresIn * 1000
          : null,

        facebook_user_id: userInfo.id,

        facebook_user_name: userInfo.name,

        connected_at: new Date().toISOString(),
      },
      ownerUserId
    );

    /* ==========================================
       REDIRECT TO FRONTEND
       ========================================== */

    return res.redirect(
      `${FRONTEND_URL}/oauth/facebook/callback?status=success`
    );
  } catch (error) {
    console.error(
      "[Facebook OAuth] Callback error:",
      error.message
    );

    return res.redirect(
      `${FRONTEND_URL}/oauth/facebook/callback?status=error&message=${encodeURIComponent(
        "Facebook connection failed."
      )}`
    );
  }
};

/* =========================================================
   FACEBOOK CONNECTION STATUS
   ========================================================= */

const getFacebookConnectionStatus = (
  req,
  res
) => {
  try {
    const userId = req.session?.user?.id || null;
    const tokens =
      facebookTokenStorageService.loadTokens(userId);

    if (!tokens) {
      return res.json({
        success: true,
        connected: false,
      });
    }

    const expired =
      tokens.expires_at &&
      Date.now() >= tokens.expires_at;

    return res.json({
      success: true,

      connected: !expired,

      expired,

      account: {
        id: tokens.facebook_user_id,
        name: tokens.facebook_user_name,
      },

      connectedAt:
        tokens.connected_at || null,

      expiresAt:
        tokens.expires_at
          ? new Date(
              tokens.expires_at
            ).toISOString()
          : null,
    });
  } catch (error) {
    console.error(
      "[Facebook OAuth] Status error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to check Facebook connection.",
    });
  }
};

/* =========================================================
   GET FACEBOOK PAGES
   ========================================================= */

const getFacebookPages = async (
  req,
  res
) => {
  try {
    const userId = req.session?.user?.id || null;
    const tokens =
      facebookTokenStorageService.loadTokens(userId);

    if (!tokens) {
      return res.status(401).json({
        success: false,
        message:
          "Facebook is not connected.",
      });
    }

    if (
      tokens.expires_at &&
      Date.now() >= tokens.expires_at
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Facebook access token has expired. Please reconnect Facebook.",
      });
    }

    const result =
      await facebookOAuthService.getFacebookPages(
        tokens.access_token
      );

    /* ==========================================
       NEVER SEND PAGE ACCESS TOKEN TO FRONTEND
       ========================================== */

    const pages = (result.data || []).map(
      (page) => ({
        id: page.id,
        name: page.name,
        tasks: page.tasks || [],
      })
    );

    return res.json({
      success: true,
      pages,
    });
  } catch (error) {
    console.error(
      "[Facebook OAuth] Pages error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to retrieve Facebook Pages.",
    });
  }
};

/* =========================================================
   DISCONNECT FACEBOOK
   ========================================================= */

const disconnectFacebook = (
  req,
  res
) => {
  try {
    const userId = req.session?.user?.id || null;
    facebookTokenStorageService.deleteTokens(userId);

    res.json({
      success: true,
      message:
        "Facebook disconnected successfully.",
    });
  } catch (error) {
    console.error(
      "[Facebook OAuth] Disconnect error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message:
        "Failed to disconnect Facebook.",
    });
  }
};

/* =========================================================
   EXPORT CONTROLLER
   ========================================================= */

module.exports = {
  connectFacebook,
  facebookCallback,
  getFacebookConnectionStatus,
  getFacebookPages,
  disconnectFacebook,
};