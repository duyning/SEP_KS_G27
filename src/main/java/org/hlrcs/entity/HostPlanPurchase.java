/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Ánh xạ «HostPlanPurchase» tới bảng «host_plan_purchases».
 * Được tham chiếu từ «HostPlanPurchaseRepository.java», «HostPlanPurchaseService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanPurchase», «Status».
 * HostPlanPurchase.java · F01520 · docs/modules/M07.md. Bảng liên quan gồm host_plan_purchases.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/* Biểu diễn bản ghi chủ trọ · gói sử dụng được JPA ánh xạ tới bảng «host_plan_purchases». */
@Entity
@Getter
@Setter
@Table(name = "host_plan_purchases", indexes = {
        @Index(name = "ix_host_plan_purchase_owner", columnList = "host_id,plan_id,status"),
        @Index(name = "ix_host_plan_purchase_due", columnList = "status,next_check_at")
})
public class HostPlanPurchase {
    /* Tập giá trị được dùng cho «Status» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Status · OPEN — đang mở · PAID — đã thanh toán · CANCELLED — đã hủy · EXPIRED — đã hết hạn · REVIEW — phải đối chiếu trước khi cấp quyền. */
    public enum Status { OPEN, PAID, CANCELLED, EXPIRED, REVIEW }

    /* Định danh bản ghi trong bảng «host_plan_purchases». */
    @Id
    private Long orderCode;
    /* Lưu giá trị «version» trong cột «version». */
    @Version
    private Long version;
    /* Lưu chủ trọ trong cột «host_id». Cột được khai báo không nhận NULL. */
    @Column(name = "host_id", nullable = false)
    private Integer hostId;
    /* Lưu gói sử dụng trong cột «plan_id». Cột được khai báo không nhận NULL. */
    @Column(name = "plan_id", nullable = false)
    private Long planId;
    /* Lưu gói sử dụng trong cột «plan_name». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 100)
    private String planName;
    /* Lưu số tiền trong cột «amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private long amount;
    /* Lưu giá trị «durationDays» trong cột «duration_days». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private int durationDays;
    /* Lưu nhà trọ trong cột «max_properties». */
    private Integer maxProperties;
    /* Lưu phòng trong cột «max_rooms». */
    private Integer maxRooms;
    /* Lưu giá trị «maxImages» trong cột «max_images». */
    private Integer maxImages;
    /* Lưu bảng tính trong cột «sheet_sync». */
    private boolean sheetSync;
    /* Lưu điện nước · hóa đơn và công nợ trong cột «utility_billing». */
    private boolean utilityBilling;
    /* Lưu hóa đơn trong cột «e_invoice». */
    private boolean eInvoice;
    /* Lưu phòng · đặt cọc trong cột «room_deposit». */
    private boolean roomDeposit;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Status status;
    /* Lưu thanh toán trong cột «payment_link_id». */
    @Column(length = 80, unique = true)
    private String paymentLinkId;
    /* Lưu ngân hàng trong cột «bank_bin». */
    @Column(length = 6)
    private String bankBin;
    /* Lưu ngân hàng · tài khoản trong cột «bank_account_number». */
    @Column(length = 40)
    private String bankAccountNumber;
    /* Lưu ngân hàng · tài khoản trong cột «bank_account_name». */
    @Column(length = 200)
    private String bankAccountName;
    /* Lưu giá trị «transferDescription» trong cột «transfer_description». */
    @Column(length = 100)
    private String transferDescription;
    /* Lưu mã QR trong cột «qr_payload». */
    @Column(length = 2048)
    private String qrPayload;
    /* Lưu giá trị «receivedAmount» trong cột «received_amount». */
    private Long receivedAmount;
    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant createdAt;
    /* Lưu giá trị «expiresAt» trong cột «expires_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant expiresAt;
    /* Lưu giá trị «nextCheckAt» trong cột «next_check_at». Cột được khai báo không nhận NULL. */
    @Column(name = "next_check_at", nullable = false)
    private Instant nextCheckAt;
    /* Lưu giá trị «paidAt» trong cột «paid_at». */
    private Instant paidAt;
    /* Lưu giá trị «startsAt» trong cột «starts_at». */
    private Instant startsAt;
    /* Lưu giá trị «endsAt» trong cột «ends_at». */
    private Instant endsAt;
}
