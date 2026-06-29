import express, { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  loadDb,
  saveDb,
  generateAccessToken,
  generateRefreshToken,
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  User,
  Exam,
  Question,
  StudentAnswer,
  Result,
  ProctorLog,
  Notification
} from "./db.js";

// Extend Express Request type to include user information
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: "ADMIN" | "STUDENT" | "SUPER_ADMIN";
    name: string;
  };
}

const router = express.Router();

// Middleware: Authenticate Token
export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Access token required" });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ error: "Invalid or expired token" });
      return;
    }
    req.user = decoded;
    next();
  });
}

// Middleware: Check Admin Role
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || (req.user.role !== "ADMIN" && req.user.role !== "SUPER_ADMIN")) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

// ==========================================
// 1. Authentication APIs
// ==========================================

// Register
router.post("/auth/register", (req: Request, res: Response): void => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const db = loadDb();
  if (db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    res.status(400).json({ error: "Email is already registered" });
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newUser: User = {
    id: "usr-" + Math.random().toString(36).substr(2, 9),
    email: email.toLowerCase(),
    passwordHash,
    name,
    role: role === "ADMIN" ? "ADMIN" : "STUDENT",
    emailVerified: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.users.push(newUser);

  // Generate a mock verification OTP code
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  newUser.otpCode = otpCode;
  newUser.otpExpiry = Date.now() + 600000; // 10 mins

  // Automatically create a notification with the OTP for demonstration/testing ease!
  db.notifications.push({
    id: "nt-" + Math.random().toString(36).substr(2, 9),
    userId: newUser.id,
    title: "Email Verification OTP",
    message: `Your OTP for verification is ${otpCode}. It will expire in 10 minutes.`,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  saveDb();

  const token = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);
  newUser.refreshToken = refreshToken;
  saveDb();

  res.status(201).json({
    message: "Registration successful. OTP sent to your notifications/email.",
    token,
    refreshToken,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      emailVerified: newUser.emailVerified,
      otpCodeDemo: otpCode, // Send back for ease of use in visual sandbox
    },
  });
});

// Login
router.post("/auth/login", (req: Request, res: Response): void => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Missing email or password" });
    return;
  }

  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = refreshToken;
  user.updatedAt = new Date().toISOString();
  saveDb();

  res.json({
    token,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
      profilePic: user.profilePic
    },
  });
});

// Refresh Token
router.post("/auth/refresh", (req: Request, res: Response): void => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(400).json({ error: "Refresh token is required" });
    return;
  }

  jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ error: "Invalid refresh token" });
      return;
    }

    const db = loadDb();
    const user = db.users.find((u) => u.id === (decoded as any).id);

    if (!user || user.refreshToken !== refreshToken) {
      res.status(403).json({ error: "Refresh token is not registered" });
      return;
    }

    const newToken = generateAccessToken(user);
    res.json({ token: newToken });
  });
});

// Forgot Password Request
router.post("/auth/forgot-password", (req: Request, res: Response): void => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "Email is required" });
    return;
  }

  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  user.otpCode = otpCode;
  user.otpExpiry = Date.now() + 600000; // 10 minutes

  // Store in notifications so student can easily copy/paste in UI
  db.notifications.push({
    id: "nt-" + Math.random().toString(36).substr(2, 9),
    userId: user.id,
    title: "Password Reset Code",
    message: `Your OTP code to reset your password is: ${otpCode}. It expires in 10 minutes.`,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  saveDb();

  res.json({
    message: "Reset OTP code sent to notifications/email.",
    demoOtp: otpCode // Sent for mock sandbox convenience
  });
});

