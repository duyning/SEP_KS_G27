/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «RoomBillNotificationLog» tới bảng «room_bill_notification_logs».
 * Được tham chiếu từ «RoomBillNotificationLogRepository.java», «BillingNotificationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillNotificationLog», «Channel», «DeliveryStatus».
 * RoomBillNotificationLog.java · F01559 · docs/modules/M10.md. Bảng liên quan gồm room_bill_notification_logs.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/*
 * Biểu diễn bản ghi phòng · hóa đơn · thông báo được JPA ánh xạ tới bảng «room_bill_notification_logs».
 * Khai báo ràng buộc duy nhất qua @Table. Xem tập cột trong annotation.
 */
@Entity
@Table(name = "room_bill_notification_logs",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_bill_notif_idempotency",
                columnNames = {"bill_id", "channel", "request_key"}),
        indexes = {
                @Index(name = "ix_bill_notif_bill", columnList = "bill_id,sent_at"),
                @Index(name = "ix_bill_notif_owner", columnList = "owner_id,bill_id")
        })
@Getter
@Setter
public class RoomBillNotificationLog {
    /* Tập giá trị được dùng cho «Channel» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Channel · IN_APP — thông báo trong ứng dụng · PUSH — đẩy tới thiết bị · EMAIL — thư điện tử · SMS — tin nhắn điện thoại. */
    public enum Channel { IN_APP, PUSH, EMAIL, SMS }
    /* Tập giá trị được dùng cho «DeliveryStatus» trong các phép so sánh hoặc chuyển trạng thái. */
    /* DeliveryStatus · QUEUED — đã xếp hàng chờ · SENT — đã gửi · DELIVERED — đã chuyển đến đích · FAILED — thất bại. */
    public enum DeliveryStatus { QUEUED, SENT, DELIVERED, FAILED }

    /* Định danh bản ghi trong bảng «room_bill_notification_logs». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu hóa đơn trong cột «bill_id». Cột được khai báo không nhận NULL. */
    @Column(name = "bill_id", nullable = false)
    private Long billId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu tài khoản trong cột «recipient_user_id». */
    @Column(name = "recipient_user_id")
    private Integer recipientUserId;

    /* Lưu giá trị «recipientName» trong cột «recipient_name». */
    @Column(name = "recipient_name", length = 150)
    private String recipientName;

    /* Lưu giá trị «recipientContact» trong cột «recipient_contact». */
    @Column(name = "recipient_contact", length = 255)
    private String recipientContact;

    /* Lưu giá trị «channel» trong cột «channel». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "channel", nullable = false, length = 16)
    private Channel channel;

    /* Lưu giá trị «deliveryStatus» trong cột «delivery_status». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "delivery_status", nullable = false, length = 16)
    private DeliveryStatus deliveryStatus;

    /* Lưu giá trị «requestKey» trong cột «request_key». Cột được khai báo không nhận NULL. */
    @Column(name = "request_key", nullable = false, length = 64)
    private String requestKey;

    /* Lưu giá trị «errorReason» trong cột «error_reason». */
    @Column(name = "error_reason", length = 500)
    private String errorReason;

    /* Lưu giá trị «sentAt» trong cột «sent_at». Cột được khai báo không nhận NULL. */
    @Column(name = "sent_at", nullable = false)
    private Instant sentAt;
}
