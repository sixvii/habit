import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { useTheme } from "@/contexts/ThemeContext";
import { useHabits } from "@/contexts/HabitContext";
import BottomNav from "@/components/BottomNav";
import PasswordInput from "@/components/PasswordInput";
import { useAuth } from "@/contexts/AuthContext";

export default function Settings() {
  const { isDark, toggleTheme } = useTheme();
  const { habits, deleteHabit } = useHabits();
  const { user } = useAuth();

  // Password change state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwError("Please fill in all fields");
      return;
    }
    if (newPassword.length < 6) {
      setPwError("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match");
      return;
    }
    setPwLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?._id, oldPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.message || "Failed to change password");
      } else {
        setPwSuccess("Password changed successfully");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err: any) {
      setPwError("Network error");
    }
    setPwLoading(false);
  };

  const handleReset = async () => {
    if (confirm("Are you sure you want to reset all habits? This cannot be undone.")) {
      for (const h of habits) {
        await deleteHabit(h.id);
      }
    }
  };

  const handleExport = () => {
    const data = JSON.stringify(habits, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "habits-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const items = [
    {
      icon: isDark ? "mdi:weather-night" : "mdi:weather-sunny",
      label: isDark ? "Dark Mode" : "Light Mode",
      action: toggleTheme,
      toggle: true,
      toggled: isDark,
    },
    {
      icon: "mdi:bell-outline",
      label: "Notifications",
      action: () => {},
    },
    {
      icon: "mdi:download",
      label: "Export Data",
      action: handleExport,
    },
    {
      icon: "mdi:refresh",
      label: "Reset All Habits",
      action: handleReset,
      destructive: true,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <h1 className="text-3xl font-bold text-foreground mb-6">Settings</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {items.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className="flex flex-col items-start justify-between bg-secondary rounded-2xl p-6 h-full transition-all active:scale-[0.98] shadow-md hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-muted-foreground/30"
            >
              <div className="flex items-center gap-3 mb-4">
                <Icon
                  icon={item.icon}
                  width={32}
                  className={item.destructive ? "text-red-500" : "text-foreground"}
                />
                <span className={`text-lg font-semibold ${item.destructive ? "text-red-500" : "text-foreground"}`}>
                  {item.label}
                </span>
              </div>
              <div className="flex w-full items-center justify-between mt-auto">
                {item.toggle ? (
                  <div className={`w-12 h-7 rounded-full transition-all relative ${item.toggled ? "bg-foreground" : "bg-muted"}`}>
                    <div className={`w-5 h-5 rounded-full absolute top-1 transition-all ${item.toggled ? "right-1 bg-background" : "left-1 bg-muted-foreground"}`} />
                  </div>
                ) : (
                  <Icon icon="mdi:chevron-right" width={22} className="text-muted-foreground" />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Password Change Form */}
        <div className="bg-secondary rounded-2xl p-6 max-w-md mb-8 ml-0 md:ml-0 lg:ml-0">
          <h2 className="text-xl font-semibold mb-4 text-foreground">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <PasswordInput
              value={oldPassword}
              onChange={setOldPassword}
              placeholder="Current Password"
            />
            <PasswordInput
              value={newPassword}
              onChange={setNewPassword}
              placeholder="New Password"
            />
            <PasswordInput
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Confirm New Password"
            />
            {pwError && <p className="text-destructive text-sm text-center">{pwError}</p>}
            {pwSuccess && <p className="text-green-600 text-sm text-center">{pwSuccess}</p>}
            <button
              type="submit"
              disabled={pwLoading}
              className="w-full bg-foreground text-background font-semibold rounded-xl py-3.5 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {pwLoading ? "Changing..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
