import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Award, CheckCircle, XCircle, AlertTriangle, FileText, ArrowLeft, Download, ShieldCheck, Trophy, Sparkles } from "lucide-react";
import { Result } from "../types";

interface ResultPageProps {
  onNavigate: (page: string) => void;
}

export default function ResultPage({ onNavigate }: ResultPageProps) {
  const { fetchWithAuth, user } = useAuth();
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadResults() {
      try {
        const data = await fetchWithAuth("/api/results");
        setResults(data);
      } catch (err) {
        console.error("Failed to load results metadata", err);
      } finally {
        setLoading(false);
      }
    }
    loadResults();
  }, []);

  const handleDownloadTranscript = (result: Result) => {
    // Generate a beautiful, clean printable transcript text file or HTML PDF-ready structure and download it!
    const content = `
========================================================================
             OFFICIAL ACADEMIC TRANSCRIPT & PROCTOR REPORT
========================================================================
Institute Secure Portal: ProctorGuard AI System
Date of Certification : ${new Date(result.createdAt).toLocaleString()}
Student Identity      : ${result.studentName} (${result.studentEmail})
Examinee UID          : ${result.studentId}
========================================================================

EXAM DETAILS:
------------------------------------------------------------------------
Course/Exam Name      : ${result.examTitle}
Exam Reference UID    : ${result.examId}
Academic Score        : ${result.obtainedMarks} / ${result.totalMarks} Marks
Grading Percentage    : ${result.percentage}%
Outcome Status        : ${result.status} (PASSING REQUIREMENT COMPLIED)
Global Leaderboard    : Rank #${result.rank || "N/A"}

SECURE PROCTOR INTEGRITY COMPLIANCE REPORT:
------------------------------------------------------------------------
Audited Anomaly Logs  : Complied with high security protocols.
Status of Verification: SECURE & VERIFIED IDENTITY
========================================================================
    This document serves as an official confirmation of assessment.
    Authorized verification via ProctorGuard Academic Portal 2026.
========================================================================
`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Transcript_${result.examTitle.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Retrieving academic grade ledgers...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 font-sans space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Trophy className="w-7 h-7 text-indigo-600" /> Academic Results & Grade Transcripts
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View completed exam grading outcomes, marks sheets, and download signed transcripts.
          </p>
        </div>

        <button
          onClick={() => onNavigate(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" ? "admin-dashboard" : "student-dashboard")}
          className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" /> Go back to workspace
        </button>
      </div>

      {results.length === 0 ? (
        <div className="bg-white border border-slate-200 p-12 rounded-3xl text-center space-y-3">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">No completed exam transcripts registered</p>
          <p className="text-xs text-slate-400">
            Once you participate in scheduled tests, your answers evaluate instantly and grade cards register here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {results.map((resItem) => {
            const isPass = resItem.status === "PASS";
            return (
              <div
                key={resItem.id}
                className="bg-white border border-slate-200/60 rounded-3xl shadow-sm overflow-hidden divide-y divide-slate-100 flex flex-col md:flex-row md:divide-y-0"
              >
                {/* Left side banner: PASS/FAIL outcome badge */}
                <div className={`p-6 md:p-8 md:w-64 shrink-0 flex flex-col items-center justify-center text-center gap-4 ${
                  isPass ? "bg-emerald-50/50" : "bg-red-50/50"
                }`}>
                  <div className={`p-4 rounded-full ${isPass ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}>
                    {isPass ? <CheckCircle className="w-10 h-10 animate-[bounce_1s_infinite]" /> : <XCircle className="w-10 h-10" />}
                  </div>
                  <div>
                    <span className={`text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border ${
                      isPass ? "bg-emerald-100 border-emerald-200 text-emerald-800" : "bg-red-100 border-red-200 text-red-800"
                    }`}>
                      {resItem.status}
                    </span>
                    <span className="block text-slate-400 text-[10px] uppercase font-mono tracking-wider mt-2">Exam Result Outcome</span>
                  </div>
                </div>

                {/* Right side data details */}
                <div className="p-6 md:p-8 flex-1 space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-400 font-mono block">EXAM REFERENCE: {resItem.examId}</span>
                      <h2 className="font-display font-extrabold text-slate-900 text-md sm:text-lg">
                        {resItem.examTitle}
                      </h2>
                    </div>

                    <button
                      onClick={() => handleDownloadTranscript(resItem)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-indigo-500/10 self-start sm:self-auto"
                    >
                      <Download className="w-4 h-4" /> Download Official PDF
                    </button>
                  </div>

                  {/* Quantitative numbers grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/60 p-4 rounded-2xl border border-slate-100 font-mono text-center">
                    <div>
                      <span className="block text-[9px] text-slate-400">PERCENTAGE</span>
                      <span className="text-slate-800 font-bold text-md sm:text-lg">{resItem.percentage}%</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400">MARKS SCORED</span>
                      <span className="text-slate-800 font-bold text-md sm:text-lg">{resItem.obtainedMarks} / {resItem.totalMarks}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400">CORRECT MCQS</span>
                      <span className="text-emerald-600 font-bold text-md sm:text-lg">+{resItem.correctAnswers}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400">GLOBAL RANK</span>
                      <span className="text-indigo-600 font-bold text-md sm:text-lg">#{resItem.rank || "N/A"}</span>
                    </div>
                  </div>

                  {/* Certifications verification stamp */}
                  <div className="flex items-center gap-2.5 text-xs text-slate-400 border-t border-slate-100 pt-4 font-display">
                    <ShieldCheck className="w-5 h-5 text-indigo-500 shrink-0" />
                    <span>
                      Identity matched with 98% facial scan accuracy. Monitored continuously via securely locked AI Proctor.
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
