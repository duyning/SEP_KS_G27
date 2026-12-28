/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «DepositEmailDelivery» tới bảng «deposit_email_deliveries».
 * Được tham chiếu từ «DepositEmailDeliveryRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DepositEmailDelivery».
 * DepositEmailDelivery.java · F01510 · docs/modules/M02.md. Bảng liên quan gồm deposit_email_deliveries.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

/* Biểu diễn bản ghi đặt cọc · email được JPA ánh xạ tới bảng «deposit_email_deliveries». */
/** Private, immutable message snapshot; one delivery per deposit outcome/event. */
@Entity @Getter @Setter @NoArgsConstructor
@Table(name="deposit_email_deliveries",indexes={@Index(name="ix_deposit_mail_due",columnList="nextAttemptAt,id")})
public class DepositEmailDelivery {
    /* Định danh bản ghi trong bảng «deposit_email_deliveries». */
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    /* Lưu giá trị «eventKey» trong cột «event_key». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,unique=true,length=160) private String eventKey;
    /* Lưu đặt cọc trong cột «deposit_id». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private Long depositId;
    /* Lưu giá trị «kind» trong cột «kind». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=40) private String kind;
    /* Lưu giá trị «recipient» trong cột «recipient». */
    @Column(length=254) private String recipient;
    /* Lưu giá trị «subject» trong cột «subject». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=255) private String subject;
    /* Lưu nội dung gửi trong cột «body». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,columnDefinition="TEXT") private String body;
    /* Lưu trạng thái trong cột «status». Cột được khai báo không nhận NULL. */
    @Column(nullable=false,length=20) private String status;
    /* Lưu giá trị «attempts» trong cột «attempts». */
    private int attempts;
    /* Lưu giá trị «nextAttemptAt» trong cột «next_attempt_at». */
    private Instant nextAttemptAt;
    /* Lưu token trong cột «claim_token». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(length=36) private String claimToken;
    /* Lưu thời điểm tạo trong cột «created_at». */
    private Instant createdAt;
    /* Lưu giá trị «sentAt» trong cột «sent_at». */
    private Instant sentAt;
}
