package org.hlrcs.repository;

import org.hlrcs.entity.Bank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BankRepository extends JpaRepository<Bank, String> {
    List<Bank> findByActiveTrueOrderByShortNameAsc();
    Optional<Bank> findByBin(String bin);
    Optional<Bank> findByBankCodeIgnoreCase(String bankCode);
}
