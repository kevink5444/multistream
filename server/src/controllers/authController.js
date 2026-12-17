/* =========================================================
   AUTH CONTROLLER
   ========================================================= */
const emailService = require("../services/emailService");
const authService = require("../services/authService");
const presenceService = require("../services/userPresenceService");

/* =========================================================
   REGISTER
   ========================================================= */

const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
    } = req.body;

    /* VALIDATION */

    if (
      !name ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters.",
      });
    }

    /* EMAIL VALIDATION */

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
    }

    /* PASSWORD VALIDATION */

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    /* CREATE USER */

    const user = await authService.registerUser({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    /* CREATE SESSION */

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Failed to create session.",
        });
      }

      req.session.user = user;

      req.session.save((saveError) => {
        if (saveError) {
          return res.status(500).json({
            success: false,
            message: "Failed to save session.",
          });
        }

        return res.status(201).json({
          success: true,
          message: "Registration successful.",
          data: {
            user,
          },
        });
      });
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/* =========================================================
   LOGIN
   ========================================================= */

const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    /* VALIDATION */

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    /* FIND USER */

    const user = authService.findUserByEmail(
      email.trim()
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    /* CHECK ACCOUNT STATUS */

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled.",
      });
    }

    /* VERIFY PASSWORD */

    const passwordValid =
      await authService.verifyPassword(
        password,
        user.passwordHash
      );

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    /* SAFE USER DATA */

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      channelLimit: user.channelLimit,
      status: user.status,
      createdAt: user.createdAt,
    };

    /* REGENERATE SESSION */

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Failed to create session.",
        });
      }

      req.session.user = safeUser;

      req.session.save((saveError) => {
        if (saveError) {
          return res.status(500).json({
            success: false,
            message: "Failed to save session.",
          });
        }

        return res.status(200).json({
          success: true,
          message: "Login successful.",
          data: {
            user: safeUser,
          },
        });
      });
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
};

/* =========================================================
   GET CURRENT USER
   ========================================================= */

const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: req.session.user,
    },
  });
};

/* =========================================================
   UPDATE PROFILE
   ========================================================= */

