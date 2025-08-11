package com.gta.finhub.auth.web;

import com.gta.finhub.common.JwtUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@Validated
public class AuthController {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expirationMinutes:120}")
    private int expirationMinutes;

    // Demo users for testing - In production, this would be in a database
    private static final Map<String, String> DEMO_USERS = Map.of(
            "admin", "admin123",
            "user", "user123",
            "john.doe", "password123",
            "jane.smith", "secure456");

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        String username = req.get("username");
        String password = req.get("password");

        // Validate input
        if (username == null || username.trim().isEmpty() ||
                password == null || password.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Username and password are required"));
        }

        // Validate credentials
        String expectedPassword = DEMO_USERS.get(username.trim());
        if (expectedPassword == null || !expectedPassword.equals(password)) {
            return ResponseEntity.status(401).body(
                    Map.of("error", "Invalid username or password"));
        }

        // Generate JWT token
        String role = username.equals("admin") ? "ADMIN" : "USER";
        String token = JwtUtils.generateToken(username, jwtSecret, expirationMinutes,
                Map.of("role", role));

        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of("username", username, "role", role),
                "message", "Login successful"));
    }

    @PostMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestBody Map<String, String> req) {
        String token = req.get("token");

        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Token is required"));
        }

        try {
            String username = JwtUtils.extractUsernameFromToken(token, jwtSecret);
            if (!JwtUtils.isTokenExpired(token, jwtSecret)) {
                return ResponseEntity.ok(Map.of(
                        "valid", true,
                        "username", username));
            } else {
                return ResponseEntity.status(401).body(
                        Map.of("valid", false, "error", "Token expired"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(401).body(
                    Map.of("valid", false, "error", "Invalid token"));
        }
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
