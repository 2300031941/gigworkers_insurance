package com.giginsurance.repository;

import com.giginsurance.model.Earning;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EarningRepository extends MongoRepository<Earning, String> {
    List<Earning> findByUserIdOrderByWeekStartDateDesc(String userId);
    List<Earning> findByUserId(String userId);
}
