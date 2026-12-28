package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "room_type_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomTypeImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "image_id")
    private Integer imageId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_type_id", nullable = false)
    // Ảnh gắn với loại phòng cụ thể để trang chi tiết lấy đúng bộ ảnh khi chuyển giữa các loại.
    private RoomType roomType;

    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    @Column(length = 200)
    private String fileName;

    private String contentType;

    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
