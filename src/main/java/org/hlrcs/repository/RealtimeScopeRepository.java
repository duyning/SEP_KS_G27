package org.hlrcs.repository;

import org.hlrcs.entity.RealtimeScope;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface RealtimeScopeRepository extends JpaRepository<RealtimeScope,String> {
    @Modifying @Query(value="insert into realtime_scopes (scope_key,last_sequence) values (:scope,0) on duplicate key update scope_key=scope_key",nativeQuery=true)
    void ensure(@Param("scope") String scope);
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from RealtimeScope s where s.scopeKey=:scope")
    Optional<RealtimeScope> locked(@Param("scope") String scope);
}
