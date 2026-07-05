// pages/Profile.jsx
// -----------------------------------------------------------------------
// User Profile Management page: edit personal details and change
// password.
// -----------------------------------------------------------------------

import React, { useState } from "react";
import { Save, KeyRound, CheckCircle2 } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const AVATAR_COLORS = ["#0ea5e9", "#e8a532", "#dc2626", "#3fa66e", "#8b5cf6", "#dd6b20"];

const Profile = () => {
  const { user, updateLocalUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, designation: user.designation || "", phone: user.phone || "", avatarColor: user.avatarColor });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const { data } = await api.put("/auth/me", form);
      updateLocalUser(data.user);
      setProfileMsg("Profile updated successfully.");
    } catch (err) {
      setProfileMsg(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMsg("");
    try {
      await api.put("/auth/change-password", passwordForm);
      setPasswordMsg("Password changed successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setPasswordMsg(err.response?.data?.message || "Failed to change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardLayout title="User Profile">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-4xl">
        <div className="panel p-5">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">Profile Details</h3>

          <div className="flex items-center gap-3 mb-5">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-semibold text-white"
              style={{ backgroundColor: form.avatarColor }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, avatarColor: c })}
                  className={`h-6 w-6 rounded-full border-2 ${form.avatarColor === c ? "border-basalt-900 dark:border-white" : "border-transparent"}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Choose avatar color ${c}`}
                />
              ))}
            </div>
          </div>

          {profileMsg && (
            <p className="flex items-center gap-2 text-sm text-risk-low mb-3">
              <CheckCircle2 className="h-4 w-4" /> {profileMsg}
            </p>
          )}

          <form onSubmit={handleProfileSave} className="space-y-3">
            <div>
              <label className="label-text">Full Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Email (read-only)</label>
              <input disabled value={user.email} className="input-field opacity-60 cursor-not-allowed" />
            </div>
            <div>
              <label className="label-text">Designation</label>
              <input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary w-full !py-3 mt-2">
              <Save className="h-4 w-4" /> {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        <div className="panel p-5">
          <h3 className="font-display text-sm font-semibold text-basalt-900 dark:text-white mb-4">Change Password</h3>
          {passwordMsg && <p className="text-sm text-risk-low mb-3">{passwordMsg}</p>}
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="label-text">Current Password</label>
              <input required type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">New Password</label>
              <input required minLength={6} type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="input-field" />
            </div>
            <button type="submit" disabled={savingPassword} className="btn-secondary w-full !py-3 mt-2">
              <KeyRound className="h-4 w-4" /> {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-basalt-100 dark:border-basalt-800 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-basalt-500 dark:text-basalt-400 mb-1">Account Role</p>
            <p className="text-sm font-medium text-basalt-800 dark:text-basalt-100 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
