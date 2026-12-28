package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.AdCheckout;
import org.hlrcs.entity.enums.AdTargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AdCheckoutRepository extends JpaRepository<AdCheckout, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from AdCheckout p where p.id = :id")
    Optional<AdCheckout> lockById(@Param("id") long id);

    boolean existsByIdAndBuyer_UserId(Long id, Integer buyerId);

    @Query("select p.id from AdCheckout p order by p.expiresAt")
    List<Long> pendingIds();

    /**
     * Tái sử dụng phiên thanh toán payOS đang chờ còn hiệu lực (>45s) khớp chính xác cùng cấu hình
     * (người mua, đối tượng, gói, số ngày, số tiền) để tránh tạo trùng đơn/link QR khi mở lại hoặc re-render.
     */
    @Query("""
            select p from AdCheckout p
            where p.buyer.userId = :buyerId
              and p.targetType = :targetType
              and p.targetId = :targetId
              and ((:targetSubId is null and p.targetSubId is null) or p.targetSubId = :targetSubId)
              and p.adPackage.packageId = :packageId
              and p.durationDays = :durationDays
              and ((:renewalId is null and p.renewalId is null) or p.renewalId = :renewalId)
              and p.amount = :amount
              and p.linkId is not null
              and p.qrPayload is not null
              and p.expiresAt > :minExpiresAt
            order by p.expiresAt desc
            """)
    List<AdCheckout> findReusable(
            @Param("buyerId") Integer buyerId,
            @Param("targetType") AdTargetType targetType,
            @Param("targetId") Integer targetId,
            @Param("targetSubId") Integer targetSubId,
            @Param("packageId") Long packageId,
            @Param("durationDays") Integer durationDays,
            @Param("renewalId") Long renewalId,
            @Param("amount") BigDecimal amount,
            @Param("minExpiresAt") LocalDateTime minExpiresAt
    );
}
