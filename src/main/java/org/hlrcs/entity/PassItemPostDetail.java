/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «PassItemPostDetail» tới bảng «pass_item_post_details».
 * Điểm đọc đầu tiên gồm «PassItemPostDetail».
 * PassItemPostDetail.java · F01528 · docs/modules/M08.md. Bảng liên quan gồm pass_item_post_details.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi bài đăng được JPA ánh xạ tới bảng «pass_item_post_details». */
@Entity
@Table(name = "pass_item_post_details")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PassItemPostDetail {

    /* Định danh bản ghi trong bảng «pass_item_post_details». */
    @Id
    @Column(name = "post_id")
    private Integer postId;

    /* Liên kết «Post» bằng cột «post_id». */
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "post_id")
    private Post post;

    /* Lưu giá trị «itemDescription» trong cột «item_description». */
    @Column(name = "item_description", columnDefinition = "TEXT")
    private String itemDescription;
}
