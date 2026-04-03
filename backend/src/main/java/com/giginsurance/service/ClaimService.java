package com.giginsurance.service;

import com.giginsurance.dto.ClaimRequest;
import com.giginsurance.model.Claim;
import com.giginsurance.repository.ClaimRepository;
import com.giginsurance.service.FraudDetectionService.FraudCheckResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ClaimService {

    @Autowired
    private ClaimRepository claimRepository;

    @Autowired
    private FraudDetectionService fraudDetectionService;

    public Claim createClaim(String userId, ClaimRequest request) {
        FraudCheckResult fraudResult = fraudDetectionService.checkFraud(userId, request.getWeekReference());

        Claim claim = new Claim();
        claim.setUserId(userId);
        claim.setReason(request.getReason());
        claim.setDescription(request.getDescription());
        claim.setWeekReference(request.getWeekReference());

        if (fraudResult.isFlagged()) {
            claim.setStatus("UNDER_REVIEW");
            claim.setFraudFlagged(true);
            claim.setFraudReason(fraudResult.getReason());
            claim.setApprovedAmount(0);
        } else {
            claim.setStatus("APPROVED");
            claim.setFraudFlagged(false);
            double payout = fraudDetectionService.calculatePayout(userId);
            claim.setApprovedAmount(payout);
        }

        return claimRepository.save(claim);
    }

    public List<Claim> getClaimsByUserId(String userId) {
        return claimRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Claim> getAllClaims() {
        return claimRepository.findAll();
    }

    public List<Claim> getClaimsByStatus(String status) {
        return claimRepository.findByStatus(status);
    }

    public Claim approveClaim(String claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));

        double payout = fraudDetectionService.calculatePayout(claim.getUserId());
        claim.setStatus("APPROVED");
        claim.setApprovedAmount(payout);
        claim.setFraudFlagged(false);
        claim.setFraudReason(null);
        claim.setUpdatedAt(LocalDateTime.now());

        return claimRepository.save(claim);
    }

    public Claim rejectClaim(String claimId) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));

        claim.setStatus("REJECTED");
        claim.setApprovedAmount(0);
        claim.setUpdatedAt(LocalDateTime.now());

        return claimRepository.save(claim);
    }

    public Claim getClaimById(String claimId) {
        return claimRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found"));
    }
}