// Reset / Verify OTP with new password
router.post("/auth/verify-otp", (req: Request, res: Response): void => {
  const { email, otpCode, newPassword } = req.body;
  if (!email || !otpCode) {
    res.status(400).json({ error: "Missing email or OTP code" });
    return;
  }

  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (user.otpCode !== otpCode || (user.otpExpiry && Date.now() > user.otpExpiry)) {
    res.status(400).json({ error: "Invalid or expired OTP code" });
    return;
  }

  // Clear OTP
  user.otpCode = undefined;
  user.otpExpiry = undefined;

  if (newPassword) {
    const salt = bcrypt.genSaltSync(10);
    user.passwordHash = bcrypt.hashSync(newPassword, salt);
    user.emailVerified = true;
    res.json({ message: "OTP verified. Password updated successfully." });
  } else {
    user.emailVerified = true;
    res.json({ message: "Email verified successfully." });
  }

  user.updatedAt = new Date().toISOString();
  saveDb();
});

// Update Profile
router.put("/auth/update-profile", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { name, profilePic, email } = req.body;
  const userId = req.user?.id;

  const db = loadDb();
  const user = db.users.find((u) => u.id === userId);

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (name) user.name = name;
  if (profilePic) user.profilePic = profilePic;
  if (email && email.toLowerCase() !== user.email) {
    if (db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      res.status(400).json({ error: "Email already taken" });
      return;
    }
    user.email = email.toLowerCase();
    user.emailVerified = false; // need reverification
  }

  user.updatedAt = new Date().toISOString();
  saveDb();

  res.json({
    message: "Profile updated successfully",
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
      profilePic: user.profilePic
    },
  });
});

// Logout
router.post("/auth/logout", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userId = req.user?.id;
  const db = loadDb();
  const user = db.users.find((u) => u.id === userId);
  if (user) {
    user.refreshToken = undefined;
    saveDb();
  }
  res.json({ message: "Logged out successfully" });
});

// ==========================================
// 2. Exam APIs (Admin & Student)
// ==========================================

// GET /api/exams
router.get("/exams", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();
  const isAdminUser = req.user?.role === "ADMIN" || req.user?.role === "SUPER_ADMIN";

  // Admins see everything. Students only see enabled (active) exams.
  let list = db.exams;
  if (!isAdminUser) {
    list = db.exams.filter((e) => e.isEnabled);
  }

  // Attach number of questions for reference
  const responseList = list.map((exam) => {
    const questionsCount = db.questions.filter((q) => q.examId === exam.id).length;
    const completed = db.results.some((r) => r.examId === exam.id && r.studentId === req.user?.id);
    return {
      ...exam,
      questionsCount,
      completed,
    };
  });

  res.json(responseList);
});

// POST /api/exams (Admin)
router.post("/exams", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { title, description, durationMinutes, passingMarks, startTime, endTime, isEnabled } = req.body;

  if (!title || !durationMinutes || !passingMarks || !startTime || !endTime) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const db = loadDb();
  const newExam: Exam = {
    id: "exm-" + Math.random().toString(36).substr(2, 9),
    title,
    description: description || "",
    durationMinutes: Number(durationMinutes),
    passingMarks: Number(passingMarks),
    isEnabled: isEnabled !== undefined ? Boolean(isEnabled) : true,
    startTime,
    endTime,
    createdById: req.user!.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.exams.push(newExam);
  saveDb();

  res.status(201).json({ message: "Exam created successfully", exam: newExam });
});

// PUT /api/exams/:id (Admin)
router.put("/exams/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { title, description, durationMinutes, passingMarks, startTime, endTime, isEnabled } = req.body;

  const db = loadDb();
  const exam = db.exams.find((e) => e.id === id);

  if (!exam) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  if (title) exam.title = title;
  if (description !== undefined) exam.description = description;
  if (durationMinutes !== undefined) exam.durationMinutes = Number(durationMinutes);
  if (passingMarks !== undefined) exam.passingMarks = Number(passingMarks);
  if (startTime) exam.startTime = startTime;
  if (endTime) exam.endTime = endTime;
  if (isEnabled !== undefined) exam.isEnabled = Boolean(isEnabled);

  exam.updatedAt = new Date().toISOString();
  saveDb();

  res.json({ message: "Exam updated successfully", exam });
});

