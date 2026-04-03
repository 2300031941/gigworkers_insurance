package com.giginsurance.controller;

import com.giginsurance.dto.UserSummary;
import com.giginsurance.model.Claim;
import com.giginsurance.model.Earning;
import com.giginsurance.model.InsurancePlan;
import com.giginsurance.model.User;
import com.giginsurance.service.ClaimService;
import com.giginsurance.service.EarningService;
import com.giginsurance.service.InsurancePlanService;
import com.giginsurance.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private EarningService earningService;

    @Autowired
    private ClaimService claimService;

    @Autowired
    private InsurancePlanService insurancePlanService;

    @GetMapping("/users")
    public ResponseEntity<List<UserSummary>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        List<UserSummary> summaries = users.stream()
                .filter(u -> !"ADMIN".equals(u.getRole()))
                .map(u -> {
                    double totalEarnings = earningService.getTotalEarnings(u.getId());
                    long totalClaims = claimService.getClaimsByUserId(u.getId()).size();
                    UserSummary summary = new UserSummary(u.getId(), u.getName(), u.getEmail(), u.getPlatform(), totalEarnings, totalClaims);
                    InsurancePlan plan = insurancePlanService.getUserPlan(u.getId());
                    if (plan != null) {
                        summary.setPlanName(plan.getName());
                        summary.setPlanTier(plan.getTier());
                    }
                    summary.setTotalPremiumPaid(u.getTotalPremiumPaid());
                    return summary;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(summaries);
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUserDetails(@PathVariable String id) {
        try {
            User user = userService.getUserById(id);
            List<Earning> earnings = earningService.getEarningsByUserId(id);
            List<Claim> claims = claimService.getClaimsByUserId(id);
            InsurancePlan plan = insurancePlanService.getUserPlan(id);

            var response = new java.util.HashMap<String, Object>();
            response.put("user", user);
            response.put("earnings", earnings);
            response.put("claims", claims);
            response.put("plan", plan);

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/claims")
    public ResponseEntity<List<Claim>> getAllClaims(@RequestParam(required = false) String status) {
        if (status != null && !status.isEmpty()) {
            return ResponseEntity.ok(claimService.getClaimsByStatus(status));
        }
        return ResponseEntity.ok(claimService.getAllClaims());
    }

    @PutMapping("/claims/{id}/approve")
    public ResponseEntity<?> approveClaim(@PathVariable String id) {
        try {
            Claim claim = claimService.approveClaim(id);
            return ResponseEntity.ok(claim);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/claims/{id}/reject")
    public ResponseEntity<?> rejectClaim(@PathVariable String id) {
        try {
            Claim claim = claimService.rejectClaim(id);
            return ResponseEntity.ok(claim);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
