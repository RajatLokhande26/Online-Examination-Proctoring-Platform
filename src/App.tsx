import React, { useState, useEffect } from "react";
import { useAuth, AuthProvider } from "./contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TakeExam from "./pages/TakeExam";
import ResultPage from "./pages/ResultPage";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import SettingsPage from "./pages/SettingsPage";
import NotificationCenter from "./components/NotificationCenter";
import { ShieldCheck, LogOut, User, Sliders, LayoutDashboard, GraduationCap } from "lucide-react";

function AppContent() {
  const { user, logout, token } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>("landing");
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);

  // Auto route users on authentication state changes
  useEffect(() => {
    if (!token || !user) {
      if (currentPage !== "landing" && currentPage !== "login" && currentPage !== "register" && currentPage !== "forgot-password") {
        setCurrentPage("landing");
      }
    } else {
      if (!user.emailVerified) {
        setCurrentPage("verify-otp");
      } else if (currentPage === "landing" || currentPage === "login" || currentPage === "register" || currentPage === "verify-otp") {
        if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
          setCurrentPage("admin-dashboard");
        } else {
          setCurrentPage("student-dashboard");
        }
      }
    }
  }, [user, token]);

  const handleNavigate = (page: string, examId?: string) => {
    if (examId) {
      setSelectedExamId(examId);
    }
    setCurrentPage(page);
  };

  const handleLogout = () => {
    logout();
    setCurrentPage("landing");
  };

  // Check if we are on a login/landing or pre-flight screen that shouldn't show the standard header
  const showHeader =
    user &&
    token &&
    currentPage !== "landing" &&
    currentPage !== "login" &&
    currentPage !== "register" &&
    currentPage !== "verify-otp" &&
    currentPage !== "take-exam"; // Hide header during active proctored tests to enforce full space concentration

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col font-sans selection:bg-indigo-500/10 text-slate-800">
      {showHeader && (
        <header className="bg-white border-b border-slate-200/60 sticky top-0 z-40 backdrop-blur-md bg-white/95">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            {/* Logo area */}
            <div
              onClick={() => handleNavigate(user.role === "ADMIN" || user.role === "SUPER_ADMIN" ? "admin-dashboard" : "student-dashboard")}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/20">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <span className="font-display font-bold text-sm tracking-tight text-slate-900">
                ProctorGuard AI
              </span>
            </div>

            {/* Middle Nav Links */}
            <nav className="hidden md:flex items-center gap-6">
              <button
                onClick={() => handleNavigate(user.role === "ADMIN" || user.role === "SUPER_ADMIN" ? "admin-dashboard" : "student-dashboard")}
                className={`text-xs font-semibold flex items-center gap-1.5 cursor-pointer pb-0.5 border-b-2 transition-all ${
                  currentPage.includes("dashboard")
                    ? "border-indigo-600 text-indigo-700 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Workspace
              </button>

              <button
                onClick={() => handleNavigate("results")}
                className={`text-xs font-semibold flex items-center gap-1.5 cursor-pointer pb-0.5 border-b-2 transition-all ${
                  currentPage === "results"
                    ? "border-indigo-600 text-indigo-700 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Grades
              </button>

              <button
                onClick={() => handleNavigate("settings")}
                className={`text-xs font-semibold flex items-center gap-1.5 cursor-pointer pb-0.5 border-b-2 transition-all ${
                  currentPage === "settings"
                    ? "border-indigo-600 text-indigo-700 font-bold"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Configs
              </button>
            </nav>

            {/* Right Header Area */}
            <div className="flex items-center gap-4">
              {/* Notification Center */}
              <NotificationCenter />

              {/* Account Dropdown Details */}
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-100">
                <div className="text-right hidden sm:block">
                  <span className="block text-[11px] font-bold text-slate-900 leading-tight">
                    {user.name}
                  </span>
                  <span className="block text-[9px] text-indigo-600 font-bold uppercase font-mono">
                    {user.role}
                  </span>
                </div>

                <div className="bg-indigo-50 text-indigo-700 p-2 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                  title="Sign out of portal"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Dynamic View Layout */}
      <main className="flex-1">
        {currentPage === "landing" && <LandingPage onNavigate={handleNavigate} />}
        {currentPage === "login" && <LoginPage onNavigate={handleNavigate} />}
        {currentPage === "register" && <RegisterPage onNavigate={handleNavigate} />}
        {currentPage === "verify-otp" && <VerifyOtpPage onNavigate={handleNavigate} />}
        {currentPage === "forgot-password" && <ForgotPasswordPage onNavigate={handleNavigate} />}
        {currentPage === "student-dashboard" && <StudentDashboard onNavigate={handleNavigate} />}
        {currentPage === "admin-dashboard" && <AdminDashboard onNavigate={handleNavigate} />}
        {currentPage === "take-exam" && selectedExamId && (
          <TakeExam examId={selectedExamId} onNavigate={handleNavigate} />
        )}
        {currentPage === "results" && <ResultPage onNavigate={handleNavigate} />}
        {currentPage === "analytics" && <AnalyticsDashboard onNavigate={handleNavigate} />}
        {currentPage === "settings" && <SettingsPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
