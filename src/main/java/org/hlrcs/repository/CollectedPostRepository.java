/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tổng hợp · bài đăng trong tầng repository.
 * Phụ thuộc nội bộ gồm «CollectedPost.java».
 * Được tham chiếu từ «CollectedPostService.java», «CollectedPostTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CollectedPostRepository», «existsByExternalId», «findByExternalId», «lockByExternalId», «feed», «lockAll».
 * CollectedPostRepository.java · F01626 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.CollectedPost;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.List;

/* Cổng truy cập dữ liệu tổng hợp · bài đăng qua Spring Data. */
public interface CollectedPostRepository extends JpaRepository<CollectedPost, Long> {
    /*
     * Xử lý «existsByExternalId» trong phạm vi tổng hợp · bài đăng.
     * Đầu vào gồm «externalId» (String).
     * Trả về «boolean».
     */
    boolean existsByExternalId(String externalId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByExternalId».
     * Đầu vào gồm «externalId» (String).
     * Trả về «java.util.Optional<CollectedPost>».
     * Điểm gọi trong mã gồm «CollectedPostTests.importsEveryImageAndEnrichesExistingDraftWithoutChangingPublishedPosts».
     */
    java.util.Optional<CollectedPost> findByExternalId(String externalId);
    /*
     * Xử lý «lockByExternalId» trong phạm vi tổng hợp · bài đăng.
     * Đầu vào gồm «externalId» (String).
     * Trả về «java.util.Optional<CollectedPost>».
     * Truy vấn khai báo riêng ràng buộc «externalId».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CollectedPostService.store».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from CollectedPost p where p.externalId = :externalId")
    java.util.Optional<CollectedPost> lockByExternalId(String externalId);
    /*
     * Xử lý «feed» trong phạm vi tổng hợp · bài đăng.
     * Đầu vào gồm «published» (boolean), «before» (long), «pageable» (Pageable).
     * Trả về «List<CollectedPost>».
     * Truy vấn khai báo riêng ràng buộc «published», «before» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «CollectedPostService.feed».
     */
    @Query("select p from CollectedPost p where p.deleted = false and p.published = :published and p.id < :before order by p.id desc")
    List<CollectedPost> feed(boolean published, long before, Pageable pageable);
    /*
     * Xử lý «lockAll» trong phạm vi tổng hợp · bài đăng.
     * Đầu vào gồm «ids» (List<Long>).
     * Trả về «List<CollectedPost>».
     * Truy vấn khai báo riêng ràng buộc «ids» với thứ tự do truy vấn xác định.
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «CollectedPostService.publish», «CollectedPostService.delete».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from CollectedPost p where p.id in :ids order by p.id")
    List<CollectedPost> lockAll(List<Long> ids);
}
