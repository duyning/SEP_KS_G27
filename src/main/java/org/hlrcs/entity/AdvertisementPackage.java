/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementPackage» tới bảng «advertisement_packages».
 * Lưu cấu hình gói quảng cáo động theo loại đối tượng (PROPERTY, SERVICE_POST, COMMUNITY_POST).
 * Khi Admin thay đổi giá gói, đơn hàng / chiến dịch cũ vẫn giữ nguyên snapshot giá tại thời điểm mua.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.entity.enums.AdDisplayStyle;
import org.hlrcs.entity.enums.AdTargetType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "advertisement_packages",
        indexes = {
                @Index(name = "idx_ad_pkg_target_active", columnList = "target_type, active, display_order")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementPackage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "package_id")
    private Long packageId;

    /* Mã gói duy nhất, ví dụ: PROP_7D, SVC_3D, COMM_1D. */
    @Column(name = "code", nullable = false, unique = true, length = 64)
    private String code;

    /* Loại đối tượng áp dụng gói quảng cáo: PROPERTY, SERVICE_POST hoặc COMMUNITY_POST. */
    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 32)
    private AdTargetType targetType;

    /* Tên hiển thị gói quảng cáo cho người dùng. */
    @Column(name = "name", nullable = false, length = 150)
    private String name;

    /* Mô tả ngắn quyền lợi của gói quảng cáo. */
    @Column(name = "description", length = 500)
    private String description;

    /* Thời hạn mặc định tính theo ngày (1 với gói tính theo ngày PER_DAY; hoặc số ngày cố định với gói cũ FIXED). */
    @Column(name = "duration_days", nullable = false)
    private Integer durationDays;

    /* Chế độ tính giá: PER_DAY (chọn số ngày tùy ý 1..60 + chiết khấu) hoặc FIXED (gói cố định cũ). */
    @Builder.Default
    @Column(name = "billing_mode", nullable = false, length = 16)
    private String billingMode = "PER_DAY";

    /* Số ngày tối thiểu / tối đa cho phép chọn khi billingMode = PER_DAY. */
    @Builder.Default
    @Column(name = "min_days", nullable = false)
    private Integer minDays = 1;

    @Builder.Default
    @Column(name = "max_days", nullable = false)
    private Integer maxDays = 60;

    /* Đơn giá theo ngày (khi PER_DAY) hoặc giá trọn gói (khi FIXED), tính bằng VNĐ; backend luôn tự tính từ cột này. */
    @Column(name = "price", nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    /* Trọng số / cấp độ ưu tiên hiển thị do Admin cấu hình (ví dụ: 300 Cao cấp, 200 Nổi bật, 100 Cơ bản). */
    @Builder.Default
    @Column(name = "priority_weight", nullable = false)
    private Integer priorityWeight = 100;

    /* Kiểu hiển thị nổi bật của thẻ quảng cáo (GOLD / PURPLE / TEAL / DEFAULT). */
    @Enumerated(EnumType.STRING)
    @Column(name = "display_style", length = 24)
    private AdDisplayStyle displayStyle;

    /* Danh sách quyền lợi dạng JSON array (lưu snapshot vào chiến dịch tại thời điểm tạo đơn). */
    @Column(name = "benefits_json", columnDefinition = "TEXT")
    private String benefitsJson;

    /* Cờ xác định chiến dịch dùng gói này có bắt buộc qua bước kiểm duyệt của Staff trước khi thanh toán hay không. */
    @Builder.Default
    @Column(name = "requires_moderation", nullable = false)
    private boolean requiresModeration = false;

    /* Cờ bật/tắt gói quảng cáo trên giao diện mua gói. */
    @Builder.Default
    @Column(name = "active", nullable = false)
    private boolean active = true;

    /* Thứ tự hiển thị trên UI chọn gói. */
    @Builder.Default
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
