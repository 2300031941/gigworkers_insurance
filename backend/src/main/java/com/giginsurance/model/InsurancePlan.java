package com.giginsurance.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "insurance_plans")
public class InsurancePlan {

    @Id
    private String id;
    private String name;
    private String tier;
    private double weeklyPremium;
    private double coveragePercentage;
    private String description;
    private String coverageDetails;
    private int maxClaimsPerMonth;

    public InsurancePlan() {}

    public InsurancePlan(String name, String tier, double weeklyPremium, double coveragePercentage,
                         String description, String coverageDetails, int maxClaimsPerMonth) {
        this.name = name;
        this.tier = tier;
        this.weeklyPremium = weeklyPremium;
        this.coveragePercentage = coveragePercentage;
        this.description = description;
        this.coverageDetails = coverageDetails;
        this.maxClaimsPerMonth = maxClaimsPerMonth;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTier() { return tier; }
    public void setTier(String tier) { this.tier = tier; }
    public double getWeeklyPremium() { return weeklyPremium; }
    public void setWeeklyPremium(double weeklyPremium) { this.weeklyPremium = weeklyPremium; }
    public double getCoveragePercentage() { return coveragePercentage; }
    public void setCoveragePercentage(double coveragePercentage) { this.coveragePercentage = coveragePercentage; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCoverageDetails() { return coverageDetails; }
    public void setCoverageDetails(String coverageDetails) { this.coverageDetails = coverageDetails; }
    public int getMaxClaimsPerMonth() { return maxClaimsPerMonth; }
    public void setMaxClaimsPerMonth(int maxClaimsPerMonth) { this.maxClaimsPerMonth = maxClaimsPerMonth; }
}
