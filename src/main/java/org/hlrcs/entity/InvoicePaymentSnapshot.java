/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «InvoicePaymentSnapshot» tới bảng «invoice_payment_snapshots».
 * Phụ thuộc nội bộ gồm «BankAccount.java».
 * Được tham chiếu từ «InvoicePaymentSnapshotRepository.java», «InvoicePaymentSnapshotService.java», «InvoiceTransferContentService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentSnapshot», «effectiveSetupMethod».
 * InvoicePaymentSnapshot.java · F01526 · docs/modules/M02.md. Bảng liên quan gồm invoice_payment_snapshots.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hlrcs.entity.BankAccount.SetupMethod;

import java.math.BigDecimal;
import java.time.Instant;

/*
 * Biểu diễn bản ghi hóa đơn · thanh toán được JPA ánh xạ tới bảng «invoice_payment_snapshots».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
/**
 * Immutable payment recipient snapshot captured at invoice issuance.
 * Later edits to landlord payment accounts, uploaded QR images, or property settings
 * MUST NOT mutate historical snapshots.
 */
@Entity
@Table(name = "invoice_payment_snapshots",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_invoice_payment_snapshots_invoice", columnNames = {"invoice_id"}),
                @UniqueConstraint(name = "uk_invoice_payment_snapshots_code", columnNames = {"payment_code"})
        },
        indexes = {
                @Index(name = "ix_ipsnap_landlord", columnList = "landlord_id"),
                @Index(name = "ix_ipsnap_bank_account", columnList = "bank_account_id"),
                @Index(name = "ix_ipsnap_qr_image", columnList = "qr_image_id")
        })
@Getter
@Setter
public class InvoicePaymentSnapshot {

    /* Định danh bản ghi trong bảng «invoice_payment_snapshots». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu hóa đơn trong cột «invoice_id». Cột được khai báo không nhận NULL. */
    @Column(name = "invoice_id", nullable = false, updatable = false)
    private Long invoiceId;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false, updatable = false)
    private Integer landlordId;

    /* Lưu ngân hàng · tài khoản trong cột «bank_account_id». */
    @Column(name = "bank_account_id", updatable = false)
    private Long bankAccountId;

    /* Lưu giá trị «setupMethod» trong cột «setup_method». */
    @Enumerated(EnumType.STRING)
    @Column(name = "setup_method", length = 24, updatable = false)
    private SetupMethod setupMethod = SetupMethod.MANUAL_ACCOUNT;

    /* Lưu ngân hàng trong cột «bank_bin». */
    @Column(name = "bank_bin", length = 10, updatable = false)
    private String bankBin;

    /* Lưu ngân hàng trong cột «bank_code». */
    @Column(name = "bank_code", length = 20, updatable = false)
    private String bankCode;

    /* Lưu ngân hàng trong cột «bank_name». */
    @Column(name = "bank_name", length = 200, updatable = false)
    private String bankName;

    /* Lưu ngân hàng trong cột «bank_short_name». */
    @Column(name = "bank_short_name", length = 80, updatable = false)
    private String bankShortName;

    /* Lưu ngân hàng trong cột «bank_logo_url». */
    @Column(name = "bank_logo_url", length = 500, updatable = false)
    private String bankLogoUrl;

    /* Lưu tài khoản trong cột «account_number». */
    @Column(name = "account_number", length = 32, updatable = false)
    private String accountNumber;

    /* Lưu tài khoản trong cột «account_holder». */
    @Column(name = "account_holder", length = 150, updatable = false)
    private String accountHolder;

    /* Lưu mã QR trong cột «qr_image_id». */
    @Column(name = "qr_image_id", length = 64, updatable = false)
    private String qrImageId;

    /* Lưu mã QR trong cột «qr_image_url». */
    @Column(name = "qr_image_url", length = 500, updatable = false)
    private String qrImageUrl;

    /* Lưu thanh toán trong cột «payment_code». Cột được khai báo không nhận NULL. */
    @Column(name = "payment_code", nullable = false, length = 40, updatable = false)
    private String paymentCode;

    /* Lưu hóa đơn · loại trong cột «invoice_type». */
    @Column(name = "invoice_type", length = 32, updatable = false)
    private String invoiceType;

    /* Lưu phòng trong cột «room_identifier». */
    @Column(name = "room_identifier", length = 64, updatable = false)
    private String roomIdentifier;

    /* Lưu hóa đơn và công nợ trong cột «billing_period». */
    @Column(name = "billing_period", length = 64, updatable = false)
    private String billingPeriod;

    /* Lưu giá trị «transferContent» trong cột «transfer_content». */
    @Column(name = "transfer_content", length = 64, updatable = false)
    private String transferContent;

    /* Lưu giá trị «currency» trong cột «currency». Cột được khai báo không nhận NULL. */
    @Column(name = "currency", nullable = false, length = 8, updatable = false)
    private String currency = "VND";

    /* Lưu hóa đơn trong cột «original_invoice_amount». Cột được khai báo không nhận NULL. */
    @Column(name = "original_invoice_amount", nullable = false, precision = 20, scale = 0, updatable = false)
    private BigDecimal originalInvoiceAmount;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /*
     * Xử lý «effectiveSetupMethod» trong phạm vi hóa đơn · thanh toán.
     * Trả về «SetupMethod».
     */
    public SetupMethod effectiveSetupMethod() {
        return this.setupMethod != null ? this.setupMethod : SetupMethod.MANUAL_ACCOUNT;
    }
}
