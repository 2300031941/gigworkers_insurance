package com.giginsurance.controller;

import com.giginsurance.model.InsurancePlan;
import com.giginsurance.model.User;
import com.giginsurance.service.InsurancePlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/plans")
public class InsurancePlanController {

    @Autowired
    private InsurancePlanService planService;

    @GetMapping
    public ResponseEntity<List<InsurancePlan>> getAllPlans() {
        return ResponseEntity.ok(planService.getAllPlans());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPlanById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(planService.getPlanById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my-plan")
    public ResponseEntity<?> getMyPlan(Authentication authentication) {
        try {
            String userId = (String) authentication.getPrincipal();
            InsurancePlan plan = planService.getUserPlan(userId);
            if (plan == null) {
                return ResponseEntity.ok(Map.of("enrolled", false));
            }
            return ResponseEntity.ok(Map.of("enrolled", true, "plan", plan));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/enroll")
    public ResponseEntity<?> enrollInPlan(@RequestBody Map<String, String> body, Authentication authentication) {
        try {
            String userId = (String) authentication.getPrincipal();
            String planId = body.get("planId");
            User user = planService.enrollInPlan(userId, planId);
            InsurancePlan plan = planService.getPlanById(planId);
            return ResponseEntity.ok(Map.of("message", "Enrolled successfully", "plan", plan));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
