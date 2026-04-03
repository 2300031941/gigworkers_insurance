package com.giginsurance.dto;

import jakarta.validation.constraints.NotBlank;

public class ClaimRequest {

    @NotBlank(message = "Reason is required")
    private String reason;

    private String description;

    @NotBlank(message = "Week reference is required")
    private String weekReference;

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getWeekReference() { return weekReference; }
    public void setWeekReference(String weekReference) { this.weekReference = weekReference; }
}
