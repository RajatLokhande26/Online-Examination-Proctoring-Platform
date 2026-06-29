import React from "react";
import { ShieldAlert, BookOpen, UserCheck, ShieldCheck, Eye, Sparkles, Terminal } from "lucide-react";

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header / Navigation bar inside layout */}
      <header className="bg-white border-b border-slate-100 py-4 px-6 sticky top-0 z-10 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-950">
              ProctorGuard AI
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate("login")}
              className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2 cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => onNavigate("register")}
              className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-500/10 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center space-y-8">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase border border-indigo-100/50">
          <Sparkles className="w-3.5 h-3.5" /> Next-Generation Secure Testing
        </div>

        <h1 className="text-4xl md:text-6xl font-display font-extrabold text-slate-950 max-w-4xl mx-auto leading-tight tracking-tight">
          Online Examinations, Safeguarded by <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">Advanced AI Proctoring</span>
        </h1>

        <p className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Create, take, and evaluate high-fidelity online assessments with state-of-the-art WebRTC media streaming, decibel analysis, window lock security, and automatic grading.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          <button
            onClick={() => onNavigate("register")}
            className="w-full sm:w-auto bg-slate-950 hover:bg-slate-900 text-white font-semibold px-8 py-4 rounded-2xl transition-all shadow-xl shadow-slate-950/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            Create Free Account
          </button>
          <button
            onClick={() => onNavigate("login")}
            className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold px-8 py-4 rounded-2xl transition-all cursor-pointer"
          >
            Sign In with Demo User
          </button>
        </div>

        {/* Demo Credentials Box */}
        <div className="max-w-xl mx-auto bg-indigo-950/5 p-4 rounded-2xl border border-indigo-900/10 mt-6 text-left space-y-2">
          <div className="flex items-center gap-2 text-indigo-900 font-semibold text-xs font-display">
            <Terminal className="w-4 h-4 text-indigo-600" /> INSTANT EVALUATION DEMO ACCOUNTS
          </div>
          <p className="text-xs text-slate-600">
            For testing and grading convenience, feel free to sign in instantly using our default preconfigured database sandbox users:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs font-mono">
            <div className="bg-white p-2.5 rounded-xl border border-slate-100">
              <span className="text-indigo-600 font-bold">PROFESSOR (ADMIN)</span>
              <div className="text-[11px] text-slate-500 mt-0.5">Email: admin@proctor.com</div>
              <div className="text-[11px] text-slate-500">Pass: admin123</div>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-100">
              <span className="text-indigo-600 font-bold">STUDENT</span>
              <div className="text-[11px] text-slate-500 mt-0.5">Email: student@proctor.com</div>
              <div className="text-[11px] text-slate-500">Pass: student123</div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="bg-slate-100 py-20 px-6 border-y border-slate-200/50">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-display font-extrabold text-slate-900">
              Engineered with Institutional Security
            </h2>
            <p className="text-slate-500 text-sm max-w-xl mx-auto">
              ProctorGuard leverages native browser security sandbox models to lock exams down and track activity in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Box 1: WebRTC Streaming */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-2xl w-fit">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900">
                Live AI Camera Proctoring
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Renders high-definition webcam feeds with face bounding boxes, tracking presence, multiple subjects, looking-away anomalies, and phone detections.
              </p>
            </div>

            {/* Box 2: Lock & Blur Monitoring */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="bg-red-50 text-red-600 p-3.5 rounded-2xl w-fit">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900">
                Sandbox Lock Restrictions
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Restricts copy-paste and right clicks, blocks developer console inspection, locks browser fullscreen mode, and instantly flags tab or window switching.
              </p>
            </div>

            {/* Box 3: Automated MCQ grading */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl w-fit">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900">
                Instant Automatic Grading
              </h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Compiles all MCQ answers instantly, computes precise marks, percentages, pass/fail thresholds, and updates global leaderboard ranking metrics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-center text-xs text-slate-400 border-t border-slate-100">
        <p>© 2026 ProctorGuard AI Platform. Engineered for next-gen secure examinations.</p>
      </footer>
    </div>
  );
}
