package com.giginsurance.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "users")
public class User {

    @Id
    private String id;
    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;
    private String platform;
    private String role;
    private String planId;
    private double totalPremiumPaid;
    private LocalDateTime createdAt;

    public User() {
        this.createdAt = LocalDateTime.now();
        this.role = "USER";
        this.totalPremiumPaid = 0;
    }

    public User(String name, String email, String password, String platform) {
        this();
        this.name = name;
        this.email = email;
        this.password = password;
        this.platform = platform;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getPlanId() { return planId; }
    public void setPlanId(String planId) { this.planId = planId; }
    public double getTotalPremiumPaid() { return totalPremiumPaid; }
    public void setTotalPremiumPaid(double totalPremiumPaid) { this.totalPremiumPaid = totalPremiumPaid; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
