/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomTypeImage» tới bảng «room_type_images».
 * Được tham chiếu từ «RoomTypeImageRepository.java», «HostRoomTypeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeImage».
 * RoomTypeImage.java · F01568 · docs/modules/M05.md. Bảng liên quan gồm room_type_images.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi phòng · loại được JPA ánh xạ tới bảng «room_type_images». */
@Entity
@Table(name = "room_type_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomTypeImage {

    /* Định danh bản ghi trong bảng «room_type_images». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "image_id")
    private Integer imageId;

    /* Liên kết «RoomType» bằng cột «room_type_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    /* Lưu giá trị «imageUrl» trong cột «image_url». Cột được khai báo không nhận NULL. */
    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    /* Lưu giá trị «fileName» trong cột «file_name». */
    @Column(length = 200)
    private String fileName;

    /* Lưu loại trong cột «content_type». */
    private String contentType;

    /* Lưu giá trị «fileContent» trong cột «file_content». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
