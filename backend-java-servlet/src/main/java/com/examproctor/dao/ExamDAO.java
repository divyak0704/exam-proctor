package com.examproctor.dao;

import com.examproctor.model.Exam;
import com.examproctor.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ExamDAO {

    public int createExam(Exam exam) throws SQLException {
        String sql = "INSERT INTO exams (exam_id, title, subject_id, topic_id, duration_minutes, total_marks, " +
                "start_datetime, end_datetime, num_questions, negative_marking, negative_mark_value, " +
                "fullscreen_required, proctoring_enabled, allowed_attempts, status, created_by) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, exam.getExamId());
            ps.setString(2, exam.getTitle());
            ps.setInt(3, exam.getSubjectId());
            if (exam.getTopicId() != null) ps.setInt(4, exam.getTopicId());
            else ps.setNull(4, Types.INTEGER);
            ps.setInt(5, exam.getDurationMinutes());
            ps.setInt(6, exam.getTotalMarks());
            ps.setTimestamp(7, exam.getStartDatetime());
            ps.setTimestamp(8, exam.getEndDatetime());
            ps.setInt(9, exam.getNumQuestions());
            ps.setBoolean(10, exam.isNegativeMarking());
            ps.setDouble(11, exam.getNegativeMarkValue());
            ps.setBoolean(12, exam.isFullscreenRequired());
            ps.setBoolean(13, exam.isProctoringEnabled());
            ps.setInt(14, exam.getAllowedAttempts());
            ps.setString(15, exam.getStatus());
            ps.setInt(16, exam.getCreatedBy());
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);
        }
        return -1;
    }

    public List<Exam> findAll() throws SQLException {
        List<Exam> exams = new ArrayList<>();
        String sql = "SELECT e.*, s.subject_name, t.topic_name, u.full_name as created_by_name " +
                "FROM exams e LEFT JOIN subjects s ON e.subject_id = s.id " +
                "LEFT JOIN topics t ON e.topic_id = t.id " +
                "LEFT JOIN users u ON e.created_by = u.id ORDER BY e.created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) exams.add(mapExam(rs));
        }
        return exams;
    }

    public List<Exam> findPublished() throws SQLException {
        List<Exam> exams = new ArrayList<>();
        String sql = "SELECT e.*, s.subject_name, t.topic_name, u.full_name as created_by_name " +
                "FROM exams e LEFT JOIN subjects s ON e.subject_id = s.id " +
                "LEFT JOIN topics t ON e.topic_id = t.id " +
                "LEFT JOIN users u ON e.created_by = u.id " +
                "WHERE e.status IN ('PUBLISHED', 'ACTIVE') AND e.end_datetime > NOW() ORDER BY e.start_datetime";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) exams.add(mapExam(rs));
        }
        return exams;
    }

    public Exam findById(int id) throws SQLException {
        String sql = "SELECT e.*, s.subject_name, t.topic_name, u.full_name as created_by_name " +
                "FROM exams e LEFT JOIN subjects s ON e.subject_id = s.id " +
                "LEFT JOIN topics t ON e.topic_id = t.id " +
                "LEFT JOIN users u ON e.created_by = u.id WHERE e.id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapExam(rs);
        }
        return null;
    }

    public int getExamCount() throws SQLException {
        String sql = "SELECT COUNT(*) FROM exams";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    public void assignQuestion(int examId, int questionId, int order, int marks) throws SQLException {
        String sql = "INSERT INTO exam_questions (exam_id, question_id, question_order, marks) VALUES (?, ?, ?, ?) " +
                "ON CONFLICT (exam_id, question_id) DO UPDATE SET question_order = ?, marks = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, examId);
            ps.setInt(2, questionId);
            ps.setInt(3, order);
            ps.setInt(4, marks);
            ps.setInt(5, order);
            ps.setInt(6, marks);
            ps.executeUpdate();
        }
    }

    public void updateStatus(int examId, String status) throws SQLException {
        String sql = "UPDATE exams SET status = ? WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, examId);
            ps.executeUpdate();
        }
    }

    public Exam findByExamId(String examId) throws SQLException {
        String sql = "SELECT e.*, s.subject_name, t.topic_name, u.full_name as created_by_name " +
                "FROM exams e LEFT JOIN subjects s ON e.subject_id = s.id " +
                "LEFT JOIN topics t ON e.topic_id = t.id " +
                "LEFT JOIN users u ON e.created_by = u.id WHERE e.exam_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, examId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapExam(rs);
        }
        return null;
    }

    private Exam mapExam(ResultSet rs) throws SQLException {
        Exam e = new Exam();
        e.setId(rs.getInt("id"));
        e.setExamId(rs.getString("exam_id"));
        e.setTitle(rs.getString("title"));
        e.setSubjectId(rs.getInt("subject_id"));
        e.setTopicId(rs.getObject("topic_id") != null ? rs.getInt("topic_id") : null);
        e.setDurationMinutes(rs.getInt("duration_minutes"));
        e.setTotalMarks(rs.getInt("total_marks"));
        e.setStartDatetime(rs.getTimestamp("start_datetime"));
        e.setEndDatetime(rs.getTimestamp("end_datetime"));
        e.setNumQuestions(rs.getInt("num_questions"));
        e.setNegativeMarking(rs.getBoolean("negative_marking"));
        e.setNegativeMarkValue(rs.getDouble("negative_mark_value"));
        e.setFullscreenRequired(rs.getBoolean("fullscreen_required"));
        e.setProctoringEnabled(rs.getBoolean("proctoring_enabled"));
        e.setAllowedAttempts(rs.getInt("allowed_attempts"));
        e.setStatus(rs.getString("status"));
        e.setCreatedBy(rs.getInt("created_by"));
        e.setCreatedAt(rs.getTimestamp("created_at"));
        e.setUpdatedAt(rs.getTimestamp("updated_at"));
        try { e.setSubjectName(rs.getString("subject_name")); } catch (Exception ignored) {}
        try { e.setTopicName(rs.getString("topic_name")); } catch (Exception ignored) {}
        try { e.setCreatedByName(rs.getString("created_by_name")); } catch (Exception ignored) {}
        return e;
    }
}
