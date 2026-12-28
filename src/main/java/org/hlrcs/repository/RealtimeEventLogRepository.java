/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cập nhật thời gian thực trong tầng repository.
 * Phụ thuộc nội bộ gồm «RealtimeEventLog.java».
 * Được tham chiếu từ «RealtimeDispatcher.java», «RealtimeSchedulingTests.java», «RealtimeWorkerWakeupTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeEventLogRepository», «findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence», «firstReplaySequence», «findTop100ByDispatchAtLessThanEqualOrderByIdAsc», «findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc», «findTop20ByNextPushAtLessThanEqualOrderByIdAsc», «findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc».
 * RealtimeEventLogRepository.java · F01674 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RealtimeEventLog;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;
import java.time.Instant;
import java.util.*;

/* Cổng truy cập dữ liệu cập nhật thời gian thực qua Spring Data. */
public interface RealtimeEventLogRepository extends JpaRepository<RealtimeEventLog,Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence».
     * Đầu vào gồm «scope» (String), «sequence» (long), «page» · trang kết quả (Pageable).
     * Trả về «List<RealtimeEventLog>».
     */
    List<RealtimeEventLog> findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(String scope,long sequence,Pageable page);
    /*
     * Xử lý «firstReplaySequence» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «scope» (String @Param(…)), «since» (Instant @Param(…)).
     * Trả về «Long».
     * Truy vấn khai báo riêng ràng buộc «scope», «since».
     */
    @Query("select min(e.scopeSequence) from RealtimeEventLog e where e.scopeKey=:scope and e.occurredAt>=:since")
    Long firstReplaySequence(@Param("scope") String scope,@Param("since") Instant since);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop100ByDispatchAtLessThanEqualOrderByIdAsc».
     * Đầu vào gồm «now» (Instant).
     * Trả về «List<RealtimeEventLog>».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.drainOutbox».
     */
    List<RealtimeEventLog> findTop100ByDispatchAtLessThanEqualOrderByIdAsc(Instant now);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc».
     * Trả về «Optional<RealtimeEventLog>».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.drainOutbox».
     */
    Optional<RealtimeEventLog> findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc();
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop20ByNextPushAtLessThanEqualOrderByIdAsc».
     * Đầu vào gồm «now» (Instant).
     * Trả về «List<RealtimeEventLog>».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.deliverPush».
     */
    List<RealtimeEventLog> findTop20ByNextPushAtLessThanEqualOrderByIdAsc(Instant now);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc».
     * Trả về «Optional<RealtimeEventLog>».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.deliverPush».
     */
    Optional<RealtimeEventLog> findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc();
    /*
     * Xử lý «claimPush» trong phạm vi thông báo đẩy.
     * Đầu vào gồm «id» · định danh (Long @Param(…)), «expected» (Instant @Param(…)), «now» (Instant @Param(…)), «lease» (Instant @Param(…)), «attempts» (int @Param(…)).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «lease», «id», «expected», «now», «attempts».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.deliverPush», «RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease».
     */
    @Modifying @Query("update RealtimeEventLog e set e.nextPushAt=:lease, e.pushAttempts=coalesce(e.pushAttempts,0)+1 where e.id=:id and e.nextPushAt=:expected and e.nextPushAt<=:now and coalesce(e.pushAttempts,0)=:attempts")
    int claimPush(@Param("id") Long id,@Param("expected") Instant expected,@Param("now") Instant now,@Param("lease") Instant lease,@Param("attempts") int attempts);
    /*
     * Xử lý «finishPush» trong phạm vi thông báo đẩy.
     * Đầu vào gồm «id» · định danh (Long @Param(…)), «lease» (Instant @Param(…)), «attempts» (int @Param(…)), «next» (Instant @Param(…)).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «next», «id», «lease», «attempts».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.deliverPush», «RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease».
     */
    @Modifying @Query("update RealtimeEventLog e set e.nextPushAt=:next where e.id=:id and e.nextPushAt=:lease and e.pushAttempts=:attempts")
    int finishPush(@Param("id") Long id,@Param("lease") Instant lease,@Param("attempts") int attempts,@Param("next") Instant next);
    /*
     * Phát thông tin «dispatched» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «ids» (Collection<Long> @Param(…)), «now» (Instant @Param(…)).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «ids», «now».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.drainOutbox».
     */
    @Modifying @Query("update RealtimeEventLog e set e.dispatchAt=null where e.id in :ids and e.dispatchAt<=:now")
    int dispatched(@Param("ids") Collection<Long> ids,@Param("now") Instant now);
    /*
     * Xử lý «prune» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «before» (Instant @Param(…)).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «before».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.prune».
     */
    @Modifying @Query("delete from RealtimeEventLog e where e.occurredAt<:before and e.dispatchAt is null and e.nextPushAt is null")
    int prune(@Param("before") Instant before);
}
