/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «Bank» tới bảng «banks».
 * Được tham chiếu từ «BankRepository.java», «BankDirectoryService.java», «HostPlanPurchaseService.java», «SepayBillingAccountBridge.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Bank».
 * Bank.java · F01496 · docs/modules/M02.md. Bảng liên quan gồm banks.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/* Biểu diễn bản ghi ngân hàng được JPA ánh xạ tới bảng «banks». */
@Entity
@Table(name = "banks", indexes = {
        @Index(name = "ix_banks_code", columnList = "bank_code"),
        @Index(name = "ix_banks_active", columnList = "active,short_name")
})
@Getter
@Setter
public class Bank {

    /* Định danh bản ghi trong bảng «banks». */
    @Id
    @Column(name = "bin", nullable = false, length = 10)
    private String bin;

    /* Lưu ngân hàng trong cột «bank_code». Cột được khai báo không nhận NULL. */
    @Column(name = "bank_code", nullable = false, length = 20)
    private String bankCode;

    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(name = "name", nullable = false, length = 200)
    private String name;

    /* Lưu giá trị «shortName» trong cột «short_name». Cột được khai báo không nhận NULL. */
    @Column(name = "short_name", nullable = false, length = 80)
    private String shortName;

    /* Lưu giá trị «logoUrl» trong cột «logo_url». */
    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    /* Lưu giá trị «transferSupported» trong cột «transfer_supported». Cột được khai báo không nhận NULL. */
    @Column(name = "transfer_supported", nullable = false)
    private boolean transferSupported = true;

    /* Lưu giá trị «lookupSupported» trong cột «lookup_supported». Cột được khai báo không nhận NULL. */
    @Column(name = "lookup_supported", nullable = false)
    private boolean lookupSupported = false;

    /* Lưu giá trị «active» trong cột «active». Cột được khai báo không nhận NULL. */
    @Column(name = "active", nullable = false)
    private boolean active = true;

    /* Lưu giá trị «syncedAt» trong cột «synced_at». */
    @Column(name = "synced_at")
    private Instant syncedAt;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
