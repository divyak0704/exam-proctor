package com.examproctor.model;

import java.sql.Timestamp;

public class Exam {
    private int id;
    private String examId;
    private String title;
    private int subjectId;
    private Integer topicId;
    private int durationMinutes;
    private int totalMarks;
    private Timestamp startDatetime;
    private Timestamp endDatetime;
    private int numQuestions;
    private boolean negativeMarking;
    private double negativeMarkValue;
    private boolean fullscreenRequired;
    private boolean proctoringEnabled;
    private int allowedAttempts;
    private String status;
    private int createdBy;
    private Timestamp createdAt;
    private Timestamp updatedAt;

    // Extra display fields
    private String subjectName;
    private String topicName;
    private String createdByName;

    public Exam() {}

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public String getExamId() { return examId; }
    public void setExamId(String examId) { this.examId = examId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public int getSubjectId() { return subjectId; }
    public void setSubjectId(int subjectId) { this.subjectId = subjectId; }
    public Integer getTopicId() { return topicId; }
    public void setTopicId(Integer topicId) { this.topicId = topicId; }
    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
    public int getTotalMarks() { return totalMarks; }
    public void setTotalMarks(int totalMarks) { this.totalMarks = totalMarks; }
    public Timestamp getStartDatetime() { return startDatetime; }
    public void setStartDatetime(Timestamp startDatetime) { this.startDatetime = startDatetime; }
    public Timestamp getEndDatetime() { return endDatetime; }
    public void setEndDatetime(Timestamp endDatetime) { this.endDatetime = endDatetime; }
    public int getNumQuestions() { return numQuestions; }
    public void setNumQuestions(int numQuestions) { this.numQuestions = numQuestions; }
    public boolean isNegativeMarking() { return negativeMarking; }
    public void setNegativeMarking(boolean negativeMarking) { this.negativeMarking = negativeMarking; }
    public double getNegativeMarkValue() { return negativeMarkValue; }
    public void setNegativeMarkValue(double negativeMarkValue) { this.negativeMarkValue = negativeMarkValue; }
    public boolean isFullscreenRequired() { return fullscreenRequired; }
    public void setFullscreenRequired(boolean fullscreenRequired) { this.fullscreenRequired = fullscreenRequired; }
    public boolean isProctoringEnabled() { return proctoringEnabled; }
    public void setProctoringEnabled(boolean proctoringEnabled) { this.proctoringEnabled = proctoringEnabled; }
    public int getAllowedAttempts() { return allowedAttempts; }
    public void setAllowedAttempts(int allowedAttempts) { this.allowedAttempts = allowedAttempts; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getCreatedBy() { return createdBy; }
    public void setCreatedBy(int createdBy) { this.createdBy = createdBy; }
    public Timestamp getCreatedAt() { return createdAt; }
    public void setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; }
    public Timestamp getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Timestamp updatedAt) { this.updatedAt = updatedAt; }
    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
    public String getTopicName() { return topicName; }
    public void setTopicName(String topicName) { this.topicName = topicName; }
    public String getCreatedByName() { return createdByName; }
    public void setCreatedByName(String createdByName) { this.createdByName = createdByName; }
}
