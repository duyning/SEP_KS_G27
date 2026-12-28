package org.hlrcs.repository;

import org.hlrcs.entity.ContractRenewal;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.domain.Pageable;
import jakarta.persistence.LockModeType;
import java.time.*;
import java.util.*;

public interface ContractRenewalRepository extends JpaRepository<ContractRenewal,Long> {
    Optional<ContractRenewal> findByTokenHash(String hash);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ContractRenewal r where r.contractId=:id")
    Optional<ContractRenewal> locked(Long id);
    @Query("select r.contractId from ContractRenewal r where r.nextDueAt<=:now order by r.nextDueAt,r.contractId")
    List<Long> due(Instant now,Pageable page);
    Optional<ContractRenewal> findFirstByNextDueAtIsNotNullOrderByNextDueAtAscContractIdAsc();
    boolean existsByContractIdAndTenancyIdAndOwnerIdAndContractEndAndStatusIn(
            Long contractId,Long tenancyId,Integer ownerId,LocalDate contractEnd,Collection<String> statuses);
}
