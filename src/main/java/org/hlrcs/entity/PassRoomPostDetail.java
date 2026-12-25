/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «PassRoomPostDetail» tới bảng «pass_room_post_details».
 * Điểm đọc đầu tiên gồm «PassRoomPostDetail».
 * PassRoomPostDetail.java · F01529 · docs/modules/M05.md. Bảng liên quan gồm pass_room_post_details.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi phòng · bài đăng được JPA ánh xạ tới bảng «pass_room_post_details». */
@Entity
@Table(name = "pass_room_post_details")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PassRoomPostDetail {

    /* Định danh bản ghi trong bảng «pass_room_post_details». */
    @Id
    @Column(name = "post_id")
    private Integer postId;

    /* Liên kết «Post» bằng cột «post_id». */
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "post_id")
    private Post post;

    /* Liên kết «Property» bằng cột «property_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id")
    private Property property;

    /* Lưu nhà trọ trong cột «property_info». */
    @Column(name = "property_info", columnDefinition = "TEXT")
    private String propertyInfo;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /* Lưu giá trị «passReason» trong cột «pass_reason». */
    @Column(name = "pass_reason", columnDefinition = "TEXT")
    private String passReason;

    /* Lưu giá trị «availableDate» trong cột «available_date». */
    @Column(name = "available_date")
    private LocalDateTime availableDate;

    /* Lưu hợp đồng trong cột «contract_expire_date». */
    @Column(name = "contract_expire_date")
    private LocalDateTime contractExpireDate;
}
