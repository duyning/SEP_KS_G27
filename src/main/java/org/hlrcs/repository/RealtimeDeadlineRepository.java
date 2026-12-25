/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cập nhật thời gian thực trong tầng repository.
 * Phụ thuộc nội bộ gồm «RealtimeDeadline.java».
 * Được tham chiếu từ «RealtimeDeadlines.java», «RealtimeSchedulingTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeDeadlineRepository», «findTop100ByDueAtLessThanEqualOrderByDueAtAscTaskKeyAsc», «findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc», «dueKeys», «locked», «ensure», «seed».
 * RealtimeDeadlineRepository.java · F01673 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RealtimeDeadline;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.*;

/* Cổng truy cập dữ liệu cập nhật thời gian thực qua Spring Data. */
public interface RealtimeDeadlineRepository extends JpaRepository<RealtimeDeadline,String> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop100ByDueAtLessThanEqualOrderByDueAtAscTaskKeyAsc».
     * Đầu vào gồm «now» (Instant).
     * Trả về «List<RealtimeDeadline>».
     */
    List<RealtimeDeadline> findTop100ByDueAtLessThanEqualOrderByDueAtAscTaskKeyAsc(Instant now);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc».
     * Trả về «Optional<RealtimeDeadline>».
     * Điểm gọi trong mã gồm «RealtimeDeadlines.drainAndFindNext».
     */
    Optional<RealtimeDeadline> findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc();
    /*
     * Xử lý «dueKeys» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «now» (Instant @Param(…)), «page» · trang kết quả (org.springframework.data.domain.Pageable).
     * Trả về «List<String>».
     * Truy vấn khai báo riêng ràng buộc «now» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «RealtimeDeadlines.due».
     */
    @Query("select d.taskKey from RealtimeDeadline d where d.dueAt<=:now order by d.dueAt,d.taskKey")
    List<String> dueKeys(@Param("now") Instant now,org.springframework.data.domain.Pageable page);
    /*
     * Xử lý «locked» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «key» (String @Param(…)).
     * Trả về «Optional<RealtimeDeadline>».
     * Truy vấn khai báo riêng ràng buộc «key».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «RealtimeDeadlines.due».
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE) @Query("select d from RealtimeDeadline d where d.taskKey=:key")
    Optional<RealtimeDeadline> locked(@Param("key") String key);
    /*
     * Kiểm tra điều kiện «ensure» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «key» (String @Param(…)), «owner» (Integer @Param(…)), «subscription» (Long @Param(…)), «due» (Instant @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «key», «owner», «subscription», «due».
     * Điểm gọi trong mã gồm «RealtimeDeadlines.reschedule», «RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm», «RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim».
     */
    @Modifying @Query(value="insert into realtime_deadlines (task_key,owner_id,subscription_id,due_at) values (:key,:owner,:subscription,:due) on duplicate key update due_at=values(due_at)",nativeQuery=true)
    void ensure(@Param("key") String key,@Param("owner") Integer owner,@Param("subscription") Long subscription,@Param("due") Instant due);
    /*
     * Xử lý «seed» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «key» (String @Param(…)), «owner» (Integer @Param(…)), «subscription» (Long @Param(…)), «due» (Instant @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «key», «owner», «subscription», «due».
     * Điểm gọi trong mã gồm «RealtimeDeadlines.reschedule».
     */
    @Modifying @Query(value="insert into realtime_deadlines (task_key,owner_id,subscription_id,due_at) values (:key,:owner,:subscription,:due) on duplicate key update task_key=task_key",nativeQuery=true)
    void seed(@Param("key") String key,@Param("owner") Integer owner,@Param("subscription") Long subscription,@Param("due") Instant due);
}
