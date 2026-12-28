/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «DepositTransactionLog» tới bảng «deposit_transaction_logs».
 * Điểm đọc đầu tiên gồm «DepositTransactionLog».
 * DepositTransactionLog.java · F01512 · docs/modules/M02.md. Bảng liên quan gồm deposit_transaction_logs.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.math.BigDecimal;
/* Biểu diễn bản ghi đặt cọc được JPA ánh xạ tới bảng «deposit_transaction_logs». */
@Entity @Table(name="deposit_transaction_logs") @Getter @Setter @NoArgsConstructor
public class DepositTransactionLog {
 /* Định danh bản ghi trong bảng «deposit_transaction_logs». */
 @Id @Column(length=100) private String reference;
 /* Lưu chủ sở hữu trong cột «owner_id». */
 private Integer ownerId;
 /* Lưu giá trị «orderCode» trong cột «order_code». */
 private String orderCode;
 /* Lưu tài khoản trong cột «account_number». */
 private String accountNumber;
 /* Lưu số tiền trong cột «amount». */
 @Column(precision=20,scale=2) private BigDecimal amount;
 /* Lưu giá trị «outcome» trong cột «outcome». */
 private String outcome;
 /* Lưu giá trị «receivedAt» trong cột «received_at». */
 private Instant receivedAt;
}