// DELETE /api/exams/:id (Admin)
router.delete("/exams/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDb();

  const examIndex = db.exams.findIndex((e) => e.id === id);
  if (examIndex === -1) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  // Remove the exam, its questions, and answers
  db.exams.splice(examIndex, 1);
  db.questions = db.questions.filter((q) => q.examId !== id);
  db.studentAnswers = db.studentAnswers.filter((a) => a.examId !== id);
  db.results = db.results.filter((r) => r.examId !== id);
  db.proctorLogs = db.proctorLogs.filter((p) => p.examId !== id);

  saveDb();
  res.json({ message: "Exam and all associated questions/records deleted successfully" });
});

// ==========================================
// 3. Question APIs (Admin & Student Taking Exam)
// ==========================================

// GET /api/questions/:examId
// Security: For students, randomize options and questions, and do NOT send correctOption!
router.get("/questions/:examId", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { examId } = req.params;
  const db = loadDb();

  const exam = db.exams.find((e) => e.id === examId);
  if (!exam) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  let questions = db.questions.filter((q) => q.examId === examId);
  const isAdminUser = req.user?.role === "ADMIN" || req.user?.role === "SUPER_ADMIN";

  if (!isAdminUser) {
    // Student view: Randomize questions
    // Make a deep copy to randomize options without altering original DB structure
    const studentQuestions = questions.map((q) => {
      const options = [
        { label: "A", text: q.optionA },
        { label: "B", text: q.optionB },
        { label: "C", text: q.optionC },
        { label: "D", text: q.optionD },
      ];
      
      // Let's also support a stable random shuffler if requested, but standard option serving is fine
      // Crucially, we omit correctOption!
      return {
        id: q.id,
        examId: q.examId,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        difficulty: q.difficulty,
        subjectId: q.subjectId,
        marks: q.marks,
      };
    });

    // Simple shuffle
    const shuffled = [...studentQuestions].sort(() => Math.random() - 0.5);
    res.json(shuffled);
  } else {
    // Admin view: Return full raw data
    res.json(questions);
  }
});

// POST /api/questions (Admin)
router.post("/questions", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { examId, questionText, optionA, optionB, optionC, optionD, correctOption, difficulty, subjectId, marks } = req.body;

  if (!examId || !questionText || !optionA || !optionB || !optionC || !optionD || !correctOption || !subjectId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const db = loadDb();
  const examExists = db.exams.some((e) => e.id === examId);
  if (!examExists) {
    res.status(400).json({ error: "Exam does not exist" });
    return;
  }

  const newQuestion: Question = {
    id: "q-" + Math.random().toString(36).substr(2, 9),
    examId,
    questionText,
    optionA,
    optionB,
    optionC,
    optionD,
    correctOption: correctOption as "A" | "B" | "C" | "D",
    difficulty: (difficulty || "MEDIUM") as "EASY" | "MEDIUM" | "HARD",
    subjectId,
    marks: marks ? Number(marks) : 1,
    createdAt: new Date().toISOString(),
  };

  db.questions.push(newQuestion);
  saveDb();

  res.status(201).json({ message: "Question added successfully", question: newQuestion });
});

// PUT /api/questions/:id (Admin)
router.put("/questions/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { questionText, optionA, optionB, optionC, optionD, correctOption, difficulty, subjectId, marks } = req.body;

  const db = loadDb();
  const question = db.questions.find((q) => q.id === id);

  if (!question) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  if (questionText) question.questionText = questionText;
  if (optionA) question.optionA = optionA;
  if (optionB) question.optionB = optionB;
  if (optionC) question.optionC = optionC;
  if (optionD) question.optionD = optionD;
  if (correctOption) question.correctOption = correctOption as "A" | "B" | "C" | "D";
  if (difficulty) question.difficulty = difficulty as "EASY" | "MEDIUM" | "HARD";
  if (subjectId) question.subjectId = subjectId;
  if (marks !== undefined) question.marks = Number(marks);

  saveDb();
  res.json({ message: "Question updated successfully", question });
});

