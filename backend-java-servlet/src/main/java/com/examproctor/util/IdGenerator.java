package com.examproctor.util;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Generates unique IDs for students, faculty, admins, exams, and questions.
 */
public class IdGenerator {
    private static final AtomicInteger studentCounter = new AtomicInteger(1);
    private static final AtomicInteger facultyCounter = new AtomicInteger(1);
    private static final AtomicInteger examCounter = new AtomicInteger(1);
    private static final AtomicInteger questionCounter = new AtomicInteger(1);

    public static String generateStudentId(int existingCount) {
        int year = LocalDateTime.now().getYear();
        return String.format("STU%d%04d", year, existingCount + 1);
    }

    public static String generateFacultyId(int existingCount) {
        int year = LocalDateTime.now().getYear();
        return String.format("FAC%d%04d", year, existingCount + 1);
    }

    public static String generateAdminId(int existingCount) {
        int year = LocalDateTime.now().getYear();
        return String.format("ADM%d%04d", year, existingCount + 1);
    }

    public static String generateExamId(int existingCount) {
        int year = LocalDateTime.now().getYear();
        return String.format("EXAM-CSE-%d-%03d", year, existingCount + 1);
    }

    public static String generateQuestionId(int existingCount) {
        return String.format("Q%03d", existingCount + 1);
    }

    public static String generateAttemptId(int examId, int studentId) {
        long ts = System.currentTimeMillis();
        return String.format("ATT-%d-%d-%d", examId, studentId, ts);
    }

    // Main method for testing
    public static void main(String[] args) {
        System.out.println("Generated Student ID: " + generateStudentId(0));
        System.out.println("Generated Faculty ID: " + generateFacultyId(0));
        System.out.println("Generated Admin ID: " + generateAdminId(0));
        System.out.println("Generated Exam ID: " + generateExamId(0));
        System.out.println("Generated Question ID: " + generateQuestionId(0));
        System.out.println("Generated Attempt ID: " + generateAttemptId(1001, 1));
    }
}
