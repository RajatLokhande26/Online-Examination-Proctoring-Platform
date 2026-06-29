import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { ShieldCheck, Mail, ArrowRight, CheckCircle2, Lock } from "lucide-react";

interface VerifyOtpPageProps {
  onNavigate: (page: string) => void;
}

export default function VerifyOtpPage({ onNavigate }: VerifyOtpPageProps) {
  const { user, fetchWithAuth, refreshNotifications, notifications, updateProfileState } = useAuth();
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Look in notifications to extract the newly sent OTP for easy copy/paste!
  useEffect(() => {
    refreshNotifications();
  }, []);

  useEffect(() => {
    // Attempt to extract OTP from notifications for demonstration convenience!
    const otpNotif = notifications.find((n) => n.title.includes("Verification") || n.title.includes("OTP"));
    if (otpNotif) {
      const match = otpNotif.message.match(/\d{6}/);
      if (match) {
        setDemoCode(match[0]);
      }
    }
  }, [notifications]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode) {
      setError("Please enter the 6-digit code.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const email = user?.email || "";
      const res = await fetchWithAuth("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otpCode }),
      });

      setSuccess(res.message);
      if (user) {
        updateProfileState({ ...user, emailVerified: true });
      }

      setTimeout(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
          onNavigate("admin-dashboard");
        } else {
          onNavigate("student-dashboard");
        }
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Failed to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-slate-900">
            ProctorGuard AI
          </span>
        </div>
        <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">
          Verify sandbox email profile
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          A security code was sent to your notifications tab and profile email ({user?.email}).
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-100 border border-slate-200/50 rounded-3xl sm:px-10 space-y-5">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-700 text-xs p-3.5 rounded-xl border border-red-100 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 text-emerald-700 text-xs p-3.5 rounded-xl border border-emerald-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* OTP Input */}
            <div className="space-y-1.5 text-center">
              <label htmlFor="otp" className="block text-xs font-semibold text-slate-700">
                Enter 6-Digit Secure OTP
              </label>
              <input
                id="otp"
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="block w-40 mx-auto tracking-[0.5em] text-center text-lg font-mono py-3 border border-slate-200 rounded-2xl placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors bg-slate-50/50"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-4 rounded-2xl transition-all shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1.5 text-xs cursor-pointer disabled:opacity-50"
              >
                {loading ? "Authenticating security code..." : "Complete Email Verification"}{" "}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Quick Sandbox OTP Code reveal */}
          {demoCode && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-3.5 text-left text-xs space-y-1">
              <span className="font-semibold text-indigo-900 font-display flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" /> SECURE EXTRACTED DEMO OTP
              </span>
              <p className="text-slate-600 text-[11px]">
                The mock database has triggered an email verification log. Use the code below to complete profile verification:
              </p>
              <div className="flex items-center gap-3 pt-1.5">
                <span className="font-mono text-lg font-bold tracking-widest text-indigo-700 bg-white px-3 py-1 rounded-lg border border-indigo-200">
                  {demoCode}
                </span>
                <button
                  onClick={() => setOtpCode(demoCode)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                >
                  Autofill Code
                </button>
              </div>
            </div>
          )}

          <div className="text-center">
            <button
              onClick={() => onNavigate("login")}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              Sign out and go to login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
