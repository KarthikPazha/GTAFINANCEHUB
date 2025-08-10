package com.gta.finhub.transactions.web;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/transactions")
public class TransactionsController {

    @GetMapping
    public List<Map<String, Object>> list() {
        return List.of(
                Map.of("id", 1, "accountId", 1, "date", LocalDate.now().minusDays(1).toString(), "amount",
                        new BigDecimal("-12.34"), "description", "Coffee"),
                Map.of("id", 2, "accountId", 1, "date", LocalDate.now().minusDays(2).toString(), "amount",
                        new BigDecimal("500.00"), "description", "Salary"));
    }

    @GetMapping("/account/{accountId}")
    public List<Map<String, Object>> byAccount(@PathVariable int accountId) {
        return List.of(
                Map.of("id", 1, "accountId", accountId, "date", LocalDate.now().minusDays(1).toString(), "amount",
                        new BigDecimal("-12.34"), "description", "Coffee"));
    }

    @PostMapping("/transfer")
    public Map<String, Object> transfer(@RequestBody Map<String, Object> body) {
        return Map.of("status", "SUCCESS", "transfer", body);
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
