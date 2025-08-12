package com.gta.finhub.transactions.web;

import com.gta.finhub.transactions.domain.Transaction;
import com.gta.finhub.transactions.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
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

    @GetMapping("/recent")
    public List<Transaction> getRecent() {
        return transactionRepository.findTop10ByOrderByDateDesc();
    }

    @GetMapping("/account/{accountId}")
    public List<Transaction> byAccount(@PathVariable("accountId") Long accountId) {
        return transactionRepository.findByAccountId(accountId);
    }

    @GetMapping("/summary")
    public Map<String, Object> getTransactionSummary() {
        List<Transaction> allTransactions = transactionRepository.findTop5ByOrderByDateDesc();

        BigDecimal totalIncome = allTransactions.stream()
                .filter(t -> t.getAmount().compareTo(BigDecimal.ZERO) > 0)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpenses = allTransactions.stream()
                .filter(t -> t.getAmount().compareTo(BigDecimal.ZERO) < 0)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add).abs();

        return Map.of(
                "totalIncome", totalIncome,
                "totalExpenses", totalExpenses,
                "netFlow", totalIncome.subtract(totalExpenses),
                "transactionCount", allTransactions.size(),
                "lastTransactionDate", allTransactions.isEmpty() ? null : allTransactions.get(0).getDate().toString());
    }

    @PostMapping("/transfer")
    public Map<String, Object> transfer(@RequestBody Map<String, Object> body) {
        // This would implement actual transfer logic in production
        return Map.of(
                "status", "SUCCESS",
                "transfer", body,
                "transactionId", System.currentTimeMillis(),
                "timestamp", LocalDate.now().toString());
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
