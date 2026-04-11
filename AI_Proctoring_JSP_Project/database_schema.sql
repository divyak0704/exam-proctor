-- B) MySQL SQL schema for Proctoring Features

-- 1. Table to store proctoring violations
CREATE TABLE IF NOT EXISTS proctoring_violations (
    violation_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    exam_id INT NOT NULL,
    violation_type VARCHAR(50) NOT NULL, -- e.g. FULLSCREEN_EXIT, FACE_MISSING, MULTIPLE_FACES, IDENTITY_MISMATCH, TAB_SWITCH
    details VARCHAR(255),
    snapshot_path VARCHAR(255), -- Optional path to a captured image
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table to store the active exam sessions
CREATE TABLE IF NOT EXISTS active_exam_sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    exam_id INT NOT NULL,
    warning_count INT DEFAULT 0,
    face_status VARCHAR(50) DEFAULT 'Face OK', -- e.g. Face OK, Face Missing, Multiple Faces, Identity Mismatch
    identity_status VARCHAR(50) DEFAULT 'Verified',
    latest_snapshot VARCHAR(255),
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active TINYINT(1) DEFAULT 1
);

-- 3. Table to store reference face descriptor (if doing DB-based reference points)
-- A face descriptor in face-api.js is an array of 128 floats. We can store it as a JSON string.
CREATE TABLE IF NOT EXISTS student_face_reference (
    reference_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    face_descriptor JSON NOT NULL, -- JSON array of 128 floats
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);
