package com.examproctor.model;

import java.sql.Timestamp;

public class ProctoringLog {
    private int id;
    private int attemptId;
    private String eventType;
    private String eventDescription;
    private String severity;
    private int riskPoints;
    private Timestamp timestamp;
    private String metadata;

    public ProctoringLog() {}

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public int getAttemptId() { return attemptId; }
    public void setAttemptId(int attemptId) { this.attemptId = attemptId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getEventDescription() { return eventDescription; }
    public void setEventDescription(String eventDescription) { this.eventDescription = eventDescription; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public int getRiskPoints() { return riskPoints; }
    public void setRiskPoints(int riskPoints) { this.riskPoints = riskPoints; }
    public Timestamp getTimestamp() { return timestamp; }
    public void setTimestamp(Timestamp timestamp) { this.timestamp = timestamp; }
    public String getMetadata() { return metadata; }
    public void setMetadata(String metadata) { this.metadata = metadata; }
}
