/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho «BookingRepository» trong tầng repository.
 * Phụ thuộc nội bộ gồm «Booking.java», «BookingStatus.java».
 * Được tham chiếu từ «HostDashboardService.java», «HostPropertyService.java», «HostRoomTypeService.java», «HostViewingService.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BookingRepository», «findReviewDueIds», «findOfferDueIds», «searchMine», «countMine», «countByRenter_UserIdAndStatusAndScheduledDateAfter», «findDueIds».
 * BookingRepository.java · F01624 · docs/modules/M11.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.Booking;
import org.hlrcs.entity.enums.BookingStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu «BookingRepository» qua Spring Data. */
public interface BookingRepository extends JpaRepository<Booking, Integer> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findReviewDueIds».
     * Đầu vào gồm «status» · trạng thái (BookingStatus @org.springframework.data.repository.query.Param(…)), «cutoff» (LocalDateTime @org.springframework.data.repository.query.Param(…)), «page» · trang kết quả (Pageable).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «status», «cutoff» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «ViewingService.expirePending».
     */
    @Query("select b.bookingId from Booking b where b.status=:status and b.offerFrom is null and b.scheduledDate<=:cutoff order by b.scheduledDate,b.bookingId")
    List<Integer> findReviewDueIds(@org.springframework.data.repository.query.Param("status") BookingStatus status,@org.springframework.data.repository.query.Param("cutoff") LocalDateTime cutoff,Pageable page);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findOfferDueIds».
     * Đầu vào gồm «status» · trạng thái (BookingStatus @org.springframework.data.repository.query.Param(…)), «now» (LocalDateTime @org.springframework.data.repository.query.Param(…)), «page» · trang kết quả (Pageable).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «status», «now» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «ViewingService.expirePending».
     */
    @Query("select b.bookingId from Booking b where b.status=:status and b.offerExpiresAt<=:now order by b.offerExpiresAt,b.bookingId")
    List<Integer> findOfferDueIds(@org.springframework.data.repository.query.Param("status") BookingStatus status,@org.springframework.data.repository.query.Param("now") LocalDateTime now,Pageable page);
    /*
     * Đọc hoặc tra cứu «searchMine» trong phạm vi tìm kiếm.
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (BookingStatus), «q» (String), «page» · trang kết quả (Pageable).
     * Trả về «Slice<Booking>».
     * Truy vấn khai báo riêng ràng buộc «userId», «status», «q».
     * Điểm gọi trong mã gồm «ViewingService.list».
     */
    @EntityGraph(attributePaths = {"renter", "roomType", "roomType.property"})
    @Query("select b from Booking b where b.renter.userId = :userId and (:status is null or b.status = :status) " +
            "and (locate(:q, lower(b.roomType.property.name)) > 0 or locate(:q, lower(b.roomType.roomType)) > 0)")
    Slice<Booking> searchMine(Integer userId, BookingStatus status, String q, Pageable page);

    /*
     * Xử lý «countMine» trong phạm vi «BookingRepository».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «List<Object[]>».
     * Truy vấn khai báo riêng ràng buộc «userId».
     * Điểm gọi trong mã gồm «ViewingService.list».
     */
    @Query("select b.status, count(b) from Booking b where b.renter.userId = :userId group by b.status")
    List<Object[]> countMine(Integer userId);

    /*
     * Xử lý «countByRenter_UserIdAndStatusAndScheduledDateAfter» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer), «status» · trạng thái (BookingStatus), «now» (LocalDateTime).
     * Trả về «long».
     * Điểm gọi trong mã gồm «ViewingService.list».
     */
    long countByRenter_UserIdAndStatusAndScheduledDateAfter(Integer userId, BookingStatus status, LocalDateTime now);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findDueIds».
     * Đầu vào gồm «status» · trạng thái (BookingStatus), «cutoff» (LocalDateTime), «now» (LocalDateTime), «page» · trang kết quả (Pageable).
     * Trả về «List<Integer>».
     * Truy vấn khai báo riêng ràng buộc «status», «cutoff», «now» với thứ tự do truy vấn xác định.
     */
    @Query("select b.bookingId from Booking b where b.status = :status and " +
            "((b.offerFrom is null and b.scheduledDate <= :cutoff) or (b.offerFrom is not null and b.offerExpiresAt <= :now)) " +
            "order by b.scheduledDate, b.bookingId")
    List<Integer> findDueIds(BookingStatus status, LocalDateTime cutoff, LocalDateTime now, Pageable page);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForDecision».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Optional<Booking>».
     * Truy vấn khai báo riêng ràng buộc «id».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     * Điểm gọi trong mã gồm «ViewingService.update», «ViewingService.cancel», «ViewingService.applyAvailability».
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Booking b where b.bookingId = :id")
    Optional<Booking> findForDecision(Integer id);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRenter_UserId».
     * Đầu vào gồm «renterId» (Integer), «page» · trang kết quả (Pageable).
     * Trả về «Slice<Booking>».
     */
    @EntityGraph(attributePaths = {"renter", "roomType", "roomType.property"})
    Slice<Booking> findByRenter_UserId(Integer renterId, Pageable page);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRenter_UserIdAndStatus».
     * Đầu vào gồm «renterId» (Integer), «status» · trạng thái (BookingStatus), «page» · trang kết quả (Pageable).
     * Trả về «Slice<Booking>».
     */
    @EntityGraph(attributePaths = {"renter", "roomType", "roomType.property"})
    Slice<Booking> findByRenter_UserIdAndStatus(Integer renterId, BookingStatus status, Pageable page);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBookingIdAndRenter_UserId».
     * Đầu vào gồm «id» · định danh (Integer), «renterId» (Integer).
     * Trả về «Optional<Booking>».
     * Điểm gọi trong mã gồm «ViewingService.detail».
     */
    Optional<Booking> findByBookingIdAndRenter_UserId(Integer id, Integer renterId);

    /*
     * Xử lý «existsByBookingIdAndRenter_UserId» trong phạm vi tài khoản.
     * Đầu vào gồm «id» · định danh (Integer), «renterId» (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ViewingService.update», «ViewingService.cancel», «ViewingService.respondOffer».
     */
    boolean existsByBookingIdAndRenter_UserId(Integer id, Integer renterId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc».
     * Đầu vào gồm «renterId» (Integer), «roomTypeId» (Integer), «status» · trạng thái (BookingStatus).
     * Trả về «Optional<Booking>».
     * Điểm gọi trong mã gồm «ViewingService.pendingFor».
     */
    Optional<Booking> findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc(
            Integer renterId, Integer roomTypeId, BookingStatus status);

    /*
     * Xử lý «existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot» trong phạm vi tài khoản · phòng · loại.
     * Đầu vào gồm «renterId» (Integer), «roomTypeId» (Integer), «date» · ngày (LocalDateTime), «statuses» (java.util.Collection<BookingStatus>), «id» · định danh (Integer).
     * Trả về «boolean».
     */
    boolean existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot(
            Integer renterId, Integer roomTypeId, LocalDateTime date, java.util.Collection<BookingStatus> statuses, Integer id);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBookingIdAndRoomType_Property_Owner_UserId».
     * Đầu vào gồm «id» · định danh (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<Booking>».
     * Điểm gọi trong mã gồm «HostViewingService.detail», «HostViewingService.availableRooms».
     */
    Optional<Booking> findByBookingIdAndRoomType_Property_Owner_UserId(Integer id, Integer ownerId);

    /*
     * Xử lý «existsByBookingIdAndRoomType_Property_Owner_UserId» trong phạm vi phòng · loại · nhà trọ · tài khoản.
     * Đầu vào gồm «id» · định danh (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ViewingService.applyAvailability», «ViewingService.decide».
     */
    boolean existsByBookingIdAndRoomType_Property_Owner_UserId(Integer id, Integer ownerId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateOrderByBookingIdDesc».
     * Đầu vào gồm «renterId» (Integer), «roomTypeId» (Integer), «date» · ngày (LocalDateTime).
     * Trả về «Optional<Booking>».
     */
    Optional<Booking> findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateOrderByBookingIdDesc(
            Integer renterId, Integer roomTypeId, LocalDateTime date);

    /*
     * Xử lý «existsByRoomType_RoomTypeId» trong phạm vi phòng · loại.
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostRoomTypeService.delete».
     */
    boolean existsByRoomType_RoomTypeId(Integer id);
    /*
     * Xử lý «countByRoomType_Property_PropertyIdAndStatus» trong phạm vi phòng · loại · nhà trọ.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «status» · trạng thái (BookingStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostPropertyService.detail».
     */
    long countByRoomType_Property_PropertyIdAndStatus(Integer propertyId, BookingStatus status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<Booking>».
     * Điểm gọi trong mã gồm «HostViewingService.getViewings».
     */
    @EntityGraph(attributePaths = {"renter", "roomType", "roomType.property"})
    List<Booking> findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc(Integer ownerId);

    /*
     * Xử lý «countByRoomType_Property_Owner_UserIdAndStatus» trong phạm vi phòng · loại · nhà trọ · tài khoản.
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «status» · trạng thái (BookingStatus).
     * Trả về «long».
     * Điểm gọi trong mã gồm «HostDashboardService.getDashboard».
     */
    long countByRoomType_Property_Owner_UserIdAndStatus(Integer ownerId, BookingStatus status);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<Booking>».
     * Điểm gọi trong mã gồm «HostDashboardService.getDashboard».
     */
    @EntityGraph(attributePaths = {"renter", "roomType", "roomType.property"})
    List<Booking> findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc(Integer ownerId);
}
