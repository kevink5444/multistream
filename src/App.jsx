
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LanguageProvider,
  useLanguage,
} from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./layouts/DashboardLayout";
import YouTubeOAuthCallback from "./pages/YouTubeOAuthCallback";
import FacebookOAuthCallback from "./pages/FacebookOAuthCallback";
import LandingPage from "./pages/LandingPage";
import PublicLegalPage from "./pages/PublicLegalPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmailChange from "./pages/VerifyEmailChange";
import YouTubeOAuthConnecting from "./pages/YouTubeOAuthConnecting";
import FacebookOAuthConnecting from "./pages/FacebookOAuthConnecting";
import { getCurrentUser } from "./services/authService";

// =====================================
// THEME HELPER
// =====================================

function applyTheme(theme) {
  let selectedTheme = theme;

  if (theme === "system") {
    selectedTheme = window.matchMedia(
      "(prefers-color-scheme: light)"
    ).matches
      ? "light"
      : "dark";
  }

  document.documentElement.setAttribute(
    "data-theme",
    selectedTheme
  );

  document.documentElement.style.colorScheme =
    selectedTheme;

  return selectedTheme;
}

// =====================================
// LOADING PAGE
// =====================================

function LoadingPage() {
  const { t } = useLanguage();
  return (
    <div className="ms-flow-page flex min-h-screen items-center justify-center bg-[#090B10] text-white">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />

        <p className="text-sm text-gray-400">
          {t("checkingAuth")}
        </p>
      </div>
    </div>
  );
}

// =====================================
// YOUTUBE LIVE LOADING
// =====================================

function YouTubeLiveLoading() {
  const { t } = useLanguage();
  return (
    <div className="ms-flow-page flex min-h-screen items-center justify-center bg-[#090B10] text-white">
      <div className="text-center">
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />

        <h1 className="text-xl font-semibold">
          {t("creatingYoutube")}
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          {t("youtubeWait")}
        </p>
      </div>
    </div>
  );
}

// =====================================
// FACEBOOK LIVE LOADING
// =====================================

function FacebookLiveLoading() {
  const { t } = useLanguage();
  return (
    <div className="ms-flow-page flex min-h-screen items-center justify-center bg-[#090B10] text-white">
      <div className="text-center">
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />

        <h1 className="text-xl font-semibold">
          {t("creatingFacebook")}
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          {t("facebookWait")}
        </p>
      </div>
    </div>
  );
}

// =====================================
// APP ROUTES
// =====================================

function AppRoutes() {
  const cachedTheme =
    localStorage.getItem("multistream-theme") || "dark";

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState(cachedTheme);

  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);

  const resetToken =
    queryParams.get("token") ||
    queryParams.get("resetToken");

  const isYouTubeLiveCreating =
    queryParams.get("youtube-live-creating") === "1";

  const isFacebookLiveCreating =
    queryParams.get("facebook-live-creating") === "1";

  // =====================================
  // APPLY CACHED THEME
  // =====================================

  useEffect(() => {
    const savedTheme =
      localStorage.getItem("multistream-theme") || "dark";

    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  // =====================================
  // CHECK SESSION
  // =====================================

  useEffect(() => {
    async function checkSession() {
      try {
        const currentUser = await getCurrentUser();

        setUser(currentUser);
      } catch (error) {
        console.error("Session check failed:", error);

        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkSession();
  }, []);

  // =====================================
  // LOAD APPLICATION THEME
  // =====================================

  useEffect(() => {
    if (isLoading || !user) return;

    async function loadTheme() {
      try {
        const response = await fetch("/api/settings", {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          return;
        }

        const result = await response.json();

        if (result.success && result.data?.theme) {
          const savedTheme = result.data.theme;

          setTheme(savedTheme);

          localStorage.setItem(
            "multistream-theme",
            savedTheme
          );

          applyTheme(savedTheme);
        }
      } catch (error) {
        console.error(
          "Failed to load application theme:",
          error
        );

        // Keep the cached theme.
        const cachedTheme =
          localStorage.getItem("multistream-theme") || "dark";

        applyTheme(cachedTheme);
      }
    }

    loadTheme();
  }, [isLoading, user]);

  // =====================================
  // THEME CHANGE LISTENER
  // =====================================

  useEffect(() => {
    const handleThemeChange = (event) => {
      const newTheme = event.detail;

      if (!newTheme) return;

      setTheme(newTheme);

      localStorage.setItem(
        "multistream-theme",
        newTheme
      );

      applyTheme(newTheme);
    };

    window.addEventListener(
      "multistream-theme-change",
      handleThemeChange
    );

    return () => {
      window.removeEventListener(
        "multistream-theme-change",
        handleThemeChange
      );
    };
  }, []);

  // =====================================
  // SYSTEM THEME LISTENER
  // =====================================

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: light)"
    );

    const handleSystemThemeChange = () => {
      if (theme === "system") {
        applyTheme("system");
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleSystemThemeChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleSystemThemeChange
      );
    };
  }, [theme]);

  // =====================================
  // AUTH HANDLERS
  // =====================================

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
  }

  function handleRegisterSuccess(registeredUser) {
    setUser(registeredUser);
  }

  function handleLogout() {
    // Topbar performs a full navigation to the public Welcome page
    // after the logout request completes. Clear only the in-memory user here.
    setUser(null);
  }
  // =====================================