// DELETE /api/questions/:id (Admin)
router.delete("/questions/:id", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDb();

  const qIndex = db.questions.findIndex((q) => q.id === id);
  if (qIndex === -1) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  db.questions.splice(qIndex, 1);
  saveDb();
  res.json({ message: "Question deleted successfully" });
});

// POST /api/questions/import-csv (Admin)
// Supports parsed JSON rows uploaded directly from client
router.post("/questions/import-csv", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const { examId, questions } = req.body;

  if (!examId || !Array.isArray(questions)) {
    res.status(400).json({ error: "Invalid data format. examId and questions array required." });
    return;
  }

  const db = loadDb();
  const examExists = db.exams.some((e) => e.id === examId);
  if (!examExists) {
    res.status(400).json({ error: "Exam does not exist" });
    return;
  }

  const imported: Question[] = [];
  questions.forEach((q: any) => {
    // Validate rows
    if (q.questionText && q.optionA && q.optionB && q.optionC && q.optionD && q.correctOption) {
      const subId = q.subjectId || db.subjects[0]?.id || "sub-1";
      const newQ: Question = {
        id: "q-" + Math.random().toString(36).substr(2, 9),
        examId,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctOption: (q.correctOption.toUpperCase() || "A") as "A" | "B" | "C" | "D",
        difficulty: (q.difficulty?.toUpperCase() || "MEDIUM") as "EASY" | "MEDIUM" | "HARD",
        subjectId: subId,
        marks: Number(q.marks) || 1,
        createdAt: new Date().toISOString(),
      };
      db.questions.push(newQ);
      imported.push(newQ);
    }
  });

  saveDb();
  res.status(201).json({
    message: `Successfully imported ${imported.length} questions.`,
    count: imported.length,
    questions: imported,
  });
});

// ==========================================
// 4. Student Exam Taking & Auto Grading
// ==========================================

// Save progress or Answer Auto-save
router.post("/exams/:examId/save-progress", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { examId } = req.params;
  const { questionId, selectedOption } = req.body;
  const studentId = req.user!.id;

  if (!questionId) {
    res.status(400).json({ error: "questionId is required" });
    return;
  }

  const db = loadDb();

  // Find existing answer
  const existingIdx = db.studentAnswers.findIndex(
    (a) => a.studentId === studentId && a.examId === examId && a.questionId === questionId
  );

  const answerObj: StudentAnswer = {
    id: existingIdx !== -1 ? db.studentAnswers[existingIdx].id : "ans-" + Math.random().toString(36).substr(2, 9),
    studentId,
    examId,
    questionId,
    selectedOption: selectedOption || null,
    isCorrect: null, // to be updated on submit
    autoSavedAt: new Date().toISOString(),
  };

  if (existingIdx !== -1) {
    db.studentAnswers[existingIdx] = answerObj;
  } else {
    db.studentAnswers.push(answerObj);
  }

  saveDb();
  res.json({ message: "Answer saved successfully", answer: answerObj });
});

// Get saved answers for active exam attempt
router.get("/exams/:examId/progress", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { examId } = req.params;
  const studentId = req.user!.id;

  const db = loadDb();
  const answers = db.studentAnswers.filter((a) => a.studentId === studentId && a.examId === examId);

  res.json(answers);
});

