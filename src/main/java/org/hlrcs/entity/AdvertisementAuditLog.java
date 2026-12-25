/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementAuditLog» tới bảng «advertisement_audit_logs».
 * Ghi nhận đầy đủ nhật ký kiểm duyệt, thay đổi giá gói, kích hoạt/hết hạn, đình chỉ và đối soát webhook SePay.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "advertisement_audit_logs",
        indexes = {
                @Index(name = "idx_ad_audit_campaign", columnList = "campaign_id, created_at"),
                @Index(name = "idx_ad_audit_order", columnList = "order_id, created_at"),
                @Index(name = "idx_ad_audit_action", columnList = "action, created_at")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementAuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "campaign_id")
    private Long campaignId;

    @Column(name = "order_id")
    private Long orderId;

    @Column(name = "entity_type", nullable = false, length = 40)
    private String entityType;

    @Column(name = "entity_id", nullable = false, length = 64)
    private String entityId;

    @Column(name = "action", nullable = false, length = 64)
    private String action;

    @Column(name = "actor_user_id")
    private Integer actorUserId;

    @Column(name = "actor_role", length = 32)
    private String actorRole;

    @Column(name = "from_status", length = 40)
    private String fromStatus;

    @Column(name = "to_status", length = 40)
    private String toStatus;

    @Column(name = "note", length = 1000)
    private String note;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
