/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Ánh xạ «Amenity» tới bảng «amenities».
 * Điểm đọc đầu tiên gồm «Amenity».
 * Amenity.java · F01495 · docs/modules/M04.md. Bảng liên quan gồm amenities.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi «Amenity» được JPA ánh xạ tới bảng «amenities». */
@Entity
@Table(name = "amenities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Amenity {

    /* Định danh bản ghi trong bảng «amenities». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "amenity_id")
    private Integer amenityId;

    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(name = "name", nullable = false)
    private String name;

    /* Lưu giá trị «category» trong cột «category». */
    @Column(name = "category")
    private String category;
}
