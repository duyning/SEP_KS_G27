/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementCampaign» tới bảng «advertisement_campaigns».
 * Quản lý tập trung mọi chiến dịch quảng cáo cho Nhà trọ (PROPERTY), Dịch vụ (SERVICE_POST) và Cộng đồng (COMMUNITY_POST).
 * Lưu snapshot giá, thời hạn và quyền lợi tại thời điểm tạo đơn để không bị ảnh hưởng khi Admin đổi giá gói.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdDisplayStyle;
import org.hlrcs.entity.enums.AdModerationStatus;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.entity.enums.AdTargetType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "advertisement_campaigns",
        indexes = {
                @Index(name = "idx_ad_camp_active_lookup", columnList = "target_type, status, start_at, end_at"),
                @Index(name = "idx_ad_camp_owner_status", columnList = "owner_id, status"),
                @Index(name = "idx_ad_camp_target_lookup", columnList = "target_type, target_id, status"),
                @Index(name = "idx_ad_camp_staff_mod", columnList = "assigned_staff_id, moderation_status"),
                @Index(name = "idx_ad_camp_status_end", columnList = "status, end_at")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementCampaign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "campaign_id")
    private Long campaignId;

    /* Người sở hữu chiến dịch (chủ trọ, nhà cung cấp dịch vụ hoặc tác giả bài viết cộng đồng). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    /* Loại đối tượng quảng cáo: PROPERTY, SERVICE_POST, COMMUNITY_POST. */
    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 32)
    private AdTargetType targetType;

    /* ID đối tượng gốc (property_id, service_id hoặc post_id). */
    @Column(name = "target_id", nullable = false)
    private Integer targetId;

    /* ID đối tượng con tùy chọn (ví dụ room_type_id khi chủ trọ đẩy nổi bật một loại phòng cụ thể). */
    @Column(name = "target_sub_id")
    private Integer targetSubId;

    /* Snapshot tên/tiêu đề đối tượng tại thời điểm tạo chiến dịch. */
    @Column(name = "target_title_snapshot", nullable = false, length = 255)
    private String targetTitleSnapshot;

    /* Liên kết gói quảng cáo gốc được chọn. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "package_id", nullable = false)
    private AdvertisementPackage adPackage;

    /* Snapshot tên, giá, thời hạn và quyền lợi gói tại thời điểm mua. */
    @Column(name = "package_name_snapshot", nullable = false, length = 150)
    private String packageNameSnapshot;

    @Column(name = "price_snapshot", nullable = false, precision = 12, scale = 2)
    private BigDecimal priceSnapshot;

    @Column(name = "duration_days_snapshot", nullable = false)
    private Integer durationDaysSnapshot;

    @Column(name = "priority_weight_snapshot", nullable = false)
    @Builder.Default
    private Integer priorityWeightSnapshot = 100;

    /* Snapshot kiểu hiển thị thẻ tại thời điểm mua gói (GOLD / PURPLE / TEAL). */
    @Enumerated(EnumType.STRING)
    @Column(name = "display_style_snapshot", length = 24)
    private AdDisplayStyle displayStyleSnapshot;

    @Column(name = "benefits_snapshot_json", columnDefinition = "TEXT")
    private String benefitsSnapshotJson;

    /* Trạng thái kiểm duyệt nội dung quảng cáo. */
    @Enumerated(EnumType.STRING)
    @Column(name = "moderation_status", nullable = false, length = 32)
    private AdModerationStatus moderationStatus;

    /* Trạng thái thanh toán gần nhất của chiến dịch. */
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 32)
    private AdPaymentStatus paymentStatus;

    /* Trạng thái vòng đời chiến dịch (DRAFT -> PENDING_REVIEW -> PENDING_PAYMENT -> ACTIVE -> EXPIRED/PAUSED/SUSPENDED...). */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 32)
    private AdCampaignStatus status;

    /* Thời điểm bắt đầu & kết thúc hiệu lực thực tế (chỉ thiết lập sau khi thanh toán thành công và kích hoạt). */
    @Column(name = "start_at")
    private LocalDateTime startAt;

    @Column(name = "end_at")
    private LocalDateTime endAt;

    /* Nhân viên được phân công kiểm duyệt & nhân viên thực hiện quyết định kiểm duyệt. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    private User assignedStaff;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @Column(name = "suspension_reason", length = 1000)
    private String suspensionReason;

    /* Ghi chú chính sách hủy/dừng/hoàn tiền nếu người dùng yêu cầu dừng hoặc hủy. */
    @Column(name = "cancellation_note", length = 1000)
    private String cancellationNote;

    /* Tổng chi phí thực tế đã thanh toán (bao gồm mua mới và các lần gia hạn thành công). */
    @Builder.Default
    @Column(name = "total_spent", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalSpent = BigDecimal.ZERO;

    /* Bộ đếm tổng hợp hiệu quả quảng cáo (được cập nhật đồng bộ cùng bảng advertisement_events và advertisement_daily_stats). */
    @Builder.Default
    @Column(name = "impressions_count", nullable = false)
    private Long impressionsCount = 0L;

    @Builder.Default
    @Column(name = "clicks_count", nullable = false)
    private Long clicksCount = 0L;

    @Builder.Default
    @Column(name = "detail_views_count", nullable = false)
    private Long detailViewsCount = 0L;

    @Builder.Default
    @Column(name = "contacts_count", nullable = false)
    private Long contactsCount = 0L;

    @Builder.Default
    @Column(name = "bookings_count", nullable = false)
    private Long bookingsCount = 0L;

    /* Cờ chống gửi trùng thông báo sắp hết hạn và đã hết hạn trong Scheduler. */
    @Builder.Default
    @Column(name = "expiring_soon_notified", nullable = false)
    private boolean expiringSoonNotified = false;

    @Builder.Default
    @Column(name = "expired_notified", nullable = false)
    private boolean expiredNotified = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
