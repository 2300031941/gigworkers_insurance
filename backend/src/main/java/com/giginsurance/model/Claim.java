package com.giginsurance.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "claims")
public class Claim {

    @Id
    private String id;
    private String userId;
    private String reason;
    private String description;
    private String weekReference;
    private String status;
    private double approvedAmount;
    private boolean fraudFlagged;
    private String fraudReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Claim() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.status = "PENDING";
        this.fraudFlagged = false;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getWeekReference() { return weekReference; }
    public void setWeekReference(String weekReference) { this.weekReference = weekReference; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public double getApprovedAmount() { return approvedAmount; }
    public void setApprovedAmount(double approvedAmount) { this.approvedAmount = approvedAmount; }
    public boolean isFraudFlagged() { return fraudFlagged; }
    public void setFraudFlagged(boolean fraudFlagged) { this.fraudFlagged = fraudFlagged; }
    public String getFraudReason() { return fraudReason; }
    public void setFraudReason(String fraudReason) { this.fraudReason = fraudReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
