
import { useEffect, useState } from "react";

import {
  User,
  Mail,
  Shield,
  CircleCheck,
  Pencil,
  Save,
  X,
  Check,
  LockKeyhole,
  LoaderCircle,
} from "lucide-react";

import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

// =====================================
// PROFILE PAGE
// =====================================

function Profile({ user, onProfileUpdated }) {
  const { language } = useLanguage();
  const tx = (english, indonesian) =>
    language === "id" ? indonesian : english;
  // =====================================
  // USER INFORMATION
  // =====================================

  const initialName = user?.name || "User";
  const userEmail = user?.email || "-";
  const userRole = user?.role || "User";

  const [profileName, setProfileName] = useState(initialName);
  const [editName, setEditName] = useState(initialName);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // =====================================
  // SYNC USER DATA
  // =====================================

  useEffect(() => {
    const name = user?.name || "User";

    setProfileName(name);
    setEditName(name);
  }, [user]);

  // =====================================
  // USER INITIALS
  // =====================================

  const getInitials = (name) => {
    return name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const initials = getInitials(profileName);

  // =====================================
  // ROLE LABEL
  // =====================================

  const roleLabel =
    userRole.toLowerCase() === "admin"
      ? tx("Administrator", "Administrator")
      : userRole;

  // =====================================
  // START EDITING
  // =====================================

  const handleEditProfile = () => {
    setEditName(profileName);
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(true);
  };

  // =====================================
  // CANCEL EDITING
  // =====================================

  const handleCancelEdit = () => {
    if (isSaving) return;

    setEditName(profileName);
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(false);
  };

  // =====================================
  // SAVE PROFILE
  // =====================================

  const handleSaveProfile = async () => {
    const trimmedName = editName.trim();

    // VALIDATION

    if (!trimmedName) {
      setErrorMessage(tx("Name cannot be empty.", "Nama tidak boleh kosong."));
      return;
    }

    if (trimmedName.length < 2) {
      setErrorMessage(
        tx("Name must contain at least 2 characters.", "Nama harus terdiri dari minimal 2 karakter.")
      );
      return;
    }

    if (trimmedName.length > 50) {
      setErrorMessage(
        tx("Name cannot exceed 50 characters.", "Nama tidak boleh lebih dari 50 karakter.")
      );
      return;
    }

    // NO CHANGE

    if (trimmedName === profileName) {
      setIsEditing(false);
      setErrorMessage("");
      return;
    }

    // START REQUEST

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // UPDATE PROFILE THROUGH BACKEND API

      const response = await api.updateProfile({
        name: trimmedName,
      });

      // CHECK RESPONSE

      if (!response?.success || !response?.data?.user) {
        throw new Error(
          response?.message || tx("Failed to update profile.", "Gagal memperbarui profil.")
        );
      }

      const updatedUser = response.data.user;

      // UPDATE LOCAL PROFILE

      setProfileName(updatedUser.name);
      setEditName(updatedUser.name);

      // UPDATE GLOBAL USER STATE

      if (typeof onProfileUpdated === "function") {
        onProfileUpdated(updatedUser);
      }

      // SUCCESS

      setSuccessMessage(
        response.message || "Profile updated successfully."
      );

      setIsEditing(false);
      setErrorMessage("");

    } catch (error) {
      console.error("Update Profile Error:", error);

      setErrorMessage(
        error.message || tx("Failed to update profile.", "Gagal memperbarui profil.")
      );
    } finally {
      setIsSaving(false);
    }
  };

/* =========================================================
   CHANGE PASSWORD
   ========================================================= */

const handleChangePassword = async () => {
  setPasswordError("");
  setPasswordSuccess("");

  if (
    !currentPassword ||
    !newPassword ||
    !confirmPassword
  ) {
    setPasswordError(
      tx("Please complete all password fields.", "Harap lengkapi semua kolom kata sandi.")
    );
    return;
  }

  if (newPassword.length < 8) {
    setPasswordError(
      tx("New password must contain at least 8 characters.", "Kata sandi baru harus terdiri dari minimal 8 karakter.")
    );
    return;
  }

  if (newPassword !== confirmPassword) {
    setPasswordError(
      tx("New password and confirmation do not match.", "Kata sandi baru dan konfirmasi tidak cocok.")
    );
    return;
  }

  if (currentPassword === newPassword) {
    setPasswordError(
      tx("New password must be different from the current password.", "Kata sandi baru harus berbeda dari kata sandi saat ini.")
    );
    return;
  }

  setIsSavingPassword(true);

  try {
    const response = await api.updateProfile({
      name: profileName,
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (
      !response?.success ||
      !response?.data?.user
    ) {
      throw new Error(
        response?.message ||
        tx("Failed to update password.", "Gagal memperbarui kata sandi.")
      );
    }

    if (typeof onProfileUpdated === "function") {
      onProfileUpdated(response.data.user);
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setPasswordSuccess(
      response.message ||
      "Password updated successfully."
    );
  } catch (error) {
    console.error(
      "Change Password Error:",
      error
    );

    setPasswordError(
      error.message ||
      tx("Failed to update password.", "Gagal memperbarui kata sandi.")
    );
  } finally {
    setIsSavingPassword(false);
  }
};

  // =====================================
  // ACCOUNT INFORMATION
  // =====================================

  const accountInformation = [
    {
      label: tx("Full Name", "Nama Lengkap"),
      value: profileName,
      icon: User,
    },
    {
      label: tx("Email Address", "Alamat Email"),
      value: userEmail,
      icon: Mail,
    },
    {
      label: tx("Account Role", "Peran Akun"),
      value: roleLabel,
      icon: Shield,
    },
  ];

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="space-y-6">

      {/* =====================================
          PROFILE HEADER
      ===================================== */}

      <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-8">

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

          {/* AVATAR */}

          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 text-3xl font-bold text-white shadow-lg shadow-violet-500/10">
            {initials || "U"}
          </div>

          {/* PROFILE INFORMATION */}

          <div className="min-w-0 flex-1">

            <h2 className="break-words text-2xl font-semibold tracking-tight text-white">
              {profileName}
            </h2>

            <p className="mt-2 break-all text-sm text-gray-400">
              {userEmail}
            </p>

            {/* BADGES */}

            <div className="mt-4 flex flex-wrap items-center gap-2">

              {/* ROLE */}

              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400">
                <Shield className="h-3.5 w-3.5" />
                {roleLabel}
              </span>

              {/* ACCOUNT STATUS */}

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                <CircleCheck className="h-3.5 w-3.5" />
                {tx("Active Account", "Akun Aktif")}
              </span>

            </div>
          </div>

          {/* EDIT BUTTON */}

          {!isEditing && (
            <button
              onClick={handleEditProfile}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-violet-500/30 hover:bg-violet-500/[0.08] hover:text-white"
            >
              <Pencil className="h-4 w-4" />
              {tx("Edit Profile", "Edit Profil")}
            </button>
          )}

        </div>
      </section>

      {/* =====================================
          SUCCESS MESSAGE
      ===================================== */}

      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">

          <Check className="h-4 w-4 shrink-0 text-emerald-400" />

          <p className="text-sm text-emerald-400">
            {successMessage}
          </p>

        </div>
      )}

      {/* =====================================
          EDIT PROFILE FORM
      ===================================== */}

      {isEditing && (
        <section className="rounded-2xl border border-violet-500/20 bg-[#11141B]">

          {/* FORM HEADER */}

          <div className="border-b border-white/[0.06] p-5 sm:p-6">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                <Pencil className="h-5 w-5 text-violet-400" />
              </div>

              <div>
                <h3 className="text-base font-semibold text-white">
                  {tx("Edit Profile", "Edit Profil")}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {tx("Update your personal account information.", "Perbarui informasi akun pribadi Anda.")}
                </p>
              </div>

            </div>
          </div>

          {/* FORM CONTENT */}

          <div className="space-y-5 p-5 sm:p-6">

            {/* NAME FIELD */}

            <div>

              <label
                htmlFor="profile-name"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                {tx("Full Name", "Nama Lengkap")}
              </label>

              <div className="relative">

                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

                <input
                  id="profile-name"
                  type="text"
                  value={editName}
                  onChange={(event) => {
                    setEditName(event.target.value);
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                  disabled={isSaving}
                  maxLength={50}
                  placeholder={tx("Enter your full name", "Masukkan nama lengkap Anda")}
                  className={`h-11 w-full rounded-xl border bg-white/[0.02] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-60 ${
                    errorMessage
                      ? "border-red-500/40 focus:border-red-500/60"
                      : "border-white/[0.08] focus:border-violet-500/40"
                  }`}
                />

              </div>

              <div className="mt-2 flex items-center justify-between">

                <p className="text-xs text-gray-500">
                  {tx("Your name will be displayed across MultiStreams.", "Nama Anda akan ditampilkan di seluruh MultiStreams.")}
                </p>

                <p className="text-xs text-gray-600">
                  {editName.length}/50
                </p>

              </div>

              {/* VALIDATION ERROR */}

              {errorMessage && (
                <p className="mt-2 text-xs text-red-400">
                  {errorMessage}
                </p>
              )}

            </div>

            {/* EMAIL FIELD */}

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-300">
                {tx("Email Address", "Alamat Email")}
              </label>

              <div className="relative">

                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

                <input
                  type="email"
                  value={userEmail}
                  disabled
                  className="h-11 w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-white/[0.02] pl-10 pr-4 text-sm text-gray-500 outline-none"
                />

              </div>

              <p className="mt-2 text-xs text-gray-600">
                {tx("Email address cannot be changed here.", "Alamat email tidak dapat diubah di sini.")}
              </p>

            </div>

            {/* FORM ACTIONS */}

            <div className="flex flex-col-reverse gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:justify-end">

              {/* CANCEL */}

              <button
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] px-4 py-2.5 text-sm font-medium text-gray-400 transition hover:bg-white/[0.04] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                {tx("Cancel", "Batal")}
              </button>

              {/* SAVE */}

              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSaving ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    {tx("Saving...", "Menyimpan...")}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {tx("Save Changes", "Simpan Perubahan")}
                  </>
                )}
              </button>

            </div>

          </div>
        </section>
      )}

      {/* =====================================
          ACCOUNT INFORMATION
      ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#11141B]">

        {/* SECTION HEADER */}

        <div className="border-b border-white/[0.06] p-5 sm:p-6">

          <h3 className="text-base font-semibold text-white">
            {tx("Account Information", "Informasi Akun")}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {tx("Your personal account information.", "Informasi akun pribadi Anda.")}
          </p>

        </div>

        {/* INFORMATION LIST */}

        <div className="divide-y divide-white/[0.05]">

          {accountInformation.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-4 p-5 transition hover:bg-white/[0.015] sm:p-6"
              >

                {/* ICON */}

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                  <Icon className="h-5 w-5 text-gray-400" />
                </div>

                {/* INFORMATION */}

                <div className="min-w-0 flex-1">

                  <p className="text-xs text-gray-500">
                    {item.label}
                  </p>

                  <p className="mt-1 break-words text-sm font-medium text-white">
                    {item.value}
                  </p>

                </div>

              </div>
            );
          })}

        </div>
      </section>

      {/* =====================================
          ACCOUNT STATUS
      ===================================== */}

      <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-6">

        <div className="flex items-start gap-4">

          {/* ICON */}

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
            <CircleCheck className="h-5 w-5 text-emerald-400" />
          </div>

          {/* INFORMATION */}

          <div className="min-w-0 flex-1">

            <h3 className="text-sm font-semibold text-white">
              {tx("Account Status", "Status Akun")}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-gray-500">
              {tx("Your account is active and currently signed in to MultiStreams.", "Akun Anda aktif dan saat ini masuk ke MultiStreams.")}
            </p>

          </div>

        </div>
      </section>

