/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementOrder» tới bảng «advertisement_orders».
 * Lưu đơn thanh toán quảng cáo với prefix mã thanh toán ADS, mục đích ADVERTISEMENT,
 * trỏ vào tài khoản ngân hàng nhận tiền quảng cáo của NestHub (tách biệt tài khoản chủ trọ),
 * và đảm bảo idempotency qua cột unique sepay_transaction_id.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.entity.enums.AdOrderType;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.entity.enums.PaymentPurpose;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "advertisement_orders",
        indexes = {
                @Index(name = "idx_ad_order_campaign_created", columnList = "campaign_id, created_at"),
                @Index(name = "idx_ad_order_status_exp", columnList = "payment_status, expires_at"),
                @Index(name = "idx_ad_order_buyer", columnList = "buyer_id, created_at")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Long orderId;

    /* Mã đơn thanh toán quảng cáo duy nhất bắt đầu bằng prefix ADS (ví dụ: ADS261222AB12). */
    @Column(name = "order_code", nullable = false, unique = true, length = 40)
    private String orderCode;

    /* Mục đích thanh toán luôn là ADVERTISEMENT để phân biệt với SUBSCRIPTION, ROOM_DEPOSIT, INVOICE. */
    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "purpose", nullable = false, length = 32)
    private PaymentPurpose purpose = PaymentPurpose.ADVERTISEMENT;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id", nullable = false)
    private AdvertisementCampaign campaign;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "package_id", nullable = false)
    private AdvertisementPackage adPackage;

    /* Loại đơn: INITIAL (kích hoạt mới) hoặc RENEWAL (gia hạn cộng thêm thời hạn). */
    @Enumerated(EnumType.STRING)
    @Column(name = "order_type", nullable = false, length = 20)
    private AdOrderType orderType;

    /* Snapshot tên gói và thời hạn tại thời điểm tạo đơn. */
    @Column(name = "package_name_snapshot", nullable = false, length = 150)
    private String packageNameSnapshot;

    @Column(name = "duration_days_snapshot", nullable = false)
    private Integer durationDaysSnapshot;

    /* Số tiền bắt buộc thanh toán do backend tự tính từ DB gói quảng cáo (không tin giá từ frontend). */
    @Column(name = "expected_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal expectedAmount;

    /* Số tiền thực nhận từ Webhook SePay. */
    @Column(name = "received_amount", precision = 12, scale = 2)
    private BigDecimal receivedAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 32)
    private AdPaymentStatus paymentStatus;

    @Builder.Default
    @Column(name = "payment_method", nullable = false, length = 32)
    private String paymentMethod = "PAYOS";

    @Column(name = "payos_link_id", unique = true, length = 80)
    private String payOsLinkId;

    @Column(name = "payos_qr_payload", length = 2048)
    private String payOsQrPayload;

    /* Snapshot tài khoản ngân hàng nhận tiền quảng cáo của NestHub tại thời điểm xuất mã QR. */
    @Column(name = "bank_code", length = 32)
    private String bankCode;

    @Column(name = "bank_bin", length = 32)
    private String bankBin;

    @Column(name = "account_number_snapshot", length = 64)
    private String accountNumberSnapshot;

    @Column(name = "account_name_snapshot", length = 200)
    private String accountNameSnapshot;

    /* Nội dung chuyển khoản VietQR chứa orderCode (prefix ADS). */
    @Column(name = "transfer_content", nullable = false, length = 120)
    private String transferContent;

    /* Mã giao dịch duy nhất từ SePay (UNIQUE để đảm bảo idempotency, không kích hoạt trùng lặp). */
    @Column(name = "sepay_transaction_id", unique = true, length = 120)
    private String sepayTransactionId;

    @Column(name = "sepay_reference_code", length = 120)
    private String sepayReferenceCode;

    /* Lưu JSON payload gốc từ SePay để đối soát và kiểm toán giao dịch. */
    @Column(name = "webhook_raw_payload", columnDefinition = "TEXT")
    private String webhookRawPayload;

    /* Ghi chú khi thiếu tiền, thừa tiền hoặc sai tài khoản nhận. */
    @Column(name = "mismatch_note", length = 500)
    private String mismatchNote;

    @Column(name = "refund_policy_reason", length = 500)
    private String refundPolicyReason;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
