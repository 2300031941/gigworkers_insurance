package com.giginsurance.controller;

import com.giginsurance.dto.ClaimRequest;
import com.giginsurance.model.Claim;
import com.giginsurance.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    @Autowired
    private ClaimService claimService;

    @PostMapping
    public ResponseEntity<?> createClaim(@Valid @RequestBody ClaimRequest request, Authentication authentication) {
        try {
            String userId = (String) authentication.getPrincipal();
            Claim claim = claimService.createClaim(userId, request);
            return ResponseEntity.ok(claim);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<Claim>> getClaimsByUserId(@PathVariable String userId) {
        return ResponseEntity.ok(claimService.getClaimsByUserId(userId));
    }

    @GetMapping
    public ResponseEntity<List<Claim>> getMyClaims(Authentication authentication) {
        String userId = (String) authentication.getPrincipal();
        return ResponseEntity.ok(claimService.getClaimsByUserId(userId));
    }
}
