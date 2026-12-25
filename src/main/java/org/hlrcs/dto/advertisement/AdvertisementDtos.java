/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Tập hợp DTO đầu vào (có Jakarta Validation) và DTO đầu ra cho toàn bộ hệ thống Quảng cáo:
 * Host / Người dùng, Kiểm duyệt Staff, Quản trị Admin, Thanh toán SePay và Thống kê hiệu quả.
 */
package org.hlrcs.dto.advertisement;

import jakarta.validation.constraints.*;
import org.hlrcs.entity.enums.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class AdvertisementDtos {
    private AdvertisementDtos() {}

    // ================= REQUEST DTOs =================

    /** Yêu cầu tạo chiến dịch quảng cáo mới (tổng tiền luôn do backend tự tính theo packageId và durationDays). */
    public record AdCheckoutRequest(
            @NotNull(message = "Loại quảng cáo không được để trống.")
            AdTargetType targetType,
            @NotNull(message = "Đối tượng quảng cáo không được để trống.")
            @Positive(message = "Mã đối tượng quảng cáo không hợp lệ.")
            Integer targetId,
            @Positive(message = "Mã đối tượng con không hợp lệ.")
            Integer targetSubId,
            @NotNull(message = "Vui lòng chọn gói quảng cáo.")
            @Positive(message = "Mã gói quảng cáo không hợp lệ.")
            Long packageId,
            /* Số ngày chạy quảng cáo (1..60) áp dụng cho gói tính theo ngày PER_DAY. */
            @Min(value = 1, message = "Số ngày quảng cáo tối thiểu là 1 ngày.")
            @Max(value = 60, message = "Số ngày quảng cáo tối đa là 60 ngày.")
            Integer durationDays,
            /* Nếu true sẽ gửi duyệt / tạo đơn thanh toán ngay; nếu false giữ ở trạng thái DRAFT. */
            @Positive Long renewalId
    ) {}

    /** Yêu cầu thanh toán quảng cáo dịch vụ trực tiếp (hỗ trợ chọn số ngày linh hoạt 1..60). */
    public record ServiceCheckoutRequest(@NotNull @Positive Integer serviceId,
                                         @NotNull @Positive Long packageId,
                                         @Positive Long renewalId,
                                         @Min(1) @Max(60) Integer durationDays) {
        public ServiceCheckoutRequest(Integer serviceId, Long packageId, Long renewalId) {
            this(serviceId, packageId, renewalId, null);
        }
    }

    public record AdPaymentStatusView(AdPaymentStatus paymentStatus, String mismatchNote) {}

    public record CancelOrPauseRequest(
            @Size(max = 500, message = "Lý do tối đa 500 ký tự.")
            String reason,
            Boolean requestRefund
    ) {}

    /** Yêu cầu duyệt / từ chối / đình chỉ từ Staff hoặc Admin. */
    public record ModerationDecisionRequest(
            @Size(max = 900, message = "Ghi chú/lý do tối đa 900 ký tự.")
            String reason
    ) {}

    /** Yêu cầu tạo hoặc cập nhật gói quảng cáo từ Admin Portal (mã gói tự sinh ở backend nếu để trống). */
    public record PackageUpsertRequest(
            @Size(max = 64, message = "Mã gói tối đa 64 ký tự.")
            String code,
            @NotNull(message = "Loại đối tượng không được để trống.")
            AdTargetType targetType,
            @NotBlank(message = "Tên gói không được để trống.")
            @Size(max = 150)
            String name,
            @Size(max = 500)
            String description,
            @NotNull @Min(1) @Max(365)
            Integer durationDays,
            @Size(max = 16)
            String billingMode,
            @Min(1) @Max(60)
            Integer minDays,
            @Min(1) @Max(60)
            Integer maxDays,
            @NotNull @DecimalMin("1000") @DecimalMax("500000000")
            BigDecimal price,
            @Min(1) @Max(1000)
            Integer priorityWeight,
            AdDisplayStyle displayStyle,
            List<String> benefits,
            Boolean requiresModeration,
            Boolean active,
            @Min(0) @Max(999)
            Integer displayOrder
    ) {}

    /** Yêu cầu cập nhật vị trí hiển thị từ Admin Portal. */
    public record PlacementUpdateRequest(
            @NotBlank @Size(max = 150)
            String name,
            @NotNull @Min(1) @Max(20)
            Integer maxSlots,
            @Min(3) @Max(20)
            Integer feedInterval,
            @NotBlank @Size(max = 32)
            String rotationMode,
            @NotNull
            Boolean enabled,
            @Size(max = 500)
            String description
    ) {}

    /** Yêu cầu cập nhật tài khoản SePay nhận tiền quảng cáo của NestHub & chính sách từ Admin. */
    public record PlatformSettingUpdateRequest(
            @Min(5) @Max(1440)
            Integer orderExpiryMinutes,
            Boolean propertyRequiresModeration,
            Boolean serviceRequiresModeration,
            Boolean communityRequiresModeration,
            @Size(max = 4000)
            String refundPolicyText
    ) {}

    /** Yêu cầu xác nhận hoàn tiền thực tế (chỉ Admin, phải có mã tham chiếu giao dịch). */
    public record ConfirmRefundRequest(
            @NotBlank(message = "Cần nhập mã tham chiếu giao dịch hoàn tiền thực tế.")
            @Size(max = 200)
            String bankReference,
            @Size(max = 500)
            String note
    ) {}

    /** Yêu cầu ghi nhận sự kiện Impression / Click / Detail / Contact / Booking. */
    public record TrackEventRequest(
            @NotNull @Positive
            Long campaignId,
            @NotNull
            AdEventType eventType,
            @Size(max = 64)
            String placementCode,
            @Size(max = 120)
            String sessionKey
    ) {}

    // ================= RESPONSE DTOs =================

    public record PackageView(
            Long packageId,
            String code,
            AdTargetType targetType,
            String name,
            String description,
            Integer durationDays,
            String billingMode,
            Integer minDays,
            Integer maxDays,
            BigDecimal price,
            BigDecimal checkoutAmount,
            Integer priorityWeight,
            AdDisplayStyle displayStyle,
            List<String> benefits,
            boolean requiresModeration,
            boolean active,
            Integer displayOrder,
            LocalDateTime updatedAt
    ) {}

    public record PlacementView(
            Long placementId,
            String code,
            String name,
            AdTargetType targetType,
            Integer maxSlots,
            Integer feedInterval,
            String rotationMode,
            boolean enabled,
            String description,
            LocalDateTime updatedAt
    ) {}

    /** Thông tin thanh toán payOS / VietQR cho một đơn quảng cáo (tuyệt đối không lộ Webhook Secret / API Token). */
    public record OrderPaymentView(
            Long orderId,
            String orderCode,
            PaymentPurpose purpose,
            Long campaignId,
            AdOrderType orderType,
            String packageName,
            Integer durationDays,
            BigDecimal expectedAmount,
            BigDecimal receivedAmount,
            AdPaymentStatus paymentStatus,
            String paymentMethod,
            String bankCode,
            String bankBin,
            String accountNumber,
            String accountName,
            String transferContent,
            String qrDataUrl,
            String checkoutUrl,
            String mismatchNote,
            String refundPolicyReason,
            boolean bankConfigured,
            LocalDateTime paidAt,
            LocalDateTime expiresAt,
            LocalDateTime createdAt,
            String buyerName,
            String targetTitle,
            AdTargetType targetType,
            String qrPayload,
            AdCampaignStatus campaignStatus,
            LocalDateTime campaignEndAt,
            List<String> benefits
    ) {}

    public record DailyStatPoint(
            LocalDate date,
            long impressions,
            long clicks,
            long detailViews,
            long contacts,
            long bookings,
            BigDecimal spendAmount,
            double ctrPercent
    ) {}

    public record AuditLogView(
            Long id,
            Long campaignId,
            Long orderId,
            String entityType,
            String entityId,
            String action,
            Integer actorUserId,
            String actorRole,
            String fromStatus,
            String toStatus,
            String note,
            LocalDateTime createdAt
    ) {}

    public record CampaignSummaryView(
            Long campaignId,
            Integer ownerId,
            String ownerName,
            String ownerEmail,
            AdTargetType targetType,
            Integer targetId,
            Integer targetSubId,
            String targetTitle,
            Long packageId,
            String packageName,
            AdDisplayStyle displayStyle,
            BigDecimal priceSnapshot,
            Integer durationDaysSnapshot,
            List<String> benefits,
            AdModerationStatus moderationStatus,
            AdPaymentStatus paymentStatus,
            AdCampaignStatus status,
            LocalDateTime startAt,
            LocalDateTime endAt,
            Long remainingSeconds,
            String assignedStaffName,
            String reviewedByName,
            LocalDateTime reviewedAt,
            String rejectionReason,
            String suspensionReason,
            String cancellationNote,
            BigDecimal totalSpent,
            long impressions,
            long clicks,
            long detailViews,
            long contacts,
            long bookings,
            double ctrPercent,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            OrderPaymentView latestOrder
    ) {}

    public record CampaignDetailView(
            CampaignSummaryView campaign,
            List<OrderPaymentView> orders,
            List<DailyStatPoint> dailyStats,
            List<AuditLogView> auditLogs,
            String refundPolicyText
    ) {}

    /** Thông tin đối tượng đủ điều kiện quảng cáo (dùng cho chủ trọ/chủ dịch vụ/tác giả chọn khi tạo chiến dịch). */
    public record EligibleTargetView(
            AdTargetType targetType,
            Integer targetId,
            Integer targetSubId,
            String title,
            String subtitle,
            String statusLabel,
            boolean eligible,
            String ineligibleReason,
            Long activeCampaignId,
            LocalDateTime activeEndAt
    ) {}

    /** Thông tin chiến dịch đang phân phối công khai để hiển thị nhãn "Được tài trợ". */
    public record ActiveSponsoredItem(
            Long campaignId,
            AdTargetType targetType,
            Integer targetId,
            Integer targetSubId,
            String targetTitle,
            String placementCode,
            String badgeLabel,
            LocalDateTime endAt
    ) {}

    public record RevenueSeriesPoint(
            LocalDate date,
            BigDecimal revenue,
            long paidOrders,
            long impressions,
            long clicks
    ) {}

    public record AdminOverviewView(
            long totalCampaigns,
            long activeCampaigns,
            long pendingPaymentCampaigns,
            long expiredCampaigns,
            long suspendedCampaigns,
            BigDecimal totalRevenue,
            Map<String, BigDecimal> revenueByTargetType,
            long totalImpressions,
            long totalClicks,
            double overallCtrPercent,
            List<RevenueSeriesPoint> revenueSeries
    ) {}

    /** Cấu hình SePay hiển thị cho Admin (chỉ hiện trạng thái đã cài đặt secret, không trả secret gốc). */
    public record PlatformSettingView(
            boolean payOsEnabled,
            Integer orderExpiryMinutes,
            boolean propertyRequiresModeration,
            boolean serviceRequiresModeration,
            boolean communityRequiresModeration,
            String refundPolicyText,
            LocalDateTime updatedAt
    ) {}

    public record WebhookProcessResult(
            boolean received,
            String outcome,
            String orderCode,
            String message
    ) {}
}
