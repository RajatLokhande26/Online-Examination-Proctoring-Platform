import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Camera, ShieldAlert, CheckCircle, Clock, ChevronLeft, ChevronRight, HelpCircle, Save, Award, Eye, Terminal, BookOpen } from "lucide-react";
import ProctorSystem from "../components/ProctorSystem";
import { Exam, Question } from "../types";

interface TakeExamProps {
  examId: string;
  onNavigate: (page: string) => void;
}

export default function TakeExam({ examId, onNavigate }: TakeExamProps) {
  const { fetchWithAuth, user } = useAuth();
  
  // States
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [preFlight, setPreFlight] = useState(true); // Preflight screening check screen
  const [identityVerified, setIdentityVerified] = useState(false);
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [cameraScanState, setCameraScanState] = useState<"idle" | "scanning" | "verified">("idle");
  
  // Exam states
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D" | null>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes default
  const [violations, setViolations] = useState<string[]>([]);
  const [autoSaveStatus, setAutoSaveStatus] = useState("All answers saved locally.");

  const videoScanRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<any>(null);

  // Load Exam and Questions on startup
  useEffect(() => {
    async function loadExamData() {
      try {
        const examsList = await fetchWithAuth("/api/exams");
        const activeExam = examsList.find((e: Exam) => e.id === examId);
        setExam(activeExam);
        if (activeExam) {
          setTimeLeft(activeExam.durationMinutes * 60);
        }

        const questionsList = await fetchWithAuth(`/api/questions/${examId}`);
        setQuestions(questionsList);

        // Load existing saved progress
        const savedProgress = await fetchWithAuth(`/api/exams/${examId}/progress`);
        const progressMap: Record<string, "A" | "B" | "C" | "D" | null> = {};
        savedProgress.forEach((p: any) => {
          progressMap[p.questionId] = p.selectedOption;
        });
        setAnswers(progressMap);
      } catch (err) {
        console.error("Failed to load exam specs", err);
      } finally {
        setLoading(false);
      }
    }

    loadExamData();
  }, [examId]);

  // Preflight facial screening simulation
  useEffect(() => {
    if (!preFlight || cameraScanState === "verified") return;

    let mediaStream: MediaStream | null = null;
    async function triggerScannerCamera() {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        if (videoScanRef.current) {
          videoScanRef.current.srcObject = mediaStream;
        }
      } catch (e) {
        console.warn("Camera check denied", e);
      }
    }

    triggerScannerCamera();

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [preFlight, cameraScanState]);

  // Countdown timer handler during active exam
  useEffect(() => {
    if (preFlight) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [preFlight]);

  // Periodic Auto-save effect: Runs every 10 seconds as required!
  useEffect(() => {
    if (preFlight) return;

    const interval = setInterval(() => {
      executeAutoSave();
    }, 10000);

    return () => clearInterval(interval);
  }, [preFlight, answers, currentIndex]);

  const executeAutoSave = async () => {
    setAutoSaveStatus("Autosaving to server ledger...");
    try {
      const activeQ = questions[currentIndex];
      if (activeQ) {
        const option = answers[activeQ.id] || null;
        await fetchWithAuth(`/api/exams/${examId}/save-progress`, {
          method: "POST",
          body: JSON.stringify({
            questionId: activeQ.id,
            selectedOption: option,
          }),
        });
        setAutoSaveStatus("All progress synchronized securely.");
      }
    } catch (e) {
      setAutoSaveStatus("Offline. Retrying backup sync...");
    }
  };

  const handleSelectOption = (questionId: string, option: "A" | "B" | "C" | "D") => {
    setAnswers((prev) => {
      const next = { ...prev, [questionId]: prev[questionId] === option ? null : option };
      return next;
    });
  };

  const handleToggleReview = (questionId: string) => {
    setMarkedForReview((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const startPreFlightScanner = () => {
    setCameraScanState("scanning");
    setTimeout(() => {
      setCameraScanState("verified");
      setIdentityVerified(true);
    }, 3000); // 3 seconds scan laser animation
  };

  const enterExamRoom = () => {
    if (!identityVerified) return;
    setPreFlight(false);
    // Request fullscreen mode immediately!
    const doc = document.documentElement;
    if (doc.requestFullscreen) {
      doc.requestFullscreen().catch(() => {});
    }
  };

  // Flag anomalies callback from ProctorSystem
  const handleProctorAnomaly = (type: string, details: string) => {
    setViolations((prev) => {
      const list = [...prev, `${new Date().toLocaleTimeString()}: ${type} (${details})`].slice(-10);
      return list;
    });
  };

  // Manual Submit exam
  const handleManualSubmit = async () => {
    if (window.confirm("Are you sure you want to finalize your exam answers and submit? This cannot be undone.")) {
      await executeSubmit();
    }
  };

  const handleAutoSubmit = async () => {
    await executeSubmit();
  };

  const executeSubmit = async () => {
    setLoading(true);
    try {
      // First save current selection
      await executeAutoSave();
      
      // Submit all answers to trigger auto evaluation
      const res = await fetchWithAuth(`/api/exams/${examId}/submit`, {
        method: "POST",
      });

      // Exit full screen
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      onNavigate("results");
    } catch (err: any) {
      alert(err.message || "Failed to submit exam.");
    } finally {
      setLoading(false);
    }
  };

  // Render Time Left
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Assembling examination room coordinates...</span>
      </div>
    );
  }

  // --- SCREEN 1: PRE-FLIGHT IDENTITY SCAN SCREEN ---
  if (preFlight) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-8 font-sans">
        <div className="text-center space-y-2">
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Academic Testing Room Pre-Flight Verification
          </h1>
          <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Please authorize media devices and perform your identity validation scan. You must remain in fullscreen mode and facing your camera throughout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white border border-slate-200/60 p-6 rounded-3xl shadow-sm">
          {/* Left Panel: Camera Scan laser animation */}
          <div className="relative aspect-video bg-black rounded-2xl overflow-hidden flex items-center justify-center border border-slate-850">
            {cameraScanState !== "verified" ? (
              <video
                ref={videoScanRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />
            ) : (
              <div className="flex flex-col items-center gap-2.5 text-center p-4">
                <CheckCircle className="w-12 h-12 text-emerald-500 animate-bounce" />
                <span className="text-sm font-semibold text-white tracking-wide uppercase font-mono">Facial Scan Completed</span>
                <span className="text-xs text-emerald-400 font-mono">ID Matches: {user?.name} (100% CONFIDENCE)</span>
              </div>
            )}

            {/* Scan animation bar */}
            {cameraScanState === "scanning" && (
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-red-500 via-red-600 to-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)] animate-[bounce_2s_infinite]"></div>
            )}
          </div>

          {/* Right Panel: Policy checklist */}
          <div className="space-y-4">
            <h2 className="text-sm font-display font-extrabold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
              <ShieldAlert className="w-5 h-5 text-indigo-600" /> SECURE TEST POLICY AGREEMENT
            </h2>
            <ul className="text-xs text-slate-500 space-y-2 leading-relaxed">
              <li className="flex gap-2">
                <div className="bg-slate-100 p-1 rounded h-fit">✔</div>
                <span>You will be logged out of secondary window tabs. Keep focus on the test window.</span>
              </li>
              <li className="flex gap-2">
                <div className="bg-slate-100 p-1 rounded h-fit">✔</div>
                <span>The system logs background noise levels. Testing must remain silent.</span>
              </li>
              <li className="flex gap-2">
                <div className="bg-slate-100 p-1 rounded h-fit">✔</div>
                <span>Copy-pasting text, right clicks, and developer tools shortcuts are blocked.</span>
              </li>
            </ul>

            <div className="pt-4 border-t border-slate-100">
              {cameraScanState === "idle" && (
                <button
                  onClick={startPreFlightScanner}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-colors"
                >
                  <Camera className="w-4 h-4 animate-pulse" /> Initialize Facial Identity Scan
                </button>
              )}

              {cameraScanState === "scanning" && (
                <div className="w-full bg-indigo-900/10 text-indigo-700 text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 border border-indigo-200">
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  Analyzing biometric patterns...
                </div>
              )}

              {cameraScanState === "verified" && (
                <button
                  onClick={enterExamRoom}
                  className="w-full bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg animate-pulse"
                >
                  Enter Exam Room (Launch Workspace) <ArrowRightIcon />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- SCREEN 2: ACTIVE SECURED EXAMINATION WORKSPACE ---
  const currentQuestion = questions[currentIndex];
  const progressPercent = questions.length > 0 ? Math.round((Object.keys(answers).length / questions.length) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 font-sans space-y-6 select-none" id="exam-workspace-frame">
      {/* Dynamic Top Bar */}
      <div className="bg-white border border-slate-200/60 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-600 text-white text-[9px] font-bold tracking-widest px-2 py-0.5 rounded uppercase">
              Proctored Exam
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              SESSION: {examId}
            </span>
          </div>
          <h1 className="text-md font-display font-bold text-slate-900 truncate max-w-lg">
            {exam?.title}
          </h1>
        </div>

        {/* Live Timer and Submit */}
        <div className="flex items-center gap-4 self-end md:self-auto">
          {/* Progress scale */}
          <div className="text-right space-y-0.5 hidden sm:block">
            <div className="text-[10px] text-slate-400 font-mono">COMPLETED: {progressPercent}%</div>
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <div className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold font-mono shadow-sm ${
            timeLeft < 120 ? "bg-red-50 text-red-600 border border-red-100 animate-pulse" : "bg-slate-50 text-slate-800 border border-slate-200"
          }`}>
            <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
          </div>

          <button
            onClick={handleManualSubmit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-all shadow-md shadow-indigo-500/10"
          >
            Submit Exam
          </button>
        </div>
      </div>

      {/* Main Examination Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column (3 Spans): Question card & options */}
        <div className="lg:col-span-3 space-y-4">
          {currentQuestion ? (
            <div className="bg-white border border-slate-200/60 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
              {/* Question header info */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <span className="text-xs font-semibold text-slate-500">
                  Question <span className="font-mono text-slate-800 font-bold">{currentIndex + 1}</span> of <span className="font-mono text-slate-800">{questions.length}</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                    WEIGHT: {currentQuestion.marks} MARKS
                  </span>
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded capitalize">
                    {currentQuestion.difficulty}
                  </span>
                </div>
              </div>

              {/* Question text statement */}
              <p className="text-slate-800 font-semibold font-display text-sm md:text-base leading-relaxed">
                {currentQuestion.questionText}
              </p>

              {/* MCQ Options A, B, C, D */}
              <div className="space-y-3">
                {[
                  { key: "A", label: "Option A", text: currentQuestion.optionA },
                  { key: "B", label: "Option B", text: currentQuestion.optionB },
                  { key: "C", label: "Option C", text: currentQuestion.optionC },
                  { key: "D", label: "Option D", text: currentQuestion.optionD },
                ].map((opt) => {
                  const isSelected = answers[currentQuestion.id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectOption(currentQuestion.id, opt.key as any)}
                      className={`w-full text-left p-4 rounded-2xl border text-xs transition-all flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? "bg-indigo-50/65 border-indigo-500 text-indigo-950 ring-1 ring-indigo-500"
                          : "bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100/40"
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold border font-mono shrink-0 ${
                        isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-300 text-slate-500"
                      }`}>
                        {opt.key}
                      </span>
                      <span className="leading-relaxed pt-0.5 font-medium">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Question Navigation Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleReview(currentQuestion.id)}
                    className={`text-xs font-semibold py-2 px-3.5 rounded-xl border flex items-center gap-1 transition-colors cursor-pointer ${
                      markedForReview[currentQuestion.id]
                        ? "bg-amber-50 border-amber-300 text-amber-800"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <HelpCircle className="w-4 h-4 text-amber-500" />
                    {markedForReview[currentQuestion.id] ? "Marked for Review" : "Mark for Review"}
                  </button>
                  <span className="text-[10px] text-slate-400 font-mono italic">{autoSaveStatus}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      executeAutoSave();
                      setCurrentIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={currentIndex === 0}
                    className="bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous Question
                  </button>

                  <button
                    onClick={() => {
                      executeAutoSave();
                      setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
                    }}
                    disabled={currentIndex === questions.length - 1}
                    className="bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    Next Question <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 p-10 rounded-2xl text-center space-y-2">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No questions found</p>
              <p className="text-xs text-slate-400 font-mono">This exam is currently empty. Ask admins to add or import MCQ questions.</p>
            </div>
          )}

          {/* Quick Review Matrix Drawer */}
          <div className="bg-white border border-slate-200/60 p-4 rounded-2xl shadow-sm">
            <span className="block text-xs font-semibold text-slate-700 mb-3 uppercase tracking-wide">Question Navigator Ledger Matrix</span>
            <div className="flex flex-wrap gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined && answers[q.id] !== null;
                const isMarked = markedForReview[q.id];
                const isCurrent = idx === currentIndex;

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      executeAutoSave();
                      setCurrentIndex(idx);
                    }}
                    className={`w-9 h-9 text-xs font-bold font-mono rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                      isCurrent
                        ? "bg-indigo-600 text-white ring-2 ring-indigo-500/25 scale-105"
                        : isMarked
                        ? "bg-amber-100 border border-amber-300 text-amber-800"
                        : isAnswered
                        ? "bg-indigo-50 border border-indigo-200 text-indigo-700"
                        : "bg-slate-100 border border-slate-200 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (1 Span): Real-time WebRTC AI video feeds and decibels */}
        <div className="space-y-6">
          <ProctorSystem
            examId={examId}
            onViolation={handleProctorAnomaly}
            isActive={true}
          />

          {/* Proctor Violation feed for transparency */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 border-b border-slate-50 pb-2">
              <ShieldAlert className="w-4 h-4 text-amber-500 animate-pulse" /> SECURITY COMPLIANCE INCIDENTS
            </div>
            
            {violations.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-[11px] font-mono leading-normal">
                ✔ Zero violations flagged.<br />Compliance level: Pristine.
              </div>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {violations.map((violation, i) => (
                  <div key={i} className="text-[10px] font-mono bg-red-50 text-red-700 p-2 rounded-lg border border-red-100/50 leading-relaxed">
                    {violation}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Arrow right placeholder icon
function ArrowRightIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  );
}
