package com.examproctor.dao;

import com.examproctor.util.DBConnection;
import java.sql.*;
import java.util.*;

/**
 * DAO for subjects and topics lookup.
 */
public class SubjectDAO {

    public List<Map<String, Object>> findAllSubjects() throws SQLException {
        List<Map<String, Object>> subjects = new ArrayList<>();
        String sql = "SELECT * FROM subjects ORDER BY id";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                Map<String, Object> s = new HashMap<>();
                s.put("id", rs.getInt("id"));
                s.put("subjectCode", rs.getString("subject_code"));
                s.put("subjectName", rs.getString("subject_name"));
                s.put("description", rs.getString("description"));
                subjects.add(s);
            }
        }
        return subjects;
    }

    public List<Map<String, Object>> findTopicsBySubject(int subjectId) throws SQLException {
        List<Map<String, Object>> topics = new ArrayList<>();
        String sql = "SELECT * FROM topics WHERE subject_id = ? ORDER BY id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, subjectId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Map<String, Object> t = new HashMap<>();
                t.put("id", rs.getInt("id"));
                t.put("subjectId", rs.getInt("subject_id"));
                t.put("topicName", rs.getString("topic_name"));
                t.put("description", rs.getString("description"));
                topics.add(t);
            }
        }
        return topics;
    }

    public List<Map<String, Object>> findAllTopics() throws SQLException {
        List<Map<String, Object>> topics = new ArrayList<>();
        String sql = "SELECT t.*, s.subject_name FROM topics t JOIN subjects s ON t.subject_id = s.id ORDER BY t.id";
        try (Connection conn = DBConnection.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                Map<String, Object> t = new HashMap<>();
                t.put("id", rs.getInt("id"));
                t.put("subjectId", rs.getInt("subject_id"));
                t.put("topicName", rs.getString("topic_name"));
                t.put("subjectName", rs.getString("subject_name"));
                topics.add(t);
            }
        }
        return topics;
    }
}
