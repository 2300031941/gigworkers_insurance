package com.giginsurance.service;

import com.giginsurance.model.InsurancePlan;
import com.giginsurance.model.User;
import com.giginsurance.repository.InsurancePlanRepository;
import com.giginsurance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InsurancePlanService {

    @Autowired
    private InsurancePlanRepository planRepository;

    @Autowired
    private UserRepository userRepository;

    public List<InsurancePlan> getAllPlans() {
        return planRepository.findAll();
    }

    public InsurancePlan getPlanById(String planId) {
        return planRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Plan not found"));
    }

    public InsurancePlan getUserPlan(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getPlanId() == null) return null;
        return planRepository.findById(user.getPlanId()).orElse(null);
    }

    public User enrollInPlan(String userId, String planId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        InsurancePlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Plan not found"));

        user.setPlanId(planId);
        return userRepository.save(user);
    }

    public User deductPremium(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getPlanId() == null) {
            throw new RuntimeException("User is not enrolled in any plan");
        }

        InsurancePlan plan = planRepository.findById(user.getPlanId())
                .orElseThrow(() -> new RuntimeException("Plan not found"));

        user.setTotalPremiumPaid(user.getTotalPremiumPaid() + plan.getWeeklyPremium());
        return userRepository.save(user);
    }

    public double getWeeklyPremium(String planId) {
        if (planId == null) return 0;
        return planRepository.findById(planId)
                .map(InsurancePlan::getWeeklyPremium)
                .orElse(0.0);
    }

    public double getCoveragePercentage(String planId) {
        if (planId == null) return 0;
        return planRepository.findById(planId)
                .map(InsurancePlan::getCoveragePercentage)
                .orElse(0.0);
    }
}
