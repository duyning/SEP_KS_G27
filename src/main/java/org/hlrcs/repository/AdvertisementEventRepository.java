/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository lưu & kiểm tra trùng lặp sự kiện thống kê quảng cáo trong bảng «advertisement_events».
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementEvent;
import org.hlrcs.entity.enums.AdEventType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface AdvertisementEventRepository extends JpaRepository<AdvertisementEvent, Long> {
    boolean existsByCampaignIdAndEventTypeAndSessionKeyAndCreatedAtAfter(
            Long campaignId, AdEventType eventType, String sessionKey, LocalDateTime since);
}
