import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  Users,
  BookOpen,
  Calendar,
  AlertTriangle,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle,
  FileText,
  Clock,
  ShieldAlert,
  Upload,
  Play,
  Settings,
  Grid,
  TrendingUp,
  XCircle,
  FolderOpen,
  Award
} from "lucide-react";
import { Exam, User, Question } from "../types";

interface AdminDashboardProps {
  onNavigate: (page: string, id?: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { fetchWithAuth, user } = useAuth();
  
  // Dashboard overall stats
  const [stats, setStats] = useState<any>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / Form States
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);

  // Exam Form
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examTitle, setExamTitle] = useState("");
  const [examDesc, setExamDesc] = useState("");
  const [examDuration, setExamDuration] = useState(10);
  const [examPassing, setExamPassing] = useState(6);
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");
  const [examEnabled, setExamEnabled] = useState(true);

  // Question Form
  const [selectedExamId, setSelectedExamId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpt, setCorrectOpt] = useState<"A" | "B" | "C" | "D">("A");
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">("MEDIUM");
  const [subjectId, setSubjectId] = useState("sub-1"); // computer science
  const [marks, setMarks] = useState(2);

  // CSV paste string
  const [csvRawText, setCsvRawText] = useState("");

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const loadAllAdminData = async () => {
    try {
      const data = await fetchWithAuth("/api/admin/dashboard");
      setStats(data.stats);
      setRecentLogs(data.recentLogs || []);

      const examsList = await fetchWithAuth("/api/exams");
      setExams(examsList);

      const studentsList = await fetchWithAuth("/api/students");
      setStudents(studentsList);
    } catch (err) {
      console.error("Failed to load admin stats", err);
    } finally {
      setLoading(false);
    }
  };

  // Create or Update Exam
  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: examTitle,
        description: examDesc,
        durationMinutes: Number(examDuration),
        passingMarks: Number(examPassing),
        startTime: examStart || new Date().toISOString(),
        endTime: examEnd || new Date(Date.now() + 86400000).toISOString(),
        isEnabled: examEnabled,
      };

      if (editingExamId) {
        await fetchWithAuth(`/api/exams/${editingExamId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await fetchWithAuth("/api/exams", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setIsExamModalOpen(false);
      resetExamForm();
      loadAllAdminData();
    } catch (err) {
      alert("Failed to save exam coordinates.");
    }
  };

  const handleEditExamClick = (exam: Exam) => {
    setEditingExamId(exam.id);
    setExamTitle(exam.title);
    setExamDesc(exam.description || "");
    setExamDuration(exam.durationMinutes);
    setExamPassing(exam.passingMarks);
    setExamStart(new Date(exam.startTime).toISOString().substring(0, 16));
    setExamEnd(new Date(exam.endTime).toISOString().substring(0, 16));
    setExamEnabled(exam.isEnabled);
    setIsExamModalOpen(true);
  };

  const handleDeleteExam = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this exam and all its questions/answers/results permanently?")) {
      try {
        await fetchWithAuth(`/api/exams/${id}`, { method: "DELETE" });
        loadAllAdminData();
      } catch (e) {
        alert("Deletion failed.");
      }
    }
  };

  const resetExamForm = () => {
    setEditingExamId(null);
    setExamTitle("");
    setExamDesc("");
    setExamDuration(10);
    setExamPassing(6);
    setExamStart("");
    setExamEnd("");
    setExamEnabled(true);
  };

  // Add MCQ Question
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExamId) {
      alert("Please select a target exam session.");
      return;
    }

    try {
      await fetchWithAuth("/api/questions", {
        method: "POST",
        body: JSON.stringify({
          examId: selectedExamId,
          questionText,
          optionA: optA,
          optionB: optB,
          optionC: optC,
          optionD: optD,
          correctOption: correctOpt,
          difficulty,
          subjectId,
          marks,
        }),
      });

      setIsQuestionModalOpen(false);
      resetQuestionForm();
      loadAllAdminData();
    } catch (err) {
      alert("Failed to save MCQ question.");
    }
  };

  const resetQuestionForm = () => {
    setQuestionText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setCorrectOpt("A");
    setDifficulty("MEDIUM");
    setMarks(2);
  };

  // Process pasted CSV string
  const handleImportCsv = async () => {
    if (!selectedExamId) {
      alert("Please select a target exam session.");
      return;
    }

    if (!csvRawText.trim()) {
      alert("Please paste valid CSV lines.");
      return;
    }

    try {
      // Simple custom CSV line parser
      const lines = csvRawText.split("\n");
      const questionsToImport: any[] = [];

      lines.forEach((line) => {
        const parts = line.split(",").map((p) => p.trim());
        // Require at least: Question, OptionA, OptionB, OptionC, OptionD, CorrectOption
        if (parts.length >= 6) {
          questionsToImport.push({
            questionText: parts[0],
            optionA: parts[1],
            optionB: parts[2],
            optionC: parts[3],
            optionD: parts[4],
            correctOption: parts[5].toUpperCase(),
            difficulty: parts[6] ? parts[6].toUpperCase() : "MEDIUM",
            marks: parts[7] ? Number(parts[7]) : 2,
            subjectId: "sub-1",
          });
        }
      });

      if (questionsToImport.length === 0) {
        alert("No valid CSV rows parsed. Check schema headers and format.");
        return;
      }

      await fetchWithAuth("/api/questions/import-csv", {
        method: "POST",
        body: JSON.stringify({
          examId: selectedExamId,
          questions: questionsToImport,
        }),
      });

      setIsCsvModalOpen(false);
      setCsvRawText("");
      loadAllAdminData();
      alert(`Imported ${questionsToImport.length} questions successfully!`);
    } catch (e) {
      alert("CSV parse/import failed.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Assembling institution admin ledger...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 font-sans">
      {/* Greeting block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-7 h-7 text-indigo-600" /> Administrative Command Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure examination matrices, import question banks, review security logs, and verify student compliance metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("analytics")}
            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors border border-indigo-100"
          >
            <TrendingUp className="w-4 h-4" /> Live AI Analytics Dashboard
          </button>

          <button
            onClick={() => {
              resetExamForm();
              setIsExamModalOpen(true);
            }}
            className="bg-slate-950 hover:bg-slate-900 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
          >
            <Plus className="w-4 h-4" /> Schedule New Exam
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 tracking-wide uppercase">TOTAL STUDENTS</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.totalStudents || 0}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 tracking-wide uppercase">EXAMS CREATED</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.totalExams || 0}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 tracking-wide uppercase">AVG COMPLIANCE RATE</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.passPercentage || 0}%</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="bg-red-50 text-red-600 p-3 rounded-xl">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 tracking-wide uppercase">CRITICAL INCIDENTS</span>
            <span className="text-xl font-bold text-slate-900 font-mono">{stats?.totalViolations || 0}</span>
          </div>
        </div>
      </div>

      {/* Main Panel Content split into 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Spans): Exam Schedules and Registered student matrices */}
        <div className="lg:col-span-2 space-y-8">
          {/* Section: Exam Schedule management */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-md font-display font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
                <Calendar className="w-4.5 h-4.5 text-indigo-600" /> Active Scholastic Assessment Blueprints
              </h2>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden divide-y divide-slate-100">
              {exams.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">Zero Scheduled assessments</p>
                </div>
              ) : (
                exams.map((exam) => (
                  <div key={exam.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/30 transition-all">
                    <div className="space-y-1 truncate max-w-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {exam.title}
                        </span>
                        <span className={`text-[9px] font-bold font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          exam.isEnabled ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
                        }`}>
                          {exam.isEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate leading-snug">
                        {exam.description || "No description loaded."}
                      </p>
                      <div className="flex items-center gap-2.5 text-[10px] text-slate-400 font-mono">
                        <span>Duration: {exam.durationMinutes}m</span>
                        <span>•</span>
                        <span>Questions: {exam.questionsCount || 0} MCQs</span>
                        <span>•</span>
                        <span>Pass: {exam.passingMarks} Marks</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedExamId(exam.id);
                          setIsQuestionModalOpen(true);
                        }}
                        className="bg-indigo-55 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg border border-indigo-100 cursor-pointer"
                      >
                        + MCQ
                      </button>

                      <button
                        onClick={() => {
                          setSelectedExamId(exam.id);
                          setIsCsvModalOpen(true);
                        }}
                        className="bg-indigo-55 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2.5 py-1.5 rounded-lg border border-indigo-100 cursor-pointer flex items-center gap-1"
                      >
                        <Upload className="w-3.5 h-3.5" /> CSV
                      </button>

                      <button
                        onClick={() => handleEditExamClick(exam)}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg cursor-pointer"
                        title="Edit assessment details"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteExam(exam.id)}
                        className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg cursor-pointer"
                        title="Delete assessment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section: Student matriculation ledger */}
          <div className="space-y-4">
            <h2 className="text-md font-display font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
              <Users className="w-4.5 h-4.5 text-indigo-600" /> Active Examinee Performance & Violations Log
            </h2>

            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden divide-y divide-slate-100">
              {students.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 font-mono">
                  Zero students enrolled. Have students register via portal landing.
                </div>
              ) : (
                students.map((student) => (
                  <div key={student.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="space-y-0.5 truncate">
                      <p className="font-bold text-xs text-slate-900 truncate">{student.name}</p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">{student.email}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-6 font-mono text-[10px] text-slate-500 text-right shrink-0">
                      <div>
                        <span className="block text-slate-400">EXAMS TAKEN</span>
                        <span className="text-slate-800 font-bold">{student.stats.totalExamsTaken}</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">AVG SCORE</span>
                        <span className="text-slate-800 font-bold">{student.stats.avgScorePercent}%</span>
                      </div>
                      <div>
                        <span className="block text-slate-400">ANOMALIES</span>
                        <span className={`font-bold ${student.stats.totalViolations > 3 ? "text-red-600 animate-pulse" : "text-slate-800"}`}>
                          {student.stats.totalViolations}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Span): Real-time security incident violations timeline */}
        <div className="space-y-4">
          <h2 className="text-md font-display font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
            <ShieldAlert className="w-4.5 h-4.5 text-indigo-600" /> Real-time Proctor Incident Violations Feed
          </h2>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-sm max-h-[500px] overflow-y-auto">
            {recentLogs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs font-mono leading-relaxed">
                ✔ Compliance radar clear.<br />All active examinees are currently aligned with browser lock instructions.
              </div>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="space-y-2 border-b border-slate-50 pb-3.5 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-0.5 truncate">
                      <span className="font-bold text-xs text-slate-900 block truncate">
                        {log.studentName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">
                        {log.examTitle}
                      </span>
                    </div>
                    <span className="bg-red-50 text-red-700 text-[9px] font-bold font-mono uppercase tracking-wide px-2 py-0.5 rounded border border-red-100 shrink-0">
                      {log.violationType}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 font-mono leading-normal bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {log.details}
                  </p>

                  {/* Render Screenshot Base64 Image if captured! */}
                  {log.screenshotUrl && (
                    <div className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-video bg-black max-w-full">
                      <img
                        src={log.screenshotUrl}
                        alt="Proctor snapshot check"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">Captured Frame</span>
                      </div>
                    </div>
                  )}

                  <div className="text-[9px] text-slate-400 font-mono text-right">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* --- MODAL 1: SCHEDULE EXAM --- */}
      {isExamModalOpen && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200/60 p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <h3 className="text-md font-display font-extrabold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              {editingExamId ? "Update Scheduled Assessment Details" : "Schedule New Scholastic Assessment"}
            </h3>

            <form onSubmit={handleSaveExam} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Exam Title / Course ID</label>
                <input
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Cloud Computing Core Final Assessment"
                  className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Description (Instructions)</label>
                <textarea
                  value={examDesc}
                  onChange={(e) => setExamDesc(e.target.value)}
                  placeholder="Comprehensive test. Secure camera tracking will execute..."
                  className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 h-16"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Passing Threshold Marks</label>
                  <input
                    type="number"
                    value={examPassing}
                    onChange={(e) => setExamPassing(Number(e.target.value))}
                    className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Start Time</label>
                  <input
                    type="datetime-local"
                    value={examStart}
                    onChange={(e) => setExamStart(e.target.value)}
                    className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">End Time</label>
                  <input
                    type="datetime-local"
                    value={examEnd}
                    onChange={(e) => setExamEnd(e.target.value)}
                    className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
                <input
                  id="enabled-toggle"
                  type="checkbox"
                  checked={examEnabled}
                  onChange={(e) => setExamEnabled(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="enabled-toggle" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Activate schedule instantly (Make visible to students)
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer shadow-sm shadow-indigo-500/10"
                >
                  Save Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2: ADD QUESTION --- */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200/60 p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-md font-display font-extrabold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Add Academic MCQ Question
            </h3>

            <form onSubmit={handleSaveQuestion} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Question Text</label>
                <textarea
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Which virtualization method is used by Docker?"
                  className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Option A</label>
                  <input
                    type="text"
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="Hypervisor virtual machines"
                    className="block w-full px-3.5 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Option B</label>
                  <input
                    type="text"
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="OS-level virtualization (Containers)"
                    className="block w-full px-3.5 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Option C</label>
                  <input
                    type="text"
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    placeholder="Physical storage replication"
                    className="block w-full px-3.5 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Option D</label>
                  <input
                    type="text"
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    placeholder="CPU emulation threads"
                    className="block w-full px-3.5 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Correct Option</label>
                  <select
                    value={correctOpt}
                    onChange={(e) => setCorrectOpt(e.target.value as any)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="block w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Weight Marks</label>
                  <input
                    type="number"
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value))}
                    className="block w-full px-3 py-1 border border-slate-200 rounded-xl text-xs bg-slate-50/50"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsQuestionModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer shadow-sm shadow-indigo-500/10"
                >
                  Add MCQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 3: CSV IMPORT --- */}
      {isCsvModalOpen && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200/60 p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <h3 className="text-md font-display font-extrabold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
              Import Question Bank via CSV
            </h3>

            <div className="space-y-3.5 text-xs text-slate-500 leading-relaxed">
              <p>
                Paste your raw comma-separated values line by line using the template schema:
              </p>
              <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 font-mono text-[10px] text-indigo-700 overflow-x-auto whitespace-nowrap">
                Question, Option A, Option B, Option C, Option D, Correct Option (A/B/C/D), Difficulty (Easy/Medium/Hard), Marks
              </div>
              <p className="text-[10px] text-slate-400">
                Example: What is 2+2, 3, 4, 5, 6, B, EASY, 1
              </p>

              <textarea
                value={csvRawText}
                onChange={(e) => setCsvRawText(e.target.value)}
                placeholder="What is 2+2, 3, 4, 5, 6, B, EASY, 1&#10;What is 3*3, 6, 9, 12, 15, B, EASY, 1"
                className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:ring-2 h-36 font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => setIsCsvModalOpen(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportCsv}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer shadow-sm shadow-indigo-500/10"
              >
                Execute CSV Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
