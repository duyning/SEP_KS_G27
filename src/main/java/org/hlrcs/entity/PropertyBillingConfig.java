/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «PropertyBillingConfig» tới bảng «property_billing_configs».
 * Được tham chiếu từ «PropertyBillingConfigRepository.java», «BillingNotificationService.java», «InvoiceTransferContentService.java», «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyBillingConfig», «ReconciliationMode», «ReconciliationStatus», «isBankConfigured», «effectiveTransferPrefix».
 * PropertyBillingConfig.java · F01538 · docs/modules/M02.md. Bảng liên quan gồm property_billing_configs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/*
 * Biểu diễn bản ghi nhà trọ · hóa đơn và công nợ được JPA ánh xạ tới bảng «property_billing_configs».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "property_billing_configs",
        uniqueConstraints = @UniqueConstraint(name = "uk_property_billing_config", columnNames = {"property_id"}))
@Getter
@Setter
public class PropertyBillingConfig {
    /* Tập giá trị được dùng cho đối soát trong các phép so sánh hoặc chuyển trạng thái. */
    /* ReconciliationMode · MANUAL — đối soát thủ công · WEBHOOK — nhận thông báo giao dịch từ bên ngoài. */
    public enum ReconciliationMode { MANUAL, WEBHOOK }
    /* Tập giá trị được dùng cho đối soát trong các phép so sánh hoặc chuyển trạng thái. */
    /* ReconciliationStatus · NOT_CONFIGURED — chưa cấu hình · DISCONNECTED — đã ngắt kết nối · CONNECTED — đã kết nối · ERROR — gặp lỗi kết nối. */
    public enum ReconciliationStatus { NOT_CONFIGURED, DISCONNECTED, CONNECTED, ERROR }

    /* Định danh bản ghi trong bảng «property_billing_configs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu ngân hàng trong cột «bank_code». */
    @Column(name = "bank_code", length = 20)
    private String bankCode;

    /* Lưu ngân hàng trong cột «bank_bin». */
    @Column(name = "bank_bin", length = 10)
    private String bankBin;

    /* Lưu ngân hàng trong cột «bank_name». */
    @Column(name = "bank_name", length = 120)
    private String bankName;

    /* Lưu tài khoản trong cột «account_number». */
    @Column(name = "account_number", length = 50)
    private String accountNumber;

    /* Lưu tài khoản trong cột «account_holder». */
    @Column(name = "account_holder", length = 150)
    private String accountHolder;

    /* Lưu giá trị «transferPrefix» trong cột «transfer_prefix». */
    @Column(name = "transfer_prefix", length = 16)
    private String transferPrefix = "NH";

    /* Lưu mã QR trong cột «require_qr_before_send». Cột được khai báo không nhận NULL. */
    @Column(name = "require_qr_before_send", nullable = false)
    private boolean requireQrBeforeSend = false;

    /* Lưu đối soát trong cột «reconciliation_mode». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "reconciliation_mode", nullable = false, length = 16)
    private ReconciliationMode reconciliationMode = ReconciliationMode.MANUAL;

    /* Lưu đối soát trong cột «reconciliation_provider». */
    @Column(name = "reconciliation_provider", length = 40)
    private String reconciliationProvider;

    /* Lưu đối soát trong cột «reconciliation_status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "reconciliation_status", nullable = false, length = 20)
    private ReconciliationStatus reconciliationStatus = ReconciliationStatus.NOT_CONFIGURED;

    /* Lưu webhook trong cột «webhook_secret_hash». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(name = "webhook_secret_hash", length = 128)
    private String webhookSecretHash;

    /* Lưu webhook trong cột «webhook_secret_hint». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(name = "webhook_secret_hint", length = 20)
    private String webhookSecretHint;

    /* Lưu webhook trong cột «last_webhook_at». */
    @Column(name = "last_webhook_at")
    private Instant lastWebhookAt;

    /* Lưu webhook trong cột «last_webhook_error». */
    @Column(name = "last_webhook_error", length = 400)
    private String lastWebhookError;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /*
     * Thao tác chính đi qua «bankBin.isBlank», «accountNumber.isBlank», «accountHolder.isBlank».
     * Trả về «boolean».
     */
    public boolean isBankConfigured() {
        return bankBin != null && !bankBin.isBlank()
                && accountNumber != null && !accountNumber.isBlank()
                && accountHolder != null && !accountHolder.isBlank();
    }

    /*
     * Thao tác chính đi qua «transferPrefix.isBlank», «transferPrefix.trim».
     * Trả về «String».
     */
    public String effectiveTransferPrefix() {
        return transferPrefix == null || transferPrefix.isBlank() ? "NH" : transferPrefix.trim().toUpperCase();
    }
}
