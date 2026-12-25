/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «BankReconciliationTransaction» tới bảng «bank_reconciliation_transactions».
 * Được tham chiếu từ «BankReconciliationTransactionRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankReconciliationTransaction», «Status».
 * BankReconciliationTransaction.java · F01498 · docs/modules/M02.md. Bảng liên quan gồm bank_reconciliation_transactions.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/*
 * Biểu diễn bản ghi ngân hàng · đối soát được JPA ánh xạ tới bảng «bank_reconciliation_transactions».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "bank_reconciliation_transactions",
        uniqueConstraints = @UniqueConstraint(name = "uk_bank_recon_tx", columnNames = {"property_id", "external_tx_id"}),
        indexes = {
                @Index(name = "ix_bank_recon_prop_status", columnList = "property_id,status,received_at"),
                @Index(name = "ix_bank_recon_bill", columnList = "bill_id")
        })
@Getter
@Setter
public class BankReconciliationTransaction {
    /* Tập giá trị được dùng cho «Status» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Status · MATCHED — đã đối chiếu khớp · OVERPAID — có khoản vượt dư nợ · UNMATCHED — chưa gắn được với phiếu · IGNORED — bỏ qua giao dịch. */
    public enum Status { MATCHED, OVERPAID, UNMATCHED, IGNORED }

    /* Định danh bản ghi trong bảng «bank_reconciliation_transactions». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu nhà trọ trong cột «property_id». Cột được khai báo không nhận NULL. */
    @Column(name = "property_id", nullable = false)
    private Integer propertyId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu hóa đơn trong cột «bill_id». */
    @Column(name = "bill_id")
    private Long billId;

    /* Lưu giá trị «externalTxId» trong cột «external_tx_id». Cột được khai báo không nhận NULL. */
    @Column(name = "external_tx_id", nullable = false, length = 120)
    private String externalTxId;

    /* Lưu giá trị «provider» trong cột «provider». */
    @Column(name = "provider", length = 40)
    private String provider;

    /* Lưu tài khoản trong cột «account_number». */
    @Column(name = "account_number", length = 50)
    private String accountNumber;

    /* Lưu số tiền trong cột «amount». Cột được khai báo không nhận NULL. */
    @Column(name = "amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;

    /* Lưu giá trị «appliedAmount» trong cột «applied_amount». Cột được khai báo không nhận NULL. */
    @Column(name = "applied_amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal appliedAmount = BigDecimal.ZERO;

    /* Lưu giá trị «overpaymentAmount» trong cột «overpayment_amount». Cột được khai báo không nhận NULL. */
    @Column(name = "overpayment_amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal overpaymentAmount = BigDecimal.ZERO;

    /* Lưu giá trị «transferContent» trong cột «transfer_content». */
    @Column(name = "transfer_content", length = 500)
    private String transferContent;

    /* Lưu thanh toán trong cột «matched_payment_code». */
    @Column(name = "matched_payment_code", length = 60)
    private String matchedPaymentCode;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private Status status;

    /* Lưu giá trị «transactionDate» trong cột «transaction_date». Cột được khai báo không nhận NULL. */
    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    /* Lưu giá trị «receivedAt» trong cột «received_at». Cột được khai báo không nhận NULL. */
    @Column(name = "received_at", nullable = false)
    private Instant receivedAt;
}
