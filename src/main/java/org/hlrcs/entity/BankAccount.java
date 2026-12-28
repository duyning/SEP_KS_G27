/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «BankAccount» tới bảng «bank_accounts».
 * Được tham chiếu từ «InvoicePaymentSnapshot.java», «BankAccountRepository.java», «BillingTestDataService.java», «BankAccountService.java», «BillingEmailService.java», «InvoicePaymentSnapshotService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankAccount», «Status», «SetupMethod», «effectiveSetupMethod», «isUploadedQr», «isSepaySupported», «syncDefaultGuard».
 * BankAccount.java · F01497 · docs/modules/M02.md. Bảng liên quan gồm bank_accounts.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/*
 * Biểu diễn bản ghi ngân hàng · tài khoản được JPA ánh xạ tới bảng «bank_accounts».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
/**
 * Multi-tenant landlord receiving payment account.
 * Supports MANUAL_ACCOUNT (bank info entered directly for transfer & offline VietQR)
 * and UPLOADED_QR (landlord-uploaded QR image with optional bank info).
 * NestHub does NOT connect to banking APIs or verify bank accounts.
 */
@Entity
@Table(name = "bank_accounts",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_bank_accounts_landlord_bin_number", columnNames = {"landlord_id", "bank_bin", "account_number"}),
                @UniqueConstraint(name = "uk_bank_accounts_single_default", columnNames = {"landlord_id", "default_guard"})
        },
        indexes = {
                @Index(name = "ix_bank_accounts_landlord_status", columnList = "landlord_id,status"),
                @Index(name = "ix_bank_accounts_qr_image", columnList = "qr_image_id")
        })
@Getter
@Setter
public class BankAccount {

    /* Tập giá trị được dùng cho «Status» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Status · ACTIVE — đang hoạt động · INACTIVE — ngưng hoạt động. */
    public enum Status { ACTIVE, INACTIVE }

    /* Tập giá trị được dùng cho «SetupMethod» trong các phép so sánh hoặc chuyển trạng thái. */
    /* SetupMethod · MANUAL_ACCOUNT — nhập thông tin tài khoản · UPLOADED_QR — dùng ảnh mã nhận tiền. */
    public enum SetupMethod { MANUAL_ACCOUNT, UPLOADED_QR }

    /* Định danh bản ghi trong bảng «bank_accounts». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    /* Lưu giá trị «setupMethod» trong cột «setup_method». */
    @Enumerated(EnumType.STRING)
    @Column(name = "setup_method", length = 24)
    private SetupMethod setupMethod = SetupMethod.MANUAL_ACCOUNT;

    /* Lưu ngân hàng trong cột «bank_bin». */
    @Column(name = "bank_bin", length = 10)
    private String bankBin;

    /* Lưu ngân hàng trong cột «bank_code». */
    @Column(name = "bank_code", length = 32)
    private String bankCode;

    /* Lưu ngân hàng trong cột «bank_name». */
    @Column(name = "bank_name", length = 200)
    private String bankName;

    /* Lưu tài khoản trong cột «account_number». */
    @Column(name = "account_number", length = 32)
    private String accountNumber;

    /* Lưu tài khoản trong cột «account_holder». */
    @Column(name = "account_holder", length = 150)
    private String accountHolder;

    /* Lưu giá trị «nickname» trong cột «nickname». */
    @Column(name = "nickname", length = 100)
    private String nickname;

    /* Lưu mã QR trong cột «qr_image_id». */
    @Column(name = "qr_image_id", length = 64)
    private String qrImageId;

    /* Lưu mã QR trong cột «qr_image_url». */
    @Column(name = "qr_image_url", length = 500)
    private String qrImageUrl;

    /* Lưu tài khoản trong cột «is_default». Cột được khai báo không nhận NULL. */
    @Column(name = "is_default", nullable = false)
    private boolean defaultAccount = false;

    /**
     * Enforces at most one active default account per landlord via UNIQUE(landlord_id, default_guard):
     * set to 1 when defaultAccount is true and status is ACTIVE; NULL otherwise (MySQL & H2 allow multiple NULLs).
     */
    /* Lưu giá trị «defaultGuard» trong cột «default_guard». */
    @Column(name = "default_guard")
    private Integer defaultGuard;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private Status status = Status.ACTIVE;

    /**
     * SePay Personal v2 bank account UUID when this account is matched with the landlord's
     * linked SePay Personal connection for automated multi-account reconciliation.
     */
    /* Lưu SePay · tài khoản trong cột «sepay_account_id». */
    @Column(name = "sepay_account_id", length = 36)
    private String sepayAccountId;

    /* Lưu SePay trong cột «sepay_cursor». */
    @Column(name = "sepay_cursor", length = 36)
    private String sepayCursor;

    /* Lưu SePay trong cột «sepay_poll_from». */
    @Column(name = "sepay_poll_from")
    private Instant sepayPollFrom;

    /* Lưu SePay trong cột «sepay_last_synced_at». */
    @Column(name = "sepay_last_synced_at")
    private Instant sepayLastSyncedAt;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /*
     * Xử lý «effectiveSetupMethod» trong phạm vi ngân hàng · tài khoản.
     * Trả về «SetupMethod».
     * Điểm gọi trong mã gồm «BankAccount.isUploadedQr».
     */
    public SetupMethod effectiveSetupMethod() {
        return this.setupMethod != null ? this.setupMethod : SetupMethod.MANUAL_ACCOUNT;
    }

    /*
     * Thao tác chính đi qua «effectiveSetupMethod».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BankAccount.isSepaySupported».
     */
    public boolean isUploadedQr() {
        return effectiveSetupMethod() == SetupMethod.UPLOADED_QR;
    }

    /*
     * Thao tác chính đi qua «isUploadedQr», «this.sepayAccountId.isBlank».
     * Trả về «boolean».
     */
    public boolean isSepaySupported() {
        return !isUploadedQr() && this.sepayAccountId != null && !this.sepayAccountId.isBlank();
    }

    /* Đồng bộ hoặc cập nhật «syncDefaultGuard» trong phạm vi ngân hàng · tài khoản. */
    public void syncDefaultGuard() {
        if (this.defaultAccount && this.status == Status.ACTIVE) {
            this.defaultGuard = 1;
        } else {
            this.defaultAccount = false;
            this.defaultGuard = null;
        }
    }

    /*
     * Kiểm tra điều kiện «isActive» trong phạm vi ngân hàng · tài khoản.
     * Trả về «boolean».
     */
    public boolean isActive() {
        return this.status == Status.ACTIVE;
    }

    /*
     * Thao tác chính đi qua «accountNumber.isBlank», «accountNumber.trim», «clean.length», «clean.substring».
     * Đầu vào gồm «accountNumber» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(accountNumber == null || accountNumber.isBlank()) → trả về sớm», «(clean.length() <= 4) → trả về sớm», «(clean.length() <= 7) → trả về sớm».
     * Điểm gọi trong mã gồm «InvoicePaymentSnapshotService.createSnapshotIfAbsent», «SepayBillingAccountBridge.upsertSepayBankAccount», «SepayLinkService.summary».
     */
    public static String maskAccountNumber(String accountNumber) {
        if (accountNumber == null || accountNumber.isBlank()) return "—";
        String clean = accountNumber.trim();
        if (clean.length() <= 4) {
            return "••••" + clean;
        }
        if (clean.length() <= 7) {
            return "••••" + clean.substring(clean.length() - 4);
        }
        return clean.substring(0, 2) + "••••" + clean.substring(clean.length() - 4);
    }
}
