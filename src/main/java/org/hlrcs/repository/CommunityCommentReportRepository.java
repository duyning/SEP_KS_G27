/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · bình luận · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityCommentReport.java», «ReportStatus.java».
 * Được tham chiếu từ «CommunityCommentReportAssistant.java», «CommunityCommentService.java», «CommunityReportArchive.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentReportRepository», «aiCandidates», «findByPostId», «Locator», «getPostId», «getCommentId», «locate».
 * CommunityCommentReportRepository.java · F01629 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.CommunityCommentReport;
import org.hlrcs.entity.enums.ReportStatus;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.*;

/* Cổng truy cập dữ liệu cộng đồng · bình luận · báo cáo qua Spring Data. */
public interface CommunityCommentReportRepository extends JpaRepository<CommunityCommentReport, Integer> {
    /*
     * Xử lý «aiCandidates» trong phạm vi AI.
     * Đầu vào gồm «after» (Integer @Param(…)), «pageable» (Pageable).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «after» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «CommunityCommentReportAssistant.claim».
     */
    @Query("select r.id from CommunityCommentReport r where r.status=org.hlrcs.entity.enums.ReportStatus.OPEN and r.id>:after order by r.id")
    List<Integer> aiCandidates(@Param("after") Integer after, Pageable pageable);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPostId».
     * Đầu vào gồm «postId» (Integer).
     * Trả về «List<CommunityCommentReport>».
     * Điểm gọi trong mã gồm «CommunityReportArchive.preserve».
     */
    List<CommunityCommentReport> findByPostId(Integer postId);
    /* Định nghĩa giao diện mà các thành phần xử lý «Locator» dùng chung. */
    interface Locator {/* Đọc hoặc tra cứu «getPostId» trong phạm vi bài đăng. Trả về «Integer». */ Integer getPostId(); /* Đọc hoặc tra cứu «getCommentId» trong phạm vi bình luận. Trả về «Integer». */ Integer getCommentId();}
    /*
     * Xử lý «locate» trong phạm vi cộng đồng · bình luận · báo cáo.
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Trả về «Optional<Locator>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «CommunityCommentReportAssistant.retry», «CommunityCommentReportAssistant.claim».
     */
    @Query("select r.postId as postId, r.commentId as commentId from CommunityCommentReport r where r.id=:id")
    Optional<Locator> locate(@Param("id") Integer id);
    /* Định nghĩa giao diện mà các thành phần xử lý nhóm dùng chung. */
    interface Group {
        /*
         * Đọc hoặc tra cứu «getCommentId» trong phạm vi bình luận.
         * Trả về «Integer».
         */
        Integer getCommentId(); /* Đọc hoặc tra cứu «getSelectedId» trong phạm vi nhóm. Trả về «Integer». */ Integer getSelectedId(); /* Đọc hoặc tra cứu «getReportCount» trong phạm vi báo cáo. Trả về «long». */ long getReportCount(); /* Đọc hoặc tra cứu «getOpenCount» trong phạm vi nhóm. Trả về «long». */ long getOpenCount(); /* Đọc hoặc tra cứu «getLatestAt» trong phạm vi nhóm. Trả về «LocalDateTime». */ LocalDateTime getLatestAt();
    }
    /*
     * Xử lý «grouped» trong phạm vi cộng đồng · bình luận · báo cáo.
     * Đầu vào gồm «statuses» (Collection<ReportStatus> @Param(…)), «postId» (Integer @Param(…)), «pageable» (Pageable).
     * Trả về «Page<Group>».
     * Truy vấn khai báo riêng ràng buộc «statuses», «postId» với thứ tự do truy vấn xác định.
     */
    @Query(value = """
        select r.commentId as commentId, max(case when r.status in :statuses then r.id else null end) as selectedId,
        count(r) as reportCount, sum(case when r.status = org.hlrcs.entity.enums.ReportStatus.OPEN then 1 else 0 end) as openCount,
        max(r.createdAt) as latestAt from CommunityCommentReport r where (:postId is null or r.postId=:postId) group by r.commentId
        having sum(case when r.status in :statuses then 1 else 0 end) > 0 order by max(r.createdAt) desc, r.commentId desc
        """, countQuery = "select count(distinct r.commentId) from CommunityCommentReport r where r.status in :statuses and (:postId is null or r.postId=:postId)")
    Page<Group> grouped(@Param("statuses") Collection<ReportStatus> statuses, @Param("postId") Integer postId, Pageable pageable);
    /* Định nghĩa giao diện mà các thành phần xử lý bài đăng · nhóm dùng chung. */
    interface PostGroup {
        /*
         * Đọc hoặc tra cứu «getPostId» trong phạm vi bài đăng.
         * Trả về «Integer».
         */
        Integer getPostId(); /* Đọc hoặc tra cứu «getSelectedId» trong phạm vi bài đăng · nhóm. Trả về «Integer». */ Integer getSelectedId(); /* Đọc hoặc tra cứu «getCommentCount» trong phạm vi bình luận. Trả về «long». */ long getCommentCount(); /* Đọc hoặc tra cứu «getReportCount» trong phạm vi báo cáo. Trả về «long». */ long getReportCount(); /* Đọc hoặc tra cứu «getOpenCount» trong phạm vi bài đăng · nhóm. Trả về «long». */ long getOpenCount(); /* Đọc hoặc tra cứu «getLatestAt» trong phạm vi bài đăng · nhóm. Trả về «LocalDateTime». */ LocalDateTime getLatestAt();
    }
    /*
     * Xử lý «groupedPosts» trong phạm vi cộng đồng · bình luận · báo cáo.
     * Đầu vào gồm «statuses» (Collection<ReportStatus> @Param(…)), «pageable» (Pageable).
     * Trả về «Page<PostGroup>».
     * Truy vấn khai báo riêng ràng buộc «statuses» với thứ tự do truy vấn xác định.
     */
    @Query(value = """
        select r.postId as postId, max(case when r.status in :statuses then r.id else null end) as selectedId, count(distinct r.commentId) as commentCount,
        count(r) as reportCount, sum(case when r.status = org.hlrcs.entity.enums.ReportStatus.OPEN then 1 else 0 end) as openCount,
        max(r.createdAt) as latestAt from CommunityCommentReport r group by r.postId
        having sum(case when r.status in :statuses then 1 else 0 end) > 0 order by max(r.createdAt) desc, r.postId desc
        """, countQuery = "select count(distinct r.postId) from CommunityCommentReport r where r.status in :statuses")
    Page<PostGroup> groupedPosts(@Param("statuses") Collection<ReportStatus> statuses, Pageable pageable);
    /*
     * Xử lý «lockForComment» trong phạm vi bình luận.
     * Đầu vào gồm «commentId» (Integer @Param(…)).
     * Trả về «List<CommunityCommentReport>».
     * Truy vấn khai báo riêng ràng buộc «commentId» với thứ tự do truy vấn xác định.
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CommunityCommentReportAssistant.retry», «CommunityCommentReportAssistant.claim», «CommunityCommentReportAssistant.finish».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from CommunityCommentReport r where r.commentId=:commentId order by r.id")
    List<CommunityCommentReport> lockForComment(@Param("commentId") Integer commentId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByCommentIdOrderByIdDesc».
     * Đầu vào gồm «commentId» (Integer).
     * Trả về «List<CommunityCommentReport>».
     * Điểm gọi trong mã gồm «CommunityCommentReportAssistant.view».
     */
    @EntityGraph(attributePaths = {"reporter", "handler"})
    List<CommunityCommentReport> findByCommentIdOrderByIdDesc(Integer commentId);
    /* Định nghĩa giao diện mà các thành phần xử lý «Totals» dùng chung. */
    interface Totals {/* Đọc hoặc tra cứu «getPosts» trong phạm vi «Totals». Trả về «long». */ long getPosts(); /* Đọc hoặc tra cứu «getComments» trong phạm vi «Totals». Trả về «long». */ long getComments(); /* Đọc hoặc tra cứu «getReports» trong phạm vi báo cáo. Trả về «long». */ long getReports();}
    /*
     * Chuẩn hóa hoặc chuyển đổi «totals» trong phạm vi cộng đồng · bình luận · báo cáo.
     * Đầu vào gồm «statuses» (Collection<ReportStatus> @Param(…)).
     * Trả về «Totals».
     * Truy vấn khai báo riêng ràng buộc «statuses».
     */
    @Query("select count(distinct r.postId) as posts, count(distinct r.commentId) as comments, count(r) as reports from CommunityCommentReport r where r.status in :statuses")
    Totals totals(@Param("statuses") Collection<ReportStatus> statuses);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findReportedCommentIds».
     * Đầu vào gồm «reporterId» (Integer @Param(…)), «commentIds» (Collection<Integer> @Param(…)).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «reporterId», «commentIds».
     * Điểm gọi trong mã gồm «CommunityCommentService.reportedCommentIds».
     */
    @Query("select distinct r.commentId from CommunityCommentReport r where r.reporter.userId = :reporterId and r.commentId in :commentIds")
    List<Integer> findReportedCommentIds(@Param("reporterId") Integer reporterId, @Param("commentIds") Collection<Integer> commentIds);
}
