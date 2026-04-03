package com.giginsurance.service;

import com.giginsurance.dto.EarningRequest;
import com.giginsurance.model.Earning;
import com.giginsurance.repository.EarningRepository;
import com.giginsurance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EarningService {

    @Autowired
    private EarningRepository earningRepository;

    @Autowired
    private InsurancePlanService insurancePlanService;

    @Autowired
    private UserRepository userRepository;

    public Earning addEarning(String userId, EarningRequest request) {
        Earning earning = new Earning(
                userId,
                request.getWeekStartDate(),
                request.getTotalEarnings(),
                request.getWorkingHours()
        );

        String planId = userRepository.findById(userId)
                .map(u -> u.getPlanId())
                .orElse(null);

        double premium = insurancePlanService.getWeeklyPremium(planId);
        earning.setPremiumDeducted(premium);
        earning.setNetEarnings(request.getTotalEarnings() - premium);

        if (premium > 0) {
            insurancePlanService.deductPremium(userId);
        }

        return earningRepository.save(earning);
    }

    public List<Earning> getEarningsByUserId(String userId) {
        return earningRepository.findByUserIdOrderByWeekStartDateDesc(userId);
    }

    public double getTotalEarnings(String userId) {
        return earningRepository.findByUserId(userId).stream()
                .mapToDouble(Earning::getTotalEarnings)
                .sum();
    }

    public double getTotalNetEarnings(String userId) {
        return earningRepository.findByUserId(userId).stream()
                .mapToDouble(Earning::getNetEarnings)
                .sum();
    }
}
