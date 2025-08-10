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

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        String username = req.getOrDefault("username", "user");
        // naive: accept any username/password for demo
        String token = JwtUtils.generateToken(username, jwtSecret, expirationMinutes, Map.of("role", "USER"));
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of("username", username)));
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
