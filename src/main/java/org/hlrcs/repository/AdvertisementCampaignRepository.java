/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository truy vấn chiến dịch quảng cáo từ bảng «advertisement_campaigns».
 * Luôn kiểm tra trực tiếp startAt <= now && endAt > now khi lấy quảng cáo đang hoạt động (không phụ thuộc hoàn toàn vào scheduler).
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdTargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AdvertisementCampaignRepository extends JpaRepository<AdvertisementCampaign, Long> {

    @Query("""
            select c from AdvertisementCampaign c
            where c.status = org.hlrcs.entity.enums.AdCampaignStatus.PENDING_REVIEW
              and c.paymentStatus = org.hlrcs.entity.enums.AdPaymentStatus.UNPAID
              and c.startAt is null
              and not exists (select o.orderId from AdvertisementOrder o where o.campaign = c)
            """)
    List<AdvertisementCampaign> findUnpaidLegacyReviewRequests();

    List<AdvertisementCampaign> findByOwner_UserIdOrderByCreatedAtDesc(Integer ownerId);

    List<AdvertisementCampaign> findByOwner_UserIdAndTargetTypeOrderByCreatedAtDesc(Integer ownerId, AdTargetType targetType);

    Optional<AdvertisementCampaign> findByCampaignIdAndOwner_UserId(Long campaignId, Integer ownerId);

    /* Kiểm tra chiến dịch đang hoạt động hoặc đang xử lý trên cùng đối tượng để tránh tạo chiến dịch chồng chéo. */
    List<AdvertisementCampaign> findByTargetTypeAndTargetIdAndStatusIn(
            AdTargetType targetType, Integer targetId, Collection<AdCampaignStatus> statuses);

    /* Truy vấn các chiến dịch đang thực sự còn hạn hiển thị tại thời điểm now (đã thanh toán PAID, ACTIVE và startAt <= now < endAt). */
    @Query("""
            SELECT c FROM AdvertisementCampaign c
            WHERE c.targetType = :targetType
              AND c.status = org.hlrcs.entity.enums.AdCampaignStatus.ACTIVE
              AND c.paymentStatus = org.hlrcs.entity.enums.AdPaymentStatus.PAID
              AND c.startAt IS NOT NULL
              AND c.endAt IS NOT NULL
              AND c.startAt <= :now
              AND c.endAt > :now
            ORDER BY c.priorityWeightSnapshot DESC, c.startAt ASC, c.campaignId ASC
            """)
    List<AdvertisementCampaign> findEffectiveActiveCampaigns(
            @Param("targetType") AdTargetType targetType,
            @Param("now") LocalDateTime now);

    /* Truy vấn chiến dịch hết hạn để Scheduler chuyển sang EXPIRED và gửi thông báo. */
    List<AdvertisementCampaign> findByStatusAndEndAtLessThanEqual(AdCampaignStatus status, LocalDateTime now);

    /* Truy vấn chiến dịch sắp hết hạn trong vòng 24 giờ chưa được gửi thông báo nhắc gia hạn. */
    @Query("""
            SELECT c FROM AdvertisementCampaign c
            WHERE c.status = org.hlrcs.entity.enums.AdCampaignStatus.ACTIVE
              AND c.expiringSoonNotified = false
              AND c.endAt > :now
              AND c.endAt <= :threshold
            """)
    List<AdvertisementCampaign> findActiveExpiringSoon(
            @Param("now") LocalDateTime now,
            @Param("threshold") LocalDateTime threshold);


    List<AdvertisementCampaign> findAllByOrderByCreatedAtDesc();

    long countByStatus(AdCampaignStatus status);

    @Modifying
    @Query("UPDATE AdvertisementCampaign c SET c.impressionsCount = c.impressionsCount + 1 WHERE c.campaignId = :id")
    void incrementImpressions(@Param("id") Long campaignId);

    @Modifying
    @Query("UPDATE AdvertisementCampaign c SET c.clicksCount = c.clicksCount + 1 WHERE c.campaignId = :id")
    void incrementClicks(@Param("id") Long campaignId);

    @Modifying
    @Query("UPDATE AdvertisementCampaign c SET c.detailViewsCount = c.detailViewsCount + 1 WHERE c.campaignId = :id")
    void incrementDetailViews(@Param("id") Long campaignId);

    @Modifying
    @Query("UPDATE AdvertisementCampaign c SET c.contactsCount = c.contactsCount + 1 WHERE c.campaignId = :id")
    void incrementContacts(@Param("id") Long campaignId);

    @Modifying
    @Query("UPDATE AdvertisementCampaign c SET c.bookingsCount = c.bookingsCount + 1 WHERE c.campaignId = :id")
    void incrementBookings(@Param("id") Long campaignId);
}
