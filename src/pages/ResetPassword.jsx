import { useState } from "react";
import PublicPreferences from "../components/PublicPreferences";
import { resetPassword } from "../services/authService";
import { useLanguage } from "../contexts/LanguageContext";
import multistreamLogo from "../assets/multistreams-logo.webp";

export default function ResetPassword({ token, onNavigateLogin }) {
  const { language } = useLanguage();
  const isIndonesian = language === "id";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError(isIndonesian ? "Tautan reset kata sandi tidak valid." : "Invalid password reset link.");
      return;
    }

    if (password.length < 8) {
      setError(
        isIndonesian
          ? "Kata sandi harus terdiri dari minimal 8 karakter."
          : "Password must be at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(isIndonesian ? "Kata sandi tidak cocok." : "Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await resetPassword({
        token,
        password,
        confirmPassword,
      });
      setSuccess(result.message);
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    setError("");
    setSuccess("");
  };

  const handleConfirmPasswordChange = (value) => {
    setConfirmPassword(value);
    setError("");
    setSuccess("");
  };

  return (
    <div className="public-auth-page min-h-screen flex items-center justify-center p-6">
      <PublicPreferences/>
      <div className="public-auth-card w-full max-w-md rounded-2xl border p-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <img
            src={multistreamLogo}
            alt="Multistreams.id"
            className="mb-5 h-auto w-full max-w-[210px] object-contain"
          />
          <p className="text-sm text-gray-400">
            {isIndonesian ? "Atur Ulang Kata Sandi" : "Reset your password"}
          </p>
        </div>

        {!token ? (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {isIndonesian ? "Tautan reset kata sandi tidak valid." : "Invalid password reset link."}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm text-gray-300"
              >
                {isIndonesian ? "Kata Sandi Baru" : "New Password"}
              </label>
              <input
                id="new-password"
                type="password"
                value={password}
                onChange={(event) => handlePasswordChange(event.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading}
                placeholder={isIndonesian ? "Masukkan kata sandi baru" : "Enter new password"}
                className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none transition focus:border-indigo-500 disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm text-gray-300"
              >
                {isIndonesian ? "Konfirmasi Kata Sandi" : "Confirm Password"}
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => handleConfirmPasswordChange(event.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading}
                placeholder={isIndonesian ? "Konfirmasi kata sandi baru" : "Confirm new password"}
                className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none transition focus:border-indigo-500 disabled:opacity-50"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
                {success}
              </div>
            )}

            {!success && (
              <button
                type="submit"
                disabled={loading || !password || !confirmPassword}
                className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? (isIndonesian ? "Mengatur ulang..." : "Resetting...")
                  : (isIndonesian ? "Atur Ulang Kata Sandi" : "Reset Password")}
              </button>
            )}
          </form>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onNavigateLogin}
            className="text-sm text-indigo-400 transition hover:text-indigo-300"
          >
            {isIndonesian ? "← Kembali ke Login" : "← Back to Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
