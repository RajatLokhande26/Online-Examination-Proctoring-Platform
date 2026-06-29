import React, { useState } from "react";
import { ShieldCheck, Mail, ArrowRight, CheckCircle2, Lock, Key } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface ForgotPasswordPageProps {
  onNavigate: (page: string) => void;
}

export default function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const { fetchWithAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1); // 1 = enter email, 2 = enter OTP & new password
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to trigger password reset");

      setSuccess("Reset code generated! Please check your notifications drawer.");
      if (data.demoOtp) {
        setDemoCode(data.demoOtp);
      }
      setStep(2);
    } catch (err: any) {
      setError(err.message || "Failed to trigger password reset.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || !newPassword) {
      setError("Please fill in the OTP code and your new password.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otpCode, newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset password verification failed");

      setSuccess("Password updated successfully! Redirecting you to login...");
      setTimeout(() => {
        onNavigate("login");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Reset failed.");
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
          Reset portal account password
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          We will generate a sandbox OTP so you can recover your password instantly.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-100 border border-slate-200/50 rounded-3xl sm:px-10 space-y-4">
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

          {step === 1 ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-700">
                  Enter Account Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@proctor.com"
                    className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-2xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors bg-slate-50/50"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-2xl transition-all shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1.5 text-xs cursor-pointer"
              >
                {loading ? "Generating OTP..." : "Request Reset OTP"} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              {/* OTP Field */}
              <div className="space-y-1.5">
                <label htmlFor="reset-otp" className="block text-xs font-semibold text-slate-700">
                  Enter 6-Digit Code
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    id="reset-otp"
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-2xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors bg-slate-50/50"
                    required
                  />
                </div>
              </div>

              {/* New Password Field */}
              <div className="space-y-1.5">
                <label htmlFor="new-password" className="block text-xs font-semibold text-slate-700">
                  Enter New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-2xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors bg-slate-50/50"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-2xl transition-all shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1.5 text-xs cursor-pointer"
              >
                {loading ? "Updating password..." : "Complete Reset & Login"} <ArrowRight className="w-4 h-4" />
              </button>

              {/* Demo reset OTP display */}
              {demoCode && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-3.5 text-left text-xs space-y-1 mt-4">
                  <span className="font-semibold text-indigo-900 font-display flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" /> SECURE EXTRACTED RESET OTP
                  </span>
                  <p className="text-slate-600 text-[11px]">
                    The mock database generated a password reset code. Use the code below to complete recovery instantly:
                  </p>
                  <div className="flex items-center gap-3 pt-1.5">
                    <span className="font-mono text-base font-bold tracking-widest text-indigo-700 bg-white px-3 py-1 rounded-lg border border-indigo-200">
                      {demoCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpCode(demoCode)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                    >
                      Autofill OTP
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}

          <div className="text-center pt-2">
            <button
              onClick={() => onNavigate("login")}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
            >
              Back to login portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
