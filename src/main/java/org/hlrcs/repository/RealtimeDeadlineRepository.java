package org.hlrcs.repository;

import org.hlrcs.entity.RealtimeDeadline;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.*;

public interface RealtimeDeadlineRepository extends JpaRepository<RealtimeDeadline,String> {
    List<RealtimeDeadline> findTop100ByDueAtLessThanEqualOrderByDueAtAscTaskKeyAsc(Instant now);
    Optional<RealtimeDeadline> findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc();
    @Query("select d.taskKey from RealtimeDeadline d where d.dueAt<=:now order by d.dueAt,d.taskKey")
    List<String> dueKeys(@Param("now") Instant now,org.springframework.data.domain.Pageable page);
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE) @Query("select d from RealtimeDeadline d where d.taskKey=:key")
    Optional<RealtimeDeadline> locked(@Param("key") String key);
    @Modifying @Query(value="insert into realtime_deadlines (task_key,owner_id,subscription_id,due_at) values (:key,:owner,:subscription,:due) on duplicate key update due_at=values(due_at)",nativeQuery=true)
    void ensure(@Param("key") String key,@Param("owner") Integer owner,@Param("subscription") Long subscription,@Param("due") Instant due);
    @Modifying @Query(value="insert into realtime_deadlines (task_key,owner_id,subscription_id,due_at) values (:key,:owner,:subscription,:due) on duplicate key update task_key=task_key",nativeQuery=true)
    void seed(@Param("key") String key,@Param("owner") Integer owner,@Param("subscription") Long subscription,@Param("due") Instant due);
}
