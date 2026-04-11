package com.onlineexam.servlet;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.util.Base64;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@WebServlet("/SaveSnapshotServlet")
public class SaveSnapshotServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String userIdStr = request.getParameter("user_id");
        String examIdStr = request.getParameter("exam_id");
        String base64Image = request.getParameter("image"); // e.g. "data:image/jpeg;base64,/9j/4AAQSkZJRg..."

        if (userIdStr == null || examIdStr == null || base64Image == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return;
        }

        try {
            int userId = Integer.parseInt(userIdStr);
            int examId = Integer.parseInt(examIdStr);
            
            // 1. Save Image to File System
            String uploadPath = getServletContext().getRealPath("") + File.separator + "snapshots";
            File uploadDir = new File(uploadPath);
            if (!uploadDir.exists()) uploadDir.mkdir();

            // Extract base64 part
            String[] parts = base64Image.split(",");
            String imageString = parts.length > 1 ? parts[1] : parts[0];
            byte[] imageBytes = Base64.getDecoder().decode(imageString);

            String fileName = "snapshot_" + userId + "_" + examId + "_" + System.currentTimeMillis() + ".jpg";
            String filePath = uploadPath + File.separator + fileName;
            
            try (FileOutputStream fos = new FileOutputStream(filePath)) {
                fos.write(imageBytes);
            }

            // 2. Update DB with latest snapshot
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/onlineexam", "root", "password"); 
            String updateQuery = "UPDATE active_exam_sessions SET latest_snapshot=?, face_status='Face OK', identity_status='Verified' WHERE user_id=? AND exam_id=? AND is_active=1";
            PreparedStatement ps = con.prepareStatement(updateQuery);
            ps.setString(1, "snapshots/" + fileName);
            ps.setInt(2, userId);
            ps.setInt(3, examId);
            ps.executeUpdate();
            con.close();

            response.setContentType("application/json");
            PrintWriter out = response.getWriter();
            out.print("{\"status\":\"success\",\"file\":\"snapshots/" + fileName + "\"}");
            out.flush();

        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }
}
