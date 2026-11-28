package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "invoice_payment_settings",
        uniqueConstraints = @UniqueConstraint(name = "uk_invoice_payment_settings_landlord", columnNames = {"landlord_id"}))
@Getter
@Setter
public class InvoicePaymentSetting {

    public enum AllowedPaymentMethods { BOTH, BANK_TRANSFER, CASH }

    public static final String DEFAULT_INSTRUCTION =
            "Quét mã VietQR bằng ứng dụng ngân hàng hoặc chuyển khoản đúng số tài khoản, số tiền và nội dung chuyển khoản bên dưới. Sau khi chuyển khoản, bấm \"Tôi đã chuyển khoản\" để chủ trọ kiểm tra và xác nhận.";
    public static final String DEFAULT_NOTE =
            "Tiền thanh toán được chuyển trực tiếp vào tài khoản của chủ trọ. Vui lòng kiểm tra kỹ số tiền còn phải thu trước khi xác nhận chuyển khoản.";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    @Column(name = "show_qr", nullable = false)
    private boolean showQr = true;

    @Column(name = "show_bank_information", nullable = false)
    private boolean showBankInformation = true;

    @Column(name = "show_transfer_content", nullable = false)
    private boolean showTransferContent = true;

    @Column(name = "payment_instruction", length = 500)
    private String paymentInstruction = DEFAULT_INSTRUCTION;

    @Column(name = "payment_note", length = 500)
    private String paymentNote = DEFAULT_NOTE;

    @Enumerated(EnumType.STRING)
    @Column(name = "allowed_payment_methods", nullable = false, length = 24)
    private AllowedPaymentMethods allowedPaymentMethods = AllowedPaymentMethods.BOTH;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public boolean allowsBankTransfer() {
        return allowedPaymentMethods == AllowedPaymentMethods.BOTH
                || allowedPaymentMethods == AllowedPaymentMethods.BANK_TRANSFER;
    }

    public boolean allowsCash() {
        return allowedPaymentMethods == AllowedPaymentMethods.BOTH
                || allowedPaymentMethods == AllowedPaymentMethods.CASH;
    }

    public boolean effectiveShowQr() {
        return allowsBankTransfer() && showQr;
    }

    public boolean effectiveShowBankInformation() {
        return allowsBankTransfer() && (effectiveShowQr() || showBankInformation);
    }

    public boolean effectiveShowTransferContent() {
        return allowsBankTransfer() && (effectiveShowQr() || showTransferContent);
    }
}
