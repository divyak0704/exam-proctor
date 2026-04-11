package com.onlineexam.servlet;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@WebServlet("/GetLiveProctorDataServlet")
public class GetLiveProctorDataServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection con = DriverManager.getConnection("jdbc:mysql://localhost:3306/onlineexam", "root", "password"); 

            // Get active users
            String query = "SELECT session_id, user_id, exam_id, warning_count, face_status, identity_status, latest_snapshot, last_updated FROM active_exam_sessions WHERE is_active = 1";
            PreparedStatement ps = con.prepareStatement(query);
            ResultSet rs = ps.executeQuery();
            
            StringBuilder json = new StringBuilder("[");
            boolean first = true;
            while(rs.next()) {
                if(!first) { json.append(","); }
                json.append("{")
                    .append("\"session_id\":").append(rs.getInt("session_id")).append(",")
                    .append("\"user_id\":").append(rs.getInt("user_id")).append(",")
                    .append("\"exam_id\":").append(rs.getInt("exam_id")).append(",")
                    .append("\"warning_count\":").append(rs.getInt("warning_count")).append(",")
                    .append("\"face_status\":\"").append(rs.getString("face_status")).append("\",")
                    .append("\"identity_status\":\"").append(rs.getString("identity_status")).append("\",")
                    .append("\"latest_snapshot\":\"").append(rs.getString("latest_snapshot")).append("\",")
                    .append("\"last_updated\":\"").append(rs.getString("last_updated")).append("\"")
                .append("}");
                first = false;
            }
            json.append("]");

            con.close();
            out.print(json.toString());
            out.flush();

        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("[]");
        }
    }
}
