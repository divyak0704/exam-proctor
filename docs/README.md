# AI-Powered Online Examination System with Automated Proctoring

## 🛡️ Project Overview

A full-stack web-based online examination platform with real-time AI proctoring and anti-cheating detection. Built as a Final Year Project for Computer Science & Engineering.

**This is a browser-based AI proctoring web application. Some anti-cheating features like complete OS-level screenshot prevention are not fully possible in standard web browsers. Therefore, the system implements best-effort browser-safe monitoring such as tab switching detection, fullscreen enforcement, shortcut logging, audio activity detection, face detection, and optional screen-share monitoring.**

## 🏗️ Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite |
| Backend | Plain Java Servlets + JSP |
| Database | PostgreSQL |
| Server | Apache Tomcat 9+ |
| AI/ML | MediaPipe, TensorFlow.js (COCO-SSD) |
| APIs | WebRTC, Web Audio API, Fullscreen API, Page Visibility API |

## 📂 Project Structure

```
/automated-exam-proctor
├── /frontend-react          # React + Vite Frontend
│   ├── /src
│   │   ├── /pages           # All page components
│   │   ├── /hooks           # Auth context & custom hooks
│   │   ├── /services        # API service layer
│   │   ├── App.jsx          # Main app with routing
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Complete design system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── /backend-java-servlet    # Java Servlet Backend
│   ├── pom.xml
│   └── /src/main/java/com/examproctor
│       ├── /controller      # Servlet controllers (6)
│       ├── /dao              # Data access objects (5)
│       ├── /model            # Entity models (5)
│       ├── /filter           # CORS & Auth filters (2)
│       └── /util             # Utilities (4)
├── /database
│   ├── schema.sql           # 15 PostgreSQL tables
│   └── seed.sql             # Sample data (50 MCQs)
└── /docs
    └── README.md
```

## 🚀 Setup Guide

### Prerequisites
- Java JDK 11+
- Apache Maven 3.6+
- Apache Tomcat 9+
- PostgreSQL 13+
- Node.js 18+ & npm

### Step 1: Database Setup
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE exam_proctor;

# Connect and run schema
\c exam_proctor
\i database/schema.sql
\i database/seed.sql
```

### Step 2: Backend Setup
```bash
cd backend-java-servlet

# Edit DB credentials in:
# src/main/java/com/examproctor/util/DBConnection.java

# Build WAR file
mvn clean package

# Deploy to Tomcat
cp target/exam-proctor.war $TOMCAT_HOME/webapps/
```

### Step 3: Frontend Setup
```bash
cd frontend-react
npm install
npm run dev
# Opens at http://localhost:5173
```

### Step 4: Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:8080/exam-proctor/api

### Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@examproctor.com | admin123 |
| Faculty | rajesh@examproctor.com | faculty123 |
| Student | ananya@examproctor.com | student123 |

## 🛡️ AI Proctoring Features

| Feature | Technology | Description |
|---------|-----------|-------------|
| Face Detection | MediaPipe / Canvas Heuristic | Detects face presence continuously |
| Face Verification | Reference comparison | Verifies correct student at exam start |
| Multiple Face Detection | Skin-tone analysis | Detects unauthorized persons |
| Head Movement | Face landmarks | Detects excessive head turning |
| Eye Gaze Detection | Face mesh landmarks | Detects looking away from screen |
| Object Detection | TensorFlow.js COCO-SSD | Detects phones, books, people |
| Audio Monitoring | Web Audio API | Detects voice/sound activity |
| Tab Switch Detection | Page Visibility API | Detects tab switches & minimize |
| Fullscreen Enforcement | Fullscreen API | Ensures student stays fullscreen |
| Shortcut Blocking | Keyboard events | Blocks Ctrl+C, PrintScreen, etc. |

## 📊 Risk Scoring

| Event | Points |
|-------|--------|
| No face detected > 3s | +10 |
| Multiple faces | +25 |
| Face mismatch | Block exam |
| Looking away > 5s | +8 |
| Excessive head movement | +5 |
| Mobile phone detected | +20 |
| Voice detected | +10 |
| Tab switch | +15 |
| Fullscreen exit | +15 |
| Screen share stopped | +20 |
| Shortcut violation | +5 each |

**Risk Levels:** 0-19 = Low | 20-49 = Medium | 50+ = High

## 🎓 API Endpoints

### Authentication
- `POST /api/auth/registerStudent` - Student registration
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user info

### Exams
- `GET /api/exams` - List exams
- `POST /api/exams/create` - Create exam
- `POST /api/exams/assignQuestions` - Assign questions

### Questions
- `GET /api/questions/all` - All questions
- `POST /api/questions/create` - Create question

### Exam Attempts
- `POST /api/exam/start` - Start exam
- `POST /api/exam/saveAnswer` - Save answer
- `POST /api/exam/submit` - Submit exam

### Proctoring
- `POST /api/proctoring/logEvent` - Log proctoring event
- `GET /api/proctoring/report?attemptId=X` - Get report

## 🔬 Research Novelty

| Feature | Traditional Approach | Our Implementation | Novelty |
|---------|---------------------|-------------------|---------|
| Face Detection | Desktop app with OpenCV | Browser-based MediaPipe/TF.js | No software installation needed |
| Object Detection | Server-side processing | Client-side COCO-SSD | Zero server GPU cost |
| Audio Monitoring | Keyword spotting | Energy-threshold heuristic | Lightweight, privacy-friendly |
| Tab Detection | Browser extension | Page Visibility API | No extension needed |
| Fullscreen | Not enforced | Fullscreen API | Built into exam flow |
| Risk Scoring | Manual review | Automated real-time scoring | Instant feedback |

## ❓ Viva Questions & Answers

1. **How does face detection work in browser?** — Uses MediaPipe Face Detection via WebAssembly, processed entirely client-side.
2. **Why browser-based proctoring vs desktop?** — No installation needed, cross-platform, accessible.
3. **How is security maintained?** — Java sessions, BCrypt password hashing, role-based auth filters.
4. **What are limitations?** — OS screenshots can't be fully blocked, requires good camera/internet.
5. **How does risk scoring work?** — Each violation adds points. 0-19=Low, 20-49=Medium, 50+=High risk.
6. **Future enhancements?** — Blockchain-based certificates, ML-based anomaly detection, biometric authentication.

## 📄 License
This project is developed for educational purposes as a Final Year Project.
