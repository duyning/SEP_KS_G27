/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «InvoicePaymentSetting» tới bảng «invoice_payment_settings».
 * Được tham chiếu từ «InvoicePaymentSettingRepository.java», «InvoicePaymentService.java», «InvoicePaymentSettingsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentSetting», «AllowedPaymentMethods», «allowsBankTransfer», «allowsCash», «effectiveShowQr», «effectiveShowBankInformation», «effectiveShowTransferContent».
 * InvoicePaymentSetting.java · F01525 · docs/modules/M02.md. Bảng liên quan gồm invoice_payment_settings.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/*
 * Biểu diễn bản ghi hóa đơn · thanh toán được JPA ánh xạ tới bảng «invoice_payment_settings».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "invoice_payment_settings",
        uniqueConstraints = @UniqueConstraint(name = "uk_invoice_payment_settings_landlord", columnNames = {"landlord_id"}))
@Getter
@Setter
public class InvoicePaymentSetting {

    /* Tập giá trị được dùng cho thanh toán trong các phép so sánh hoặc chuyển trạng thái. */
    /* AllowedPaymentMethods · BOTH — nhận tiền mặt hoặc chuyển khoản · BANK_TRANSFER — chuyển khoản ngân hàng · CASH — tiền mặt. */
    public enum AllowedPaymentMethods { BOTH, BANK_TRANSFER, CASH }

    /* Lưu giá trị «DEFAULT_INSTRUCTION» trong cột «default_instruction». */
    public static final String DEFAULT_INSTRUCTION =
            "Quét mã VietQR bằng ứng dụng ngân hàng hoặc chuyển khoản đúng số tài khoản, số tiền và nội dung chuyển khoản bên dưới. Sau khi chuyển khoản, bấm \"Tôi đã chuyển khoản\" để chủ trọ kiểm tra và xác nhận.";
    /* Lưu giá trị «DEFAULT_NOTE» trong cột «default_note». */
    public static final String DEFAULT_NOTE =
            "Tiền thanh toán được chuyển trực tiếp vào tài khoản của chủ trọ. Vui lòng kiểm tra kỹ số tiền còn phải thu trước khi xác nhận chuyển khoản.";

    /* Định danh bản ghi trong bảng «invoice_payment_settings». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    /* Lưu mã QR trong cột «show_qr». Cột được khai báo không nhận NULL. */
    @Column(name = "show_qr", nullable = false)
    private boolean showQr = true;

    /* Lưu ngân hàng trong cột «show_bank_information». Cột được khai báo không nhận NULL. */
    @Column(name = "show_bank_information", nullable = false)
    private boolean showBankInformation = true;

    /* Lưu giá trị «showTransferContent» trong cột «show_transfer_content». Cột được khai báo không nhận NULL. */
    @Column(name = "show_transfer_content", nullable = false)
    private boolean showTransferContent = true;

    /* Lưu thanh toán trong cột «payment_instruction». */
    @Column(name = "payment_instruction", length = 500)
    private String paymentInstruction = DEFAULT_INSTRUCTION;

    /* Lưu thanh toán trong cột «payment_note». */
    @Column(name = "payment_note", length = 500)
    private String paymentNote = DEFAULT_NOTE;

    /* Lưu thanh toán trong cột «allowed_payment_methods». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "allowed_payment_methods", nullable = false, length = 24)
    private AllowedPaymentMethods allowedPaymentMethods = AllowedPaymentMethods.BOTH;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /*
     * Xử lý «allowsBankTransfer» trong phạm vi ngân hàng.
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «InvoicePaymentSetting.effectiveShowQr», «InvoicePaymentSetting.effectiveShowBankInformation», «InvoicePaymentSetting.effectiveShowTransferContent».
     */
    public boolean allowsBankTransfer() {
        return allowedPaymentMethods == AllowedPaymentMethods.BOTH
                || allowedPaymentMethods == AllowedPaymentMethods.BANK_TRANSFER;
    }

    /*
     * Xử lý «allowsCash» trong phạm vi hóa đơn · thanh toán.
     * Trả về «boolean».
     */
    public boolean allowsCash() {
        return allowedPaymentMethods == AllowedPaymentMethods.BOTH
                || allowedPaymentMethods == AllowedPaymentMethods.CASH;
    }

    /*
     * Thao tác chính đi qua «allowsBankTransfer».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «InvoicePaymentSetting.effectiveShowBankInformation», «InvoicePaymentSetting.effectiveShowTransferContent».
     */
    public boolean effectiveShowQr() {
        return allowsBankTransfer() && showQr;
    }

    /*
     * Thao tác chính đi qua «allowsBankTransfer», «effectiveShowQr».
     * Trả về «boolean».
     */
    public boolean effectiveShowBankInformation() {
        return allowsBankTransfer() && (effectiveShowQr() || showBankInformation);
    }

    /*
     * Thao tác chính đi qua «allowsBankTransfer», «effectiveShowQr».
     * Trả về «boolean».
     */
    public boolean effectiveShowTransferContent() {
        return allowsBankTransfer() && (effectiveShowQr() || showTransferContent);
    }
}
