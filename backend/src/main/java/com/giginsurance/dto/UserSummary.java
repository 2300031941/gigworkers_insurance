package com.giginsurance.dto;

public class UserSummary {
    private String id;
    private String name;
    private String email;
    private String platform;
    private double totalEarnings;
    private long totalClaims;
    private String planName;
    private String planTier;
    private double totalPremiumPaid;

    public UserSummary(String id, String name, String email, String platform, double totalEarnings, long totalClaims) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.platform = platform;
        this.totalEarnings = totalEarnings;
        this.totalClaims = totalClaims;
    }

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
    public long getTotalClaims() { return totalClaims; }
    public void setTotalClaims(long totalClaims) { this.totalClaims = totalClaims; }
    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }
    public String getPlanTier() { return planTier; }
    public void setPlanTier(String planTier) { this.planTier = planTier; }
    public double getTotalPremiumPaid() { return totalPremiumPaid; }
    public void setTotalPremiumPaid(double totalPremiumPaid) { this.totalPremiumPaid = totalPremiumPaid; }
}
