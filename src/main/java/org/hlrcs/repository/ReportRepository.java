/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «Report.java», «ReportStatus.java», «ReportTargetType.java», «CommunityReportService.java».
 * Được tham chiếu từ «CommunityReportArchive.java», «CommunityReportAssistant.java», «CommunityService.java», «StaffService.java», «CommunityReportAssistantMatrixTest.java», «CommunityReportServiceUnitTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ReportRepository», «findByTargetTypeNotOrderByCreatedAtAsc», «lockByReporter», «PostReportGroup», «getPostId», «getSelectedReportId», «getReportCount».
 * ReportRepository.java · F01679 · docs/modules/M04.md.
 */
package org.hlrcs.repository;
import jakarta.persistence.LockModeType;
import org.hlrcs.entity.Report;
import org.hlrcs.entity.enums.ReportStatus;
import org.hlrcs.entity.enums.ReportTargetType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu báo cáo qua Spring Data. */
public interface ReportRepository extends JpaRepository<Report, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTargetTypeNotOrderByCreatedAtAsc».
     * Đầu vào gồm «type» · loại (ReportTargetType).
     * Trả về «List<Report>».
     * Điểm gọi trong mã gồm «StaffService.dashboard».
     */
    @EntityGraph(attributePaths = "reporter")
    List<Report> findByTargetTypeNotOrderByCreatedAtAsc(ReportTargetType type);

    /*
     * Xử lý «lockByReporter» trong phạm vi báo cáo.
     * Đầu vào gồm «type» · loại (ReportTargetType @Param(…)), «postId» (Integer @Param(…)), «reporterId» (Integer @Param(…)).
     * Trả về «List<Report>».
     * Truy vấn khai báo riêng ràng buộc «type», «postId», «reporterId».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Report r where r.targetType = :type and r.targetId = :postId and r.reporter.userId = :reporterId")
    List<Report> lockByReporter(@Param("type") ReportTargetType type, @Param("postId") Integer postId,
                                @Param("reporterId") Integer reporterId);

    /* Định nghĩa giao diện mà các thành phần xử lý bài đăng · báo cáo · nhóm dùng chung. */
    interface PostReportGroup {
        /*
         * Đọc hoặc tra cứu «getPostId» trong phạm vi bài đăng.
         * Trả về «Integer».
         */
        Integer getPostId();
        /*
         * Đọc hoặc tra cứu «getSelectedReportId» trong phạm vi báo cáo.
         * Trả về «Integer».
         */
        Integer getSelectedReportId();
        /*
         * Đọc hoặc tra cứu «getReportCount» trong phạm vi báo cáo.
         * Trả về «long».
         */
        long getReportCount();
        /*
         * Đọc hoặc tra cứu «getOpenCount» trong phạm vi bài đăng · báo cáo · nhóm.
         * Trả về «long».
         */
        long getOpenCount();
        /*
         * Đọc hoặc tra cứu «getLatestAt» trong phạm vi bài đăng · báo cáo · nhóm.
         * Trả về «LocalDateTime».
         */
        LocalDateTime getLatestAt();
    }

    /* Định nghĩa giao diện mà các thành phần xử lý cộng đồng dùng chung. */
    interface CommunityTotals { /* Đọc hoặc tra cứu «getPosts» trong phạm vi cộng đồng. Trả về «long». */ long getPosts(); /* Đọc hoặc tra cứu «getReports» trong phạm vi báo cáo. Trả về «long». */ long getReports(); }
    /*
     * Xử lý «communityTotals» trong phạm vi cộng đồng.
     * Đầu vào gồm «type» · loại (ReportTargetType @Param(…)), «statuses» (Collection<ReportStatus> @Param(…)).
     * Trả về «CommunityTotals».
     * Truy vấn khai báo riêng ràng buộc «type», «statuses».
     */
    @Query("select count(distinct r.targetId) as posts, count(r) as reports from Report r where r.targetType=:type and r.status in :statuses")
    CommunityTotals communityTotals(@Param("type") ReportTargetType type, @Param("statuses") Collection<ReportStatus> statuses);

    /*
     * Xử lý «groupByPost» trong phạm vi nhóm · bài đăng.
     * Đầu vào gồm «type» · loại (ReportTargetType @Param(…)), «statuses» (Collection<ReportStatus> @Param(…)), «openStatuses» (Collection<ReportStatus> @Param(…)), «page» · trang kết quả (Pageable).
     * Trả về «Page<PostReportGroup>».
     * Truy vấn khai báo riêng ràng buộc «statuses», «openStatuses», «type» với thứ tự do truy vấn xác định.
     */
    @Query(value = """
            select r.targetId as postId,
                   max(case when r.status in :statuses then r.reportId else null end) as selectedReportId,
                   count(r) as reportCount,
                   sum(case when r.status in :openStatuses then 1 else 0 end) as openCount,
                   max(r.createdAt) as latestAt
            from Report r where r.targetType = :type
            group by r.targetId
            having sum(case when r.status in :statuses then 1 else 0 end) > 0
            order by max(r.createdAt) desc, r.targetId desc
            """, countQuery = """
            select count(distinct r.targetId) from Report r where r.targetType = :type and r.status in :statuses
            """)
    Page<PostReportGroup> groupByPost(@Param("type") ReportTargetType type,
                                     @Param("statuses") Collection<ReportStatus> statuses,
                                     @Param("openStatuses") Collection<ReportStatus> openStatuses, Pageable page);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTargetTypeAndTargetId».
     * Đầu vào gồm «type» · loại (ReportTargetType), «postId» (Integer).
     * Trả về «List<Report>».
     * Điểm gọi trong mã gồm «CommunityReportAssistant.view», «F.F».
     */
    @EntityGraph(attributePaths = "reporter")
    List<Report> findByTargetTypeAndTargetId(ReportTargetType type, Integer postId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTargetTypeAndReporter_UserId».
     * Đầu vào gồm «type» · loại (ReportTargetType), «reporterId» (Integer), «page» · trang kết quả (Pageable).
     * Trả về «Page<Report>».
     */
    Page<Report> findByTargetTypeAndReporter_UserId(ReportTargetType type, Integer reporterId, Pageable page);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByReportIdAndTargetType».
     * Đầu vào gồm «id» · định danh (Integer), «type» · loại (ReportTargetType).
     * Trả về «Optional<Report>».
     * Điểm gọi trong mã gồm «CommunityReportAssistant.report», «F.F».
     */
    Optional<Report> findByReportIdAndTargetType(Integer id, ReportTargetType type);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTargetId».
     * Đầu vào gồm «id» · định danh (Integer @Param(…)), «type» · loại (ReportTargetType @Param(…)).
     * Trả về «Optional<Integer>».
     * Truy vấn khai báo riêng ràng buộc «id», «type».
     * Điểm gọi trong mã gồm «CommunityReportAssistant.request», «CommunityReportAssistant.claim», «F.F».
     */
    @Query("select r.targetId from Report r where r.reportId = :id and r.targetType = :type")
    Optional<Integer> findTargetId(@Param("id") Integer id, @Param("type") ReportTargetType type);

    /*
     * Xử lý «lockForTarget» trong phạm vi báo cáo.
     * Đầu vào gồm «type» · loại (ReportTargetType @Param(…)), «postId» (Integer @Param(…)).
     * Trả về «List<Report>».
     * Truy vấn khai báo riêng ràng buộc «type», «postId» với thứ tự do truy vấn xác định.
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CommunityReportArchive.preserve», «CommunityReportAssistant.request», «CommunityReportAssistant.claim».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Report r where r.targetType = :type and r.targetId = :postId order by r.reportId")
    List<Report> lockForTarget(@Param("type") ReportTargetType type, @Param("postId") Integer postId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findReportedTargetIds».
     * Đầu vào gồm «type» · loại (ReportTargetType @Param(…)), «reporterId» (Integer @Param(…)), «targetIds» (Collection<Integer> @Param(…)).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «type», «reporterId», «targetIds».
     * Điểm gọi trong mã gồm «CommunityService.reportedPostIds».
     */
    @Query("select distinct r.targetId from Report r where r.targetType = :type and r.reporter.userId = :reporterId and r.targetId in :targetIds")
    List<Integer> findReportedTargetIds(@Param("type") ReportTargetType type, @Param("reporterId") Integer reporterId, @Param("targetIds") Collection<Integer> targetIds);
}
