/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «RoomBillPaymentProof» tới bảng «room_bill_payment_proofs».
 * Được tham chiếu từ «RoomBillPaymentProofRepository.java», «RoomBillingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillPaymentProof», «Status», «submissionStatusLabel».
 * RoomBillPaymentProof.java · F01561 · docs/modules/M02.md. Bảng liên quan gồm room_bill_payment_proofs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/*
 * Biểu diễn bản ghi phòng · hóa đơn · thanh toán được JPA ánh xạ tới bảng «room_bill_payment_proofs».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
/**
 * Tenant payment confirmation submission ("Tôi đã thanh toán").
 * Remains PENDING until landlord manually reviews and CONFIRMS (APPROVED) or REJECTS it.
 */
@Entity
@Table(name = "room_bill_payment_proofs",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_bill_proof_idempotency", columnNames = {"bill_id", "idempotency_key"})
        },
        indexes = {
                @Index(name = "ix_bill_proof_bill", columnList = "bill_id,created_at"),
                @Index(name = "ix_bill_proof_tenant", columnList = "tenant_user_id,bill_id"),
                @Index(name = "ix_bill_proof_status_created", columnList = "status,created_at")
        })
@Getter
@Setter
public class RoomBillPaymentProof {
    /* Tập giá trị được dùng cho «Status» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Status · PENDING — chờ xử lý · APPROVED — đã duyệt · REJECTED — đã từ chối. */
    public enum Status { PENDING, APPROVED, REJECTED }

    /* Định danh bản ghi trong bảng «room_bill_payment_proofs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu hóa đơn trong cột «bill_id». Cột được khai báo không nhận NULL. */
    @Column(name = "bill_id", nullable = false)
    private Long billId;

    /* Lưu người thuê · tài khoản trong cột «tenant_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "tenant_user_id", nullable = false)
    private Integer tenantUserId;

    /* Lưu số tiền trong cột «amount». Cột được khai báo không nhận NULL. */
    @Column(name = "amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;

    /* Lưu giá trị «paidOn» trong cột «paid_on». Cột được khai báo không nhận NULL. */
    @Column(name = "paid_on", nullable = false)
    private LocalDate paidOn;

    /* Lưu thanh toán trong cột «reported_payment_at». */
    @Column(name = "reported_payment_at")
    private Instant reportedPaymentAt;

    /* Lưu giá trị «note» trong cột «note». */
    @Column(name = "note", length = 400)
    private String note;

    /* Lưu giá trị «proofImageData» trong cột «proof_image_data». */
    @Column(name = "proof_image_data", columnDefinition = "MEDIUMTEXT")
    private String proofImageData;

    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private Status status = Status.PENDING;

    /* Lưu giá trị «reviewedBy» trong cột «reviewed_by». */
    @Column(name = "reviewed_by")
    private Integer reviewedBy;

    /* Lưu giá trị «reviewNote» trong cột «review_note». */
    @Column(name = "review_note", length = 400)
    private String reviewNote;

    /* Lưu giá trị «reviewedAt» trong cột «reviewed_at». */
    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    /* Lưu giá trị «confirmedAmount» trong cột «confirmed_amount». */
    @Column(name = "confirmed_amount", precision = 20, scale = 0)
    private BigDecimal confirmedAmount;

    /* Lưu thanh toán trong cột «payment_transaction_id». */
    @Column(name = "payment_transaction_id")
    private Long paymentTransactionId;

    /* Lưu giá trị «idempotencyKey» trong cột «idempotency_key». */
    @Column(name = "idempotency_key", length = 64)
    private String idempotencyKey;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    /*
     * Xử lý «submissionStatusLabel» trong phạm vi phòng · hóa đơn · thanh toán.
     * Trả về «String».
     */
    public String submissionStatusLabel() {
        return switch (this.status) {
            case PENDING -> "PENDING";
            case APPROVED -> "CONFIRMED";
            case REJECTED -> "REJECTED";
        };
    }
}
