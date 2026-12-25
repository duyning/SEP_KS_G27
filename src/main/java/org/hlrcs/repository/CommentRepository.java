/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho bình luận trong tầng repository.
 * Phụ thuộc nội bộ gồm «Comment.java», «CommunityReportService.java».
 * Được tham chiếu từ «CommunityCommentHistoryService.java», «CommunityCommentReportAssistant.java», «CommunityCommentService.java», «CommunityNotificationService.java», «CommunityService.java», «CommunityCommentServiceUnitTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommentRepository», «findForModeration», «countRootsBefore», «countVisibleRootsBefore», «PostCount», «getPostId», «getTotal».
 * CommentRepository.java · F01627 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;

/* Cổng truy cập dữ liệu bình luận qua Spring Data. */
public interface CommentRepository extends JpaRepository<Comment, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForModeration».
     * Đầu vào gồm «postId» (Integer @Param(…)), «id» · định danh (Integer @Param(…)).
     * Trả về «Optional<Comment>».
     * Truy vấn khai báo riêng ràng buộc «id», «postId».
     * Điểm gọi trong mã gồm «CommunityCommentReportAssistant.retry», «CommunityCommentReportAssistant.claim», «CommunityCommentReportAssistant.finish».
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Comment c where c.commentId=:id and c.post.postId=:postId")
    Optional<Comment> findForModeration(@Param("postId") Integer postId, @Param("id") Integer id);
    /*
     * Xử lý «countRootsBefore» trong phạm vi bình luận.
     * Đầu vào gồm «postId» (Integer @Param(…)), «createdAt» · thời điểm tạo (java.time.LocalDateTime @Param(…)), «id» · định danh (Integer @Param(…)).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «postId», «createdAt», «id».
     * Điểm gọi trong mã gồm «CommunityNotificationService.destination».
     */
    @Query("select count(c) from Comment c where c.post.postId=:postId and c.parentCommentId is null "
            + "and (c.createdAt < :createdAt or (c.createdAt=:createdAt and c.commentId < :id))")
    long countRootsBefore(@Param("postId") Integer postId, @Param("createdAt") java.time.LocalDateTime createdAt, @Param("id") Integer id);

    /*
     * Xử lý «countVisibleRootsBefore» trong phạm vi bình luận.
     * Đầu vào gồm «postId» (Integer @Param(…)), «createdAt» · thời điểm tạo (java.time.LocalDateTime @Param(…)), «id» · định danh (Integer @Param(…)).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «postId», «createdAt», «id».
     * Điểm gọi trong mã gồm «CommunityNotificationService.destination».
     */
    @Query("select count(c) from Comment c where c.post.postId=:postId and c.parentCommentId is null and c.hiddenByPostAuthorAt is null "
            + "and (c.createdAt < :createdAt or (c.createdAt=:createdAt and c.commentId < :id))")
    long countVisibleRootsBefore(@Param("postId") Integer postId, @Param("createdAt") java.time.LocalDateTime createdAt, @Param("id") Integer id);

    /* Định nghĩa giao diện mà các thành phần xử lý bài đăng dùng chung. */
    interface PostCount {
        /*
         * Đọc hoặc tra cứu «getPostId» trong phạm vi bài đăng.
         * Trả về «Integer».
         */
        Integer getPostId();
        /*
         * Đọc hoặc tra cứu «getTotal» trong phạm vi bài đăng.
         * Trả về «long».
         */
        long getTotal();
    }

    /*
     * Xử lý «countForPosts» trong phạm vi bình luận.
     * Đầu vào gồm «ids» (List<Integer> @Param(…)).
     * Trả về «List<PostCount>».
     * Truy vấn khai báo riêng ràng buộc «ids».
     * Điểm gọi trong mã gồm «CommunityService.responses».
     */
    @Query("select c.post.postId as postId, count(c) as total from Comment c where c.post.postId in :ids "
            + "and c.hiddenByPostAuthorAt is null and (c.parentCommentId is null or exists (select 1 from Comment p where p.commentId = c.parentCommentId and p.hiddenByPostAuthorAt is null)) "
            + "group by c.post.postId")
    List<PostCount> countForPosts(@Param("ids") List<Integer> ids);

    /*
     * Xử lý «countByPost_PostId» trong phạm vi bài đăng.
     * Đầu vào gồm «postId» (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «CommunityCommentService.page».
     */
    long countByPost_PostId(Integer postId);

    /*
     * Xử lý «countVisibleByPost» trong phạm vi bài đăng.
     * Đầu vào gồm «postId» (Integer @Param(…)).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «postId».
     * Điểm gọi trong mã gồm «CommunityCommentService.page», «CommunityService.response».
     */
    @Query("select count(c) from Comment c where c.post.postId = :postId and c.hiddenByPostAuthorAt is null "
            + "and (c.parentCommentId is null or exists (select 1 from Comment p where p.commentId = c.parentCommentId and p.hiddenByPostAuthorAt is null))")
    long countVisibleByPost(@Param("postId") Integer postId);

    /* Định nghĩa giao diện mà các thành phần xử lý «ReplyCount» dùng chung. */
    interface ReplyCount {
        /*
         * Đọc hoặc tra cứu «getParentId» trong phạm vi «ReplyCount».
         * Trả về «Integer».
         */
        Integer getParentId();
        /*
         * Đọc hoặc tra cứu «getTotal» trong phạm vi «ReplyCount».
         * Trả về «long».
         */
        long getTotal();
    }

    /*
     * Xử lý «countForParents» trong phạm vi bình luận.
     * Đầu vào gồm «ids» (List<Integer> @Param(…)).
     * Trả về «List<ReplyCount>».
     * Truy vấn khai báo riêng ràng buộc «ids».
     * Điểm gọi trong mã gồm «CommunityCommentService.page».
     */
    @Query("select c.parentCommentId as parentId, count(c) as total from Comment c where c.parentCommentId in :ids group by c.parentCommentId")
    List<ReplyCount> countForParents(@Param("ids") List<Integer> ids);

    /*
     * Xử lý «countVisibleForParents» trong phạm vi bình luận.
     * Đầu vào gồm «ids» (List<Integer> @Param(…)).
     * Trả về «List<ReplyCount>».
     * Truy vấn khai báo riêng ràng buộc «ids».
     * Điểm gọi trong mã gồm «CommunityCommentService.page».
     */
    @Query("select c.parentCommentId as parentId, count(c) as total from Comment c where c.parentCommentId in :ids and c.hiddenByPostAuthorAt is null group by c.parentCommentId")
    List<ReplyCount> countVisibleForParents(@Param("ids") List<Integer> ids);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByCommentIdIn».
     * Đầu vào gồm «ids» (List<Integer>).
     * Trả về «List<Comment>».
     * Điểm gọi trong mã gồm «CommunityCommentService.page».
     */
    @EntityGraph(attributePaths = "author")
    List<Comment> findByCommentIdIn(List<Integer> ids);

    /*
     * Xử lý «countByPost_PostIdAndParentCommentId» trong phạm vi bài đăng · bình luận.
     * Đầu vào gồm «postId» (Integer), «parentId» (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «CommunityCommentService.response».
     */
    long countByPost_PostIdAndParentCommentId(Integer postId, Integer parentId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPost_PostIdAndParentCommentIdIsNull».
     * Đầu vào gồm «postId» (Integer), «pageable» (Pageable).
     * Trả về «Page<Comment>».
     * Điểm gọi trong mã gồm «CommunityCommentService.reviewList», «CommunityCommentService.list».
     */
    @EntityGraph(attributePaths = "author")
    Page<Comment> findByPost_PostIdAndParentCommentIdIsNull(Integer postId, Pageable pageable);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPost_PostIdAndParentCommentIdIsNullAndHiddenByPostAuthorAtIsNull».
     * Đầu vào gồm «postId» (Integer), «pageable» (Pageable).
     * Trả về «Page<Comment>».
     * Điểm gọi trong mã gồm «CommunityCommentService.list».
     */
    @EntityGraph(attributePaths = "author")
    Page<Comment> findByPost_PostIdAndParentCommentIdIsNullAndHiddenByPostAuthorAtIsNull(Integer postId, Pageable pageable);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPost_PostIdAndParentCommentId».
     * Đầu vào gồm «postId» (Integer), «parentId» (Integer), «pageable» (Pageable).
     * Trả về «Page<Comment>».
     * Điểm gọi trong mã gồm «CommunityCommentService.reviewList», «CommunityCommentService.replies».
     */
    @EntityGraph(attributePaths = "author")
    Page<Comment> findByPost_PostIdAndParentCommentId(Integer postId, Integer parentId, Pageable pageable);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPost_PostIdAndParentCommentIdAndHiddenByPostAuthorAtIsNull».
     * Đầu vào gồm «postId» (Integer), «parentId» (Integer), «pageable» (Pageable).
     * Trả về «Page<Comment>».
     * Điểm gọi trong mã gồm «CommunityCommentService.replies».
     */
    @EntityGraph(attributePaths = "author")
    Page<Comment> findByPost_PostIdAndParentCommentIdAndHiddenByPostAuthorAtIsNull(Integer postId, Integer parentId, Pageable pageable);

    /*
     * Gỡ hoặc kết thúc «deleteReplies» trong phạm vi bình luận.
     * Đầu vào gồm «postId» (Integer @Param(…)), «parentId» (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «postId», «parentId».
     * Điểm gọi trong mã gồm «CommunityCommentService.delete».
     */
    @Modifying
    @Query("delete from Comment c where c.post.postId = :postId and c.parentCommentId = :parentId")
    void deleteReplies(@Param("postId") Integer postId, @Param("parentId") Integer parentId);

    /*
     * Xử lý «clearReplyTargets» trong phạm vi bình luận.
     * Đầu vào gồm «postId» (Integer @Param(…)), «id» · định danh (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «postId», «id».
     * Điểm gọi trong mã gồm «CommunityCommentService.delete».
     */
    @Modifying
    @Query("update Comment c set c.replyToCommentId = null where c.post.postId = :postId and c.replyToCommentId = :id")
    void clearReplyTargets(@Param("postId") Integer postId, @Param("id") Integer id);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByCommentIdAndPost_PostId».
     * Đầu vào gồm «commentId» (Integer), «postId» (Integer).
     * Trả về «Optional<Comment>».
     * Điểm gọi trong mã gồm «CommunityCommentHistoryService.history», «CommunityCommentReportAssistant.view», «CommunityCommentReportAssistant.replyContext».
     */
    Optional<Comment> findByCommentIdAndPost_PostId(Integer commentId, Integer postId);
}
