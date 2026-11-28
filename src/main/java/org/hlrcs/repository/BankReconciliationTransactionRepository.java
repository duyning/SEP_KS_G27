package org.hlrcs.repository;

import org.hlrcs.entity.BankReconciliationTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BankReconciliationTransactionRepository extends JpaRepository<BankReconciliationTransaction, Long> {
    Optional<BankReconciliationTransaction> findByPropertyIdAndExternalTxId(Integer propertyId, String externalTxId);
    Optional<BankReconciliationTransaction> findByIdAndOwnerId(Long id, Integer ownerId);
    List<BankReconciliationTransaction> findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc(Integer propertyId, Integer ownerId);
    long countByPropertyIdAndOwnerIdAndStatus(Integer propertyId, Integer ownerId, BankReconciliationTransaction.Status status);
}
