/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementPlatformSetting» tới bảng «advertisement_platform_settings».
 * Lưu cấu hình tài khoản ngân hàng nhận tiền quảng cáo của NestHub (SePay) và chính sách kiểm duyệt / hoàn tiền.
 * Chỉ Admin được đọc cấu hình đầy đủ và cập nhật; tuyệt đối không lộ Webhook Secret / API Token ra frontend.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "advertisement_platform_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementPlatformSetting {

    @Id
    @Column(name = "setting_id")
    private Integer settingId;

    @Column(name = "bank_code", length = 32)
    private String bankCode;

    @Column(name = "bank_bin", length = 32)
    private String bankBin;

    @Column(name = "account_number", length = 64)
    private String accountNumber;

    @Column(name = "account_name", length = 150)
    private String accountName;

    /* Mã băm SHA-256 của Webhook Secret dùng để xác thực SePay gọi về /api/webhooks/sepay/advertisements. */
    @Column(name = "webhook_secret_hash", length = 128)
    private String webhookSecretHash;

    /* Thời hạn chờ thanh toán đơn hàng quảng cáo (mặc định 30 phút). */
    @Builder.Default
    @Column(name = "order_expiry_minutes", nullable = false)
    private Integer orderExpiryMinutes = 30;

    /* Chính sách kiểm duyệt tự động hay bắt buộc Staff duyệt theo từng loại nội dung. */
    @Builder.Default
    @Column(name = "property_requires_moderation", nullable = false)
    private boolean propertyRequiresModeration = false;

    @Builder.Default
    @Column(name = "service_requires_moderation", nullable = false)
    private boolean serviceRequiresModeration = false;

    @Builder.Default
    @Column(name = "community_requires_moderation", nullable = false)
    private boolean communityRequiresModeration = false;

    /* Chính sách dừng và hoàn tiền có thể cấu hình từ Admin Portal. */
    @Column(name = "refund_policy_text", columnDefinition = "TEXT")
    private String refundPolicyText;

    @Column(name = "updated_by")
    private Integer updatedBy;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
