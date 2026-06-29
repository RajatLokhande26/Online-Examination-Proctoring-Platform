import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { ShieldCheck, Mail, Lock, AlertCircle, ArrowRight, UserCheck } from "lucide-react";

interface LoginPageProps {
  onNavigate: (page: string) => void;
}

export default function LoginPage({ onNavigate }: LoginPageProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      login(data.token, data.refreshToken, data.user);
      onNavigate(data.user.role === "ADMIN" || data.user.role === "SUPER_ADMIN" ? "admin-dashboard" : "student-dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to fill and login with demo accounts instantly
  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    // Autofill trigger
    setError(null);
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div onClick={() => onNavigate("landing")} className="inline-flex items-center gap-2 mb-4 cursor-pointer">
          <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-slate-900">
            ProctorGuard AI
          </span>
        </div>
        <h2 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">
          Welcome back to the portal
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Enter your credentials or click a quick-access credential box below.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-100 border border-slate-200/50 rounded-3xl sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-700 text-xs p-3.5 rounded-xl border border-red-100 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Email field */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                School/Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@school.edu"
                  className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-2xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors bg-slate-50/50"
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                  Secure Password
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate("forgot-password")}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-10 pr-3.5 py-3 border border-slate-200 rounded-2xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors bg-slate-50/50"
                  required
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-4 rounded-2xl transition-all shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1.5 text-xs cursor-pointer disabled:opacity-50"
              >
                {loading ? "Authenticating session..." : "Verify Identity & Sign In"}{" "}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Divider line */}
          <div className="mt-6 flex items-center justify-between">
            <span className="w-full border-t border-slate-100"></span>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest px-3 bg-white">OR QUICK LOGIN</span>
            <span className="w-full border-t border-slate-100"></span>
          </div>

          {/* Quick Demo Access Panels */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              onClick={() => handleQuickLogin("admin@proctor.com", "admin123")}
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left p-3 rounded-2xl text-[11px] transition-colors flex flex-col justify-between cursor-pointer group"
            >
              <span className="font-bold text-slate-800 group-hover:text-indigo-600">PROFESSOR (ADMIN)</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Prof. Alex Admin</span>
              <span className="bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded text-[9px] mt-1.5 self-start">
                Click to load
              </span>
            </button>

            <button
              onClick={() => handleQuickLogin("student@proctor.com", "student123")}
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left p-3 rounded-2xl text-[11px] transition-colors flex flex-col justify-between cursor-pointer group"
            >
              <span className="font-bold text-slate-800 group-hover:text-indigo-600">TEST STUDENT</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Sam Student</span>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[9px] mt-1.5 self-start">
                Click to load
              </span>
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Need an account?{" "}
            <button
              onClick={() => onNavigate("register")}
              className="font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
