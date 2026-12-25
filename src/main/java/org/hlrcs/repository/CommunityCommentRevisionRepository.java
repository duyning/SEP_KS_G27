/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · bình luận trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityCommentRevision.java».
 * Được tham chiếu từ «CommunityCommentHistoryService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentRevisionRepository», «existsByCommentId», «findByCommentIdAndPostIdOrderByIdDesc».
 * CommunityCommentRevisionRepository.java · F01630 · docs/modules/M08.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.CommunityCommentRevision;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
/* Cổng truy cập dữ liệu cộng đồng · bình luận qua Spring Data. */
public interface CommunityCommentRevisionRepository extends JpaRepository<CommunityCommentRevision,Long> {
    /*
     * Xử lý «existsByCommentId» trong phạm vi bình luận.
     * Đầu vào gồm «commentId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «CommunityCommentHistoryService.record».
     */
    boolean existsByCommentId(Integer commentId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByCommentIdAndPostIdOrderByIdDesc».
     * Đầu vào gồm «commentId» (Integer), «postId» (Integer), «pageable» (Pageable).
     * Trả về «Page<CommunityCommentRevision>».
     * Điểm gọi trong mã gồm «CommunityCommentHistoryService.history».
     */
    Page<CommunityCommentRevision> findByCommentIdAndPostIdOrderByIdDesc(Integer commentId,Integer postId,Pageable pageable);
}
