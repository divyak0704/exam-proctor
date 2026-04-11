package com.examproctor.controller;

import com.examproctor.dao.ExamDAO;
import com.examproctor.dao.SubjectDAO;
import com.examproctor.model.Exam;
import com.examproctor.util.*;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.Timestamp;
import java.util.*;

/**
 * Exam management servlet.
 * GET /api/exams - List all exams (or published for students)
 * GET /api/exams/{id} - Get exam details
 * POST /api/exams/create - Create exam
 * POST /api/exams/assignQuestions - Assign questions to exam
 * POST /api/exams/publish/{id} - Publish an exam
 * GET /api/exams/subjects - Get all subjects
 * GET /api/exams/topics/{subjectId} - Get topics by subject
 */
@WebServlet("/api/exams/*")
public class ExamServlet extends HttpServlet {
    private final ExamDAO examDAO = new ExamDAO();
    private final SubjectDAO subjectDAO = new SubjectDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            if (path == null || "/".equals(path)) {
                listExams(req, resp);
            } else if ("/subjects".equals(path)) {
                JsonUtil.sendSuccess(resp, subjectDAO.findAllSubjects());
            } else if (path.startsWith("/topics/")) {
                int subjectId = Integer.parseInt(path.substring(8));
                JsonUtil.sendSuccess(resp, subjectDAO.findTopicsBySubject(subjectId));
            } else {
                // /api/exams/{id}
                try {
                    int examId = Integer.parseInt(path.substring(1));
                    Exam exam = examDAO.findById(examId);
                    if (exam == null) {
                        JsonUtil.sendError(resp, 404, "Exam not found");
                    } else {
                        JsonUtil.sendSuccess(resp, exam);
                    }
                } catch (NumberFormatException e) {
                    JsonUtil.sendError(resp, 400, "Invalid exam ID");
                }
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            if ("/create".equals(path)) {
                createExam(req, resp);
            } else if ("/assignQuestions".equals(path)) {
                assignQuestions(req, resp);
            } else if (path != null && path.startsWith("/publish/")) {
                int examId = Integer.parseInt(path.substring(9));
                examDAO.updateStatus(examId, "PUBLISHED");
                JsonUtil.sendSuccess(resp, Map.of("message", "Exam published successfully"));
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    private void listExams(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        HttpSession session = req.getSession(false);
        String role = (String) session.getAttribute("role");
        List<Exam> exams;
        if ("STUDENT".equals(role)) {
            exams = examDAO.findPublished();
        } else {
            exams = examDAO.findAll();
        }
        JsonUtil.sendSuccess(resp, exams);
    }

    private void createExam(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        HttpSession session = req.getSession(false);
        String role = (String) session.getAttribute("role");
        if (!"FACULTY".equals(role) && !"ADMIN".equals(role)) {
            JsonUtil.sendError(resp, 403, "Only faculty or admin can create exams");
            return;
        }

        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int count = examDAO.getExamCount();
        String examId = (String) input.get("examId");
        if (examId == null || examId.trim().isEmpty()) {
            examId = IdGenerator.generateExamId(count);
        }

        Exam exam = new Exam();
        exam.setExamId(examId);
        exam.setTitle((String) input.get("title"));
        exam.setSubjectId(((Number) input.get("subjectId")).intValue());
        if (input.get("topicId") != null) {
            exam.setTopicId(((Number) input.get("topicId")).intValue());
        }
        exam.setDurationMinutes(
                input.get("durationMinutes") != null ? ((Number) input.get("durationMinutes")).intValue() : 60);
        exam.setTotalMarks(input.get("totalMarks") != null ? ((Number) input.get("totalMarks")).intValue() : 100);
        exam.setStartDatetime(Timestamp.valueOf((String) input.get("startDatetime")));
        exam.setEndDatetime(Timestamp.valueOf((String) input.get("endDatetime")));
        exam.setNumQuestions(input.get("numQuestions") != null ? ((Number) input.get("numQuestions")).intValue() : 10);
        exam.setNegativeMarking(input.get("negativeMarking") != null && (Boolean) input.get("negativeMarking"));
        exam.setNegativeMarkValue(
                input.get("negativeMarkValue") != null ? ((Number) input.get("negativeMarkValue")).doubleValue()
                        : 0.25);
        exam.setFullscreenRequired(
                input.get("fullscreenRequired") == null || (Boolean) input.get("fullscreenRequired"));
        exam.setProctoringEnabled(input.get("proctoringEnabled") == null || (Boolean) input.get("proctoringEnabled"));
        exam.setAllowedAttempts(
                input.get("allowedAttempts") != null ? ((Number) input.get("allowedAttempts")).intValue() : 1);
        exam.setStatus("DRAFT");
        exam.setCreatedBy((Integer) session.getAttribute("userId"));

        int id = examDAO.createExam(exam);
        exam.setId(id);

        Map<String, Object> result = new HashMap<>();
        result.put("message", "Exam created successfully");
        result.put("examId", examId);
        result.put("id", id);
        JsonUtil.sendCreated(resp, result);
    }

    private void assignQuestions(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int examId = ((Number) input.get("examId")).intValue();
        List<Map<String, Object>> questions = (List<Map<String, Object>>) input.get("questions");

        if (questions == null || questions.isEmpty()) {
            JsonUtil.sendError(resp, 400, "Questions list is required");
            return;
        }

        int order = 1;
        for (Map<String, Object> q : questions) {
            int qId = ((Number) q.get("questionId")).intValue();
            int marks = q.get("marks") != null ? ((Number) q.get("marks")).intValue() : 2;
            examDAO.assignQuestion(examId, qId, order++, marks);
        }

        JsonUtil.sendSuccess(resp, Map.of("message", "Questions assigned successfully", "count", questions.size()));
    }
}
