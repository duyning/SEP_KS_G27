/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «DepositLog» tới bảng «deposit_logs».
 * Được tham chiếu từ «DepositLogRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DepositLog».
 * DepositLog.java · F01511 · docs/modules/M02.md. Bảng liên quan gồm deposit_logs.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
/* Biểu diễn bản ghi đặt cọc được JPA ánh xạ tới bảng «deposit_logs». */
@Entity @Table(name="deposit_logs",indexes={@Index(name="ix_deposit_owner",columnList="ownerId,createdAt"),@Index(name="ix_deposit_email_queue",columnList="cashRejectionEmailStatus,nextEmailAttemptAt"),@Index(name="ix_deposit_expiry_due",columnList="status,expiresAt,id")}) @Getter @Setter @NoArgsConstructor
@org.hibernate.annotations.DynamicUpdate
public class DepositLog {
 /* Định danh bản ghi trong bảng «deposit_logs». */
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 /* Lưu giá trị «orderCode» trong cột «order_code». Cột được khai báo không nhận NULL. */
 @Column(unique=true,nullable=false,length=40) private String orderCode;
 /* Lưu phòng trong cột «active_room_id». */
 @Column(unique=true) private Integer activeRoomId;
 /* Lưu giá trị «houseId» trong cột «house_id». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private Integer houseId;
 /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private Integer roomId;
 /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
 @Column(nullable=false) private Integer ownerId;
 /* Lưu người thuê trong cột «tenant_name». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=120) private String tenantName;
 /* Lưu người thuê · điện thoại trong cột «tenant_phone». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=20) private String tenantPhone;
 // Nullable for deposits created before email collection was introduced.
 /* Lưu người thuê · email trong cột «tenant_email». */
 @Column(length=254) private String tenantEmail;
 /* Lưu giá trị «cancellationReason» trong cột «cancellation_reason». */
 @Column(length=30) private String cancellationReason;
 /* Lưu giá trị «cancelledBy» trong cột «cancelled_by». */
 private Integer cancelledBy;
 /* Lưu giá trị «cancelledAt» trong cột «cancelled_at». */
 private Instant cancelledAt;
 /* Lưu email trong cột «cash_rejection_email_status». */
 @Column(length=20) private String cashRejectionEmailStatus;
 /* Lưu email trong cột «cash_rejection_email_attempts». */
 private Integer cashRejectionEmailAttempts;
 /* Lưu email trong cột «next_email_attempt_at». */
 private Instant nextEmailAttemptAt;
 /* Lưu email trong cột «email_sent_at». */
 private Instant emailSentAt;
 /* Lưu thông báo · email trong cột «notification_email_key». */
 @Column(length=160) private String notificationEmailKey;
 /* Lưu thông báo · email trong cột «notification_email_status». */
 @Column(length=20) private String notificationEmailStatus;
 /* Lưu số tiền trong cột «amount». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,precision=14,scale=0) private BigDecimal amount;
 @Column(precision=14,scale=0) private BigDecimal cashAmount;
 private Instant cashConfirmedAt;

 public BigDecimal transferAmount() {
  return switch (paymentMethod) {
   case "SEPAY_TRANSFER" -> amount;
   case "MIXED" -> cashAmount == null ? null : amount.subtract(cashAmount);
   default -> null;
  };
 }
 @Column(nullable=false,length=30) private String paymentMethod;
 /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
 @Column(nullable=false,length=30) private String status;
 /* Lưu ngân hàng trong cột «bank_ref_code». */
 @Column(unique=true,length=100) private String bankRefCode;
 /* Lưu ngân hàng · tài khoản trong cột «bank_account_id». */
 private Long bankAccountId;
 /* Lưu tài khoản trong cột «account_number». */
 @Column(length=100) private String accountNumber;
 /* Lưu ngân hàng trong cột «bank_code». */
 private String bankCode;
 /* Lưu giá trị «receiptHash» trong cột «receipt_hash». Cột được khai báo không nhận NULL. */
 @Column(length=64,nullable=false) private String receiptHash;
 /* Lưu giá trị «confirmedBy» trong cột «confirmed_by». */
 private Integer confirmedBy;
 /* Lưu thời điểm tạo trong cột «created_at». */
 private Instant createdAt;
 /* Lưu giá trị «confirmedAt» trong cột «confirmed_at». */
 private Instant confirmedAt;
 /* Lưu giá trị «expiresAt» trong cột «expires_at». */
 private Instant expiresAt;
 /* Lưu đợt thuê trong cột «initial_tenancy_id». */
 private Long initialTenancyId;
}
