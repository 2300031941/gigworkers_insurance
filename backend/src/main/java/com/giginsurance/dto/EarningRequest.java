package com.giginsurance.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class EarningRequest {

    @NotNull(message = "Week start date is required")
    private LocalDate weekStartDate;

    @Min(value = 0, message = "Total earnings must be positive")
    private double totalEarnings;

    @Min(value = 0, message = "Working hours must be positive")
    private double workingHours;

    public LocalDate getWeekStartDate() { return weekStartDate; }
    public void setWeekStartDate(LocalDate weekStartDate) { this.weekStartDate = weekStartDate; }
    public double getTotalEarnings() { return totalEarnings; }
    public void setTotalEarnings(double totalEarnings) { this.totalEarnings = totalEarnings; }
    public double getWorkingHours() { return workingHours; }
    public void setWorkingHours(double workingHours) { this.workingHours = workingHours; }
}
