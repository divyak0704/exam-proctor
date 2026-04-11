package com.examproctor.model;

import java.sql.Timestamp;

public class ExamAttempt {
    private int id;
    private String attemptId;
    private int examId;
    private int studentId;
    private Timestamp startTime;
    private Timestamp endTime;
    private Timestamp submittedAt;
    private double totalScore;
    private int maxScore;
    private double percentage;
    private int riskScore;
    private String proctoringStatus;
    private String status;
    private boolean faceVerified;
    private Timestamp createdAt;

    // Extra display fields
    private String examTitle;
    private String examIdStr;
    private String studentName;
    private String studentUserId;

    public ExamAttempt() {}

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public String getAttemptId() { return attemptId; }
    public void setAttemptId(String attemptId) { this.attemptId = attemptId; }
    public int getExamId() { return examId; }
    public void setExamId(int examId) { this.examId = examId; }
    public int getStudentId() { return studentId; }
    public void setStudentId(int studentId) { this.studentId = studentId; }
    public Timestamp getStartTime() { return startTime; }
    public void setStartTime(Timestamp startTime) { this.startTime = startTime; }
    public Timestamp getEndTime() { return endTime; }
    public void setEndTime(Timestamp endTime) { this.endTime = endTime; }
    public Timestamp getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Timestamp submittedAt) { this.submittedAt = submittedAt; }
    public double getTotalScore() { return totalScore; }
    public void setTotalScore(double totalScore) { this.totalScore = totalScore; }
    public int getMaxScore() { return maxScore; }
    public void setMaxScore(int maxScore) { this.maxScore = maxScore; }
    public double getPercentage() { return percentage; }
    public void setPercentage(double percentage) { this.percentage = percentage; }
    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }
    public String getProctoringStatus() { return proctoringStatus; }
    public void setProctoringStatus(String proctoringStatus) { this.proctoringStatus = proctoringStatus; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isFaceVerified() { return faceVerified; }
    public void setFaceVerified(boolean faceVerified) { this.faceVerified = faceVerified; }
    public Timestamp getCreatedAt() { return createdAt; }
    public void setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; }
    public String getExamTitle() { return examTitle; }
    public void setExamTitle(String examTitle) { this.examTitle = examTitle; }
    public String getExamIdStr() { return examIdStr; }
    public void setExamIdStr(String examIdStr) { this.examIdStr = examIdStr; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getStudentUserId() { return studentUserId; }
    public void setStudentUserId(String studentUserId) { this.studentUserId = studentUserId; }
}
