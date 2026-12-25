/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho chủ trọ · gói sử dụng trong tầng repository.
 * Phụ thuộc nội bộ gồm «HostSubscription.java».
 * Được tham chiếu từ «HostPlanService.java», «RealtimeDeadlines.java», «HostPlanPayOsTests.java», «HostPlanTransitionTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostSubscriptionRepository», «futureTransitions», «findByHostIdAndRevokedAtIsNull», «existsByHostIdAndStartsAtLessThanEqual», «findTop500ByOrderByIdDesc», «effective», «findByActiveHostId».
 * HostSubscriptionRepository.java · F01646 · docs/modules/M07.md.
 */
package org.hlrcs.repository;
import org.hlrcs.entity.HostSubscription;
import java.util.*;
/* Cổng truy cập dữ liệu chủ trọ · gói sử dụng qua Spring Data. */
public interface HostSubscriptionRepository extends org.springframework.data.jpa.repository.JpaRepository<HostSubscription,Long>{
 /*
  * Xử lý «futureTransitions» trong phạm vi chủ trọ · gói sử dụng.
  * Đầu vào gồm «after» (Long @org.springframework.data.repository.query.Param(…)), «now» (java.time.Instant @org.springframework.data.repository.query.Param(…)), «page» · trang kết quả (org.springframework.data.domain.Pageable).
  * Trả về «List<HostSubscription>».
  * Điểm gọi trong mã gồm «RealtimeDeadlines.initializeFutureTransitions».
  */
 @org.springframework.data.jpa.repository.Query("select s from HostSubscription s where s.id>:after and s.revokedAt is null and ((s.startsAt>:now) or (s.expiresAt>:now)) order by s.id")
 List<HostSubscription> futureTransitions(@org.springframework.data.repository.query.Param("after") Long after,@org.springframework.data.repository.query.Param("now") java.time.Instant now,org.springframework.data.domain.Pageable page);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByHostIdAndRevokedAtIsNull».
  * Đầu vào gồm «host» (Integer).
  * Trả về «List<HostSubscription>».
  * Điểm gọi trong mã gồm «HostPlanService.grant», «HostPlanService.activatePurchase», «HostPlanService.revoke».
  */
 List<HostSubscription> findByHostIdAndRevokedAtIsNull(Integer host);
 /*
  * Xử lý «existsByHostIdAndStartsAtLessThanEqual» trong phạm vi chủ trọ.
  * Đầu vào gồm «host» (Integer), «now» (java.time.Instant).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «HostPlanService.legacyAccess», «HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree», «HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription».
  */
 boolean existsByHostIdAndStartsAtLessThanEqual(Integer host, java.time.Instant now);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findTop500ByOrderByIdDesc».
  * Trả về «List<HostSubscription>».
  * Điểm gọi trong mã gồm «HostPlanService.overview».
  */
 List<HostSubscription> findTop500ByOrderByIdDesc();
 /*
  * Xử lý «effective» trong phạm vi chủ trọ · gói sử dụng.
  * Đầu vào gồm «host» (Integer), «now» (java.time.Instant), «page» · trang kết quả (org.springframework.data.domain.Pageable).
  * Trả về «List<HostSubscription>».
  * Điểm gọi trong mã gồm «HostPlanService.access», «HostPlanTransitionTests.effectiveSubscriptionReplacesTransitionRights».
  */
 @org.springframework.data.jpa.repository.Query("select s from HostSubscription s where s.hostId=:host and s.revokedAt is null and s.startsAt<=:now and (s.expiresAt is null or s.expiresAt>:now) and (s.supersededAt is null or s.supersededAt>:now) order by s.startsAt desc,s.id desc")
 List<HostSubscription> effective(Integer host,java.time.Instant now,org.springframework.data.domain.Pageable page);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findByActiveHostId».
  * Đầu vào gồm «hostId» (Integer).
  * Trả về «Optional<HostSubscription>».
  */
 Optional<HostSubscription> findByActiveHostId(Integer hostId);
 /*
  * Tra cứu qua Spring Data theo điều kiện của «findTop50ByHostIdOrderByIdDesc».
  * Đầu vào gồm «hostId» (Integer).
  * Trả về «List<HostSubscription>».
  * Điểm gọi trong mã gồm «HostPlanService.history», «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod».
  */
 List<HostSubscription> findTop50ByHostIdOrderByIdDesc(Integer hostId);
}
