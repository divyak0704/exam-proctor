package com.examproctor.scratch;

import com.examproctor.util.DBConnection;
import java.sql.Connection;
import java.sql.Statement;

public class UpdateExamsTiming {
    public static void main(String[] args) {
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement()) {
            
            String sql = "UPDATE exams SET duration_minutes = num_questions";
            int rows = stmt.executeUpdate(sql);
            
            System.out.println("SUCCESS: Updated " + rows + " exams to follow the 1-min-per-question rule.");
            
        } catch (Exception e) {
            System.err.println("ERROR: Failed to update exams.");
            e.printStackTrace();
        }
    }
}
