package com.onlineexam.servlet;

import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

@WebServlet("/StartExamServlet")
public class StartExamServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String examId = request.getParameter("exam_id");
        if (examId == null || examId.isEmpty()) {
            examId = "1001"; // Fallback for testing
        }
        
        // Assume user_id is in session, if not set a default for testing
        HttpSession session = request.getSession();
        if (session.getAttribute("user_id") == null) {
            session.setAttribute("user_id", 101); 
        }
        
        session.setAttribute("current_exam_id", examId);
        
        // Redirect to identity verification step
        response.sendRedirect("verifyIdentity.jsp?exam_id=" + examId);
    }
    
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        doGet(request, response);
    }
}
