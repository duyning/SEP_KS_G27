/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho «WishlistRepository» trong tầng repository.
 * Phụ thuộc nội bộ gồm «Wishlist.java».
 * Được tham chiếu từ «FavoriteService.java», «HostRoomTypeService.java», «FavoriteTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «WishlistRepository», «deleteByRoomType_RoomTypeId», «findByUser_UserIdAndRoomType_RoomTypeId», «findByWishlistIdAndUser_UserId», «findByUser_UserId», «findByUser_UserIdAndRoomType_RoomTypeIdIn», «countByUser_UserId».
 * WishlistRepository.java · F01711 · docs/modules/M04.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
/* Cổng truy cập dữ liệu «WishlistRepository» qua Spring Data. */
public interface WishlistRepository extends JpaRepository<Wishlist,Integer> {
    /*
     * Gỡ hoặc kết thúc «deleteByRoomType_RoomTypeId» trong phạm vi phòng · loại.
     * Đầu vào gồm «id» · định danh (Integer).
     * Điểm gọi trong mã gồm «HostRoomTypeService.delete».
     */
    void deleteByRoomType_RoomTypeId(Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserIdAndRoomType_RoomTypeId».
     * Đầu vào gồm «userId» · tài khoản (Integer), «roomTypeId» (Integer).
     * Trả về «java.util.Optional<Wishlist>».
     * Điểm gọi trong mã gồm «FavoriteService.save».
     */
    java.util.Optional<Wishlist> findByUser_UserIdAndRoomType_RoomTypeId(Integer userId, Integer roomTypeId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByWishlistIdAndUser_UserId».
     * Đầu vào gồm «id» · định danh (Integer), «userId» · tài khoản (Integer).
     * Trả về «java.util.Optional<Wishlist>».
     * Điểm gọi trong mã gồm «FavoriteService.own».
     */
    java.util.Optional<Wishlist> findByWishlistIdAndUser_UserId(Integer id, Integer userId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserId».
     * Đầu vào gồm «userId» · tài khoản (Integer), «page» · trang kết quả (org.springframework.data.domain.Pageable).
     * Trả về «org.springframework.data.domain.Page<Wishlist>».
     * Điểm gọi trong mã gồm «FavoriteService.list».
     */
    org.springframework.data.domain.Page<Wishlist> findByUser_UserId(Integer userId, org.springframework.data.domain.Pageable page);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByUser_UserIdAndRoomType_RoomTypeIdIn».
     * Đầu vào gồm «userId» · tài khoản (Integer), «ids» (java.util.Collection<Integer>).
     * Trả về «java.util.List<Wishlist>».
     * Điểm gọi trong mã gồm «FavoriteService.state».
     */
    java.util.List<Wishlist> findByUser_UserIdAndRoomType_RoomTypeIdIn(Integer userId, java.util.Collection<Integer> ids);
    /*
     * Xử lý «countByUser_UserId» trong phạm vi tài khoản.
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «FavoriteService.state», «FavoriteTests.persistsPerRoomTypeAndReloadsCurrentPublicSummary», «FavoriteTests.concurrentRepeatedSavesCreateExactlyOneRow».
     */
    long countByUser_UserId(Integer userId);
}
