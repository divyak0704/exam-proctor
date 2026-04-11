package com.onlineexam.servlet;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@WebServlet("/LogViolationServlet")
public class LogViolationServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String userIdStr = request.getParameter("user_id");
        String examIdStr = request.getParameter("exam_id");
        String violationType = request.getParameter("violation_type");
        String details = request.getParameter("details");

        if (userIdStr == null || examIdStr == null || violationType == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        int userId = Integer.parseInt(userIdStr);
        int examId = Integer.parseInt(examIdStr);

        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/onlineexam", "root", "password"); // configure DB creds

            // 1. Insert violation record
            String insertQuery = "INSERT INTO proctoring_violations (user_id, exam_id, violation_type, details) VALUES (?, ?, ?, ?)";
            PreparedStatement ps1 = con.prepareStatement(insertQuery);
            ps1.setInt(1, userId);
            ps1.setInt(2, examId);
            ps1.setString(3, violationType);
            ps1.setString(4, details);
            ps1.executeUpdate();
            
            // 2. Update active session warning count & status
            String updateQuery = "UPDATE active_exam_sessions SET warning_count = warning_count + 1 ";
            
            if ("FACE_MISSING".equals(violationType)) {
                updateQuery += ", face_status='Face Missing' ";
            } else if ("MULTIPLE_FACES".equals(violationType)) {
                updateQuery += ", face_status='Multiple Faces' ";
            } else if ("IDENTITY_MISMATCH".equals(violationType)) {
                updateQuery += ", identity_status='Mismatch' ";
            }
            
            updateQuery += " WHERE user_id=? AND exam_id=? AND is_active=1";
            PreparedStatement ps2 = con.prepareStatement(updateQuery);
            ps2.setInt(1, userId);
            ps2.setInt(2, examId);
            ps2.executeUpdate();

            con.close();

            response.setContentType("application/json");
            PrintWriter out = response.getWriter();
            out.print("{\"status\":\"success\"}");
            out.flush();
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }
}
