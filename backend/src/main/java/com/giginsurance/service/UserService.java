package com.giginsurance.service;

import com.giginsurance.dto.AuthResponse;
import com.giginsurance.dto.LoginRequest;
import com.giginsurance.dto.RegisterRequest;
import com.giginsurance.dto.UserProfileResponse;
import com.giginsurance.model.InsurancePlan;
import com.giginsurance.model.User;
import com.giginsurance.repository.ClaimRepository;
import com.giginsurance.repository.EarningRepository;
import com.giginsurance.repository.UserRepository;
import com.giginsurance.config.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EarningRepository earningRepository;

    @Autowired
    private ClaimRepository claimRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private InsurancePlanService insurancePlanService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User(
                request.getName(),
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                request.getPlatform()
        );
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId(), user.getRole());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getPlatform());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String expectedRole = request.getRole() != null ? request.getRole().toUpperCase() : "USER";
        if (!user.getRole().equals(expectedRole)) {
            throw new RuntimeException("Invalid credentials for this role");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getRole());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getPlatform());
    }

    public UserProfileResponse getUserProfile(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        double totalEarnings = earningRepository.findByUserId(userId).stream()
                .mapToDouble(e -> e.getTotalEarnings())
                .sum();

        double totalNetEarnings = earningRepository.findByUserId(userId).stream()
                .mapToDouble(e -> e.getNetEarnings())
                .sum();

        double totalApprovedClaims = claimRepository.findByUserIdAndStatus(userId, "APPROVED").stream()
                .mapToDouble(c -> c.getApprovedAmount())
                .sum();

        UserProfileResponse profile = new UserProfileResponse();
        profile.setId(user.getId());
        profile.setName(user.getName());
        profile.setEmail(user.getEmail());
        profile.setPlatform(user.getPlatform());
        profile.setTotalEarnings(totalEarnings);
        profile.setTotalNetEarnings(totalNetEarnings);
        profile.setTotalApprovedClaims(totalApprovedClaims);
        profile.setTotalPremiumPaid(user.getTotalPremiumPaid());

        InsurancePlan plan = insurancePlanService.getUserPlan(userId);
        if (plan != null) {
            profile.setPlanId(plan.getId());
            profile.setPlanName(plan.getName());
            profile.setPlanTier(plan.getTier());
            profile.setWeeklyPremium(plan.getWeeklyPremium());
            profile.setCoveragePercentage(plan.getCoveragePercentage());
        }

        return profile;
    }

    public User getUserById(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
