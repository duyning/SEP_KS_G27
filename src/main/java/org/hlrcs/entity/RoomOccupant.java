/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «RoomOccupant» tới bảng «room_occupants».
 * Điểm đọc đầu tiên gồm «RoomOccupant».
 * RoomOccupant.java · F01562 · docs/modules/M03.md. Bảng liên quan gồm room_occupants.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDate;

/* Biểu diễn bản ghi phòng · người ở được JPA ánh xạ tới bảng «room_occupants». */
@Entity
@Table(name = "room_occupants", indexes = @Index(name = "ix_occupant_tenancy", columnList = "tenancy_id"))
@Getter
@Setter
public class RoomOccupant {
    /* Định danh bản ghi trong bảng «room_occupants». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /* Liên kết «RoomTenancy» bằng cột «tenancy_id». Cột được khai báo không nhận NULL. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenancy_id", nullable = false)
    private RoomTenancy tenancy;
    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 150)
    private String name;
    /* Lưu điện thoại trong cột «phone». */
    @Column(length = 30)
    private String phone;
    /* Lưu giá trị «joinedOn» trong cột «joined_on». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate joinedOn;
    /* Lưu giá trị «leftOn» trong cột «left_on». */
    private LocalDate leftOn;
    /* Lưu người thuê trong cột «primary_tenant». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private boolean primaryTenant;
}
