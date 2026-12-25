/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho dịch vụ trong tầng repository.
 * Phụ thuộc nội bộ gồm «ServiceRating.java».
 * Được tham chiếu từ «ServiceRatingService.java», «ServiceFeedbackUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRatingRepository», «existsByService_ServiceIdAndAuthor_UserId», «findByService_ServiceIdAndAuthor_UserId», «ratings», «counts», «findForReply».
 * ServiceRatingRepository.java · F01699 · docs/modules/M12.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.ServiceRating;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.domain.*;
import jakarta.persistence.LockModeType;
import java.util.*;

/* Cổng truy cập dữ liệu dịch vụ qua Spring Data. */
public interface ServiceRatingRepository extends JpaRepository<ServiceRating, Integer> {
    /*
     * Xử lý «existsByService_ServiceIdAndAuthor_UserId» trong phạm vi dịch vụ · tài khoản.
     * Đầu vào gồm «serviceId» (Integer), «authorId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceRatingService.submit», «ServiceFeedbackUnitTests.rejectsRating».
     */
    boolean existsByService_ServiceIdAndAuthor_UserId(Integer serviceId, Integer authorId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByService_ServiceIdAndAuthor_UserId».
     * Đầu vào gồm «serviceId» (Integer), «authorId» (Integer).
     * Trả về «Optional<ServiceRating>».
     * Điểm gọi trong mã gồm «ServiceRatingService.list».
     */
    Optional<ServiceRating> findByService_ServiceIdAndAuthor_UserId(Integer serviceId, Integer authorId);
    /*
     * Xử lý «ratings» trong phạm vi dịch vụ.
     * Đầu vào gồm «id» · định danh (Integer), «stars» (Integer), «pageable» (Pageable).
     * Trả về «Page<ServiceRating>».
     * Truy vấn khai báo riêng ràng buộc «id», «stars» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «ServiceRatingService.list».
     */
    @Query("select r from ServiceRating r where r.service.serviceId = :id and (:stars is null or r.stars = :stars) order by r.ratingId desc")
    Page<ServiceRating> ratings(Integer id, Integer stars, Pageable pageable);
    /*
     * Xử lý «counts» trong phạm vi dịch vụ.
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<Object[]>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Điểm gọi trong mã gồm «ServiceRatingService.list».
     */
    @Query("select r.stars, count(r) from ServiceRating r where r.service.serviceId = :id group by r.stars")
    List<Object[]> counts(Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForReply».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Optional<ServiceRating>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «ServiceRatingService.reply», «ServiceFeedbackUnitTests.prepareFixtures», «ServiceFeedbackUnitTests.rejectsReply».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ServiceRating r where r.ratingId = :id")
    Optional<ServiceRating> findForReply(Integer id);
}
