package com.gta.finhub.loans.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/loans")
public class LoansController {

    @GetMapping
    public List<Map<String, Object>> list() {
        return List.of(
                Map.of("id", 1, "type", "HOME", "balance", new BigDecimal("250000.00"), "rate", 6.49),
                Map.of("id", 2, "type", "AUTO", "balance", new BigDecimal("12000.00"), "rate", 5.25));
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
