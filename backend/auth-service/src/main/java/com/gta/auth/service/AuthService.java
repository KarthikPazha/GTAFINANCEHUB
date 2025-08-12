package com.gta.auth.service;

import com.gta.auth.model.LoginResponse;
import com.gta.finhub.common.JwtUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.HashMap;

@Service
public class AuthService {

    @Value("${app.jwt.secret:mySecretKey}")
    private String jwtSecret;

    @Value("${app.jwt.expirationMinutes:120}")
    private int expirationMinutes;

    // Demo users for testing - In production, this would be in a database
    private static final Map<String, String> DEMO_USERS = Map.of(
            "admin", "admin123",
            "user", "user123",
            "john.doe", "password123",
            "jane.smith", "secure456");

    public LoginResponse authenticate(String username, String password) {
        if (username == null || password == null) {
            return null;
        }

        // Check demo users
        String expectedPassword = DEMO_USERS.get(username);
        if (expectedPassword != null && expectedPassword.equals(password)) {
            // Generate JWT token using the common utility
            Map<String, Object> claims = new HashMap<>();
            claims.put("username", username);
            String token = JwtUtils.generateToken(username, jwtSecret, expirationMinutes, claims);
            return new LoginResponse(token, username, "Login successful");
        }

        return null;
    }

    public boolean validateToken(String token) {
        if (token == null || token.trim().isEmpty()) {
            return false;
        }

        // Remove "Bearer " prefix if present
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        try {
            // Use JwtUtils for proper token validation
            JwtUtils.validateToken(token, jwtSecret);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
