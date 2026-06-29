export interface User {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "STUDENT" | "SUPER_ADMIN";
  emailVerified: boolean;
  profilePic?: string;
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
  questionsCount?: number;
  completed?: boolean;
}

export interface Question {
  id: string;
  examId: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption?: "A" | "B" | "C" | "D"; // Admin only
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
  studentName: string;
  studentEmail: string;
  examId: string;
  examTitle: string;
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
  studentName: string;
  studentEmail: string;
  examTitle: string;
  violationType: string;
  screenshotUrl?: string;
  details?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminDashboardStats {
  stats: {
    totalStudents: number;
    totalExams: number;
    activeExams: number;
    completedExams: number;
    passPercentage: number;
    averageScore: number;
    totalViolations: number;
    highestScore: number;
    lowestScore: number;
  };
  analytics: {
    subjectPerformance: {
      subject: string;
      questionsCount: number;
      answersCount: number;
      accuracy: number;
    }[];
    scoreDistribution: {
      range: string;
      count: number;
    }[];
    difficultyWise: {
      difficulty: string;
      accuracy: number;
    }[];
    violationStats: {
      violation: string;
      count: number;
    }[];
  };
  recentLogs: ProctorLog[];
}
