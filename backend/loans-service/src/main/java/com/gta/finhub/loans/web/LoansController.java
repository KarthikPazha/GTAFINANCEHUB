package com.gta.finhub.loans.web;

import com.gta.finhub.loans.domain.Loan;
import com.gta.finhub.loans.repository.LoanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
