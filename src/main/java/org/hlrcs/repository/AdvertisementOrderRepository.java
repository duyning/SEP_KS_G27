/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository truy vấn đơn thanh toán quảng cáo từ bảng «advertisement_orders».
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementOrder;
import org.hlrcs.entity.enums.AdPaymentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AdvertisementOrderRepository extends JpaRepository<AdvertisementOrder, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from AdvertisementOrder o join fetch o.campaign where o.orderId = :id")
    Optional<AdvertisementOrder> lockForPayment(@Param("id") Long id);

    @Query("select o.orderId from AdvertisementOrder o where o.paymentMethod = 'PAYOS' " +
            "and o.payOsLinkId is not null and o.paymentStatus = :status order by o.expiresAt")
    List<Long> findLinkedPayOsOrders(@Param("status") AdPaymentStatus status);

    @EntityGraph(attributePaths = "campaign")
    Optional<AdvertisementOrder> findByOrderCodeAndBuyer_UserId(String orderCode, Integer userId);

    Optional<AdvertisementOrder> findByOrderCode(String orderCode);
    Optional<AdvertisementOrder> findBySepayTransactionId(String sepayTransactionId);
    List<AdvertisementOrder> findByCampaign_CampaignIdOrderByCreatedAtDesc(Long campaignId);
    List<AdvertisementOrder> findByBuyer_UserIdOrderByCreatedAtDesc(Integer buyerId);
    List<AdvertisementOrder> findByCampaign_CampaignIdAndPaymentStatusOrderByCreatedAtDesc(Long campaignId, AdPaymentStatus status);
    List<AdvertisementOrder> findByPaymentStatusAndExpiresAtLessThanEqual(AdPaymentStatus status, LocalDateTime now);
    List<AdvertisementOrder> findAllByOrderByCreatedAtDesc();
}
