/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementEvent» tới bảng «advertisement_events».
 * Ghi nhận từng sự kiện IMPRESSION, CLICK, DETAIL_VIEW, CONTACT, BOOKING với sessionKey & ipHash để chống spam/trùng lặp.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hlrcs.entity.enums.AdEventType;
import org.hlrcs.entity.enums.AdTargetType;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "advertisement_events",
        indexes = {
                @Index(name = "idx_ad_evt_camp_type_time", columnList = "campaign_id, event_type, created_at"),
                @Index(name = "idx_ad_evt_dedup", columnList = "campaign_id, event_type, session_key, created_at")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long eventId;

    @Column(name = "campaign_id", nullable = false)
    private Long campaignId;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 32)
    private AdTargetType targetType;

    @Column(name = "target_id", nullable = false)
    private Integer targetId;

    @Column(name = "placement_code", length = 64)
    private String placementCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 32)
    private AdEventType eventType;

    @Column(name = "viewer_user_id")
    private Integer viewerUserId;

    /* Định danh phiên ẩn danh hoặc người dùng để chống ghi nhận trùng impression/click liên tục. */
    @Column(name = "session_key", nullable = false, length = 120)
    private String sessionKey;

    @Column(name = "ip_hash", length = 64)
    private String ipHash;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
