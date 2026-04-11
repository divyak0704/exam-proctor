package com.examproctor.dao;

import com.examproctor.model.ExamAttempt;
import com.examproctor.model.ProctoringLog;
import com.examproctor.util.DBConnection;

import java.sql.*;
import java.util.*;

public class ExamAttemptDAO {

    public int createAttempt(ExamAttempt attempt) throws SQLException {
        String sql = "INSERT INTO exam_attempts (attempt_id, exam_id, student_id, start_time, max_score, status, face_verified) " +
                "VALUES (?, ?, ?, NOW(), ?, 'IN_PROGRESS', ?) RETURNING id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, attempt.getAttemptId());
            ps.setInt(2, attempt.getExamId());
            ps.setInt(3, attempt.getStudentId());
            ps.setInt(4, attempt.getMaxScore());
            ps.setBoolean(5, attempt.isFaceVerified());
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);
        }
        return -1;
    }

    public void saveAnswer(int attemptId, int questionId, String answer) throws SQLException {
        // Upsert answer
        String sql = "INSERT INTO student_answers (attempt_id, question_id, selected_answer, answered_at) " +
                "VALUES (?, ?, ?, NOW()) ON CONFLICT DO NOTHING";
        // First try update
        String update = "UPDATE student_answers SET selected_answer = ?, answered_at = NOW() " +
                "WHERE attempt_id = ? AND question_id = ?";
        try (Connection conn = DBConnection.getConnection()) {
            // Try update first
            try (PreparedStatement ps = conn.prepareStatement(update)) {
                ps.setString(1, answer);
                ps.setInt(2, attemptId);
                ps.setInt(3, questionId);
                int rows = ps.executeUpdate();
                if (rows == 0) {
                    // Insert if no existing row
                    try (PreparedStatement ps2 = conn.prepareStatement(sql)) {
                        ps2.setInt(1, attemptId);
                        ps2.setInt(2, questionId);
                        ps2.setString(3, answer);
                        ps2.executeUpdate();
                    }
                }
            }
        }
    }

    public void submitExam(int attemptId) throws SQLException {
        // Calculate score
        String scoreQuery = "UPDATE student_answers sa SET " +
                "is_correct = (sa.selected_answer = q.correct_answer), " +
                "marks_awarded = CASE WHEN sa.selected_answer = q.correct_answer THEN q.marks ELSE 0 END " +
                "FROM questions q WHERE sa.question_id = q.id AND sa.attempt_id = ?";

        String totalQuery = "UPDATE exam_attempts SET " +
                "total_score = (SELECT COALESCE(SUM(marks_awarded), 0) FROM student_answers WHERE attempt_id = ?), " +
                "percentage = CASE WHEN max_score > 0 THEN " +
                "  (SELECT COALESCE(SUM(marks_awarded), 0) FROM student_answers WHERE attempt_id = ?) * 100.0 / max_score " +
                "ELSE 0 END, " +
                "submitted_at = NOW(), end_time = NOW(), status = 'SUBMITTED' WHERE id = ?";

        try (Connection conn = DBConnection.getConnection()) {
            try (PreparedStatement ps = conn.prepareStatement(scoreQuery)) {
                ps.setInt(1, attemptId);
                ps.executeUpdate();
            }
            try (PreparedStatement ps = conn.prepareStatement(totalQuery)) {
                ps.setInt(1, attemptId);
                ps.setInt(2, attemptId);
                ps.setInt(3, attemptId);
                ps.executeUpdate();
            }
        }
    }

    public ExamAttempt findById(int id) throws SQLException {
        String sql = "SELECT ea.*, e.title as exam_title, e.exam_id as exam_id_str, u.full_name as student_name, u.user_id as student_user_id " +
                "FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id " +
                "JOIN students s ON ea.student_id = s.id JOIN users u ON s.user_id = u.id WHERE ea.id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapAttempt(rs);
        }
        return null;
    }

    public ExamAttempt findActiveAttempt(int examId, int studentId) throws SQLException {
        String sql = "SELECT ea.*, e.title as exam_title, e.exam_id as exam_id_str, u.full_name as student_name, u.user_id as student_user_id " +
                "FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id " +
                "JOIN students s ON ea.student_id = s.id JOIN users u ON s.user_id = u.id " +
                "WHERE ea.exam_id = ? AND ea.student_id = ? AND ea.status = 'IN_PROGRESS'";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, examId);
            ps.setInt(2, studentId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapAttempt(rs);
        }
        return null;
    }

    public int getAttemptCount(int examId, int studentId) throws SQLException {
        String sql = "SELECT COUNT(*) FROM exam_attempts WHERE exam_id = ? AND student_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, examId);
            ps.setInt(2, studentId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    public List<ExamAttempt> findByStudent(int studentId) throws SQLException {
        List<ExamAttempt> attempts = new ArrayList<>();
        String sql = "SELECT ea.*, e.title as exam_title, e.exam_id as exam_id_str, u.full_name as student_name, u.user_id as student_user_id " +
                "FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id " +
                "JOIN students s ON ea.student_id = s.id JOIN users u ON s.user_id = u.id " +
                "WHERE ea.student_id = ? ORDER BY ea.created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, studentId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) attempts.add(mapAttempt(rs));
        }
        return attempts;
    }

    public List<ExamAttempt> findByExam(int examId) throws SQLException {
        List<ExamAttempt> attempts = new ArrayList<>();
        String sql = "SELECT ea.*, e.title as exam_title, e.exam_id as exam_id_str, u.full_name as student_name, u.user_id as student_user_id " +
                "FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id " +
                "JOIN students s ON ea.student_id = s.id JOIN users u ON s.user_id = u.id " +
                "WHERE ea.exam_id = ? ORDER BY ea.created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, examId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) attempts.add(mapAttempt(rs));
        }
        return attempts;
    }

    public List<ExamAttempt> findAllAttempts() throws SQLException {
        List<ExamAttempt> attempts = new ArrayList<>();
        String sql = "SELECT ea.*, e.title as exam_title, e.exam_id as exam_id_str, u.full_name as student_name, u.user_id as student_user_id " +
                "FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id " +
                "JOIN students s ON ea.student_id = s.id JOIN users u ON s.user_id = u.id " +
                "ORDER BY ea.created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) attempts.add(mapAttempt(rs));
        }
        return attempts;
    }

    public List<ExamAttempt> findFlaggedAttempts() throws SQLException {
        List<ExamAttempt> attempts = new ArrayList<>();
        String sql = "SELECT ea.*, e.title as exam_title, e.exam_id as exam_id_str, u.full_name as student_name, u.user_id as student_user_id " +
                "FROM exam_attempts ea JOIN exams e ON ea.exam_id = e.id " +
                "JOIN students s ON ea.student_id = s.id JOIN users u ON s.user_id = u.id " +
                "WHERE ea.proctoring_status IN ('SUSPICIOUS', 'HIGH_RISK', 'NEEDS_MANUAL_REVIEW') " +
                "ORDER BY ea.risk_score DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) attempts.add(mapAttempt(rs));
        }
        return attempts;
    }

    public void updateRiskScore(int attemptId, int riskScore) throws SQLException {
        String proctoringStatus;
        if (riskScore < 20) proctoringStatus = "NORMAL";
        else if (riskScore < 50) proctoringStatus = "SUSPICIOUS";
        else proctoringStatus = "HIGH_RISK";

        String sql = "UPDATE exam_attempts SET risk_score = ?, proctoring_status = ? WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, riskScore);
            ps.setString(2, proctoringStatus);
            ps.setInt(3, attemptId);
            ps.executeUpdate();
        }
    }

    // Proctoring log methods
    public void logProctoringEvent(ProctoringLog log) throws SQLException {
        String sql = "INSERT INTO proctoring_logs (attempt_id, event_type, event_description, severity, risk_points) " +
                "VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, log.getAttemptId());
            ps.setString(2, log.getEventType());
            ps.setString(3, log.getEventDescription());
            ps.setString(4, log.getSeverity());
            ps.setInt(5, log.getRiskPoints());
            ps.executeUpdate();
        }

        // Update risk score on attempt
        String updateRisk = "UPDATE exam_attempts SET risk_score = risk_score + ? WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(updateRisk)) {
            ps.setInt(1, log.getRiskPoints());
            ps.setInt(2, log.getAttemptId());
            ps.executeUpdate();
        }

        // Update proctoring status based on new total risk
        String getRisk = "SELECT risk_score FROM exam_attempts WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(getRisk)) {
            ps.setInt(1, log.getAttemptId());
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                int totalRisk = rs.getInt(1);
                updateRiskScore(log.getAttemptId(), totalRisk);
            }
        }
    }

    public List<ProctoringLog> getProctoringLogs(int attemptId) throws SQLException {
        List<ProctoringLog> logs = new ArrayList<>();
        String sql = "SELECT * FROM proctoring_logs WHERE attempt_id = ? ORDER BY timestamp";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, attemptId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                ProctoringLog log = new ProctoringLog();
                log.setId(rs.getInt("id"));
                log.setAttemptId(rs.getInt("attempt_id"));
                log.setEventType(rs.getString("event_type"));
                log.setEventDescription(rs.getString("event_description"));
                log.setSeverity(rs.getString("severity"));
                log.setRiskPoints(rs.getInt("risk_points"));
                log.setTimestamp(rs.getTimestamp("timestamp"));
                logs.add(log);
            }
        }
        return logs;
    }

    public Map<String, Object> getProctoringReport(int attemptId) throws SQLException {
        Map<String, Object> report = new HashMap<>();
        ExamAttempt attempt = findById(attemptId);
        if (attempt != null) {
            report.put("attempt", attempt);
            report.put("logs", getProctoringLogs(attemptId));

            // Get event counts
            String countSql = "SELECT event_type, COUNT(*) as cnt, SUM(risk_points) as total_risk " +
                    "FROM proctoring_logs WHERE attempt_id = ? GROUP BY event_type";
            List<Map<String, Object>> eventSummary = new ArrayList<>();
            try (Connection conn = DBConnection.getConnection();
                 PreparedStatement ps = conn.prepareStatement(countSql)) {
                ps.setInt(1, attemptId);
                ResultSet rs = ps.executeQuery();
                while (rs.next()) {
                    Map<String, Object> ev = new HashMap<>();
                    ev.put("eventType", rs.getString("event_type"));
                    ev.put("count", rs.getInt("cnt"));
                    ev.put("totalRiskPoints", rs.getInt("total_risk"));
                    eventSummary.add(ev);
                }
            }
            report.put("eventSummary", eventSummary);
        }
        return report;
    }

    public Map<String, Object> getStudentAnswers(int attemptId) throws SQLException {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> answers = new ArrayList<>();
        String sql = "SELECT sa.*, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer " +
                "FROM student_answers sa JOIN questions q ON sa.question_id = q.id WHERE sa.attempt_id = ? ORDER BY sa.id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, attemptId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Map<String, Object> a = new HashMap<>();
                a.put("questionId", rs.getInt("question_id"));
                a.put("questionText", rs.getString("question_text"));
                a.put("optionA", rs.getString("option_a"));
                a.put("optionB", rs.getString("option_b"));
                a.put("optionC", rs.getString("option_c"));
                a.put("optionD", rs.getString("option_d"));
                a.put("selectedAnswer", rs.getString("selected_answer"));
                a.put("correctAnswer", rs.getString("correct_answer"));
                a.put("isCorrect", rs.getBoolean("is_correct"));
                a.put("marksAwarded", rs.getDouble("marks_awarded"));
                answers.add(a);
            }
        }
        result.put("answers", answers);
        return result;
    }

    private ExamAttempt mapAttempt(ResultSet rs) throws SQLException {
        ExamAttempt a = new ExamAttempt();
        a.setId(rs.getInt("id"));
        a.setAttemptId(rs.getString("attempt_id"));
        a.setExamId(rs.getInt("exam_id"));
        a.setStudentId(rs.getInt("student_id"));
        a.setStartTime(rs.getTimestamp("start_time"));
        a.setEndTime(rs.getTimestamp("end_time"));
        a.setSubmittedAt(rs.getTimestamp("submitted_at"));
        a.setTotalScore(rs.getDouble("total_score"));
        a.setMaxScore(rs.getInt("max_score"));
        a.setPercentage(rs.getDouble("percentage"));
        a.setRiskScore(rs.getInt("risk_score"));
        a.setProctoringStatus(rs.getString("proctoring_status"));
        a.setStatus(rs.getString("status"));
        a.setFaceVerified(rs.getBoolean("face_verified"));
        a.setCreatedAt(rs.getTimestamp("created_at"));
        try { a.setExamTitle(rs.getString("exam_title")); } catch (Exception ignored) {}
        try { a.setExamIdStr(rs.getString("exam_id_str")); } catch (Exception ignored) {}
        try { a.setStudentName(rs.getString("student_name")); } catch (Exception ignored) {}
        try { a.setStudentUserId(rs.getString("student_user_id")); } catch (Exception ignored) {}
        return a;
    }
}
