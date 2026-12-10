import { useState } from "react";
import PublicPreferences from "../components/PublicPreferences";
import { register } from "../services/authService";
import { useLanguage } from "../contexts/LanguageContext";
import multistreamLogo from "../assets/multistreams-logo.webp";

export default function Register({
  onRegisterSuccess,
  onNavigateLogin,
}) {
  const { language } = useLanguage();
  const isIndonesian = language === "id";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError(isIndonesian ? "Kata sandi tidak cocok." : "Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name,
        email,
        password,
        confirmPassword,
      });
      onRegisterSuccess(result.data.user);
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
            {isIndonesian ? "Buat akun Anda" : "Create your account"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              {isIndonesian ? "Nama Lengkap" : "Full Name"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              minLength={2}
              autoComplete="name"
              placeholder={isIndonesian ? "Nama Anda" : "Your name"}
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">Email</label>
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
            <label className="mb-2 block text-sm text-gray-300">
              {isIndonesian ? "Kata Sandi" : "Password"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder={isIndonesian ? "Minimal 8 karakter" : "Minimum 8 characters"}
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              {isIndonesian ? "Konfirmasi Kata Sandi" : "Confirm Password"}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder={isIndonesian ? "Konfirmasi kata sandi" : "Confirm your password"}
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-3 text-sm text-indigo-300">
            {isIndonesian
              ? "Akun baru dibatasi maksimal 2 channel."
              : "New accounts are limited to 2 channels."}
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
              ? (isIndonesian ? "Membuat akun..." : "Creating account...")
              : (isIndonesian ? "Buat Akun" : "Create Account")}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          {isIndonesian ? "Sudah memiliki akun?" : "Already have an account?"}
          <button
            type="button"
            onClick={onNavigateLogin}
            className="ml-2 text-indigo-400 hover:text-indigo-300"
          >
            {isIndonesian ? "Masuk" : "Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}
