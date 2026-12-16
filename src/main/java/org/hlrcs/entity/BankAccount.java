package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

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

    public enum Status { ACTIVE, INACTIVE }

    public enum SetupMethod { MANUAL_ACCOUNT, UPLOADED_QR }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    @Enumerated(EnumType.STRING)
    @Column(name = "setup_method", length = 24)
    private SetupMethod setupMethod = SetupMethod.MANUAL_ACCOUNT;

    @Column(name = "bank_bin", length = 10)
    private String bankBin;

    @Column(name = "bank_code", length = 32)
    private String bankCode;

    @Column(name = "bank_name", length = 200)
    private String bankName;

    @Column(name = "account_number", length = 32)
    private String accountNumber;

    @Column(name = "account_holder", length = 150)
    private String accountHolder;

    @Column(name = "nickname", length = 100)
    private String nickname;

    @Column(name = "qr_image_id", length = 64)
    private String qrImageId;

    @Column(name = "qr_image_url", length = 500)
    private String qrImageUrl;

    @Column(name = "is_default", nullable = false)
    private boolean defaultAccount = false;

    /**
     * Enforces at most one active default account per landlord via UNIQUE(landlord_id, default_guard):
     * set to 1 when defaultAccount is true and status is ACTIVE; NULL otherwise (MySQL & H2 allow multiple NULLs).
     */
    @Column(name = "default_guard")
    private Integer defaultGuard;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private Status status = Status.ACTIVE;

    /**
     * SePay Personal v2 bank account UUID when this account is matched with the landlord's
     * linked SePay Personal connection for automated multi-account reconciliation.
     */
    @Column(name = "sepay_account_id", length = 36)
    private String sepayAccountId;

    @Column(name = "sepay_cursor", length = 36)
    private String sepayCursor;

    @Column(name = "sepay_poll_from")
    private Instant sepayPollFrom;

    @Column(name = "sepay_last_synced_at")
    private Instant sepayLastSyncedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public SetupMethod effectiveSetupMethod() {
        return this.setupMethod != null ? this.setupMethod : SetupMethod.MANUAL_ACCOUNT;
    }

    public boolean isUploadedQr() {
        return effectiveSetupMethod() == SetupMethod.UPLOADED_QR;
    }

    public boolean isSepaySupported() {
        return !isUploadedQr() && this.sepayAccountId != null && !this.sepayAccountId.isBlank();
    }

    public void syncDefaultGuard() {
        if (this.defaultAccount && this.status == Status.ACTIVE) {
            this.defaultGuard = 1;
        } else {
            this.defaultAccount = false;
            this.defaultGuard = null;
        }
    }

    public boolean isActive() {
        return this.status == Status.ACTIVE;
    }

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
