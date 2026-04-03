package com.giginsurance.service;

import com.giginsurance.model.Earning;
import com.giginsurance.model.User;
import com.giginsurance.repository.ClaimRepository;
import com.giginsurance.repository.EarningRepository;
import com.giginsurance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FraudDetectionService {

    @Autowired
    private EarningRepository earningRepository;

    @Autowired
    private ClaimRepository claimRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InsurancePlanService insurancePlanService;

    private static final double LOW_HOURS_THRESHOLD = 10.0;
    private static final double HIGH_CLAIM_RATIO_THRESHOLD = 0.8;
    private static final double UNREALISTIC_DROP_PERCENTAGE = 0.7;
    private static final int FREQUENT_CLAIM_DAYS = 14;
    private static final int MAX_CLAIMS_IN_PERIOD = 3;

    public FraudCheckResult checkFraud(String userId, String weekReference) {
        StringBuilder reasons = new StringBuilder();
        boolean flagged = false;

        List<Earning> earnings = earningRepository.findByUserIdOrderByWeekStartDateDesc(userId);

        if (earnings.isEmpty()) {
            reasons.append("No earning history found. ");
            flagged = true;
            return new FraudCheckResult(flagged, reasons.toString());
        }

        Earning latestEarning = earnings.get(0);

        if (latestEarning.getWorkingHours() < LOW_HOURS_THRESHOLD) {
            reasons.append("Unusually low working hours (" + latestEarning.getWorkingHours() + "h). ");
            flagged = true;
        }

        if (earnings.size() >= 2) {
            Earning previousEarning = earnings.get(1);
            if (previousEarning.getTotalEarnings() > 0) {
                double dropPercentage = (previousEarning.getTotalEarnings() - latestEarning.getTotalEarnings()) / previousEarning.getTotalEarnings();
                if (dropPercentage > UNREALISTIC_DROP_PERCENTAGE) {
                    reasons.append("Unrealistic earnings drop (" + String.format("%.0f", dropPercentage * 100) + "%). ");
                    flagged = true;
                }
            }
        }

        LocalDateTime twoWeeksAgo = LocalDateTime.now().minusDays(FREQUENT_CLAIM_DAYS);
        long recentClaims = claimRepository.countByUserIdAndCreatedAtAfter(userId, twoWeeksAgo);
        if (recentClaims >= MAX_CLAIMS_IN_PERIOD) {
            reasons.append("Frequent claims (" + recentClaims + " in last " + FREQUENT_CLAIM_DAYS + " days). ");
            flagged = true;
        }

        double coveragePct = getUserCoveragePercentage(userId);
        double avgEarnings = earnings.stream().mapToDouble(Earning::getTotalEarnings).average().orElse(0);
        double claimToEarningsRatio = avgEarnings > 0 ? (avgEarnings * coveragePct) / avgEarnings : 0;
        if (claimToEarningsRatio > HIGH_CLAIM_RATIO_THRESHOLD && latestEarning.getTotalEarnings() < avgEarnings * 0.5) {
            reasons.append("High claim-to-earnings ratio detected. ");
            flagged = true;
        }

        return new FraudCheckResult(flagged, reasons.toString());
    }

    public double calculatePayout(String userId) {
        List<Earning> earnings = earningRepository.findByUserIdOrderByWeekStartDateDesc(userId);
        if (earnings.isEmpty()) return 0;

        double coveragePct = getUserCoveragePercentage(userId);
        double avgEarnings = earnings.stream().mapToDouble(Earning::getTotalEarnings).average().orElse(0);
        return Math.round(avgEarnings * coveragePct * 100.0) / 100.0;
    }

    private double getUserCoveragePercentage(String userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null || user.getPlanId() == null) return 0.6;
        return insurancePlanService.getCoveragePercentage(user.getPlanId());
    }

    public static class FraudCheckResult {
        private final boolean flagged;
        private final String reason;

        public FraudCheckResult(boolean flagged, String reason) {
            this.flagged = flagged;
            this.reason = reason;
        }

        public boolean isFlagged() { return flagged; }
        public String getReason() { return reason; }
    }
}