const updateProfile = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};
    const userId = req.session.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized.' });
    if (Object.keys(req.body || {}).some(key => !['currentPassword', 'newPassword', 'confirmPassword'].includes(key))) {
      return res.status(400).json({ success: false, message: 'Only password changes are allowed through this endpoint.' });
    }
    if (typeof currentPassword !== 'string' || !currentPassword || typeof newPassword !== 'string' || !newPassword || typeof confirmPassword !== 'string' || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'All password fields are required.' });
    }
    if (newPassword.length < 8) return res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
    if (newPassword !== confirmPassword) return res.status(400).json({ success: false, message: 'New password and confirmation do not match.' });
    await authService.updatePassword({ id: userId, currentPassword, newPassword });
    return res.status(200).json({ success: true, message: 'Password updated successfully.', data: { user: req.session.user } });
  } catch (error) {
    console.error('Update Password Error:', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

const requestEmailChange = async (req, res) => {
  try {
    const { newEmail, currentPassword } = req.body || {};
    if (req.session.user?.role === "admin") {
      return res.status(403).json({ success: false, message: "Administrator email is managed through server configuration." });
    }
    if (typeof newEmail !== 'string' || typeof currentPassword !== 'string' || !newEmail.trim() || !currentPassword) {
      return res.status(400).json({ success: false, message: 'New email and current password are required.' });
    }
    const token = require('crypto').randomBytes(32).toString('hex');
    const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const pending = await authService.createEmailChangeRequest({ id: req.session.user.id, newEmail, currentPassword, tokenHash, expiresAt });
    const frontendUrl = String(process.env.FRONTEND_URL || process.env.APP_URL || 'https://multistreams.id').replace(/\/+$/, '');
    const verificationUrl = `${frontendUrl}/verify-email-change?token=${encodeURIComponent(token)}`;
    try {
      await emailService.sendEmailChangeVerification({ email: pending.pendingEmail, name: pending.name, verificationUrl });
    } catch (mailError) {
      console.error('Email Change Verification Delivery Error:', mailError);
      // Invalidate the pending request if delivery fails.
      authService.cancelEmailChangeRequest?.(req.session.user.id);
      return res.status(503).json({ success: false, message: 'Verification email could not be sent. Please check email service configuration and try again.' });
    }
    return res.status(200).json({ success: true, message: 'Verification link sent to your new email address. Your account email has not changed yet.' });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const verifyEmailChange = async (req, res) => {
  try {
    const { token } = req.body || {};
    if (typeof token !== 'string' || token.length < 32 || token.length > 256) return res.status(400).json({ success: false, message: 'Invalid verification token.' });
    const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
    const updatedUser = authService.confirmEmailChange({ tokenHash });
    if (req.session?.user?.id === updatedUser.id) {
      req.session.user = updatedUser;
      await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
    }
    return res.status(200).json({ success: true, message: 'Email address verified and updated successfully.', data: { user: updatedUser } });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/* =========================================================
   LOGOUT
   ========================================================= */

const logout = (req, res) => {
  // Remove only this browser session; another active session can keep the
  // same account online.
  presenceService.markOffline(req.sessionID);

  req.session.destroy((error) => {
    if (error) {
      console.error("Logout Error:", error);

      return res.status(500).json({
        success: false,
        message: "Logout failed.",
      });
    }

    res.clearCookie("multistream.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  });
};
/* =========================================================
   FORGOT PASSWORD
   ========================================================= */

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // VALIDATION
    if (
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    // NORMALIZE EMAIL
    const normalizedEmail =
      email.trim().toLowerCase();

    // CREATE RESET TOKEN
    const resetData =
      await authService.createPasswordResetToken(
        normalizedEmail
      );

    /*
      SECURITY:
      Always return the same response whether
      the email exists or not.
    */

    const responseMessage =
      "If an account with that email exists, " +
      "a password reset link has been sent.";

    // EMAIL NOT FOUND
    if (!resetData) {
      return res.status(200).json({
        success: true,
        message: responseMessage,
      });
    }

    // FRONTEND URL
    const frontendUrl =
      process.env.FRONTEND_URL ||
      "http://localhost:5173";

    // CREATE RESET URL
    const resetUrl =
      `${frontendUrl}/?resetToken=${encodeURIComponent(
        resetData.resetToken
      )}`;

    // SEND EMAIL
    await emailService.sendPasswordResetEmail({
      email: resetData.user.email,
      name: resetData.user.name,
      resetUrl,
    });

    // SUCCESS RESPONSE
    return res.status(200).json({
      success: true,
      message: responseMessage,
    });

  } catch (error) {
    console.error(
      "Forgot Password Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to process password reset request.",
    });
  }
};

/* =========================================================
   RESET PASSWORD
   ========================================================= */

const resetPassword = async (req, res) => {
  try {
    const {
      token,
      password,
      confirmPassword,
    } = req.body;

    /* VALIDATION */

    if (
      !token ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    /* RESET PASSWORD */

    await authService.resetPassword({
      token,
      password,
    });

    return res.status(200).json({
      success: true,
      message:
        "Password successfully reset. Please sign in.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getPreferences = (req, res) => {
  try {
    const preferences = authService.getUserPreferences(req.session.user.id);
    return res.json({ success: true, data: preferences });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updatePreferences = (req, res) => {
  try {
    if (Object.keys(req.body || {}).some((key) => key !== "theme")) {
      return res.status(400).json({ success: false, message: "Only personal theme preference can be changed." });
    }
    const preferences = authService.updateUserPreferences({ id: req.session.user.id, theme: req.body?.theme });
    return res.json({ success: true, data: preferences });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/* =========================================================
   EXPORT CONTROLLER
   ========================================================= */

module.exports = {
  register,
  login,
  getCurrentUser,
  getPreferences,
  updatePreferences,
  updateProfile,
  requestEmailChange,
  verifyEmailChange,
  logout,
  forgotPassword,
  resetPassword,
};