{/* =====================================
    CHANGE PASSWORD
===================================== */}

<section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-6">

  <div className="mb-5 flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
      <LockKeyhole className="h-5 w-5 text-violet-400" />
    </div>

    <div>
      <h3 className="text-base font-semibold text-white">
        {tx("Change Password", "Ubah Kata Sandi")}
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        {tx("Update your account password securely.", "Perbarui kata sandi akun Anda dengan aman.")}
      </p>
    </div>
  </div>

  <div className="space-y-4">

    <div>
      <label className="mb-2 block text-sm text-gray-300">
        {tx("Current Password", "Kata Sandi Saat Ini")}
      </label>

      <input
        type="password"
        autoComplete="current-password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        disabled={isSavingPassword}
        className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-white outline-none focus:border-violet-500/40"
        placeholder={tx("Enter current password", "Masukkan kata sandi saat ini")}
      />
    </div>

    <div>
      <label className="mb-2 block text-sm text-gray-300">
        {tx("New Password", "Kata Sandi Baru")}
      </label>

      <input
        type="password"
        autoComplete="new-password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        disabled={isSavingPassword}
        className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-white outline-none focus:border-violet-500/40"
        placeholder={tx("Enter new password", "Masukkan kata sandi baru")}
      />
    </div>

    <div>
      <label className="mb-2 block text-sm text-gray-300">
        {tx("Confirm New Password", "Konfirmasi Kata Sandi Baru")}
      </label>

      <input
        type="password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        disabled={isSavingPassword}
        className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-white outline-none focus:border-violet-500/40"
        placeholder={tx("Confirm new password", "Konfirmasi kata sandi baru")}
      />
    </div>

    {passwordError && (
      <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400">
        {passwordError}
      </div>
    )}

    {passwordSuccess && (
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-sm text-emerald-400">
        {passwordSuccess}
      </div>
    )}

    <div className="flex justify-end border-t border-white/[0.06] pt-4">

      <button
        type="button"
        onClick={handleChangePassword}
        disabled={isSavingPassword}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSavingPassword ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            {tx("Updating...", "Memperbarui...")}
          </>
        ) : (
          <>
            <LockKeyhole className="h-4 w-4" />
            {tx("Update Password", "Perbarui Kata Sandi")}
          </>
        )}
      </button>

    </div>

  </div>
</section>

      {/* =====================================
          SECURITY INFORMATION
      ===================================== */}

      <section className="rounded-2xl border border-white/[0.06] bg-[#11141B] p-5 sm:p-6">

        <div className="flex items-start gap-4">

          {/* ICON */}

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
            <LockKeyhole className="h-5 w-5 text-blue-400" />
          </div>

          {/* INFORMATION */}

          <div className="min-w-0 flex-1">

            <h3 className="text-sm font-semibold text-white">
              {tx("Account Security", "Keamanan Akun")}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-gray-500">
              {tx("Your account is protected by MultiStreams authentication.", "Akun Anda dilindungi oleh sistem autentikasi MultiStreams.")}
              {tx("Password management is handled separately from your profile.", "Pengelolaan kata sandi dilakukan secara terpisah dari profil Anda.")}
            </p>

          </div>

        </div>
      </section>

    </div>
  );
}

export default Profile;
