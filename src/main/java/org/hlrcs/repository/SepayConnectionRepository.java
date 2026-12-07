package org.hlrcs.repository;
import org.hlrcs.entity.SepayConnection;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;
public interface SepayConnectionRepository extends JpaRepository<SepayConnection,Integer> {
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select c from SepayConnection c where c.ownerId=:id") Optional<SepayConnection> locked(Integer id);
 @Query("select c.ownerId from SepayConnection c where c.personalTokenCipher is not null and c.personalAccountId is not null") List<Integer> linkedOwners();
}
