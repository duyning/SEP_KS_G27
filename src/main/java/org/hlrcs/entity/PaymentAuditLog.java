/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «PaymentAuditLog» tới bảng «payment_audit_logs».
 * Được tham chiếu từ «PaymentAuditLogRepository.java», «PaymentAuditService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentAuditLog».
 * PaymentAuditLog.java · F01531 · docs/modules/M02.md. Bảng liên quan gồm payment_audit_logs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/* Biểu diễn bản ghi thanh toán được JPA ánh xạ tới bảng «payment_audit_logs». */
@Entity
@Table(name = "payment_audit_logs", indexes = {
        @Index(name = "ix_payment_audit_landlord", columnList = "landlord_id,created_at"),
        @Index(name = "ix_payment_audit_entity", columnList = "entity_type,entity_id")
})
@Getter
@Setter
public class PaymentAuditLog {

    /* Định danh bản ghi trong bảng «payment_audit_logs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    /* Lưu tài khoản trong cột «actor_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "actor_user_id", nullable = false)
    private Integer actorUserId;

    /* Lưu giá trị «action» trong cột «action». Cột được khai báo không nhận NULL. */
    @Column(name = "action", nullable = false, length = 64)
    private String action;

    /* Lưu loại trong cột «entity_type». Cột được khai báo không nhận NULL. */
    @Column(name = "entity_type", nullable = false, length = 48)
    private String entityType;

    /* Lưu giá trị «entityId» trong cột «entity_id». */
    @Column(name = "entity_id", length = 64)
    private String entityId;

    /* Lưu giá trị «summary» trong cột «summary». Cột được khai báo không nhận NULL. */
    @Column(name = "summary", nullable = false, length = 500)
    private String summary;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
