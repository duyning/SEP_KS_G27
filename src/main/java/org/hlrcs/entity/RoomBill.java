/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomBill» tới bảng «room_bills».
 * Được tham chiếu từ «RoomBillingRequest.java», «RoomBillRepository.java», «BillingTestDataService.java», «BillingEmailService.java», «BillingNotificationService.java», «InvoicePaymentSnapshotService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBill», «Kind», «InvoiceType», «DispatchStatus», «EmailStatus», «effectiveIncludesElectricity», «effectiveIncludesWater».
 * RoomBill.java · F01557 · docs/modules/M05.md. Bảng liên quan gồm room_bills.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Instant;

/*
 * Biểu diễn bản ghi phòng · hóa đơn được JPA ánh xạ tới bảng «room_bills».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "room_bills", uniqueConstraints = @UniqueConstraint(name = "uk_room_bill_period_kind",
        columnNames = {"tenancy_id", "billing_month", "kind"}),
        indexes = @Index(name = "ix_room_bill_property_period", columnList = "owner_id,property_id,billing_month"))
@Getter
@Setter
public class RoomBill {
    /* Tập giá trị được dùng cho «Kind» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Kind · MAIN — khoản thu chính · UTILITIES — tiền điện nước. */
    public enum Kind { MAIN, UTILITIES }
    /* Tập giá trị được dùng cho hóa đơn · loại trong các phép so sánh hoặc chuyển trạng thái. */
    /* InvoiceType · RENT_AND_SERVICE — tiền thuê và dịch vụ · UTILITIES — tiền điện nước · LEGACY_COMBINED — phiếu gộp theo định dạng cũ. */
    public enum InvoiceType { RENT_AND_SERVICE, UTILITIES, LEGACY_COMBINED }
    /* Tập giá trị được dùng cho «DispatchStatus» trong các phép so sánh hoặc chuyển trạng thái. */
    /* DispatchStatus · NOT_SENT — chưa gửi · QUEUED — đã xếp hàng chờ · SENT — đã gửi · FAILED — thất bại. */
    public enum DispatchStatus { NOT_SENT, QUEUED, SENT, FAILED }
    /* Tập giá trị được dùng cho email trong các phép so sánh hoặc chuyển trạng thái. */
    /* EmailStatus · NOT_SENT — chưa gửi · PENDING — chờ xử lý · SENT — đã gửi · FAILED — thất bại. */
    public enum EmailStatus { NOT_SENT, PENDING, SENT, FAILED }
    /* Định danh bản ghi trong bảng «room_bills». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /* Lưu giá trị «revision» trong cột «revision». */
    @Version
    private Long revision;
    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;
    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;
    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Integer roomId;
    /* Lưu đợt thuê trong cột «tenancy_id». Cột được khai báo không nhận NULL. */
    @Column(name = "tenancy_id", nullable = false)
    private Long tenancyId;
    /* Lưu hợp đồng trong cột «contract_id». */
    @Column(name = "contract_id")
    private Long contractId;
    /* Lưu người thuê · tài khoản trong cột «tenant_user_id». */
    @Column(name = "tenant_user_id")
    private Integer tenantUserId;
    /* Lưu phòng trong cột «room_number». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 30)
    private String roomNumber;
    /* Lưu người thuê trong cột «tenant_name». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 150)
    private String tenantName;
    /* Lưu hóa đơn và công nợ trong cột «billing_month». Cột được khai báo không nhận NULL. */
    @Column(name = "billing_month", nullable = false)
    private LocalDate billingMonth;
    /* Lưu giá trị «kind» trong cột «kind». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Kind kind;
    /* Lưu hóa đơn · loại trong cột «invoice_type». */
    @Enumerated(EnumType.STRING)
    @Column(name = "invoice_type", length = 24)
    private InvoiceType invoiceType;
    /* Lưu giá trị «dueDate» trong cột «due_date». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate dueDate;
    /* Lưu giá trị «rentFrom» trong cột «rent_from». */
    private LocalDate rentFrom;
    /* Lưu giá trị «rentThrough» trong cột «rent_through». */
    private LocalDate rentThrough;
    /* Lưu giá trị «rentAmount» trong cột «rent_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal rentAmount;
    /* Lưu điện nước · chỉ số trong cột «utility_reading_id». */
    @Column(unique = true)
    private Long utilityReadingId;
    /* Lưu điện nước trong cột «utility_revision». */
    private Long utilityRevision;
    /* Lưu điện trong cột «includes_electricity». */
    @Column(name = "includes_electricity")
    private Boolean includesElectricity;
    /* Lưu nước trong cột «includes_water». */
    @Column(name = "includes_water")
    private Boolean includesWater;
    /* Lưu điện · chỉ số trong cột «electricity_reading_id». */
    @Column(name = "electricity_reading_id")
    private Long electricityReadingId;
    /* Lưu nước · chỉ số trong cột «water_reading_id». */
    @Column(name = "water_reading_id")
    private Long waterReadingId;
    /* Lưu điện trong cột «electricity_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal electricityAmount;
    /* Lưu nước trong cột «water_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal waterAmount;

    /*
     * Xử lý «effectiveIncludesElectricity» trong phạm vi điện.
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomBill.effectiveInvoiceType».
     */
    public boolean effectiveIncludesElectricity() {
        return includesElectricity != null ? includesElectricity : utilityReadingId != null;
    }

    /*
     * Xử lý «effectiveIncludesWater» trong phạm vi nước.
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomBill.effectiveInvoiceType».
     */
    public boolean effectiveIncludesWater() {
        return includesWater != null ? includesWater : utilityReadingId != null;
    }
    /* Lưu giá trị «chargesJson» trong cột «charges_json». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String chargesJson;
    /* Lưu giá trị «totalAmount» trong cột «total_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal totalAmount;
    /* Lưu giá trị «paidAmount» trong cột «paid_amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal paidAmount = BigDecimal.ZERO;
    /* Lưu giá trị «overpaidAmount» trong cột «overpaid_amount». */
    @Column(name = "overpaid_amount", precision = 20, scale = 0)
    private BigDecimal overpaidAmount = BigDecimal.ZERO;
    /* Lưu thanh toán trong cột «payment_code». */
    @Column(name = "payment_code", length = 40, unique = true)
    private String paymentCode;
    /* Lưu giá trị «issuedAt» trong cột «issued_at». */
    private Instant issuedAt;
    /* Lưu giá trị «dispatchStatus» trong cột «dispatch_status». */
    @Enumerated(EnumType.STRING)
    @Column(name = "dispatch_status", length = 16)
    private DispatchStatus dispatchStatus = DispatchStatus.NOT_SENT;
    /* Lưu giá trị «lastSentAt» trong cột «last_sent_at». */
    @Column(name = "last_sent_at")
    private Instant lastSentAt;
    /* Lưu giá trị «viewedAt» trong cột «viewed_at». */
    @Column(name = "viewed_at")
    private Instant viewedAt;
    /* Lưu giá trị «sendCount» trong cột «send_count». */
    @Column(name = "send_count")
    private Integer sendCount = 0;
    /* Lưu điện nước trong cột «utility_snapshot_json». */
    @Column(name = "utility_snapshot_json", columnDefinition = "TEXT")
    private String utilitySnapshotJson;

    /* Lưu giá trị «cancelledAt» trong cột «cancelled_at». */
    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    /* Lưu email trong cột «email_status». */
    @Enumerated(EnumType.STRING)
    @Column(name = "email_status", length = 16)
    private EmailStatus emailStatus = EmailStatus.NOT_SENT;

    /* Lưu email trong cột «email_recipient». */
    @Column(name = "email_recipient", length = 255)
    private String emailRecipient;

    /* Lưu email trong cột «email_sent_at». */
    @Column(name = "email_sent_at")
    private Instant emailSentAt;

    /* Lưu email trong cột «email_send_count». */
    @Column(name = "email_send_count")
    private Integer emailSendCount = 0;

    /* Lưu email trong cột «email_last_error». */
    @Column(name = "email_last_error", length = 500)
    private String emailLastError;

    /*
     * Kiểm tra điều kiện «isCancelled» trong phạm vi phòng · hóa đơn.
     * Trả về «boolean».
     */
    public boolean isCancelled() {
        return this.cancelledAt != null;
    }

    /*
     * Thao tác chính đi qua «effectiveIncludesElectricity», «effectiveIncludesWater», «electricityAmount.signum», «waterAmount.signum», «rentAmount.signum».
     * Trả về «InvoiceType» với các giá trị trực tiếp như «this.invoiceType», «InvoiceType.LEGACY_COMBINED», «InvoiceType.UTILITIES».
     * Điểm dừng trong thân hàm gồm «(this.invoiceType != null) → trả về sớm», «(hasUtilities && hasRentOrServices) → trả về sớm», «(kind == Kind.UTILITIES || hasUtilities) → trả về sớm».
     */
    public InvoiceType effectiveInvoiceType() {
        if (this.invoiceType != null) {
            return this.invoiceType;
        }
        boolean hasUtilities = effectiveIncludesElectricity() || effectiveIncludesWater()
                || (electricityAmount != null && electricityAmount.signum() > 0)
                || (waterAmount != null && waterAmount.signum() > 0);
        boolean hasRentOrServices = (rentAmount != null && rentAmount.signum() > 0)
                || (chargesJson != null && !chargesJson.isBlank() && !"[]".equals(chargesJson.trim()));
        if (hasUtilities && hasRentOrServices) {
            return InvoiceType.LEGACY_COMBINED;
        }
        if (kind == Kind.UTILITIES || hasUtilities) {
            return InvoiceType.UTILITIES;
        }
        return InvoiceType.RENT_AND_SERVICE;
    }

    /*
     * Xử lý «effectiveEmailStatus» trong phạm vi email.
     * Trả về «EmailStatus».
     */
    public EmailStatus effectiveEmailStatus() {
        return emailStatus != null ? emailStatus : EmailStatus.NOT_SENT;
    }

    /*
     * Xử lý «effectiveEmailSendCount» trong phạm vi email.
     * Trả về «int».
     */
    public int effectiveEmailSendCount() {
        return emailSendCount != null ? emailSendCount : 0;
    }

    /*
     * Xử lý «effectiveDispatchStatus» trong phạm vi phòng · hóa đơn.
     * Trả về «DispatchStatus».
     */
    public DispatchStatus effectiveDispatchStatus() {
        return dispatchStatus != null ? dispatchStatus : DispatchStatus.NOT_SENT;
    }

    /*
     * Xử lý «effectiveSendCount» trong phạm vi phòng · hóa đơn.
     * Trả về «int».
     */
    public int effectiveSendCount() {
        return sendCount != null ? sendCount : 0;
    }

    /*
     * Xử lý «effectiveOverpaidAmount» trong phạm vi phòng · hóa đơn.
     * Trả về «BigDecimal».
     */
    public BigDecimal effectiveOverpaidAmount() {
        return overpaidAmount != null ? overpaidAmount : BigDecimal.ZERO;
    }
}
