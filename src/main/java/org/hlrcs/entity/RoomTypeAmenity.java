/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomTypeAmenity» tới bảng «room_type_amenities».
 * Được tham chiếu từ «RoomTypeAmenityRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeAmenity».
 * RoomTypeAmenity.java · F01566 · docs/modules/M05.md. Bảng liên quan gồm room_type_amenities.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi phòng · loại được JPA ánh xạ tới bảng «room_type_amenities». */
@Entity
@Table(name = "room_type_amenities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomTypeAmenity {

    /* Lưu định danh trong cột «id». */
    @EmbeddedId
    private RoomTypeAmenityId id;

    /* Liên kết «RoomType» bằng cột «room_type_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("roomTypeId")
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    /* Liên kết «Amenity» bằng cột «amenity_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("amenityId")
    @JoinColumn(name = "amenity_id", nullable = false)
    private Amenity amenity;
}
