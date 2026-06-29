import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// JWT Secret Key
export const JWT_SECRET = process.env.JWT_SECRET || "proctor_secure_jwt_secret_key_2026";
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "proctor_secure_jwt_refresh_secret_key_2026";

// Interfaces
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: "ADMIN" | "STUDENT" | "SUPER_ADMIN";
  refreshToken?: string;
  emailVerified: boolean;
  otpCode?: string;
  otpExpiry?: number;
  profilePic?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  createdAt: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  passingMarks: number;
  isEnabled: boolean;
  startTime: string;
  endTime: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  examId: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  subjectId: string;
  marks: number;
  createdAt: string;
}

export interface StudentAnswer {
  id: string;
  studentId: string;
  examId: string;
  questionId: string;
  selectedOption: "A" | "B" | "C" | "D" | null;
  isCorrect: boolean | null;
  autoSavedAt: string;
}

export interface Result {
  id: string;
  studentId: string;
  examId: string;
  totalMarks: number;
  obtainedMarks: number;
  correctAnswers: number;
  wrongAnswers: number;
  percentage: number;
  status: "PASS" | "FAIL";
  rank?: number;
  createdAt: string;
}

export interface ProctorLog {
  id: string;
  studentId: string;
  examId: string;
  timestamp: string;
  violationType: string;
  screenshotUrl?: string; // base64
  details?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// Database state
export interface Database {
  users: User[];
  subjects: Subject[];
  exams: Exam[];
  questions: Question[];
  studentAnswers: StudentAnswer[];
  results: Result[];
  proctorLogs: ProctorLog[];
  notifications: Notification[];
}

const DB_PATH = path.join(process.cwd(), "db-data.json");

// Default seed data
const getSeedData = (): Database => {
  const adminSalt = bcrypt.genSaltSync(10);
  const adminHash = bcrypt.hashSync("admin123", adminSalt);
  const studentSalt = bcrypt.genSaltSync(10);
  const studentHash = bcrypt.hashSync("student123", studentSalt);

  const subjects: Subject[] = [
    { id: "sub-1", name: "Computer Science", createdAt: new Date().toISOString() },
    { id: "sub-2", name: "Mathematics", createdAt: new Date().toISOString() },
    { id: "sub-3", name: "Physics", createdAt: new Date().toISOString() },
  ];

  const users: User[] = [
    {
      id: "usr-admin",
      email: "admin@proctor.com",
      passwordHash: adminHash,
      name: "Professor Alex Admin",
      role: "ADMIN",
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "usr-student",
      email: "student@proctor.com",
      passwordHash: studentHash,
      name: "Sam Student",
      role: "STUDENT",
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const exams: Exam[] = [
    {
      id: "exm-1",
      title: "Cloud Computing & Distributed Systems",
      description: "Comprehensive exam testing fundamentals of distributed storage, virtualization, hypervisors, and serverless architectures. This test runs in highly secure proctored environment.",
      durationMinutes: 10,
      passingMarks: 6,
      isEnabled: true,
      startTime: new Date(Date.now() - 3600000).toISOString(), // started 1 hour ago
      endTime: new Date(Date.now() + 86400000).toISOString(), // ends tomorrow
      createdById: "usr-admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "exm-2",
      title: "Introduction to Calculus",
      description: "General mathematics assessment testing derivative calculations, limits, integration, and simple practical optimization problems.",
      durationMinutes: 15,
      passingMarks: 5,
      isEnabled: true,
      startTime: new Date(Date.now() - 3600000).toISOString(),
      endTime: new Date(Date.now() + 86400000).toISOString(),
      createdById: "usr-admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "exm-3",
      title: "Classical Physics Mechanics (Practice)",
      description: "A quick diagnostic test covering Newton's laws, angular momentum, conservation of energy, and projectile motion. Practice exam with proctor warnings enabled.",
      durationMinutes: 5,
      passingMarks: 3,
      isEnabled: false, // Disabled by default to demonstrate state management
      startTime: new Date(Date.now() - 3600000).toISOString(),
      endTime: new Date(Date.now() + 86400000).toISOString(),
      createdById: "usr-admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const questions: Question[] = [
    // Exam 1 Questions (Cloud Computing) - 10 Marks total, Passing: 6
    {
      id: "q-1-1",
      examId: "exm-1",
      questionText: "Which of the following is a key characteristic of cloud computing, allowing resources to be scaled dynamically?",
      optionA: "Resource pooling",
      optionB: "Rapid elasticity",
      optionC: "On-demand self-service",
      optionD: "Broad network access",
      correctOption: "B",
      difficulty: "EASY",
      subjectId: "sub-1",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-1-2",
      examId: "exm-1",
      questionText: "What is the primary virtualization layer that abstracts computer hardware, enabling multiple Guest OSs to execute?",
      optionA: "Container engine",
      optionB: "Hypervisor (VMM)",
      optionC: "Docker Host",
      optionD: "Kernel Space",
      correctOption: "B",
      difficulty: "MEDIUM",
      subjectId: "sub-1",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-1-3",
      examId: "exm-1",
      questionText: "In CAP Theorem, which two attributes does a traditional distributed relational database prioritize during partition failures?",
      optionA: "Consistency and Availability",
      optionB: "Consistency and Partition Tolerance",
      optionC: "Availability and Partition Tolerance",
      optionD: "Durability and Scalability",
      correctOption: "B",
      difficulty: "HARD",
      subjectId: "sub-1",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-1-4",
      examId: "exm-1",
      questionText: "Which serverless pricing element mostly determines the cost of executed functions besides execution duration?",
      optionA: "Number of invocations",
      optionB: "Network connection speed",
      optionC: "CPU Core speed",
      optionD: "Storage capacity of bucket",
      correctOption: "A",
      difficulty: "MEDIUM",
      subjectId: "sub-1",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-1-5",
      examId: "exm-1",
      questionText: "What cloud service category delivers development environments, middleware, databases, and deployment APIs?",
      optionA: "SaaS",
      optionB: "IaaS",
      optionC: "PaaS",
      optionD: "FaaS",
      correctOption: "C",
      difficulty: "EASY",
      subjectId: "sub-1",
      marks: 2,
      createdAt: new Date().toISOString(),
    },

    // Exam 2 Questions (Calculus)
    {
      id: "q-2-1",
      examId: "exm-2",
      questionText: "What is the derivative of f(x) = 3x^2 + 5x - 7 with respect to x?",
      optionA: "6x + 5",
      optionB: "3x + 5",
      optionC: "6x - 7",
      optionD: "x^3 + 5x^2",
      correctOption: "A",
      difficulty: "EASY",
      subjectId: "sub-2",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-2-2",
      examId: "exm-2",
      questionText: "Evaluate the limit as x approaches 0 of sin(x) / x.",
      optionA: "0",
      optionB: "Infinity",
      optionC: "1",
      optionD: "Undefined",
      correctOption: "C",
      difficulty: "MEDIUM",
      subjectId: "sub-2",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-2-3",
      examId: "exm-2",
      questionText: "What is the integral of 2x dx evaluated from 1 to 3?",
      optionA: "8",
      optionB: "9",
      optionC: "4",
      optionD: "6",
      correctOption: "A",
      difficulty: "MEDIUM",
      subjectId: "sub-2",
      marks: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-2-4",
      examId: "exm-2",
      questionText: "If the second derivative of a function f''(x) is negative on an interval, the function is:",
      optionA: "Increasing",
      optionB: "Decreasing",
      optionC: "Concave upward",
      optionD: "Concave downward",
      correctOption: "D",
      difficulty: "MEDIUM",
      subjectId: "sub-2",
      marks: 3,
      createdAt: new Date().toISOString(),
    },

    // Exam 3 Questions (Physics Mechanics)
    {
      id: "q-3-1",
      examId: "exm-3",
      questionText: "What force is required to accelerate a 5 kg mass at 4 m/s^2?",
      optionA: "20 N",
      optionB: "1.25 N",
      optionC: "9 N",
      optionD: "45 N",
      correctOption: "A",
      difficulty: "EASY",
      subjectId: "sub-3",
      marks: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-3-2",
      examId: "exm-3",
      questionText: "A projectile is launched at a 45-degree angle. Neglecting air resistance, what component of velocity remains constant?",
      optionA: "Vertical component",
      optionB: "Horizontal component",
      optionC: "Total instantaneous velocity",
      optionD: "Acceleration vector",
      correctOption: "B",
      difficulty: "MEDIUM",
      subjectId: "sub-3",
      marks: 3,
      createdAt: new Date().toISOString(),
    }
  ];

  return {
    users,
    subjects,
    exams,
    questions,
    studentAnswers: [],
    results: [],
    proctorLogs: [],
    notifications: [
      {
        id: "nt-1",
        userId: "usr-student",
        title: "Welcome to AI Proctoring System",
        message: "You can find your upcoming exams in your dashboard. Make sure your camera and mic work fine.",
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ],
  };
};

// Singleton Database
let db: Database;

export function loadDb(): Database {
  if (db) return db;
  try {
    if (fs.existsSync(DB_PATH)) {
      const content = fs.readFileSync(DB_PATH, "utf-8");
      db = JSON.parse(content);
      // Clean up duplicates if any
      return db;
    }
  } catch (err) {
    console.error("Failed to load db file. Falling back to seed.", err);
  }
  db = getSeedData();
  saveDb();
  return db;
}

export function saveDb(): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save db file.", err);
  }
}

// Helpers
export function generateAccessToken(user: User): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "1d" } // long expiry for convenient development/testing
  );
}

export function generateRefreshToken(user: User): string {
  return jwt.sign(
    { id: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
}
