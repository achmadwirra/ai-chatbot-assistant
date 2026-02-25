"use client";

import React, { useState, useEffect } from "react";
import { X, User, Shield, Bell, Loader2, Save } from "lucide-react";
import { axiosInstance } from "@/lib/axios";
import { useToast } from "@/components/ui/Toast";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "notifications">("profile");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      fetchProfile();
    }
  }, [isOpen]);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get("/user/me");
      setProfile(response.data.user);
      setName(response.data.user.name || "");
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      toast("Failed to load profile settings", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await axiosInstance.patch("/user/settings", { name });
      toast("Profile updated successfully", "success");
      await axiosInstance.patch("/auth/profile", { name });
      toast("Profile updated successfully", "success");
      if (profile) {
        setProfile({ ...profile, name });
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast("Failed to update profile", "error");
    } finally {
      setIsSaving(false);
    }
  };
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast("Passwords do not match", "error");
    }
    setIsSavingPassword(true);
    try {
      await axiosInstance.patch("/user/settings", { currentPassword, newPassword });
      toast("Password updated successfully", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Failed to update password:", error);
      toast("Failed to update password", "error");
    } finally {
      setIsSavingPassword(false);
    }
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[600px] max-h-[90vh] animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-neutral-50 border-r border-neutral-100 p-6 flex flex-col gap-2">
          <h2 className="text-xl font-bold text-neutral-900 mb-6 px-2">Settings</h2>
          
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
              activeTab === "profile" 
                ? "bg-neutral-900 text-white shadow-lg shadow-neutral-200" 
                : "text-neutral-500 hover:bg-neutral-200/50"
            }`}
          >
            <User size={18} />
            <span>Profile</span>
          </button>
          
          <button
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
              activeTab === "security" 
                ? "bg-neutral-900 text-white shadow-lg shadow-neutral-200" 
                : "text-neutral-500 hover:bg-neutral-200/50"
            }`}
          >
            <Shield size={18} />
            <span>Security</span>
          </button>
          
          <button
            onClick={() => setActiveTab("notifications")}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
              activeTab === "notifications" 
                ? "bg-neutral-900 text-white shadow-lg shadow-neutral-200" 
                : "text-neutral-500 hover:bg-neutral-200/50"
            }`}
          >
            <Bell size={18} />
            <span>Notifications</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          <div className="p-4 flex justify-end">
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-8 pb-8 pt-2">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-neutral-400 gap-3">
                <Loader2 size={32} className="animate-spin text-neutral-900" />
                <p className="text-sm font-medium">Loading your settings...</p>
              </div>
            ) : (
              <div className="max-w-md mx-auto md:mx-0">
                {activeTab === "profile" && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-bold text-neutral-900 mb-1">Profile Information</h3>
                      <p className="text-sm text-neutral-500">Update your personal details and how others see you.</p>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-neutral-700 ml-1">Full Name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
                          placeholder="Your name"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-neutral-700 ml-1">Email Address</label>
                        <input
                          type="email"
                          value={profile?.email || ""}
                          disabled
                          className="w-full bg-neutral-100 border border-neutral-200 rounded-2xl px-4 py-3 text-sm text-neutral-500 cursor-not-allowed"
                        />
                        <p className="text-[11px] text-neutral-400 ml-1">Email cannot be changed yet.</p>
                      </div>

                      <div className="pt-4">
                        <button
                          type="submit"
                          disabled={isSaving || name === profile?.name}
                          className="flex items-center justify-center gap-2 bg-neutral-900 text-white rounded-2xl px-6 py-3 text-sm font-bold hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-neutral-200 w-full sm:w-auto"
                        >
                          {isSaving ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              <span>Save Changes</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === "security" && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-bold text-neutral-900 mb-1">Security Settings</h3>
                      <p className="text-sm text-neutral-500">Manage your password and account security.</p>
                    </div>
                    <form onSubmit={handleUpdatePassword} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-neutral-700 ml-1">Current Password</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
                          placeholder="••••••••"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-neutral-700 ml-1">New Password</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
                          placeholder="••••••••"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-neutral-700 ml-1">Confirm New Password</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
                          placeholder="••••••••"
                          required
                        />
                      </div>
                      <div className="pt-4">
                        <button
                          type="submit"
                          disabled={isSavingPassword || !currentPassword || !newPassword || !confirmPassword}
                          className="flex items-center justify-center gap-2 bg-neutral-900 text-white rounded-2xl px-6 py-3 text-sm font-bold hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-neutral-200 w-full sm:w-auto"
                        >
                          {isSavingPassword ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            <>
                              <Save size={16} />
                              <span>Update Password</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {activeTab === "notifications" && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-bold text-neutral-900 mb-1">Notification Preferences</h3>
                      <p className="text-sm text-neutral-500">Choose what you want to be notified about.</p>
                    </div>
                    <div className="p-12 border-2 border-dashed border-neutral-100 rounded-3xl flex flex-col items-center justify-center text-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400">
                        <Bell size={24} />
                      </div>
                      <p className="text-sm text-neutral-500 font-medium">Notification settings are coming soon.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
