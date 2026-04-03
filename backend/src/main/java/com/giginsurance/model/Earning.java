package com.giginsurance.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "earnings")
public class Earning {

    @Id
    private String id;
    private String userId;
    private LocalDate weekStartDate;
    private double totalEarnings;
    private double workingHours;
    private double premiumDeducted;
    private double netEarnings;
    private LocalDateTime createdAt;

    public Earning() {
        this.createdAt = LocalDateTime.now();
        this.premiumDeducted = 0;
        this.netEarnings = 0;
    }

    public Earning(String userId, LocalDate weekStartDate, double totalEarnings, double workingHours) {
        this();
        this.userId = userId;
        this.weekStartDate = weekStartDate;
        this.totalEarnings = totalEarnings;
        this.workingHours = workingHours;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public LocalDate getWeekStartDate() { return weekStartDate; }
    public void setWeekStartDate(LocalDate weekStartDate) { this.weekStartDate = weekStartDate; }
    public double getTotalEarnings() { return totalEarnings; }
    public void setTotalEarnings(double totalEarnings) { this.totalEarnings = totalEarnings; }
    public double getWorkingHours() { return workingHours; }
    public void setWorkingHours(double workingHours) { this.workingHours = workingHours; }
    public double getPremiumDeducted() { return premiumDeducted; }
    public void setPremiumDeducted(double premiumDeducted) { this.premiumDeducted = premiumDeducted; }
    public double getNetEarnings() { return netEarnings; }
    public void setNetEarnings(double netEarnings) { this.netEarnings = netEarnings; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
