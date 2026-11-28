package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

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
    public enum Channel { IN_APP, PUSH, EMAIL, SMS }
    public enum DeliveryStatus { QUEUED, SENT, DELIVERED, FAILED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bill_id", nullable = false)
    private Long billId;

    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    @Column(name = "recipient_user_id")
    private Integer recipientUserId;

    @Column(name = "recipient_name", length = 150)
    private String recipientName;

    @Column(name = "recipient_contact", length = 255)
    private String recipientContact;

    @Enumerated(EnumType.STRING)
    @Column(name = "channel", nullable = false, length = 16)
    private Channel channel;

    @Enumerated(EnumType.STRING)
    @Column(name = "delivery_status", nullable = false, length = 16)
    private DeliveryStatus deliveryStatus;

    @Column(name = "request_key", nullable = false, length = 64)
    private String requestKey;

    @Column(name = "error_reason", length = 500)
    private String errorReason;

    @Column(name = "sent_at", nullable = false)
    private Instant sentAt;
}
