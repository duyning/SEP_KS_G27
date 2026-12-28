/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementPlacement» tới bảng «advertisement_placements».
 * Cho phép Admin cấu hình vị trí hiển thị quảng cáo, số slot tối đa, khoảng chèn trên bảng tin và chế độ luân phiên.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;
import org.hlrcs.entity.enums.AdTargetType;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "advertisement_placements",
        indexes = {
                @Index(name = "idx_ad_place_target_enabled", columnList = "target_type, enabled")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementPlacement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "placement_id")
    private Long placementId;

    /* Mã vị trí hiển thị duy nhất: HOME_PROPERTY, SEARCH_PROPERTY, MAP_PROPERTY, HOME_SERVICE, SERVICE_LIST, COMMUNITY_FEED... */
    @Column(name = "code", nullable = false, unique = true, length = 64)
    private String code;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 32)
    private AdTargetType targetType;

    /* Số lượng quảng cáo tối đa được ưu tiên hiển thị tại vị trí này trên một lượt tải. */
    @Builder.Default
    @Column(name = "max_slots", nullable = false)
    private Integer maxSlots = 3;

    /* Khoảng cách chèn quảng cáo trên bảng tin cộng đồng (mặc định 1 bài tài trợ sau mỗi 6 bài thường). */
    @Column(name = "feed_interval")
    private Integer feedInterval;

    /* Cơ chế luân phiên công bằng: FAIR_ROUND_ROBIN hoặc PRIORITY_WEIGHTED. */
    @Builder.Default
    @Column(name = "rotation_mode", nullable = false, length = 32)
    private String rotationMode = "FAIR_ROUND_ROBIN";

    @Builder.Default
    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    @Column(name = "description", length = 500)
    private String description;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
