import { useState } from "react";
import PublicPreferences from "../components/PublicPreferences";
import { forgotPassword } from "../services/authService";
import { useLanguage } from "../contexts/LanguageContext";
import multistreamLogo from "../assets/multistreams-logo.webp";

export default function ForgotPassword({ onNavigateLogin }) {
  const { language } = useLanguage();
  const isIndonesian = language === "id";

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError(isIndonesian ? "Email wajib diisi." : "Email is required.");
      return;
    }

    setLoading(true);

    try {
      const result = await forgotPassword(normalizedEmail);
      setSuccess(result.message);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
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
            {isIndonesian ? "Lupa kata sandi?" : "Forgot your password?"}
          </p>
        </div>

        <p className="mb-6 text-sm leading-6 text-gray-400">
          {isIndonesian
            ? "Masukkan alamat email Anda. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi."
            : "Enter your email address and we'll send you a link to reset your password."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="forgot-password-email"
              className="mb-2 block text-sm text-gray-300"
            >
              Email
            </label>
            <input
              id="forgot-password-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
                setSuccess("");
              }}
              required
              autoComplete="email"
              placeholder="you@example.com"
              disabled={loading}
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none transition focus:border-indigo-500 disabled:opacity-60"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm leading-6 text-green-400">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? (isIndonesian ? "Mengirim..." : "Sending...")
              : (isIndonesian ? "Kirim Tautan Reset" : "Send Reset Link")}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onNavigateLogin}
            disabled={loading}
            className="text-sm text-indigo-400 transition hover:text-indigo-300 disabled:opacity-50"
          >
            {isIndonesian ? "← Kembali ke Login" : "← Back to Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
