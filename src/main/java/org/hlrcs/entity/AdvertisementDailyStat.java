/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Ánh xạ «AdvertisementDailyStat» tới bảng «advertisement_daily_stats».
 * Tổng hợp chỉ số hiệu quả và chi tiêu theo từng ngày cho từng chiến dịch để phục vụ biểu đồ Admin & Host.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(
        name = "advertisement_daily_stats",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_ad_daily_camp_date", columnNames = {"campaign_id", "stat_date"})
        },
        indexes = {
                @Index(name = "idx_ad_daily_date", columnList = "stat_date")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdvertisementDailyStat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "campaign_id", nullable = false)
    private Long campaignId;

    @Column(name = "stat_date", nullable = false)
    private LocalDate statDate;

    @Builder.Default
    @Column(name = "impressions", nullable = false)
    private Long impressions = 0L;

    @Builder.Default
    @Column(name = "clicks", nullable = false)
    private Long clicks = 0L;

    @Builder.Default
    @Column(name = "detail_views", nullable = false)
    private Long detailViews = 0L;

    @Builder.Default
    @Column(name = "contacts", nullable = false)
    private Long contacts = 0L;

    @Builder.Default
    @Column(name = "bookings", nullable = false)
    private Long bookings = 0L;

    @Builder.Default
    @Column(name = "spend_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal spendAmount = BigDecimal.ZERO;
}
