# ProctorGuard AI - Online Examination & AI Proctoring Platform

ProctorGuard AI is a highly secure, production-ready online examination and AI-assisted proctoring platform designed using modern React, Node.js, Express, and Tailwind CSS. It empowers schools and testing centers to deliver tamper-proof academic evaluations.

---

## 🚀 Core Features

### 1. Robust Authentication & Secure Roles
- **JSON Web Tokens (JWT)**: Stateful credentials with quick-access access/refresh tokens.
- **Biometric & OTP Verification**: Integrated 6-digit email OTP verify checks, quick-fill recovery OTPs, and pre-test biometric facial scanning.
- **Role-Based Security**: Complete Student vs. Admin role dashboards.

### 2. Live AI Proctoring Workspace
- **Real-time WebRTC Streaming**: Dynamic camera feed with responsive face bounding boxes, tracking presence anomalies, multiple faces, looking-away, or phone detections.
- **Audio Noise Analysis**: Live decibel analysis of microphones, logging sound spikes automatically.
- **Sandbox Environment Enforcement**: 
  - Restricts copy/paste commands and right clicks.
  - Intercepts F12 and standard DevTools key combinations.
  - Enforces continuous fullscreen mode; alerts admins instantly upon focus loss or tab switching.

### 3. Comprehensive Administrative Control
- **Exam Builder**: Create, update, or delete exam durations and passing marks.
- **MCQ CSV Importer**: Paste comma-separated questions to instantly populate assessments with custom difficulty levels and weights.
- **Performance Analytics**: Elegant interactive Recharts visualizations tracking average scoring, difficulty accuracy margins, student bell curve distributions, and security compliance charts.

---

## 🛠️ Project Directory Architecture

```bash
├── prisma/
│   └── schema.prisma        # Database Schema Models (Users, Exams, Questions, Logs)
├── server/
│   ├── db.ts                # Database Service (Mock Database fallback for instant sandbox)
│   └── routes.ts            # REST APIs (Auth, Exams, Questions, Submissions, Alerts)
├── src/
│   ├── components/
│   │   ├── NotificationCenter.tsx  # Dynamic Security alerts & code notifications
│   │   └── ProctorSystem.tsx       # Live WebRTC stream & anomaly event controller
│   ├── contexts/
│   │   └── AuthContext.tsx         # Context-bound credentials provider
│   ├── pages/
│   │   ├── LandingPage.tsx         # Platform landing & feature showcase
│   │   ├── LoginPage.tsx           # Quick-fill credentials form
│   │   ├── RegisterPage.tsx        # Profile creation
│   │   ├── VerifyOtpPage.tsx       # Biometric screening & verification code loader
│   │   ├── ForgotPasswordPage.tsx  # Secure OTP pass recovery
│   │   ├── StudentDashboard.tsx    # Live assessments list & history
│   │   ├── AdminDashboard.tsx      # Blueprint manager, CSV upload, and incident feed
│   │   ├── TakeExam.tsx            # Test taking room with timer & autosaves
│   │   ├── ResultPage.tsx          # Downloadable academic transcript card
│   │   └── AnalyticsDashboard.tsx  # Recharts performance trends
│   ├── App.tsx              # Main orchestrator & view navigator
│   ├── index.css            # Tailwind directives and Space Grotesk typography
│   └── main.tsx             # React entry point
├── Dockerfile               # Production multi-stage Container Specs
└── package.json             # Bundle dependencies
```

---

## 🏃 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```
The application will launch on **http://localhost:3000** automatically.

### 3. Build & Compile for Production
```bash
npm run build
npm run start
```

---

## 📊 Demo Credentials Included

For sandbox convenience, use these preset profiles to test Student or Admin views instantly:

| Profile Role | Email Address | Password | Features |
| :--- | :--- | :--- | :--- |
| **Professor (Admin)** | `admin@proctor.com` | `admin123` | Create exams, review captured violations, and analyze charting telemetry. |
| **Student** | `student@proctor.com` | `student123` | Complete preflight biometric checks, sit active exams, and download transcript reports. |

---
*Engineered by ProctorGuard Academic Solutions.*
