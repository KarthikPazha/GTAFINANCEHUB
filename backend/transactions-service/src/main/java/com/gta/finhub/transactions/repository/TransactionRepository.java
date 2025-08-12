package com.gta.finhub.transactions.repository;

import com.gta.finhub.transactions.domain.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByAccountId(Long accountId);

    List<Transaction> findTop5ByOrderByDateDesc();

    List<Transaction> findTop10ByOrderByDateDesc();
}
