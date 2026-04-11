package com.examproctor.controller;

import com.examproctor.dao.UserDAO;
import com.examproctor.model.User;
import com.examproctor.util.*;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Authentication servlet handling registration, login, logout, and session info.
 * POST /api/auth/registerStudent - Register new student
 * POST /api/auth/registerFaculty - Register new faculty
 * POST /api/auth/login - Login
 * POST /api/auth/logout - Logout
 * GET  /api/auth/me - Get current user info
 */
@WebServlet("/api/auth/*")
public class AuthServlet extends HttpServlet {
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo();
        try {
            if ("/registerStudent".equals(path)) {
                registerStudent(req, resp);
            } else if ("/registerFaculty".equals(path)) {
                registerFaculty(req, resp);
            } else if ("/login".equals(path)) {
                login(req, resp);
            } else if ("/logout".equals(path)) {
                logout(req, resp);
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
            if ("/me".equals(path)) {
                getMe(req, resp);
            } else {
                JsonUtil.sendError(resp, 404, "Unknown endpoint");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, 500, "Server error: " + e.getMessage());
        }
    }

    private void registerStudent(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        User input = JsonUtil.fromJson(req, User.class);

        if (input.getFullName() == null || input.getEmail() == null || input.getPassword() == null) {
            JsonUtil.sendError(resp, 400, "Full name, email, and password are required");
            return;
        }

        // Check duplicate email
        if (userDAO.findByEmail(input.getEmail()) != null) {
            JsonUtil.sendError(resp, 409, "Email already registered");
            return;
        }

        int count = userDAO.getCountByRole("STUDENT");
        String studentId = IdGenerator.generateStudentId(count);

        input.setUserId(studentId);
        input.setPasswordHash(PasswordUtil.hashPassword(input.getPassword()));
        input.setRole("STUDENT");

        int userId = userDAO.createUser(input);
        userDAO.createStudent(userId, studentId,
                input.getDepartment() != null ? input.getDepartment() : "Computer Science",
                input.getYearSemester() != null ? input.getYearSemester() : "N/A");

        Map<String, Object> result = new HashMap<>();
        result.put("message", "Registration successful");
        result.put("studentId", studentId);
        result.put("email", input.getEmail());
        JsonUtil.sendCreated(resp, result);
    }

    private void registerFaculty(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        User input = JsonUtil.fromJson(req, User.class);

        if (input.getFullName() == null || input.getEmail() == null || input.getPassword() == null) {
            JsonUtil.sendError(resp, 400, "Full name, email, and password are required");
            return;
        }

        if (userDAO.findByEmail(input.getEmail()) != null) {
            JsonUtil.sendError(resp, 409, "Email already registered");
            return;
        }

        int count = userDAO.getCountByRole("FACULTY");
        String facultyId = IdGenerator.generateFacultyId(count);

        input.setUserId(facultyId);
        input.setPasswordHash(PasswordUtil.hashPassword(input.getPassword()));
        input.setRole("FACULTY");

        int userId = userDAO.createUser(input);
        userDAO.createFaculty(userId, facultyId,
                input.getDepartment() != null ? input.getDepartment() : "Computer Science",
                input.getDesignation() != null ? input.getDesignation() : "Assistant Professor");

        Map<String, Object> result = new HashMap<>();
        result.put("message", "Registration successful. Awaiting admin approval.");
        result.put("facultyId", facultyId);
        JsonUtil.sendCreated(resp, result);
    }

    private void login(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        Map<String, String> input = JsonUtil.fromJson(req, Map.class);
        String identifier = input.get("identifier"); // email or userId
        String password = input.get("password");

        if (identifier == null || password == null) {
            JsonUtil.sendError(resp, 400, "Identifier and password required");
            return;
        }

        // Try email first, then userId
        User user = userDAO.findByEmail(identifier);
        if (user == null) {
            user = userDAO.findByUserId(identifier);
        }

        if (user == null) {
            JsonUtil.sendError(resp, 401, "Invalid credentials");
            return;
        }

        if (!user.isActive()) {
            JsonUtil.sendError(resp, 403, "Account is deactivated");
            return;
        }

        if (!PasswordUtil.checkPassword(password, user.getPasswordHash())) {
            JsonUtil.sendError(resp, 401, "Invalid credentials");
            return;
        }

        // Create session
        HttpSession session = req.getSession(true);
        session.setAttribute("userId", user.getId());
        session.setAttribute("userIdStr", user.getUserId());
        session.setAttribute("role", user.getRole());
        session.setAttribute("fullName", user.getFullName());
        session.setAttribute("email", user.getEmail());

        // If student, set student internal id
        if ("STUDENT".equals(user.getRole())) {
            int studentInternalId = userDAO.getStudentInternalId(user.getId());
            session.setAttribute("studentInternalId", studentInternalId);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("userId", user.getUserId());
        result.put("fullName", user.getFullName());
        result.put("email", user.getEmail());
        result.put("role", user.getRole());
        JsonUtil.sendSuccess(resp, result);
    }

    private void logout(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        HttpSession session = req.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        Map<String, String> result = new HashMap<>();
        result.put("message", "Logged out successfully");
        JsonUtil.sendSuccess(resp, result);
    }

    private void getMe(HttpServletRequest req, HttpServletResponse resp) throws Exception {
        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            JsonUtil.sendError(resp, 401, "Not logged in");
            return;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", session.getAttribute("userId"));
        result.put("userId", session.getAttribute("userIdStr"));
        result.put("fullName", session.getAttribute("fullName"));
        result.put("email", session.getAttribute("email"));
        result.put("role", session.getAttribute("role"));
        if (session.getAttribute("studentInternalId") != null) {
            result.put("studentInternalId", session.getAttribute("studentInternalId"));
        }
        JsonUtil.sendSuccess(resp, result);
    }
}