// SUBMIT EXAM: Auto evaluations
router.post("/exams/:examId/submit", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { examId } = req.params;
  const studentId = req.user!.id;

  const db = loadDb();
  const exam = db.exams.find((e) => e.id === examId);

  if (!exam) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  // Double submission safety
  if (db.results.some((r) => r.studentId === studentId && r.examId === examId)) {
    res.status(400).json({ error: "You have already completed and submitted this exam." });
    return;
  }

  const questions = db.questions.filter((q) => q.examId === examId);
  const studentAnswers = db.studentAnswers.filter((a) => a.studentId === studentId && a.examId === examId);

  let totalMarks = 0;
  let obtainedMarks = 0;
  let correctAnswers = 0;
  let wrongAnswers = 0;

  questions.forEach((q) => {
    totalMarks += q.marks;
    const ans = studentAnswers.find((a) => a.questionId === q.id);

    if (ans) {
      if (ans.selectedOption === q.correctOption) {
        ans.isCorrect = true;
        obtainedMarks += q.marks;
        correctAnswers++;
      } else {
        ans.isCorrect = false;
        if (ans.selectedOption !== null) {
          wrongAnswers++;
        }
      }
    } else {
      // Skipped/Not answered
      wrongAnswers++;
    }
  });

  const percentage = Number(((obtainedMarks / (totalMarks || 1)) * 100).toFixed(2));
  const status = obtainedMarks >= exam.passingMarks ? "PASS" : "FAIL";

  // Create Result
  const result: Result = {
    id: "res-" + Math.random().toString(36).substr(2, 9),
    studentId,
    examId,
    totalMarks,
    obtainedMarks,
    correctAnswers,
    wrongAnswers,
    percentage,
    status,
    createdAt: new Date().toISOString(),
  };

  db.results.push(result);

  // Recalculate Rank for this exam
  const examResults = db.results.filter((r) => r.examId === examId).sort((a, b) => b.obtainedMarks - a.obtainedMarks);
  examResults.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  // Notify student
  db.notifications.push({
    id: "nt-" + Math.random().toString(36).substr(2, 9),
    userId: studentId,
    title: `Exam Result: ${exam.title}`,
    message: `You scored ${obtainedMarks}/${totalMarks} (${percentage}%). Result: ${status}.`,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  saveDb();

  res.status(201).json({
    message: "Exam submitted successfully",
    result: {
      ...result,
      rank: examResults.find((r) => r.studentId === studentId)?.rank,
    },
  });
});

// ==========================================
// 5. Proctor Logging APIs
// ==========================================

// Log proctoring anomaly violation
router.post("/proctor/log", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { examId, violationType, screenshotUrl, details } = req.body;
  const studentId = req.user!.id;

  if (!examId || !violationType) {
    res.status(400).json({ error: "Missing examId or violationType" });
    return;
  }

  const db = loadDb();
  const log: ProctorLog = {
    id: "prc-" + Math.random().toString(36).substr(2, 9),
    studentId,
    examId,
    timestamp: new Date().toISOString(),
    violationType,
    screenshotUrl: screenshotUrl || null,
    details: details || `System flagged ${violationType} anomaly.`,
    createdAt: new Date().toISOString(),
  };

  db.proctorLogs.push(log);

  // Auto notification for admin if violation count is high
  const studentViolations = db.proctorLogs.filter((l) => l.studentId === studentId && l.examId === examId);
  if (studentViolations.length >= 5) {
    const student = db.users.find((u) => u.id === studentId);
    const exam = db.exams.find((e) => e.id === examId);
    // Notify Admin
    const admin = db.users.find((u) => u.role === "ADMIN");
    if (admin) {
      db.notifications.push({
        id: "nt-" + Math.random().toString(36).substr(2, 9),
        userId: admin.id,
        title: "Critical Proctor Alert",
        message: `Student ${student?.name || "Unknown"} has reached ${studentViolations.length} proctor violations in ${exam?.title || "Exam"}.`,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  saveDb();
  res.status(201).json({ message: "Proctor log captured successfully", log });
});

// GET /api/students (Admin)
router.get("/students", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();
  // Get all users with role STUDENT
  const students = db.users.filter((u) => u.role === "STUDENT");

  const response = students.map((std) => {
    const studentResults = db.results.filter((r) => r.studentId === std.id);
    const totalExamsTaken = studentResults.length;
    const passedExams = studentResults.filter((r) => r.status === "PASS").length;
    const totalViolations = db.proctorLogs.filter((l) => l.studentId === std.id).length;

    return {
      id: std.id,
      email: std.email,
      name: std.name,
      emailVerified: std.emailVerified,
      profilePic: std.profilePic,
      createdAt: std.createdAt,
      stats: {
        totalExamsTaken,
        passedExams,
        totalViolations,
        avgScorePercent: totalExamsTaken > 0
          ? Number((studentResults.reduce((acc, r) => acc + r.percentage, 0) / totalExamsTaken).toFixed(1))
          : 0,
      },
    };
  });

  res.json(response);
});

// GET /api/student/dashboard (Student Stats)
router.get("/student/dashboard", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();
  const studentId = req.user!.id;

  const results = db.results.filter((r) => r.studentId === studentId);
  const totalTaken = results.length;
  const passed = results.filter((r) => r.status === "PASS").length;
  const totalViolations = db.proctorLogs.filter((l) => l.studentId === studentId).length;

  const examHistory = results.map((resItem) => {
    const exam = db.exams.find((e) => e.id === resItem.examId);
    return {
      resultId: resItem.id,
      examId: resItem.examId,
      examTitle: exam?.title || "Unknown Exam",
      totalMarks: resItem.totalMarks,
      obtainedMarks: resItem.obtainedMarks,
      percentage: resItem.percentage,
      status: resItem.status,
      rank: resItem.rank,
      date: resItem.createdAt,
    };
  });

  res.json({
    stats: {
      totalTaken,
      passed,
      failed: totalTaken - passed,
      totalViolations,
      passPercentage: totalTaken > 0 ? Number(((passed / totalTaken) * 100).toFixed(1)) : 0,
    },
    examHistory,
  });
});

// ==========================================
// 6. Admin Dashboard and Analytics APIs
// ==========================================

// GET /api/admin/dashboard
router.get("/admin/dashboard", authenticateToken, requireAdmin, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();

  const totalStudents = db.users.filter((u) => u.role === "STUDENT").length;
  const totalExams = db.exams.length;
  const activeExams = db.exams.filter((e) => e.isEnabled).length;
  const completedExamsCount = db.results.length;

  // Global calculations
  const totalViolations = db.proctorLogs.length;
  const passCount = db.results.filter((r) => r.status === "PASS").length;
  const passPercentage = completedExamsCount > 0 ? Number(((passCount / completedExamsCount) * 100).toFixed(1)) : 0;
  const averageScore = completedExamsCount > 0
    ? Number((db.results.reduce((acc, r) => acc + r.percentage, 0) / completedExamsCount).toFixed(1))
    : 0;

  // Chart 1: Subject performance analysis
  const subjectPerformance = db.subjects.map((sub) => {
    // Get all questions under this subject
    const qIds = db.questions.filter((q) => q.subjectId === sub.id).map((q) => q.id);
    // Get all student answers for these questions
    const subAnswers = db.studentAnswers.filter((a) => qIds.includes(a.questionId));
    const totalAnswers = subAnswers.length;
    const correctOnes = subAnswers.filter((a) => a.isCorrect === true).length;
    const accuracy = totalAnswers > 0 ? Math.round((correctOnes / totalAnswers) * 100) : 0;

    return {
      subject: sub.name,
      questionsCount: qIds.length,
      answersCount: totalAnswers,
      accuracy,
    };
  });

  // Chart 2: Score Distribution
  const scoreDistribution = [
    { range: "0-20%", count: db.results.filter((r) => r.percentage >= 0 && r.percentage < 20).length },
    { range: "20-40%", count: db.results.filter((r) => r.percentage >= 20 && r.percentage < 40).length },
    { range: "40-60%", count: db.results.filter((r) => r.percentage >= 40 && r.percentage < 60).length },
    { range: "60-80%", count: db.results.filter((r) => r.percentage >= 60 && r.percentage < 80).length },
    { range: "80-100%", count: db.results.filter((r) => r.percentage >= 80 && r.percentage <= 100).length },
  ];

  // Chart 3: Difficulty Accuracy
  const difficulties = ["EASY", "MEDIUM", "HARD"];
  const difficultyWise = difficulties.map((diff) => {
    const qIds = db.questions.filter((q) => q.difficulty === diff).map((q) => q.id);
    const diffAnswers = db.studentAnswers.filter((a) => qIds.includes(a.questionId));
    const total = diffAnswers.length;
    const correct = diffAnswers.filter((a) => a.isCorrect).length;
    return {
      difficulty: diff,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
    };
  });

  // Chart 4: Violation Stats
  const violationTypes = [
    "Face Missing",
    "Multiple Faces",
    "Tab Switched",
    "Fullscreen Exit",
    "Looking Away",
    "Mobile Phone Detected",
    "Audio Detected",
  ];
  const violationStats = violationTypes.map((v) => ({
    violation: v,
    count: db.proctorLogs.filter((l) => l.violationType === v).length,
  }));

  // Highest and Lowest scores
  const percentages = db.results.map((r) => r.percentage);
  const highestScore = percentages.length > 0 ? Math.max(...percentages) : 0;
  const lowestScore = percentages.length > 0 ? Math.min(...percentages) : 0;

  // Recent proctor logs
  const recentLogs = db.proctorLogs.slice(-15).reverse().map((log) => {
    const student = db.users.find((u) => u.id === log.studentId);
    const exam = db.exams.find((e) => e.id === log.examId);
    return {
      id: log.id,
      studentName: student?.name || "Unknown Student",
      studentEmail: student?.email || "Unknown Email",
      examTitle: exam?.title || "Unknown Exam",
      violationType: log.violationType,
      screenshotUrl: log.screenshotUrl,
      details: log.details,
      timestamp: log.timestamp,
    };
  });

  res.json({
    stats: {
      totalStudents,
      totalExams,
      activeExams,
      completedExams: completedExamsCount,
      passPercentage,
      averageScore,
      totalViolations,
      highestScore,
      lowestScore,
    },
    analytics: {
      subjectPerformance,
      scoreDistribution,
      difficultyWise,
      violationStats,
    },
    recentLogs,
  });
});

// GET /api/results
router.get("/results", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();
  const isAdminUser = req.user?.role === "ADMIN" || req.user?.role === "SUPER_ADMIN";

  let resultsList = db.results;
  if (!isAdminUser) {
    resultsList = db.results.filter((r) => r.studentId === req.user?.id);
  }

  const response = resultsList.map((resItem) => {
    const student = db.users.find((u) => u.id === resItem.studentId);
    const exam = db.exams.find((e) => e.id === resItem.examId);
    return {
      id: resItem.id,
      studentId: resItem.studentId,
      studentName: student?.name || "Unknown Student",
      studentEmail: student?.email || "Unknown Email",
      examId: resItem.examId,
      examTitle: exam?.title || "Unknown Exam",
      totalMarks: resItem.totalMarks,
      obtainedMarks: resItem.obtainedMarks,
      correctAnswers: resItem.correctAnswers,
      wrongAnswers: resItem.wrongAnswers,
      percentage: resItem.percentage,
      status: resItem.status,
      rank: resItem.rank,
      createdAt: resItem.createdAt,
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(response);
});

// GET /api/results/:studentId
router.get("/results/:studentId", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { studentId } = req.params;
  const db = loadDb();

  // Validate permission
  if (req.user?.role !== "ADMIN" && req.user?.role !== "SUPER_ADMIN" && req.user?.id !== studentId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  const list = db.results.filter((r) => r.studentId === studentId);
  const response = list.map((resItem) => {
    const exam = db.exams.find((e) => e.id === resItem.examId);
    return {
      ...resItem,
      examTitle: exam?.title || "Unknown Exam",
    };
  });

  res.json(response);
});

// ==========================================
// 7. Notifications APIs
// ==========================================

router.get("/notifications", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();
  const userNotifications = db.notifications
    .filter((n) => n.userId === req.user?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(userNotifications);
});

router.post("/notifications/:id/read", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const db = loadDb();

  const notification = db.notifications.find((n) => n.id === id && n.userId === req.user?.id);
  if (notification) {
    notification.isRead = true;
    saveDb();
  }

  res.json({ success: true });
});

router.post("/notifications/read-all", authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const db = loadDb();
  db.notifications.forEach((n) => {
    if (n.userId === req.user?.id) {
      n.isRead = true;
    }
  });
  saveDb();
  res.json({ success: true });
});

export { router as apiRouter };
