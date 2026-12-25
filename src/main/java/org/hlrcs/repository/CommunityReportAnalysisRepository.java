/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityReportAnalysis.java», «ServiceRegistrationService.java».
 * Được tham chiếu từ «CommunityReportAssistant.java», «CommunityReportAssistantMatrixTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportAnalysisRepository», «QueueId», «getReportId», «findFirstByStateOrderByRequestedAtAscReportIdAsc», «findByPostId», «lockById», «expire».
 * CommunityReportAnalysisRepository.java · F01632 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.CommunityReportAnalysis;
import org.hlrcs.entity.CommunityReportAnalysis.State;
import org.springframework.data.jpa.repository.*;
import java.time.LocalDateTime;
import java.util.*;

/* Cổng truy cập dữ liệu cộng đồng · báo cáo qua Spring Data. */
public interface CommunityReportAnalysisRepository extends JpaRepository<CommunityReportAnalysis, Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «QueueId» dùng chung. */
    interface QueueId { /* Đọc hoặc tra cứu «getReportId» trong phạm vi báo cáo. Trả về «Integer». */ Integer getReportId(); }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByStateOrderByRequestedAtAscReportIdAsc».
     * Đầu vào gồm «state» (State).
     * Trả về «Optional<QueueId>».
     * Điểm gọi trong mã gồm «CommunityReportAssistant.claim», «F.F».
     */
    Optional<QueueId> findFirstByStateOrderByRequestedAtAscReportIdAsc(State state);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPostId».
     * Đầu vào gồm «postId» (Integer).
     * Trả về «List<CommunityReportAnalysis>».
     * Điểm gọi trong mã gồm «CommunityReportAssistant.view», «F.F».
     */
    List<CommunityReportAnalysis> findByPostId(Integer postId);
    /*
     * Xử lý «lockById» trong phạm vi cộng đồng · báo cáo.
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Optional<CommunityReportAnalysis>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CommunityReportAssistant.request», «CommunityReportAssistant.claim», «CommunityReportAssistant.current».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from CommunityReportAnalysis a where a.reportId = :id")
    Optional<CommunityReportAnalysis> lockById(Integer id);
    /*
     * Xử lý «expire» trong phạm vi cộng đồng · báo cáo.
     * Đầu vào gồm «running» (State), «failed» (State), «now» (LocalDateTime), «deadline» (LocalDateTime).
     * Trả về «int».
     * Truy vấn khai báo riêng ràng buộc «failed», «now», «running», «deadline».
     * Điểm gọi trong mã gồm «CommunityReportAssistant.claim».
     */
    @Modifying
    @Query("update CommunityReportAnalysis a set a.state=:failed, a.errorCode='TIMEOUT', a.finishedAt=:now where a.state=:running and a.startedAt<:deadline")
    int expire(State running, State failed, LocalDateTime now, LocalDateTime deadline);
}
