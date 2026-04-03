package com.giginsurance.dto;

public class UserProfileResponse {
    private String id;
    private String name;
    private String email;
    private String platform;
    private double totalEarnings;
    private double totalNetEarnings;
    private double totalApprovedClaims;
    private double totalPremiumPaid;
    private String planId;
    private String planName;
    private String planTier;
    private double weeklyPremium;
    private double coveragePercentage;

    public UserProfileResponse() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public double getTotalEarnings() { return totalEarnings; }
    public void setTotalEarnings(double totalEarnings) { this.totalEarnings = totalEarnings; }
    public double getTotalNetEarnings() { return totalNetEarnings; }
    public void setTotalNetEarnings(double totalNetEarnings) { this.totalNetEarnings = totalNetEarnings; }
    public double getTotalApprovedClaims() { return totalApprovedClaims; }
    public void setTotalApprovedClaims(double totalApprovedClaims) { this.totalApprovedClaims = totalApprovedClaims; }
    public double getTotalPremiumPaid() { return totalPremiumPaid; }
    public void setTotalPremiumPaid(double totalPremiumPaid) { this.totalPremiumPaid = totalPremiumPaid; }
    public String getPlanId() { return planId; }
    public void setPlanId(String planId) { this.planId = planId; }
    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }
    public String getPlanTier() { return planTier; }
    public void setPlanTier(String planTier) { this.planTier = planTier; }
    public double getWeeklyPremium() { return weeklyPremium; }
    public void setWeeklyPremium(double weeklyPremium) { this.weeklyPremium = weeklyPremium; }
    public double getCoveragePercentage() { return coveragePercentage; }
    public void setCoveragePercentage(double coveragePercentage) { this.coveragePercentage = coveragePercentage; }
}
