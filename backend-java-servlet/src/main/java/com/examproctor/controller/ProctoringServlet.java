package com.examproctor.controller;

import com.examproctor.dao.*;
import com.examproctor.model.*;
import com.examproctor.util.*;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.*;

/**
 * Proctoring servlet for logging events, verifying faces, and generating reports.
 * POST /api/proctoring/logEvent - Log proctoring violation
 * POST /api/proctoring/verifyFace - Save face verification result
 * POST /api/proctoring/saveFaceTemplate - Save reference face image
 * GET  /api/proctoring/report?attemptId={id} - Get proctoring report
 * GET  /api/proctoring/faceTemplate - Get student's face template
 * POST /api/proctoring/updateRisk - Update risk score
 */
@WebServlet("/api/proctoring/*")
public class ProctoringServlet extends HttpServlet {
    private final ExamAttemptDAO attemptDAO = new ExamAttemptDAO();
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            if ("/logEvent".equals(path)) {
                logEvent(req, resp);
            } else if ("/verifyFace".equals(path)) {
                verifyFace(req, resp);
            } else if ("/saveFaceTemplate".equals(path)) {
                saveFaceTemplate(req, resp);
            } else if ("/updateRisk".equals(path)) {
                updateRisk(req, resp);
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            if ("/report".equals(path)) {
                int attemptId = Integer.parseInt(req.getParameter("attemptId"));
                Map<String, Object> report = attemptDAO.getProctoringReport(attemptId);
                JsonUtil.sendSuccess(resp, report);
            } else if ("/faceTemplate".equals(path)) {
                HttpSession session = req.getSession(false);
                int studentId = (Integer) session.getAttribute("studentInternalId");
                String faceData = userDAO.getFaceTemplate(studentId);
                if (faceData != null) {
                    JsonUtil.sendSuccess(resp, Map.of("faceImageData", faceData));
                } else {
                    JsonUtil.sendSuccess(resp, Map.of("faceImageData", (Object) null));
                }
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    private void logEvent(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);

        ProctoringLog log = new ProctoringLog();
        log.setAttemptId(((Number) input.get("attemptId")).intValue());
        log.setEventType((String) input.get("eventType"));
        log.setEventDescription((String) input.get("eventDescription"));
        log.setSeverity(input.get("severity") != null ? (String) input.get("severity") : "MEDIUM");
        log.setRiskPoints(input.get("riskPoints") != null ? ((Number) input.get("riskPoints")).intValue() : 5);

        attemptDAO.logProctoringEvent(log);
        JsonUtil.sendSuccess(resp, Map.of("message", "Event logged"));
    }

    private void verifyFace(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        // Face verification is done on client-side using face-api.js / MediaPipe
        // This endpoint logs the result
        boolean verified = input.get("verified") != null && (Boolean) input.get("verified");
        String message = verified ? "Face verified successfully" : "Face verification failed";
        JsonUtil.sendSuccess(resp, Map.of("verified", verified, "message", message));
    }

    private void saveFaceTemplate(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        HttpSession session = req.getSession(false);
        int studentId = (Integer) session.getAttribute("studentInternalId");

        Map<String, String> input = JsonUtil.fromJson(req, Map.class);
        String faceImageData = input.get("faceImageData");
        String faceDescriptor = input.get("faceDescriptor");

        userDAO.saveFaceTemplate(studentId, faceImageData, faceDescriptor);
        JsonUtil.sendSuccess(resp, Map.of("message", "Face template saved successfully"));
    }

    private void updateRisk(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, Object> input = JsonUtil.fromJson(req, Map.class);
        int attemptId = ((Number) input.get("attemptId")).intValue();
        int riskScore = ((Number) input.get("riskScore")).intValue();

        attemptDAO.updateRiskScore(attemptId, riskScore);
        JsonUtil.sendSuccess(resp, Map.of("message", "Risk score updated"));
    }
}
