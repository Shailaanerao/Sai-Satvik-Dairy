
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  UserRound,
  ShieldCheck,
  Store,
  Save,
  Pencil,
  X,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  CalendarDays,
  Clock3,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import "./settings.css";

const emptyProfile = {
  firstName: "",
  lastName: "",
  mobile: "",
  email: "",
};

const emptyPassword = {
  newPassword: "",
  confirmPassword: "",
};

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SettingsPage() {
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState(emptyProfile);
  const [passwordForm, setPasswordForm] = useState(emptyPassword);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [editing, setEditing] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select(
          "id, first_name, last_name, mobile, role, created_at, updated_at"
        )
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      if (data.role !== "admin") {
        throw new Error("Administrator access is required.");
      }

      const nextProfile = {
        id: data.id,
        firstName: data.first_name || "",
        lastName: data.last_name || "",
        mobile: data.mobile || "",
        email: user.email || "",
        role: data.role,
        createdAt: data.created_at || user.created_at,
        updatedAt: data.updated_at,
        lastSignIn: user.last_sign_in_at,
        emailVerified: Boolean(user.email_confirmed_at),
      };

      setProfile(nextProfile);
      setProfileForm({
        firstName: nextProfile.firstName,
        lastName: nextProfile.lastName,
        mobile: nextProfile.mobile,
        email: nextProfile.email,
      });
    } catch (err) {
      console.error("Settings profile error:", err);
      setError(err.message || "Unable to load account settings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  const displayName = useMemo(() => {
    return (
      `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() ||
      "Administrator"
    );
  }, [profile]);

  const initials = useMemo(() => {
    const words = displayName.split(/\s+/).filter(Boolean);
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }, [displayName]);

  const passwordStrength = useMemo(() => {
    const value = passwordForm.newPassword;

    if (!value) return { score: 0, label: "Enter a new password" };

    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    return {
      score,
      label:
        score >= 5
          ? "Very strong"
          : score >= 4
          ? "Strong"
          : score >= 3
          ? "Medium"
          : "Weak",
    };
  }, [passwordForm.newPassword]);

  function handleProfileChange(event) {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  function startEditing() {
    setProfileForm({
      firstName: profile.firstName,
      lastName: profile.lastName,
      mobile: profile.mobile,
      email: profile.email,
    });

    setEditing(true);
    setError("");
    setSuccess("");
  }

  function cancelEditing() {
    setProfileForm({
      firstName: profile.firstName,
      lastName: profile.lastName,
      mobile: profile.mobile,
      email: profile.email,
    });

    setEditing(false);
    setError("");
  }

  async function saveProfile(event) {
    event.preventDefault();

    if (saving) return;

    const firstName = profileForm.firstName.trim();
    const lastName = profileForm.lastName.trim();
    const mobile = profileForm.mobile.trim();
    const email = profileForm.email.trim().toLowerCase();

    if (!firstName || !lastName || !email) {
      setError("First name, last name and email are required.");
      return;
    }

    if (firstName.length > 50 || lastName.length > 50) {
      setError("Names cannot exceed 50 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mobile && !/^[0-9+\-\s()]{7,20}$/.test(mobile)) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Your session has expired. Please sign in again.");

      const { data: currentProfile, error: roleError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (roleError) throw roleError;

      if (currentProfile?.role !== "admin") {
        throw new Error("Administrator access is required.");
      }

      const { data: updated, error: updateError } = await supabase
        .from("profiles")
        .update({
          first_name: firstName,
          last_name: lastName,
          mobile: mobile || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select(
          "id, first_name, last_name, mobile, role, created_at, updated_at"
        )
        .single();

      if (updateError) throw updateError;

      let activeEmail = user.email || "";

      if (email !== activeEmail.toLowerCase()) {
        const { error: emailError } = await supabase.auth.updateUser({
          email,
        });

        if (emailError) {
          throw new Error(
            `Your name and mobile were saved, but the email update failed: ${emailError.message}`
          );
        }

        const {
          data: { user: refreshedUser },
        } = await supabase.auth.getUser();

        activeEmail = refreshedUser?.email || activeEmail;
      }

      const nextProfile = {
        id: updated.id,
        firstName: updated.first_name || "",
        lastName: updated.last_name || "",
        mobile: updated.mobile || "",
        email: activeEmail,
        role: updated.role,
        createdAt: updated.created_at,
        updatedAt: updated.updated_at,
        lastSignIn: user.last_sign_in_at,
        emailVerified: Boolean(user.email_confirmed_at),
      };

      setProfile(nextProfile);
      setProfileForm({
        firstName: nextProfile.firstName,
        lastName: nextProfile.lastName,
        mobile: nextProfile.mobile,
        email: nextProfile.email,
      });

      setEditing(false);

      setSuccess(
        email !== (user.email || "").toLowerCase()
          ? "Profile saved. Check your email inbox for any required confirmation."
          : "Administrator profile updated successfully."
      );
    } catch (err) {
      console.error("Settings save error:", err);
      setError(err.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  function handlePasswordInput(event) {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function changePassword(event) {
    event.preventDefault();

    if (changingPassword) return;

    const newPassword = passwordForm.newPassword;
    const confirmPassword = passwordForm.confirmPassword;

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword.length > 72) {
      setError("Password cannot exceed 72 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    if (passwordStrength.score < 3) {
      setError("Please choose a stronger password.");
      return;
    }

    setChangingPassword(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please sign in again.");

      const { error: passwordError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (passwordError) throw passwordError;

      setPasswordForm(emptyPassword);
      setShowPassword(false);
      setShowConfirmPassword(false);

      setSuccess("Your password has been changed successfully.");
    } catch (err) {
      console.error("Password update error:", err);
      setError(err.message || "Unable to change password.");
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="settings-loading">
        <RefreshCw className="spin" size={22} />
        <span>Loading settings...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="settings-page">
        <div className="settings-alert settings-alert-error">
          <AlertCircle size={18} />
          <span>{error || "Unable to load administrator profile."}</span>
          <button type="button" onClick={loadProfile}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <header className="settings-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Settings</h1>
          <p>Manage your administrator account and security.</p>
        </div>

        <button
          type="button"
          className="settings-refresh"
          onClick={loadProfile}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="settings-alert settings-alert-error" role="alert">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {success && (
        <div className="settings-alert settings-alert-success" role="status">
          <CheckCircle2 size={17} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            <X size={15} />
          </button>
        </div>
      )}

      <section className="settings-profile-banner">
        <div className="settings-avatar">{initials || "A"}</div>

        <div className="settings-banner-info">
          <span className="settings-small-label">ADMINISTRATOR ACCOUNT</span>
          <h2>{displayName}</h2>
          <p>{profile.email}</p>

          <div className="settings-account-tags">
            <span>
              <ShieldCheck size={13} />
              Administrator
            </span>

            <span className={profile.emailVerified ? "verified" : ""}>
              <span className="settings-status-dot" />
              {profile.emailVerified ? "Email verified" : "Email not verified"}
            </span>
          </div>
        </div>

        {!editing && (
          <button
            type="button"
            className="settings-primary-button"
            onClick={startEditing}
          >
            <Pencil size={15} />
            Edit profile
          </button>
        )}
      </section>

      <div className="settings-content-grid">
        <div className="settings-main-column">
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-section-icon">
                <UserRound size={19} />
              </div>
              <div>
                <h2>Personal information</h2>
                <p>Update the details associated with your admin account.</p>
              </div>
            </div>

            <form onSubmit={saveProfile}>
              <div className="settings-form-grid">
                <label className="settings-field">
                  <span>First name</span>
                  <input
                    name="firstName"
                    value={profileForm.firstName}
                    onChange={handleProfileChange}
                    disabled={!editing || saving}
                    placeholder="First name"
                  />
                </label>

                <label className="settings-field">
                  <span>Last name</span>
                  <input
                    name="lastName"
                    value={profileForm.lastName}
                    onChange={handleProfileChange}
                    disabled={!editing || saving}
                    placeholder="Last name"
                  />
                </label>

                <label className="settings-field">
                  <span>Email address</span>
                  <div className="settings-input-icon">
                    <Mail size={16} />
                    <input
                      type="email"
                      name="email"
                      value={profileForm.email}
                      onChange={handleProfileChange}
                      disabled={!editing || saving}
                      placeholder="admin@example.com"
                    />
                  </div>
                  {editing && (
                    <small>Email changes may require confirmation.</small>
                  )}
                </label>

                <label className="settings-field">
                  <span>Mobile number</span>
                  <div className="settings-input-icon">
                    <Phone size={16} />
                    <input
                      name="mobile"
                      value={profileForm.mobile}
                      onChange={handleProfileChange}
                      disabled={!editing || saving}
                      placeholder="Enter mobile number"
                    />
                  </div>
                </label>
              </div>

              {editing && (
                <div className="settings-form-actions">
                  <button
                    type="button"
                    className="settings-secondary-button"
                    onClick={cancelEditing}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="settings-primary-button"
                    disabled={saving}
                  >
                    <Save size={15} />
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              )}
            </form>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-section-icon">
                <LockKeyhole size={19} />
              </div>
              <div>
                <h2>Change password</h2>
                <p>Keep your administrator account secure.</p>
              </div>
            </div>

            <form onSubmit={changePassword}>
              <div className="settings-form-grid">
                <label className="settings-field">
                  <span>New password</span>
                  <div className="settings-input-icon password-input">
                    <LockKeyhole size={16} />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordInput}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <label className="settings-field">
                  <span>Confirm new password</span>
                  <div className="settings-input-icon password-input">
                    <LockKeyhole size={16} />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordInput}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </label>
              </div>

              <div className="settings-password-strength">
                <div className="settings-strength-top">
                  <span>Password strength</span>
                  <strong>{passwordStrength.label}</strong>
                </div>

                <div className="settings-strength-bars">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <span
                      key={step}
                      className={
                        step <= passwordStrength.score ? "active" : ""
                      }
                    />
                  ))}
                </div>

                <small>
                  Use at least 8 characters with a mix of letters, numbers and
                  symbols.
                </small>
              </div>

              <div className="settings-form-actions">
                <button
                  type="submit"
                  className="settings-primary-button"
                  disabled={changingPassword}
                >
                  <ShieldCheck size={15} />
                  {changingPassword ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </section>
        </div>

        <aside className="settings-side-column">
          <section className="settings-card settings-store-card">
            <div className="settings-card-heading">
              <div className="settings-section-icon">
                <Store size={19} />
              </div>
              <div>
                <h2>Store identity</h2>
                <p>Your administration workspace.</p>
              </div>
            </div>

            <div className="settings-store-brand">
              <div className="settings-store-mark">S</div>
              <div>
                <strong>SAI SATVIK DAIRY</strong>
                <span>Administration Portal</span>
              </div>
            </div>

            <div className="settings-store-note">
              <ShieldCheck size={17} />
              <p>
                Store identity is currently displayed from the portal
                configuration. Editable store contact and delivery settings
                will need a dedicated store-settings record.
              </p>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-section-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <h2>Account information</h2>
                <p>Administrator account details.</p>
              </div>
            </div>

            <div className="settings-info-list">
              <div>
                <span>Account role</span>
                <strong>Administrator</strong>
              </div>

              <div>
                <span>Account created</span>
                <strong>
                  <CalendarDays size={14} />
                  {formatDate(profile.createdAt)}
                </strong>
              </div>

              <div>
                <span>Last sign-in</span>
                <strong>
                  <Clock3 size={14} />
                  {formatDate(profile.lastSignIn)}
                </strong>
              </div>

              <div>
                <span>Profile updated</span>
                <strong>{formatDate(profile.updatedAt)}</strong>
              </div>
            </div>
          </section>

          <div className="settings-security-note">
            <ShieldCheck size={18} />
            <div>
              <strong>Account security</strong>
              <p>
                Your administrator permissions are verified against your
                account role. This page does not provide controls to change
                administrator privileges.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
