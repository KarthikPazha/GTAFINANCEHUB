package com.gta.finhub.loans.web;

import com.gta.finhub.loans.domain.Loan;
import com.gta.finhub.loans.repository.LoanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/loans")
public class LoansController {

    @Autowired
    private LoanRepository loanRepository;

    @GetMapping
    public List<Loan> list() {
        return loanRepository.findAll();
    }

    @GetMapping("/account/{accountId}")
    public List<Loan> getAccountLoans(@PathVariable("accountId") Long accountId) {
        // For demo purposes, returning all loans - in real app would filter by account
        return loanRepository.findAll();
    }

    @GetMapping("/summary")
    public Map<String, Object> getLoanSummary() {
        List<Loan> loans = loanRepository.findAll();
        BigDecimal totalBalance = loans.stream()
                .map(Loan::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalMonthlyPayments = loans.stream()
                .map(Loan::getMonthlyPayment)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
                "totalLoans", loans.size(),
                "totalBalance", totalBalance,
                "totalMonthlyPayments", totalMonthlyPayments,
                "nextPaymentDue", loans.isEmpty() ? null : loans.get(0).getNextPayment());
    }

    @PostMapping("/{loanId}/payment")
    public Map<String, Object> makePayment(@PathVariable("loanId") Long loanId,
            @RequestBody Map<String, Object> paymentData) {
        // Simulate payment processing
        return Map.of(
                "status", "SUCCESS",
                "message", "Payment processed successfully",
                "loanId", loanId,
                "timestamp", LocalDate.now().toString());
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
