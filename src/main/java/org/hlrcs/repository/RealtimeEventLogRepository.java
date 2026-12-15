package org.hlrcs.repository;

import org.hlrcs.entity.RealtimeEventLog;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;
import java.time.Instant;
import java.util.*;

public interface RealtimeEventLogRepository extends JpaRepository<RealtimeEventLog,Long> {
    List<RealtimeEventLog> findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(String scope,long sequence,Pageable page);
    @Query("select min(e.scopeSequence) from RealtimeEventLog e where e.scopeKey=:scope and e.occurredAt>=:since")
    Long firstReplaySequence(@Param("scope") String scope,@Param("since") Instant since);
    List<RealtimeEventLog> findTop100ByDispatchAtLessThanEqualOrderByIdAsc(Instant now);
    Optional<RealtimeEventLog> findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc();
    List<RealtimeEventLog> findTop20ByNextPushAtLessThanEqualOrderByIdAsc(Instant now);
    Optional<RealtimeEventLog> findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc();
    @Modifying @Query("update RealtimeEventLog e set e.nextPushAt=:lease, e.pushAttempts=coalesce(e.pushAttempts,0)+1 where e.id=:id and e.nextPushAt=:expected and e.nextPushAt<=:now and coalesce(e.pushAttempts,0)=:attempts")
    int claimPush(@Param("id") Long id,@Param("expected") Instant expected,@Param("now") Instant now,@Param("lease") Instant lease,@Param("attempts") int attempts);
    @Modifying @Query("update RealtimeEventLog e set e.nextPushAt=:next where e.id=:id and e.nextPushAt=:lease and e.pushAttempts=:attempts")
    int finishPush(@Param("id") Long id,@Param("lease") Instant lease,@Param("attempts") int attempts,@Param("next") Instant next);
    @Modifying @Query("update RealtimeEventLog e set e.dispatchAt=null where e.id in :ids and e.dispatchAt<=:now")
    int dispatched(@Param("ids") Collection<Long> ids,@Param("now") Instant now);
    @Modifying @Query("delete from RealtimeEventLog e where e.occurredAt<:before and e.dispatchAt is null and e.nextPushAt is null")
    int prune(@Param("before") Instant before);
}
