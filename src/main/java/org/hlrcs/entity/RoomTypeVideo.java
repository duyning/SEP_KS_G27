/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomTypeVideo» tới bảng «room_type_videos».
 * Được tham chiếu từ «RoomTypeVideoRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeVideo».
 * RoomTypeVideo.java · F01569 · docs/modules/M05.md. Bảng liên quan gồm room_type_videos.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi phòng · loại được JPA ánh xạ tới bảng «room_type_videos». */
@Entity
@Table(name = "room_type_videos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomTypeVideo {

    /* Định danh bản ghi trong bảng «room_type_videos». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "video_id")
    private Integer videoId;

    /* Liên kết «RoomType» bằng cột «room_type_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_type_id", nullable = false)
    private RoomType roomType;

    /* Lưu giá trị «videoUrl» trong cột «video_url». Cột được khai báo không nhận NULL. */
    @Column(name = "video_url", nullable = false)
    private String videoUrl;
}
