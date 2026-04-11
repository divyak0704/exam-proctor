-- ============================================================
-- AI-Powered Online Examination System with Automated Proctoring
-- PostgreSQL Database Schema
-- ============================================================

-- Drop tables if they exist (in reverse dependency order)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS proctoring_summary CASCADE;
DROP TABLE IF EXISTS proctoring_logs CASCADE;
DROP TABLE IF EXISTS face_templates CASCADE;
DROP TABLE IF EXISTS student_answers CASCADE;
DROP TABLE IF EXISTS exam_attempts CASCADE;
DROP TABLE IF EXISTS exam_questions CASCADE;
DROP TABLE IF EXISTS questions CASCADE;
DROP TABLE IF EXISTS exams CASCADE;
DROP TABLE IF EXISTS topics CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS faculty CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- 1. USERS TABLE (base table for all user types)
-- ============================================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(20) UNIQUE NOT NULL,       -- STU20260001, FAC20260001, ADM20260001
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('STUDENT', 'FACULTY', 'ADMIN')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_users_role ON users(role);

-- ============================================================
-- 2. STUDENTS TABLE
-- ============================================================
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    student_id VARCHAR(20) UNIQUE NOT NULL,
    department VARCHAR(100),
    year_semester VARCHAR(50),
    face_image_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_students_user_id ON students(user_id);

-- ============================================================
-- 3. FACULTY TABLE
-- ============================================================
CREATE TABLE faculty (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    faculty_id VARCHAR(20) UNIQUE NOT NULL,
    department VARCHAR(100),
    designation VARCHAR(100),
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_faculty_user_id ON faculty(user_id);

-- ============================================================
-- 4. ADMINS TABLE
-- ============================================================
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    admin_id VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 5. SUBJECTS TABLE
-- ============================================================
CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    subject_code VARCHAR(20) UNIQUE NOT NULL,
    subject_name VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 6. TOPICS TABLE
-- ============================================================
CREATE TABLE topics (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
    topic_name VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_topics_subject ON topics(subject_id);

-- ============================================================
-- 7. EXAMS TABLE
-- ============================================================
CREATE TABLE exams (
    id SERIAL PRIMARY KEY,
    exam_id VARCHAR(30) UNIQUE NOT NULL,       -- EXAM-CSE-2026-001
    title VARCHAR(300) NOT NULL,
    subject_id INTEGER REFERENCES subjects(id),
    topic_id INTEGER REFERENCES topics(id),
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    total_marks INTEGER NOT NULL DEFAULT 100,
    start_datetime TIMESTAMP NOT NULL,
    end_datetime TIMESTAMP NOT NULL,
    num_questions INTEGER DEFAULT 10,
    negative_marking BOOLEAN DEFAULT FALSE,
    negative_mark_value NUMERIC(3,2) DEFAULT 0.25,
    fullscreen_required BOOLEAN DEFAULT TRUE,
    proctoring_enabled BOOLEAN DEFAULT TRUE,
    allowed_attempts INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ACTIVE', 'COMPLETED')),
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_exams_exam_id ON exams(exam_id);
CREATE INDEX idx_exams_status ON exams(status);

-- ============================================================
-- 8. QUESTIONS TABLE
-- ============================================================
CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    question_id VARCHAR(20) UNIQUE NOT NULL,
    subject_id INTEGER REFERENCES subjects(id),
    topic_id INTEGER REFERENCES topics(id),
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    marks INTEGER DEFAULT 1,
    difficulty VARCHAR(20) DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_questions_subject ON questions(subject_id);
CREATE INDEX idx_questions_topic ON questions(topic_id);

-- ============================================================
-- 9. EXAM_QUESTIONS (junction table)
-- ============================================================
CREATE TABLE exam_questions (
    id SERIAL PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    question_order INTEGER DEFAULT 0,
    marks INTEGER DEFAULT 1,
    UNIQUE(exam_id, question_id)
);
CREATE INDEX idx_eq_exam ON exam_questions(exam_id);

-- ============================================================
-- 10. EXAM_ATTEMPTS TABLE
-- ============================================================
CREATE TABLE exam_attempts (
    id SERIAL PRIMARY KEY,
    attempt_id VARCHAR(30) UNIQUE NOT NULL,
    exam_id INTEGER REFERENCES exams(id),
    student_id INTEGER REFERENCES students(id),
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    submitted_at TIMESTAMP,
    total_score NUMERIC(6,2) DEFAULT 0,
    max_score INTEGER DEFAULT 0,
    percentage NUMERIC(5,2) DEFAULT 0,
    risk_score INTEGER DEFAULT 0,
    proctoring_status VARCHAR(30) DEFAULT 'NORMAL'
        CHECK (proctoring_status IN ('NORMAL', 'SUSPICIOUS', 'HIGH_RISK', 'NEEDS_MANUAL_REVIEW')),
    status VARCHAR(20) DEFAULT 'IN_PROGRESS'
        CHECK (status IN ('IN_PROGRESS', 'SUBMITTED', 'AUTO_SUBMITTED', 'TERMINATED')),
    face_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_attempts_exam ON exam_attempts(exam_id);
CREATE INDEX idx_attempts_student ON exam_attempts(student_id);

-- ============================================================
-- 11. STUDENT_ANSWERS TABLE
-- ============================================================
CREATE TABLE student_answers (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER REFERENCES exam_attempts(id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(id),
    selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D')),
    is_correct BOOLEAN,
    marks_awarded NUMERIC(4,2) DEFAULT 0,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_sa_attempt ON student_answers(attempt_id);

-- ============================================================
-- 12. PROCTORING_LOGS TABLE
-- ============================================================
CREATE TABLE proctoring_logs (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER REFERENCES exam_attempts(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    event_description TEXT,
    severity VARCHAR(20) DEFAULT 'LOW' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    risk_points INTEGER DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);
CREATE INDEX idx_pl_attempt ON proctoring_logs(attempt_id);
CREATE INDEX idx_pl_event ON proctoring_logs(event_type);

-- ============================================================
-- 13. PROCTORING_SUMMARY TABLE
-- ============================================================
CREATE TABLE proctoring_summary (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER REFERENCES exam_attempts(id) ON DELETE CASCADE UNIQUE,
    total_risk_score INTEGER DEFAULT 0,
    face_not_detected_count INTEGER DEFAULT 0,
    multiple_face_count INTEGER DEFAULT 0,
    face_mismatch_count INTEGER DEFAULT 0,
    looking_away_count INTEGER DEFAULT 0,
    head_movement_count INTEGER DEFAULT 0,
    phone_detected_count INTEGER DEFAULT 0,
    voice_detected_count INTEGER DEFAULT 0,
    tab_switch_count INTEGER DEFAULT 0,
    fullscreen_exit_count INTEGER DEFAULT 0,
    screen_share_stop_count INTEGER DEFAULT 0,
    shortcut_violation_count INTEGER DEFAULT 0,
    overall_status VARCHAR(30) DEFAULT 'NORMAL',
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 14. FACE_TEMPLATES TABLE
-- ============================================================
CREATE TABLE face_templates (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    face_image_data TEXT,              -- base64 encoded reference image
    face_descriptor TEXT,              -- JSON array of face descriptor values
    captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
CREATE INDEX idx_ft_student ON face_templates(student_id);

-- ============================================================
-- 15. AUDIT_LOGS TABLE
-- ============================================================
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(50),
    details TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);

-- ============================================================
-- Auto-update trigger for updated_at columns
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_faculty_updated_at BEFORE UPDATE ON faculty
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON exams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_attempts_updated_at BEFORE UPDATE ON exam_attempts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
