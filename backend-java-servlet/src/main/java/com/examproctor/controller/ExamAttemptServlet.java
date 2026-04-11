package com.examproctor.controller;

import com.examproctor.dao.*;
import com.examproctor.model.*;
import com.examproctor.util.*;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;

/**
 * Exam attempt servlet for students.
 * POST /api/exam/start - Start exam attempt
 * POST /api/exam/saveAnswer - Save individual answer
 * POST /api/exam/submit - Submit exam
 * GET  /api/exam/result?attemptId={id} - Get result
 * GET  /api/exam/myAttempts - Get student's attempts
 * GET  /api/exam/attempts?examId={id} - Get attempts by exam (faculty/admin)
 * GET  /api/exam/allAttempts - Get all attempts (admin)
 * GET  /api/exam/flagged - Get flagged attempts
 * GET  /api/exam/answers?attemptId={id} - Get answers for an attempt
 */
@WebServlet("/api/exam/*")
public class ExamAttemptServlet extends HttpServlet {
    private final ExamAttemptDAO attemptDAO = new ExamAttemptDAO();
    private final ExamDAO examDAO = new ExamDAO();
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            HttpSession session = req.getSession(false);
            if ("/result".equals(path)) {
                int attemptId = Integer.parseInt(req.getParameter("attemptId"));
                ExamAttempt attempt = attemptDAO.findById(attemptId);
                if (attempt == null) {
                    JsonUtil.sendError(resp, 404, "Attempt not found");
                    return;
                }
                Map<String, Object> result = new HashMap<>();
                result.put("attempt", attempt);
                result.put("answers", attemptDAO.getStudentAnswers(attemptId));
                JsonUtil.sendSuccess(resp, result);
            } else if ("/myAttempts".equals(path)) {
                int studentId = (Integer) session.getAttribute("studentInternalId");
                JsonUtil.sendSuccess(resp, attemptDAO.findByStudent(studentId));
            } else if ("/attempts".equals(path)) {
                int examId = Integer.parseInt(req.getParameter("examId"));
                JsonUtil.sendSuccess(resp, attemptDAO.findByExam(examId));
            } else if ("/allAttempts".equals(path)) {
                JsonUtil.sendSuccess(resp, attemptDAO.findAllAttempts());
            } else if ("/flagged".equals(path)) {
                JsonUtil.sendSuccess(resp, attemptDAO.findFlaggedAttempts());
            } else if ("/answers".equals(path)) {
                int attemptId = Integer.parseInt(req.getParameter("attemptId"));
                JsonUtil.sendSuccess(resp, attemptDAO.getStudentAnswers(attemptId));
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
            if ("/start".equals(path)) {
                startExam(req, resp);
            } else if ("/saveAnswer".equals(path)) {
                saveAnswer(req, resp);
            } else if ("/submit".equals(path)) {
                submitExam(req, resp);
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    private void startExam(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        HttpSession session = req.getSession(false);
        if (!"STUDENT".equals(session.getAttribute("role"))) {
            JsonUtil.sendError(resp, 403, "Only students can take exams");
            return;
        }

        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int examId = ((Number) input.get("examId")).intValue();
        boolean faceVerified = input.get("faceVerified") != null && (Boolean) input.get("faceVerified");
        int studentId = (Integer) session.getAttribute("studentInternalId");

        Exam exam = examDAO.findById(examId);
        if (exam == null) {
            JsonUtil.sendError(resp, 404, "Exam not found");
            return;
        }

        // Check existing attempt
        ExamAttempt existing = attemptDAO.findActiveAttempt(examId, studentId);
        if (existing != null) {
            // Return existing attempt
            Map<String, Object> result = new HashMap<>();
            result.put("attemptId", existing.getId());
            result.put("message", "Resuming existing attempt");
            result.put("attempt", existing);
            JsonUtil.sendSuccess(resp, result);
            return;
        }

        // Check attempt limit
        int attempts = attemptDAO.getAttemptCount(examId, studentId);
        if (attempts >= exam.getAllowedAttempts()) {
            JsonUtil.sendError(resp, 403, "Maximum attempts reached for this exam");
            return;
        }

        ExamAttempt attempt = new ExamAttempt();
        attempt.setAttemptId(IdGenerator.generateAttemptId(examId, studentId));
        attempt.setExamId(examId);
        attempt.setStudentId(studentId);
        attempt.setMaxScore(exam.getTotalMarks());
        attempt.setFaceVerified(faceVerified);

        int id = attemptDAO.createAttempt(attempt);

        Map<String, Object> result = new HashMap<>();
        result.put("attemptId", id);
        result.put("message", "Exam started successfully");
        result.put("duration", exam.getDurationMinutes());
        JsonUtil.sendCreated(resp, result);
    }

    private void saveAnswer(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int attemptId = ((Number) input.get("attemptId")).intValue();
        int questionId = ((Number) input.get("questionId")).intValue();
        String answer = (String) input.get("answer");

        attemptDAO.saveAnswer(attemptId, questionId, answer);
        JsonUtil.sendSuccess(resp, Map.of("message", "Answer saved"));
    }

    private void submitExam(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int attemptId = ((Number) input.get("attemptId")).intValue();

        attemptDAO.submitExam(attemptId);
        ExamAttempt attempt = attemptDAO.findById(attemptId);

        Map<String, Object> result = new HashMap<>();
        result.put("message", "Exam submitted successfully");
        result.put("attempt", attempt);
        JsonUtil.sendSuccess(resp, result);
    }
}
