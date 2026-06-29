import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  TrendingUp,
  Award,
  AlertTriangle,
  ArrowLeft,
  Activity,
  CheckCircle,
  Eye,
  BookOpen
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from "recharts";

interface AnalyticsDashboardProps {
  onNavigate: (page: string) => void;
}

export default function AnalyticsDashboard({ onNavigate }: AnalyticsDashboardProps) {
  const { fetchWithAuth, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [subjectData, setSubjectData] = useState<any[]>([]);
  const [difficultyData, setDifficultyData] = useState<any[]>([]);
  const [violationData, setViolationData] = useState<any[]>([]);
  const [scoreDistData, setScoreDistData] = useState<any[]>([]);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        // Fetch or simulate real stats from database results
        const res = await fetchWithAuth("/api/admin/analytics");
        
        setSubjectData(res.subjectWiseAnalysis || []);
        setDifficultyData(res.difficultyAccuracy || []);
        setViolationData(res.violationTrends || []);
        setScoreDistData(res.scoreDistribution || []);
      } catch (err) {
        console.error("Failed to load analytics charts data", err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const COLORS = ["#4f46e5", "#818cf8", "#c7d2fe", "#a78bfa", "#f43f5e"];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Assembling live charting telemetry...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="w-7 h-7 text-indigo-600" /> Academic & Proctor Analytics Centre
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Analyze live data visualizations across courses, answer accuracy distributions, and security alert trends.
          </p>
        </div>

        <button
          onClick={() => onNavigate(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" ? "admin-dashboard" : "student-dashboard")}
          className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" /> Go back to dashboard
        </button>
      </div>

      {/* Grid of Charts: Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Subject Wise Performance */}
        <div className="bg-white border border-slate-200/60 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-50 pb-2">
            <BookOpen className="w-4 h-4 text-indigo-500" /> Subject-Wise Average Scoring Accuracies
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis unit="%" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="averageScore" name="Avg Score Accuracy" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400">
            Represents average computed marks percentages across separate subjects currently proctored.
          </p>
        </div>

        {/* Chart 2: Difficulty Wise Accuracy */}
        <div className="bg-white border border-slate-200/60 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-50 pb-2">
            <Award className="w-4 h-4 text-indigo-500" /> Difficulty Level Correctness Percentages
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={difficultyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="difficulty" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis unit="%" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="correctPercent" name="Correct Responses" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400">
            Analyzes the correctness ratio across Easy, Medium, and Hard categorizations.
          </p>
        </div>

        {/* Chart 3: Score Distribution Curve */}
        <div className="bg-white border border-slate-200/60 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-50 pb-2">
            <Activity className="w-4 h-4 text-indigo-500" /> Bell-Curve Student Score Distributions
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scoreDistData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="range" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="count" name="Examinees Scored" stroke="#818cf8" fill="#e0e7ff" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400">
            Shows bell-curve frequencies across academic result margins.
          </p>
        </div>

        {/* Chart 4: Proctor Violation Alert Trends */}
        <div className="bg-white border border-slate-200/60 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-50 pb-2">
            <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" /> Proctor Violation Alert Trends (Incidents timeline)
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={violationData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="violations" name="Security Alerts" stroke="#f43f5e" strokeWidth={2.5} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400">
            Monitors real-time compliance incidents like tab-switch logs and noise spikes over the daily timeline.
          </p>
        </div>

      </div>
    </div>
  );
}
