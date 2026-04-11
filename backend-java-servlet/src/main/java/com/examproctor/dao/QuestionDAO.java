package com.examproctor.dao;

import com.examproctor.model.Question;
import com.examproctor.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class QuestionDAO {

    public int createQuestion(Question q) throws SQLException {
        String sql = "INSERT INTO questions (question_id, subject_id, topic_id, question_text, option_a, option_b, " +
                "option_c, option_d, correct_answer, marks, difficulty, created_by) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, q.getQuestionId());
            ps.setInt(2, q.getSubjectId());
            ps.setObject(3, q.getTopicId(), java.sql.Types.INTEGER);
            ps.setString(4, q.getQuestionText());
            ps.setString(5, q.getOptionA());
            ps.setString(6, q.getOptionB());
            ps.setString(7, q.getOptionC());
            ps.setString(8, q.getOptionD());
            ps.setString(9, q.getCorrectAnswer());
            ps.setInt(10, q.getMarks());
            ps.setString(11, q.getDifficulty());
            ps.setInt(12, q.getCreatedBy());
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);
        }
        return -1;
    }

    public List<Question> findByExam(int examId) throws SQLException {
        List<Question> questions = new ArrayList<>();
        String sql = "SELECT q.*, eq.question_order, eq.marks as eq_marks, s.subject_name, t.topic_name " +
                "FROM questions q JOIN exam_questions eq ON q.id = eq.question_id " +
                "LEFT JOIN subjects s ON q.subject_id = s.id LEFT JOIN topics t ON q.topic_id = t.id " +
                "WHERE eq.exam_id = ? ORDER BY eq.question_order";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, examId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Question q = mapQuestion(rs);
                q.setQuestionOrder(rs.getInt("question_order"));
                questions.add(q);
            }
        }
        return questions;
    }

    public List<Question> findByExamForStudent(int examId) throws SQLException {
        // Same as findByExam but without correct_answer
        List<Question> questions = findByExam(examId);
        for (Question q : questions) {
            q.setCorrectAnswer(null); // Hide correct answer from student
        }
        return questions;
    }

    public List<Question> findByTopic(int topicId) throws SQLException {
        List<Question> questions = new ArrayList<>();
        String sql = "SELECT q.*, s.subject_name, t.topic_name FROM questions q " +
                "LEFT JOIN subjects s ON q.subject_id = s.id LEFT JOIN topics t ON q.topic_id = t.id " +
                "WHERE q.topic_id = ? ORDER BY q.id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, topicId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) questions.add(mapQuestion(rs));
        }
        return questions;
    }

    public List<Question> findBySubject(int subjectId) throws SQLException {
        List<Question> questions = new ArrayList<>();
        String sql = "SELECT q.*, s.subject_name, t.topic_name FROM questions q " +
                "LEFT JOIN subjects s ON q.subject_id = s.id LEFT JOIN topics t ON q.topic_id = t.id " +
                "WHERE q.subject_id = ? ORDER BY q.id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, subjectId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) questions.add(mapQuestion(rs));
        }
        return questions;
    }

    public List<Question> findAll() throws SQLException {
        List<Question> questions = new ArrayList<>();
        String sql = "SELECT q.*, s.subject_name, t.topic_name FROM questions q " +
                "LEFT JOIN subjects s ON q.subject_id = s.id LEFT JOIN topics t ON q.topic_id = t.id ORDER BY q.id";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) questions.add(mapQuestion(rs));
        }
        return questions;
    }

    public int getQuestionCount() throws SQLException {
        String sql = "SELECT COUNT(*) FROM questions";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    public void deleteQuestion(int id) throws SQLException {
        String sql = "DELETE FROM questions WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            ps.executeUpdate();
        }
    }

    private Question mapQuestion(ResultSet rs) throws SQLException {
        Question q = new Question();
        q.setId(rs.getInt("id"));
        q.setQuestionId(rs.getString("question_id"));
        q.setSubjectId(rs.getInt("subject_id"));
        q.setTopicId((Integer) rs.getObject("topic_id"));
        q.setQuestionText(rs.getString("question_text"));
        q.setOptionA(rs.getString("option_a"));
        q.setOptionB(rs.getString("option_b"));
        q.setOptionC(rs.getString("option_c"));
        q.setOptionD(rs.getString("option_d"));
        q.setCorrectAnswer(rs.getString("correct_answer"));
        q.setMarks(rs.getInt("marks"));
        q.setDifficulty(rs.getString("difficulty"));
        q.setCreatedBy(rs.getInt("created_by"));
        q.setCreatedAt(rs.getTimestamp("created_at"));
        try { q.setSubjectName(rs.getString("subject_name")); } catch (Exception ignored) {}
        try { q.setTopicName(rs.getString("topic_name")); } catch (Exception ignored) {}
        return q;
    }
}
