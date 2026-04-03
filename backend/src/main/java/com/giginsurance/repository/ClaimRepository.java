package com.giginsurance.repository;

import com.giginsurance.model.Claim;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ClaimRepository extends MongoRepository<Claim, String> {
    List<Claim> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Claim> findByStatus(String status);
    List<Claim> findByUserIdAndStatus(String userId, String status);
    long countByUserId(String userId);
    long countByUserIdAndCreatedAtAfter(String userId, java.time.LocalDateTime after);
}
