import { useState } from "react";
import { User, Mail, Shield, CircleCheck, LockKeyhole, LoaderCircle, Check, KeyRound } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

function Profile({ user, onProfileUpdated }) {
  const { language } = useLanguage();
  const tx = (en, id) => language === "id" ? id : en;
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const name = user?.name || "User";
  const email = user?.email || "-";
  const isAdmin = String(user?.role || "user").toLowerCase() === "admin";
  const role = isAdmin ? "Administrator" : "User";
  const initials = name.trim().split(/\s+/).filter(Boolean).map(part => part[0]).join("").toUpperCase().slice(0, 2) || "U";

  const handleEmailChange = async (event) => {
    event.preventDefault(); setEmailError(""); setEmailMessage("");
    if (!newEmail.trim() || !emailPassword) { setEmailError(tx("Enter your new email and current password.", "Masukkan email baru dan password saat ini.")); return; }
    if (newEmail.trim().toLowerCase() === email.toLowerCase()) { setEmailError(tx("The new email matches your current email.", "Email baru sama dengan email saat ini.")); return; }
    setEmailLoading(true);
    try {
      const result = await api.requestEmailChange({ newEmail: newEmail.trim(), currentPassword: emailPassword });
      setEmailMessage(result.message || tx("Verification email sent.", "Email verifikasi berhasil dikirim."));
      setNewEmail(""); setEmailPassword("");
    } catch (error) { setEmailError(error.message || tx("Could not request email change.", "Tidak dapat meminta perubahan email.")); }
    finally { setEmailLoading(false); }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault(); setPasswordError(""); setPasswordMessage("");
    if (!currentPassword || !newPassword || !confirmPassword) { setPasswordError(tx("Complete all password fields.", "Lengkapi semua kolom password.")); return; }
    if (newPassword.length < 8) { setPasswordError(tx("Password must contain at least 8 characters.", "Password minimal 8 karakter.")); return; }
    if (newPassword !== confirmPassword) { setPasswordError(tx("Password confirmation does not match.", "Konfirmasi password tidak cocok.")); return; }
    setPasswordLoading(true);
    try {
      const result = await api.updateProfile({ currentPassword, newPassword, confirmPassword });
      if (!result?.success) throw new Error(result?.message || "Password update failed.");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      setPasswordMessage(result.message || tx("Password updated successfully.", "Password berhasil diperbarui."));
      if (result.data?.user && typeof onProfileUpdated === "function") onProfileUpdated(result.data.user);
    } catch (error) { setPasswordError(error.message || tx("Could not update password.", "Tidak dapat memperbarui password.")); }
    finally { setPasswordLoading(false); }
  };

  const inputClass = "mt-2 w-full rounded-xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60";
  const Notice = ({ error, children }) => children ? <div className={`mt-4 rounded-xl border px-4 py-3 text-sm ${error ? "border-red-500/20 bg-red-500/10 text-red-300" : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"}`}>{children}</div> : null;

  return <div className="space-y-6">
    <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 text-2xl font-bold text-white">{initials}</div>
        <div className="min-w-0 flex-1"><h2 className="text-2xl font-semibold text-white">{name}</h2><p className="mt-2 break-all text-sm text-gray-400">{email}</p><div className="mt-3 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300"><Shield className="h-3.5 w-3.5"/>{role}</span><span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300"><CircleCheck className="h-3.5 w-3.5"/>{tx("Active Account", "Akun Aktif")}</span></div></div>
      </div>
      <div className="mt-6 grid gap-3 border-t border-white/[0.06] pt-5 sm:grid-cols-2"><div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-4"><User className="h-5 w-5 text-gray-400"/><div><p className="text-xs text-gray-500">{tx("Account Name", "Nama Akun")}</p><p className="mt-1 text-sm text-white">{name}</p></div><span className="ml-auto text-xs text-gray-500">{tx("Read only", "Hanya lihat")}</span></div><div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-4"><Mail className="h-5 w-5 text-gray-400"/><div className="min-w-0"><p className="text-xs text-gray-500">{tx("Current Email", "Email Saat Ini")}</p><p className="mt-1 break-all text-sm text-white">{email}</p></div></div></div>
    </section>

    {isAdmin ? (
      <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-6">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10"><Shield className="h-5 w-5 text-amber-400"/></div><div><h3 className="font-semibold text-white">{tx("Administrator Email", "Email Administrator")}</h3><p className="mt-1 text-sm text-gray-500">{tx("The administrator email is managed through server configuration.", "Email administrator dikelola melalui konfigurasi server.")}</p></div></div>
      </section>
    ) : (
      <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-6">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10"><Mail className="h-5 w-5 text-blue-400"/></div><div><h3 className="font-semibold text-white">{tx("Change Email Address", "Ganti Alamat Email")}</h3><p className="mt-1 text-sm text-gray-500">{tx("A verification link will be sent to your new email.", "Tautan verifikasi akan dikirim ke email baru.")}</p></div></div>
        <form onSubmit={handleEmailChange} className="mt-5 space-y-4"><label className="block text-sm text-gray-300">{tx("New Email Address", "Alamat Email Baru")}<input className={inputClass} type="email" autoComplete="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="name@example.com" required/></label><label className="block text-sm text-gray-300">{tx("Current Password", "Password Saat Ini")}<input className={inputClass} type="password" autoComplete="current-password" value={emailPassword} onChange={e => setEmailPassword(e.target.value)} required/></label><Notice error>{emailError}</Notice><Notice>{emailMessage}</Notice><button className={buttonClass} type="submit" disabled={emailLoading}>{emailLoading ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Mail className="h-4 w-4"/>}{tx("Send Verification Link", "Kirim Tautan Verifikasi")}</button></form>
      </section>
    )}

    <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-6">
      <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10"><KeyRound className="h-5 w-5 text-violet-400"/></div><div><h3 className="font-semibold text-white">{tx("Change Password", "Ganti Password")}</h3><p className="mt-1 text-sm text-gray-500">{tx("Use your current password to set a new one.", "Gunakan password saat ini untuk membuat password baru.")}</p></div></div>
      <form onSubmit={handlePasswordChange} className="mt-5 space-y-4"><label className="block text-sm text-gray-300">{tx("Current Password", "Password Saat Ini")}<input className={inputClass} type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required/></label><label className="block text-sm text-gray-300">{tx("New Password", "Password Baru")}<input className={inputClass} type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} required/></label><label className="block text-sm text-gray-300">{tx("Confirm New Password", "Konfirmasi Password Baru")}<input className={inputClass} type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required/></label><Notice error>{passwordError}</Notice><Notice>{passwordMessage}</Notice><button className={buttonClass} type="submit" disabled={passwordLoading}>{passwordLoading ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <LockKeyhole className="h-4 w-4"/>}{tx("Update Password", "Perbarui Password")}</button></form>
    </section>
  </div>;
}
export default Profile;
