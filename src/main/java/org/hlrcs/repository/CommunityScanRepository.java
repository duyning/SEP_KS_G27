/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · quét tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityScan.java», «ServiceRegistrationService.java».
 * Được tham chiếu từ «CommunityAutoModeration.java», «CommunityService.java», «CommunityAutoBacklogTests.java», «CommunityAutoModerationUnitTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityScanRepository», «QueueEntry», «getId», «getPostId», «findFirstByStateOrderByIdAsc», «findByPostIdOrderByRevisionDesc», «findByPostIdAndRevision».
 * CommunityScanRepository.java · F01634 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.CommunityScan;
import org.hlrcs.entity.CommunityScan.State;
import org.springframework.data.jpa.repository.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu cộng đồng · quét tài liệu qua Spring Data. */
public interface CommunityScanRepository extends JpaRepository<CommunityScan, Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «QueueEntry» dùng chung. */
    interface QueueEntry { /* Đọc hoặc tra cứu «getId» trong phạm vi «QueueEntry». Trả về «Integer». */ Integer getId(); /* Đọc hoặc tra cứu «getPostId» trong phạm vi bài đăng. Trả về «Integer». */ Integer getPostId(); }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByStateOrderByIdAsc».
     * Đầu vào gồm «state» (State).
     * Trả về «Optional<QueueEntry>».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.claim», «F.F».
     */
    Optional<QueueEntry> findFirstByStateOrderByIdAsc(State state);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPostIdOrderByRevisionDesc».
     * Đầu vào gồm «postId» (Integer).
     * Trả về «List<CommunityScan>».
     * Điểm gọi trong mã gồm «CommunityService.detail», «CommunityAutoBacklogTests.disabledOrUnconfiguredAiDoesNotExposeExistingScanInReviewDetail», «CommunityAutoBacklogTests.autoProcessesPostsSubmittedWhileOffWithoutDuplicateJobs».
     */
    List<CommunityScan> findByPostIdOrderByRevisionDesc(Integer postId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPostIdAndRevision».
     * Đầu vào gồm «postId» (Integer), «revision» (int).
     * Trả về «Optional<CommunityScan>».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.queueBacklogBatch», «CommunityAutoBacklogTests.backlogSkipsOtherStatusesAndUsesOnlyCurrentRevision», «CommunityAutoBacklogTests.scan».
     */
    Optional<CommunityScan> findByPostIdAndRevision(Integer postId, int revision);

    /*
     * Xử lý «lockById» trong phạm vi cộng đồng · quét tài liệu.
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Optional<CommunityScan>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CommunityAutoModeration.queueBacklogBatch», «CommunityAutoModeration.claim», «CommunityAutoModeration.finish».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from CommunityScan s where s.id = :id")
    Optional<CommunityScan> lockById(Integer id);

    /*
     * Gỡ hoặc kết thúc «deleteForPost» trong phạm vi bài đăng.
     * Đầu vào gồm «postId» (Integer).
     * Truy vấn khai báo riêng ràng buộc «postId».
     * Điểm gọi trong mã gồm «CommunityService.delete».
     */
    @Modifying
    @Query("delete from CommunityScan s where s.postId = :postId")
    void deleteForPost(Integer postId);

    /*
     * Xử lý «expire» trong phạm vi cộng đồng · quét tài liệu.
     * Đầu vào gồm «running» (State), «failed» (State), «now» (LocalDateTime), «deadline» (LocalDateTime).
     * Truy vấn khai báo riêng ràng buộc «failed», «now», «running», «deadline».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.processNext».
     */
    @Modifying
    @Query("""
            update CommunityScan s set s.state = :failed, s.finishedAt = :now
            where s.state = :running and s.startedAt < :deadline
            """)
    void expire(State running, State failed, LocalDateTime now, LocalDateTime deadline);
}
