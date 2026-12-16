package org.hlrcs.repository;

import org.hlrcs.entity.BankAccount;
import org.hlrcs.entity.BankAccount.Status;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    List<BankAccount> findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc(Integer landlordId);
    List<BankAccount> findByLandlordIdAndStatusOrderByDefaultAccountDescCreatedAtDesc(Integer landlordId, Status status);
    Optional<BankAccount> findByIdAndLandlordId(Long id, Integer landlordId);
    Optional<BankAccount> findByLandlordIdAndDefaultAccountTrueAndStatus(Integer landlordId, Status status);
    boolean existsByLandlordIdAndBankBinAndAccountNumber(Integer landlordId, String bankBin, String accountNumber);
    boolean existsByLandlordIdAndBankBinAndAccountNumberAndIdNot(Integer landlordId, String bankBin, String accountNumber, Long id);
    boolean existsByBankBin(String bankBin);
    boolean existsByQrImageId(String qrImageId);
    boolean existsByQrImageIdAndIdNot(String qrImageId, Long id);
    List<BankAccount> findByIdInAndLandlordId(Collection<Long> ids, Integer landlordId);
    List<BankAccount> findByLandlordIdAndSepayAccountIdIsNotNull(Integer landlordId);
    Optional<BankAccount> findByLandlordIdAndSepayAccountId(Integer landlordId, String sepayAccountId);
}
