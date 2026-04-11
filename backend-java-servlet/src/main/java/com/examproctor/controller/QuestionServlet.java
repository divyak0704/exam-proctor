package com.examproctor.controller;

import com.examproctor.dao.QuestionDAO;
import com.examproctor.model.Question;
import com.examproctor.util.*;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;

/**
 * Question bank management servlet.
 * POST /api/questions/create - Create question
 * GET  /api/questions/byExam?examId={id} - Get questions by exam
 * GET  /api/questions/byTopic?topicId={id} - Get questions by topic
 * GET  /api/questions/bySubject?subjectId={id} - Get questions by subject
 * GET  /api/questions/all - Get all questions
 * DELETE /api/questions/{id} - Delete question
 */
@WebServlet("/api/questions/*")
public class QuestionServlet extends HttpServlet {
    private final QuestionDAO questionDAO = new QuestionDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            if ("/byExam".equals(path)) {
                int examId = Integer.parseInt(req.getParameter("examId"));
                HttpSession session = req.getSession(false);
                String role = (String) session.getAttribute("role");
                if ("STUDENT".equals(role)) {
                    JsonUtil.sendSuccess(resp, questionDAO.findByExamForStudent(examId));
                } else {
                    JsonUtil.sendSuccess(resp, questionDAO.findByExam(examId));
                }
            } else if ("/byTopic".equals(path)) {
                int topicId = Integer.parseInt(req.getParameter("topicId"));
                JsonUtil.sendSuccess(resp, questionDAO.findByTopic(topicId));
            } else if ("/bySubject".equals(path)) {
                int subjectId = Integer.parseInt(req.getParameter("subjectId"));
                JsonUtil.sendSuccess(resp, questionDAO.findBySubject(subjectId));
            } else if ("/all".equals(path)) {
                JsonUtil.sendSuccess(resp, questionDAO.findAll());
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
            if ("/create".equals(path)) {
                createQuestion(req, resp);
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            int qId = Integer.parseInt(path.substring(1));
            questionDAO.deleteQuestion(qId);
            JsonUtil.sendSuccess(resp, Map.of("message", "Question deleted"));
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    private void createQuestion(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        HttpSession session = req.getSession(false);
        String role = (String) session.getAttribute("role");
        if (!"FACULTY".equals(role) && !"ADMIN".equals(role)) {
            JsonUtil.sendError(resp, 403, "Only faculty or admin can create questions");
            return;
        }

        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int count = questionDAO.getQuestionCount();

        Question q = new Question();
        q.setQuestionId(IdGenerator.generateQuestionId(count));
        q.setSubjectId(((Number) input.get("subjectId")).intValue());
        Object topicIdRaw = input.get("topicId");
        q.setTopicId(topicIdRaw != null ? ((Number) topicIdRaw).intValue() : null);
        q.setQuestionText((String) input.get("questionText"));
        q.setOptionA((String) input.get("optionA"));
        q.setOptionB((String) input.get("optionB"));
        q.setOptionC((String) input.get("optionC"));
        q.setOptionD((String) input.get("optionD"));
        q.setCorrectAnswer((String) input.get("correctAnswer"));
        q.setMarks(input.get("marks") != null ? ((Number) input.get("marks")).intValue() : 2);
        q.setDifficulty(input.get("difficulty") != null ? (String) input.get("difficulty") : "MEDIUM");
        q.setCreatedBy((Integer) session.getAttribute("userId"));

        int id = questionDAO.createQuestion(q);
        JsonUtil.sendCreated(resp, Map.of("message", "Question created", "id", id, "questionId", q.getQuestionId()));
    }
}
