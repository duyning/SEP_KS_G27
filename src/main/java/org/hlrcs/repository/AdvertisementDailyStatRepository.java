/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository truy vấn thống kê quảng cáo theo ngày từ bảng «advertisement_daily_stats».
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementDailyStat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AdvertisementDailyStatRepository extends JpaRepository<AdvertisementDailyStat, Long> {
    Optional<AdvertisementDailyStat> findByCampaignIdAndStatDate(Long campaignId, LocalDate statDate);
    List<AdvertisementDailyStat> findByCampaignIdOrderByStatDateAsc(Long campaignId);
    List<AdvertisementDailyStat> findByStatDateGreaterThanEqualOrderByStatDateAsc(LocalDate since);
}
