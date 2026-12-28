/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho bài đăng trong tầng repository.
 * Phụ thuộc nội bộ gồm «Post.java», «PostStatus.java».
 * Được tham chiếu từ «CommunityAutoModeration.java», «CommunityCommentReportAssistant.java», «CommunityCommentService.java», «CommunityFeedService.java», «CommunityImageService.java», «CommunityMessagingContext.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PostRepository», «existsByPostIdAndStatus», «latestPostId», «pendingBacklogIds», «countByAuthor_UserId», «findAllByOrderByCreatedAtAsc», «findByStatusOrderByCreatedAtDescPostIdDesc».
 * PostRepository.java · F01659 · docs/modules/M08.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.enums.PostStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.*;
import java.util.List;
import java.util.Optional;
/* Cổng truy cập dữ liệu bài đăng qua Spring Data. */
public interface PostRepository extends JpaRepository<Post, Integer> {
    /*
     * Xử lý «existsByPostIdAndStatus» trong phạm vi bài đăng.
     * Đầu vào gồm «id» · định danh (Integer), «status» · trạng thái (PostStatus).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RealtimeLegacyBridge.community».
     */
    boolean existsByPostIdAndStatus(Integer id,PostStatus status);
    /*
     * Xử lý «latestPostId» trong phạm vi bài đăng.
     * Trả về «Integer».
     * Truy vấn khai báo riêng.
     * Điểm gọi trong mã gồm «CommunityAutoModeration.prepareBacklog».
     */
    @Query("select coalesce(max(p.postId), 0) from Post p")
    Integer latestPostId();

    /*
     * Xử lý «pendingBacklogIds» trong phạm vi bài đăng.
     * Đầu vào gồm «status» · trạng thái (PostStatus @Param(…)), «afterId» (int @Param(…)), «throughId» (int @Param(…)), «page» · trang kết quả (org.springframework.data.domain.Pageable).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «status», «afterId», «throughId» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «CommunityAutoModeration.queueBacklogBatch».
     */
    @Query("select p.postId from Post p where p.status = :status and p.postId > :afterId and p.postId <= :throughId order by p.postId")
    List<Integer> pendingBacklogIds(@Param("status") PostStatus status, @Param("afterId") int afterId,
                                   @Param("throughId") int throughId, org.springframework.data.domain.Pageable page);

    /*
     * Xử lý «countByAuthor_UserId» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «CommunityFeedService.mineCount».
     */
    long countByAuthor_UserId(Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByCreatedAtAsc».
     * Trả về «List<Post>».
     * Điểm gọi trong mã gồm «StaffService.dashboard».
     */
    @EntityGraph(attributePaths = "author")
    List<Post> findAllByOrderByCreatedAtAsc();

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByStatusOrderByCreatedAtDescPostIdDesc».
     * Đầu vào gồm «status» · trạng thái (PostStatus).
     * Trả về «List<Post>».
     * Điểm gọi trong mã gồm «CommunityService.published».
     */
    @EntityGraph(attributePaths = {"author", "reviewer"})
    List<Post> findByStatusOrderByCreatedAtDescPostIdDesc(PostStatus status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByAuthor_UserIdOrderByCreatedAtDescPostIdDesc».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<Post>».
     * Điểm gọi trong mã gồm «CommunityService.mine».
     */
    @EntityGraph(attributePaths = {"author", "reviewer"})
    List<Post> findByAuthor_UserIdOrderByCreatedAtDescPostIdDesc(Integer userId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllByOrderByCreatedAtDescPostIdDesc».
     * Trả về «List<Post>».
     * Điểm gọi trong mã gồm «CommunityService.moderationList».
     */
    @EntityGraph(attributePaths = {"author", "reviewer"})
    List<Post> findAllByOrderByCreatedAtDescPostIdDesc();

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForReview».
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Trả về «Optional<Post>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CommunityAutoModeration.queueBacklogBatch», «CommunityAutoModeration.claim», «CommunityAutoModeration.finish».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Post p where p.postId = :id")
    Optional<Post> findForReview(@Param("id") Integer id);

    /*
     * Gỡ hoặc kết thúc «deleteCommentsForPost» trong phạm vi bài đăng.
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «CommunityService.delete».
     */
    @Modifying
    @Query("delete from Comment c where c.post.postId = :id")
    void deleteCommentsForPost(@Param("id") Integer id);

    /*
     * Gỡ hoặc kết thúc «deleteMediaForPost» trong phạm vi bài đăng.
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «CommunityService.delete».
     */
    @Modifying
    @Query("delete from PostMedia m where m.post.postId = :id")
    void deleteMediaForPost(@Param("id") Integer id);

    /*
     * Gỡ hoặc kết thúc «deleteRoommateDetailForPost» trong phạm vi bài đăng.
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «CommunityService.delete».
     */
    @Modifying
    @Query("delete from RoommatePostDetail d where d.postId = :id")
    void deleteRoommateDetailForPost(@Param("id") Integer id);

    /*
     * Gỡ hoặc kết thúc «deleteRoomTransferDetailForPost» trong phạm vi phòng · bài đăng.
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «CommunityService.delete».
     */
    @Modifying
    @Query("delete from PassRoomPostDetail d where d.postId = :id")
    void deleteRoomTransferDetailForPost(@Param("id") Integer id);

    /*
     * Gỡ hoặc kết thúc «deleteItemDetailForPost» trong phạm vi bài đăng.
     * Đầu vào gồm «id» · định danh (Integer @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «CommunityService.delete».
     */
    @Modifying
    @Query("delete from PassItemPostDetail d where d.postId = :id")
    void deleteItemDetailForPost(@Param("id") Integer id);
}
