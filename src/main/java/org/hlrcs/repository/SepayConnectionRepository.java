package org.hlrcs.repository;
import org.hlrcs.entity.SepayConnection;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;
public interface SepayConnectionRepository extends JpaRepository<SepayConnection,Integer> {
 @Query("select count(c)>0 from SepayConnection c where c.ownerId=:owner and c.personalTokenCipher is not null and c.personalAccountId is not null and c.accountNumber is not null and c.syncError is null")
 boolean availableForViewing(@org.springframework.data.repository.query.Param("owner") Integer owner);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select c from SepayConnection c where c.ownerId=:id") Optional<SepayConnection> locked(Integer id);
 @Query("select c.ownerId from SepayConnection c where c.personalTokenCipher is not null and c.personalAccountId is not null") List<Integer> linkedOwners();
 @Query("select c.ownerId from SepayConnection c where (c.nextPollAt<=:now or c.nextPollAt is null) and c.personalTokenCipher is not null and c.personalAccountId is not null order by c.nextPollAt,c.ownerId")
 List<Integer> due(java.time.Instant now,org.springframework.data.domain.Pageable limit);
 @Modifying @org.springframework.transaction.annotation.Transactional
 @Query("update SepayConnection c set c.nextPollAt=:next where c.ownerId=:owner")
 int defer(Integer owner,java.time.Instant next);
}
