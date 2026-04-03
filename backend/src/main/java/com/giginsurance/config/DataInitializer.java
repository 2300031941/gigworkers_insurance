package com.giginsurance.config;

import com.giginsurance.model.InsurancePlan;
import com.giginsurance.model.User;
import com.giginsurance.repository.InsurancePlanRepository;
import com.giginsurance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private InsurancePlanRepository planRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedPlans();
    }

    private void seedAdmin() {
        if (!userRepository.existsByEmail("admin@giginsurance.com")) {
            User admin = new User();
            admin.setName("Admin");
            admin.setEmail("admin@giginsurance.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setPlatform("ADMIN");
            admin.setRole("ADMIN");
            userRepository.save(admin);
        }
    }

    private void seedPlans() {
        if (planRepository.count() == 0) {
            List<InsurancePlan> plans = List.of(
                new InsurancePlan(
                    "Basic Shield",
                    "BASIC",
                    50.0,
                    0.40,
                    "Essential coverage for part-time gig workers",
                    "Covers: Heavy Rain, Low Orders. Payout: 40% of avg weekly earnings. Max 2 claims/month.",
                    2
                ),
                new InsurancePlan(
                    "Standard Shield",
                    "STANDARD",
                    100.0,
                    0.60,
                    "Comprehensive coverage for regular gig workers",
                    "Covers: Heavy Rain, Low Orders, Vehicle Breakdown. Payout: 60% of avg weekly earnings. Max 3 claims/month.",
                    3
                ),
                new InsurancePlan(
                    "Premium Shield",
                    "PREMIUM",
                    200.0,
                    0.80,
                    "Full coverage for full-time gig workers",
                    "Covers: All reasons including Health Issues. Payout: 80% of avg weekly earnings. Max 5 claims/month.",
                    5
                )
            );
            planRepository.saveAll(plans);
        }
    }
}
