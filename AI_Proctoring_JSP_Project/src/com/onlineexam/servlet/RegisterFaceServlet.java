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

@WebServlet("/RegisterFaceServlet")
public class RegisterFaceServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String userIdStr = request.getParameter("user_id");
        String faceDescriptor = request.getParameter("descriptor"); // JSON Array String

        if (userIdStr == null || faceDescriptor == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int userId = Integer.parseInt(userIdStr);
            
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/onlineexam", "root", "password"); 
            
            // Check if exists
            String insertQuery = "INSERT INTO student_face_reference (user_id, face_descriptor) VALUES (?, ?) ON DUPLICATE KEY UPDATE face_descriptor=?";
            PreparedStatement ps = con.prepareStatement(insertQuery);
            ps.setInt(1, userId);
            ps.setString(2, faceDescriptor);
            ps.setString(3, faceDescriptor);
            
            ps.executeUpdate();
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
