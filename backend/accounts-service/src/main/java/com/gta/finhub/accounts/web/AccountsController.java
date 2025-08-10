package com.gta.finhub.accounts.web;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/accounts")
public class AccountsController {

    @GetMapping
    public List<Map<String, Object>> list() {
        return List.of(
                Map.of("id", 1, "accountNumber", "GT0001", "type", "SAVINGS", "balance", new BigDecimal("5234.56")),
                Map.of("id", 2, "accountNumber", "GT0002", "type", "CHECKING", "balance", new BigDecimal("1200.00")));
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable int id) {
        return Map.of("id", id, "accountNumber", "GT000" + id, "type", "SAVINGS", "balance", new BigDecimal("5234.56"));
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}

@RestController
@RequestMapping("/dashboard")
class DashboardController {
    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return Map.of(
                "totalBalance", new BigDecimal("6434.56"),
                "accounts", 2,
                "recentTransactions", List.of(
                        Map.of("id", 1, "amount", -12.34, "description", "Coffee"),
                        Map.of("id", 2, "amount", 500.00, "description", "Salary")));
    }
}
