import { useState } from "react";
import PublicPreferences from "../components/PublicPreferences";
import { login } from "../services/authService";
import { useLanguage } from "../contexts/LanguageContext";
import multistreamLogo from "../assets/multistreams-logo.webp";

export default function Login({
  onLoginSuccess,
  onNavigateRegister,
  onNavigateForgotPassword,
}) {
  const { language } = useLanguage();
  const isIndonesian = language === "id";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login({ email, password });
      onLoginSuccess(result.data.user);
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
            {isIndonesian ? "Masuk ke akun Anda" : "Sign in to your account"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              {isIndonesian ? "Email" : "Email"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm text-gray-300">
                {isIndonesian ? "Kata Sandi" : "Password"}
              </label>
              <button
                type="button"
                onClick={onNavigateForgotPassword}
                className="text-sm text-indigo-400 transition hover:text-indigo-300"
              >
                {isIndonesian ? "Lupa kata sandi?" : "Forgot password?"}
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              placeholder={isIndonesian ? "Masukkan kata sandi" : "Enter your password"}
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? (isIndonesian ? "Sedang masuk..." : "Signing in...")
              : (isIndonesian ? "Masuk" : "Sign In")}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          {isIndonesian ? "Belum memiliki akun?" : "Don't have an account?"}
          <button
            type="button"
            onClick={onNavigateRegister}
            className="ml-2 text-indigo-400 transition hover:text-indigo-300"
          >
            {isIndonesian ? "Daftar" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
