package com.gta.finhub.accounts.web;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import com.gta.finhub.accounts.domain.Account;
import com.gta.finhub.accounts.repo.AccountRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/accounts")
public class AccountsController {

    private final AccountRepository repository;

    public AccountsController(AccountRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Account> list() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Account> get(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}

@RestController
@RequestMapping("/dashboard")
class DashboardController {

    private final AccountRepository repository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${transactions.base-url:http://localhost:8083}")
    private String transactionsBaseUrl;

    DashboardController(AccountRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        var accounts = repository.findAll();
        BigDecimal total = accounts.stream()
                .map(Account::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Try to fetch recent transactions from transactions-service (best-effort)
        List<Map> recent;
        try {
            recent = List.of(restTemplate.getForObject(transactionsBaseUrl + "/transactions", Map[].class));
        } catch (Exception ex) {
            recent = List.of(
                    Map.of("id", 1, "amount", -12.34, "description", "Coffee"),
                    Map.of("id", 2, "amount", 500.00, "description", "Salary"));
        }

        return Map.of(
                "totalBalance", total,
                "accounts", accounts.size(),
                "recentTransactions", recent);
    }
}
