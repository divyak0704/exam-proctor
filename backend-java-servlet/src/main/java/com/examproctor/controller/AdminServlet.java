package com.examproctor.controller;

import com.examproctor.dao.*;
import com.examproctor.util.*;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;

/**
 * Admin management servlet.
 * GET  /api/admin/students - List all students
 * GET  /api/admin/faculty - List all faculty
 * GET  /api/admin/dashboard - Get dashboard stats
 * POST /api/admin/toggleUser/{id} - Activate/deactivate user
 * POST /api/admin/approveFaculty/{id} - Approve faculty
 */
@WebServlet("/api/admin/*")
public class AdminServlet extends HttpServlet {
    private final UserDAO userDAO = new UserDAO();
    private final ExamDAO examDAO = new ExamDAO();
    private final QuestionDAO questionDAO = new QuestionDAO();
    private final ExamAttemptDAO attemptDAO = new ExamAttemptDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            HttpSession session = req.getSession(false);
            String role = (String) session.getAttribute("role");
            if (!"ADMIN".equals(role)) {
                JsonUtil.sendError(resp, 403, "Admin access required");
                return;
            }

            if ("/students".equals(path)) {
                JsonUtil.sendSuccess(resp, userDAO.findAllByRole("STUDENT"));
            } else if ("/faculty".equals(path)) {
                JsonUtil.sendSuccess(resp, userDAO.findAllByRole("FACULTY"));
            } else if ("/dashboard".equals(path)) {
                Map<String, Object> stats = new HashMap<>();
                stats.put("totalStudents", userDAO.getCountByRole("STUDENT"));
                stats.put("totalFaculty", userDAO.getCountByRole("FACULTY"));
                stats.put("totalExams", examDAO.getExamCount());
                stats.put("totalQuestions", questionDAO.getQuestionCount());
                stats.put("flaggedAttempts", attemptDAO.findFlaggedAttempts().size());
                JsonUtil.sendSuccess(resp, stats);
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            HttpSession session = req.getSession(false);
            if (!"ADMIN".equals(session.getAttribute("role"))) {
                JsonUtil.sendError(resp, 403, "Admin access required");
                return;
            }

            if (path != null && path.startsWith("/toggleUser/")) {
                int userId = Integer.parseInt(path.substring(12));
                Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
                boolean active = (Boolean) input.get("active");
                userDAO.updateActiveStatus(userId, active);
                JsonUtil.sendSuccess(resp, Map.of("message", "User status updated"));
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }
}
