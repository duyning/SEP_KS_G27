/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «RoomBillPayment» tới bảng «room_bill_payments».
 * Được tham chiếu từ «RoomBillingRequest.java», «RoomBillPaymentRepository.java», «RoomBillingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillPayment», «Method», «Source», «effectivePaymentSource».
 * RoomBillPayment.java · F01560 · docs/modules/M02.md. Bảng liên quan gồm room_bill_payments.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Instant;

/*
 * Biểu diễn bản ghi phòng · hóa đơn · thanh toán được JPA ánh xạ tới bảng «room_bill_payments».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "room_bill_payments", uniqueConstraints = @UniqueConstraint(name = "uk_room_bill_payment_request",
        columnNames = {"bill_id", "request_key"}))
@Getter
@Setter
public class RoomBillPayment {
    /* Tập giá trị được dùng cho «Method» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Method · CASH — tiền mặt · TRANSFER — chuyển khoản · OTHER — nhóm khác. */
    public enum Method { CASH, TRANSFER, OTHER }
    /* Tập giá trị được dùng cho «Source» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Source · MANUAL_HOST — chủ trọ ghi nhận trực tiếp · TENANT_SUBMISSION — từ yêu cầu do người thuê gửi · SEPAY_TRANSFER — đối soát chuyển khoản SePay. */
    public enum Source { MANUAL_HOST, TENANT_SUBMISSION, SEPAY_TRANSFER }

    /* Định danh bản ghi trong bảng «room_bill_payments». */
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    /* Lưu hóa đơn trong cột «bill_id». Cột được khai báo không nhận NULL. */
    @Column(name = "bill_id", nullable = false)
    private Long billId;
    /* Lưu thanh toán trong cột «payment_submission_id». */
    @Column(name = "payment_submission_id")
    private Long paymentSubmissionId;
    /* Lưu giá trị «requestKey» trong cột «request_key». Cột được khai báo không nhận NULL. */
    @Column(name = "request_key", nullable = false, length = 36)
    private String requestKey;
    /* Lưu số tiền trong cột «amount». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;
    /* Lưu giá trị «paidOn» trong cột «paid_on». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private LocalDate paidOn;
    /* Lưu giá trị «method» trong cột «method». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Method method;
    /* Lưu thanh toán trong cột «payment_source». */
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_source", length = 24)
    private Source paymentSource = Source.MANUAL_HOST;
    /* Lưu giá trị «confirmedBy» trong cột «confirmed_by». */
    @Column(name = "confirmed_by")
    private Integer confirmedBy;
    /* Lưu giá trị «confirmedAt» trong cột «confirmed_at». */
    @Column(name = "confirmed_at")
    private Instant confirmedAt;
    /* Lưu giá trị «note» trong cột «note». */
    @Column(length = 400)
    private String note;
    /* Lưu giá trị «recordedAt» trong cột «recorded_at». Cột được khai báo không nhận NULL. */
    @Column(nullable = false)
    private Instant recordedAt;

    /*
     * Xử lý «effectivePaymentSource» trong phạm vi thanh toán.
     * Trả về «Source».
     */
    public Source effectivePaymentSource() {
        return this.paymentSource != null ? this.paymentSource : Source.MANUAL_HOST;
    }
}
