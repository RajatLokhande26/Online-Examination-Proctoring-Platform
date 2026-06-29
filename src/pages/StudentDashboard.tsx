import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { BookOpen, Calendar, Award, AlertTriangle, ShieldCheck, Play, CheckCircle, ChevronRight, User, GraduationCap } from "lucide-react";
import { Exam } from "../types";

interface StudentDashboardProps {
  onNavigate: (page: string, id?: string) => void;
}

export default function StudentDashboard({ onNavigate }: StudentDashboardProps) {
  const { user, fetchWithAuth } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const examsData = await fetchWithAuth("/api/exams");
        setExams(examsData);

        const dashboardData = await fetchWithAuth("/api/student/dashboard");
        setStats(dashboardData.stats);
        setHistory(dashboardData.examHistory || []);
      } catch (err) {
        console.error("Failed to load student dashboard stats", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredExams = exams.filter((e) =>
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.description && e.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Assembling student metrics...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 font-sans">
      {/* Greetings section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-3xl text-white shadow-xl">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-display font-extrabold flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-400" /> Welcome back, {user?.name}!
          </h1>
          <p className="text-xs text-slate-300">
            School ID: <span className="font-mono text-indigo-300">{user?.id}</span> • Email Verified: {user?.emailVerified ? "Yes" : "No"}
          </p>
        </div>
        <div className="text-right text-xs text-slate-300">
          Current Date: <span className="font-mono text-indigo-300">June 29, 2026</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wide uppercase">TOTAL EXAMS</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{exams.length}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wide uppercase">PASSED EXAMS</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.passed || 0}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wide uppercase">PASS RATE</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.passPercentage || 0}%</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-red-50 text-red-600 p-3 rounded-xl">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wide uppercase">FLAGGED ANOMALIES</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.totalViolations || 0}</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Available Exams */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
              <Calendar className="w-5 h-5 text-indigo-600" /> Active & Upcoming Examination Schedules
            </h2>
            <input
              type="text"
              placeholder="Search active schedules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs w-full sm:w-60 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          {filteredExams.length === 0 ? (
            <div className="bg-white border border-slate-200 p-10 rounded-2xl text-center space-y-2">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No active examinations matching filter</p>
              <p className="text-xs text-slate-400">All scheduled sessions have either finished or are disabled by administrators.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredExams.map((exam) => (
                <div
                  key={exam.id}
                  className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between border-l-4 border-l-indigo-600"
                >
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-display font-bold text-slate-900 text-sm leading-snug">
                        {exam.title}
                      </h3>
                      {exam.completed ? (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 shrink-0">
                          Completed
                        </span>
                      ) : (
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-100 shrink-0">
                          Active Schedule
                        </span>
                      )}
                    </div>

                    <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">
                      {exam.description || "No description provided for this online academic evaluation assessment."}
                    </p>

                    <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-500 font-mono border-t border-slate-50 pt-2.5">
                      <div>
                        <span className="block text-slate-400">DURATION</span>
                        <span className="text-slate-800 font-bold">{exam.durationMinutes} min</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">QUESTIONS</span>
                        <span className="text-slate-800 font-bold">{exam.questionsCount || 0} MCQs</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">PASS SCORE</span>
                        <span className="text-slate-800 font-bold">{exam.passingMarks} marks</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-auto">
                    {exam.completed ? (
                      <button
                        onClick={() => onNavigate("results")}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        See Marks Sheet <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onNavigate("take-exam", exam.id)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-sm shadow-indigo-500/10"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Enter Testing Room
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Column: Exam History Ledger & Rankings */}
        <div className="space-y-5">
          <h2 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
            <Award className="w-5 h-5 text-indigo-600" /> Finished Exams & Rank Ledger
          </h2>

          {history.length === 0 ? (
            <div className="bg-white border border-slate-200 p-8 rounded-2xl text-center space-y-2">
              <Award className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-600">No grading ledger history</p>
              <p className="text-[11px] text-slate-400">Submit an exam session above. Results and global ranks compile instantly.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden divide-y divide-slate-100">
              {history.map((hist) => (
                <div
                  key={hist.resultId}
                  onClick={() => onNavigate("results")}
                  className="p-4 hover:bg-slate-50/50 transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-display font-bold text-slate-900 text-xs truncate">
                      {hist.examTitle}
                    </p>
                    <span
                      className={`text-[9px] font-bold font-mono uppercase tracking-wide px-2 py-0.5 rounded-full border shrink-0 ${
                        hist.status === "PASS"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : "bg-red-50 text-red-700 border-red-100"
                      }`}
                    >
                      {hist.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <div>
                      Score: <span className="text-slate-800 font-bold">{hist.obtainedMarks}/{hist.totalMarks}</span> ({hist.percentage}%)
                    </div>
                    {hist.rank && (
                      <div className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">
                        Rank #{hist.rank}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
