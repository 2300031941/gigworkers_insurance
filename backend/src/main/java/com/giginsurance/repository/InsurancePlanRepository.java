package com.giginsurance.repository;

import com.giginsurance.model.InsurancePlan;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface InsurancePlanRepository extends MongoRepository<InsurancePlan, String> {
    Optional<InsurancePlan> findByTier(String tier);
}
