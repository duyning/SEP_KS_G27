/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · loại trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomTypeAmenity.java», «RoomTypeAmenityId.java».
 * Được tham chiếu từ «HostRoomTypeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeAmenityRepository», «deleteByRoomType_RoomTypeId».
 * RoomTypeAmenityRepository.java · F01688 · docs/modules/M05.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.RoomTypeAmenity;
import org.hlrcs.entity.RoomTypeAmenityId;
import org.springframework.data.jpa.repository.JpaRepository;
/* Cổng truy cập dữ liệu phòng · loại qua Spring Data. */
public interface RoomTypeAmenityRepository extends JpaRepository<RoomTypeAmenity,RoomTypeAmenityId> {
    /*
     * Gỡ hoặc kết thúc «deleteByRoomType_RoomTypeId» trong phạm vi phòng · loại.
     * Đầu vào gồm «id» · định danh (Integer).
     * Điểm gọi trong mã gồm «HostRoomTypeService.delete».
     */
    void deleteByRoomType_RoomTypeId(Integer id);
}
