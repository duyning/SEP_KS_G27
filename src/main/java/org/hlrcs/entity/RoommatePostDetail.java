/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoommatePostDetail» tới bảng «roommate_post_details».
 * Phụ thuộc nội bộ gồm «RoommateType.java».
 * Điểm đọc đầu tiên gồm «RoommatePostDetail».
 * RoommatePostDetail.java · F01572 · docs/modules/M05.md. Bảng liên quan gồm roommate_post_details.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hlrcs.entity.enums.RoommateType;

/* Biểu diễn bản ghi bài đăng được JPA ánh xạ tới bảng «roommate_post_details». */
@Entity
@Table(name = "roommate_post_details")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoommatePostDetail {

    /* Định danh bản ghi trong bảng «roommate_post_details». */
    @Id
    @Column(name = "post_id")
    private Integer postId;

    /* Liên kết «Post» bằng cột «post_id». */
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "post_id")
    private Post post;

    /* Lưu loại trong cột «roommate_type». */
    @Enumerated(EnumType.STRING)
    @Column(name = "roommate_type")
    private RoommateType roommateType;

    /* Lưu giá trị «requirements» trong cột «requirements». */
    @Column(name = "requirements", columnDefinition = "TEXT")
    private String requirements;

    /* Lưu vị trí trong cột «location». */
    @Column(name = "location")
    private String location;

    /* Liên kết «Property» bằng cột «property_id». */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id")
    private Property property;

    /* Lưu nhà trọ trong cột «property_description». */
    @Column(name = "property_description", columnDefinition = "TEXT")
    private String propertyDescription;
}