// PROFILE UPDATE HANDLER
// =====================================

function handleProfileUpdated(updatedUser) {
  setUser((previousUser) => ({
    ...previousUser,
    ...updatedUser,
  }));
}

  // =====================================
  // LIVE LOADING
  // =====================================

  if (isYouTubeLiveCreating) {
    return <YouTubeLiveLoading />;
  }

  if (isFacebookLiveCreating) {
    return <FacebookLiveLoading />;
  }

  // =====================================
  // AUTH LOADING
  // =====================================

  const isOAuthPage =
    location.pathname.startsWith("/oauth/youtube") ||
    location.pathname.startsWith("/oauth/facebook");

  const isPublicLegalPage =
    location.pathname === "/privacy-policy" ||
    location.pathname === "/terms-of-service";

  if (
    isLoading &&
    !isOAuthPage &&
    !isPublicLegalPage &&
    location.pathname !== "/" &&
    location.pathname !== "/verify-email-change"
  ) {
    return <LoadingPage />;
  }

  // =====================================
  // ROUTES
  // =====================================

  return (
    <Routes>
      {/* ROOT */}

      <Route
        path="/"
        element={
          resetToken ? (
            <Navigate
              to={`/reset-password?token=${encodeURIComponent(
                resetToken
              )}`}
              replace
            />
          ) : user ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <LandingPage />
          )
        }
      />

      {/* LOGIN */}

      <Route
        path="/login"
        element={
          user ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <Login
              onLoginSuccess={handleLoginSuccess}
              onNavigateRegister={() => {
                window.location.assign("/register");
              }}
              onNavigateForgotPassword={() => {
                window.location.assign("/forgot-password");
              }}
            />
          )
          }
      />

      {/* REGISTER */}

      <Route
        path="/register"
        element={
          user ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <Register
              onRegisterSuccess={handleRegisterSuccess}
              onNavigateLogin={() => {
                window.location.assign("/login");
              }}
            />
          )
          }
      />

      {/* FORGOT PASSWORD */}

      <Route
        path="/forgot-password"
        element={
          user ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <ForgotPassword
              onNavigateLogin={() => {
                window.location.assign("/login");
              }}
            />
          )
          }
      />

      <Route path="/verify-email-change" element={<VerifyEmailChange />} />

      {/* RESET PASSWORD */}

      <Route
        path="/reset-password"
        element={
          <ResetPassword
            token={resetToken}
            onNavigateLogin={() => {
              window.location.assign("/login");
            }}
          />
        }
      />
      {/* YOUTUBE OAUTH CALLBACK */}

    <Route
      path="/oauth/youtube/callback"
      element={<YouTubeOAuthCallback />}
  
      />
      <Route
        path="/oauth/youtube/connecting"
        element={<YouTubeOAuthConnecting />}
      />

      {/* FACEBOOK OAUTH CALLBACK */}

      <Route
        path="/oauth/facebook/callback"
        element={<FacebookOAuthCallback />}
      />
      <Route
        path="/oauth/facebook/connecting"
        element={<FacebookOAuthConnecting />}
      />


            {/* PUBLIC LEGAL PAGES */}

      <Route
        path="/privacy-policy"
        element={<PublicLegalPage type="privacy" />}
      />
      <Route
        path="/terms-of-service"
        element={<PublicLegalPage type="terms" />}
      />

      {/* PROTECTED ROUTES */}

      <Route
        path="/*"
        element={
          user ? (
            <DashboardLayout
              user={user}
              onLogout={handleLogout}
              onProfileUpdated={handleProfileUpdated}
            />
          ) : (
            <Navigate
              to="/login"
              replace
            />
          )
        }
      />
    </Routes>
  );
}

// =====================================
// ROOT APP
// =====================================

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;


