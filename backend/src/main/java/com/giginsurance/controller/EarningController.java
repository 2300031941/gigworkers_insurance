package com.giginsurance.controller;

import com.giginsurance.dto.EarningRequest;
import com.giginsurance.model.Earning;
import com.giginsurance.service.EarningService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/earnings")
public class EarningController {

    @Autowired
    private EarningService earningService;

    @PostMapping
    public ResponseEntity<?> addEarning(@Valid @RequestBody EarningRequest request, Authentication authentication) {
        try {
            String userId = (String) authentication.getPrincipal();
            Earning earning = earningService.addEarning(userId, request);
            return ResponseEntity.ok(earning);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<Earning>> getEarnings(@PathVariable String userId) {
        return ResponseEntity.ok(earningService.getEarningsByUserId(userId));
    }

    @GetMapping
    public ResponseEntity<List<Earning>> getMyEarnings(Authentication authentication) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(earningService.getEarningsByUserId(userId));
    }
}
