/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «PropertyPaymentSetting» tới bảng «property_payment_settings».
 * Được tham chiếu từ «PropertyPaymentSettingRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyPaymentSetting».
 * PropertyPaymentSetting.java · F01545 · docs/modules/M02.md. Bảng liên quan gồm property_payment_settings.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/*
 * Biểu diễn bản ghi nhà trọ · thanh toán được JPA ánh xạ tới bảng «property_payment_settings».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "property_payment_settings",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_payment_settings_property", columnNames = {"property_id"}),
        indexes = {
                @Index(name = "ix_pps_landlord", columnList = "landlord_id"),
                @Index(name = "ix_pps_bank_account", columnList = "bank_account_id")
        })
@Getter
@Setter
public class PropertyPaymentSetting {

    /* Định danh bản ghi trong bảng «property_payment_settings». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    /* Lưu ngân hàng · tài khoản trong cột «bank_account_id». */
    @Column(name = "bank_account_id")
    private Long bankAccountId;

    /* Lưu tài khoản trong cột «use_default_account». Cột được khai báo không nhận NULL. */
    @Column(name = "use_default_account", nullable = false)
    private boolean useDefaultAccount = true;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
