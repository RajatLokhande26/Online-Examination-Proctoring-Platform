import React, { useState } from "react";
import { ShieldCheck, User, Moon, Sun, Sliders, VolumeX, ShieldCheck as CheckIcon, AlertCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function SettingsPage() {
  const { user, updateProfileState, fetchWithAuth } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [theme, setTheme] = useState("light");
  const [noiseThreshold, setNoiseThreshold] = useState(65);
  const [cameraQuality, setCameraQuality] = useState("720p");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const data = await fetchWithAuth("/api/auth/update-profile", {
        method: "PUT",
        body: JSON.stringify({ name, email }),
      });
      updateProfileState(data.user);
      setMessage("Profile settings updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 font-sans space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Sliders className="w-7 h-7 text-indigo-600" /> Platform Configurations & Profile
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Customize your testing environment parameters, thresholds, and manage your account details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Account Details */}
        <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm space-y-5">
          <h2 className="text-md font-display font-bold text-slate-900 border-b border-slate-150 pb-2">
            User Account Settings
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            {message && (
              <div className="bg-emerald-50 text-emerald-700 text-xs p-3.5 rounded-xl border border-emerald-100 flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-emerald-500" />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-700 text-xs p-3.5 rounded-xl border border-red-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Account Role (Unmodifiable)</label>
                <input
                  type="text"
                  value={user?.role}
                  className="block w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-100 text-slate-500 cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 px-4 rounded-xl shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "Updating account..." : "Save Profile Modifications"}
            </button>
          </form>
        </div>

        {/* Right Column: Platform Configuration parameters */}
        <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm space-y-5">
          <h2 className="text-md font-display font-bold text-slate-900 border-b border-slate-150 pb-2">
            Proctor Settings
          </h2>

          <div className="space-y-4">
            {/* Visual theme selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Visual UI Mode</label>
              <button
                onClick={toggleTheme}
                className="w-full flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-xs transition-colors cursor-pointer text-slate-700 font-medium"
              >
                <span className="flex items-center gap-2">
                  {theme === "light" ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                  Theme Mode: <span className="capitalize font-bold">{theme}</span>
                </span>
                <span className="text-[10px] text-slate-400">Click to switch</span>
              </button>
            </div>

            {/* Noise threshold */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1"><VolumeX className="w-4 h-4 text-indigo-500" /> Noise Threshold</span>
                <span>{noiseThreshold}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="90"
                value={noiseThreshold}
                onChange={(e) => setNoiseThreshold(Number(e.target.value))}
                className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                Mic decibels above this value during exams will trigger an automated proctor log alert.
              </p>
            </div>

            {/* Video Resolution simulated */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">AI Resolution Mode</label>
              <select
                value={cameraQuality}
                onChange={(e) => setCameraQuality(e.target.value)}
                className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
              >
                <option value="360p">Low Bandwidth (360p)</option>
                <option value="720p">Standard (720p HD)</option>
                <option value="1080p">High Definition (1080p FHD)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
