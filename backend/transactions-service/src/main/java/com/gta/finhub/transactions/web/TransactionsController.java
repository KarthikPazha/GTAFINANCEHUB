package com.gta.finhub.transactions.web;

import com.gta.finhub.transactions.domain.Transaction;
import com.gta.finhub.transactions.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/transactions")
public class TransactionsController {

    @Autowired
    private TransactionRepository transactionRepository;

    @GetMapping
    public List<Transaction> list() {
        return transactionRepository.findTop5ByOrderByDateDesc();
    }

    @GetMapping("/account/{accountId}")
    public List<Transaction> byAccount(@PathVariable("accountId") Long accountId) {
        return transactionRepository.findByAccountId(accountId);
    }

    @PostMapping("/transfer")
    public Map<String, Object> transfer(@RequestBody Map<String, Object> body) {
        // This would implement actual transfer logic in production
        return Map.of("status", "SUCCESS", "transfer", body);
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
