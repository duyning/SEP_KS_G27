/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · điện nước · chỉ số trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomUtilityReading.java».
 * Được tham chiếu từ «BillingNotificationService.java», «PropertyUtilityConfigService.java», «RentalContractService.java», «RoomTenancyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomUtilityReadingRepository», «findByOwnerIdAndRoomIdInAndBillingMonthBetween», «findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc», «findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc», «findOutsideWindow», «existsByTenancyIdAndReadOnAfter», «existsByTenancyId».
 * RoomUtilityReadingRepository.java · F01693 · docs/modules/M01.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomUtilityReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

/* Cổng truy cập dữ liệu phòng · điện nước · chỉ số qua Spring Data. */
public interface RoomUtilityReadingRepository extends JpaRepository<RoomUtilityReading, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdInAndBillingMonthBetween».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomIds» (Collection<Integer>), «first» (LocalDate), «last» (LocalDate).
     * Trả về «List<RoomUtilityReading>».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyUtilityReadings», «PropertyUtilityConfigService.buildView».
     */
    List<RoomUtilityReading> findByOwnerIdAndRoomIdInAndBillingMonthBetween(
            Integer ownerId, Collection<Integer> roomIds, LocalDate first, LocalDate last);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomIds» (Collection<Integer>).
     * Trả về «List<RoomUtilityReading>».
     */
    List<RoomUtilityReading> findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc(
            Integer ownerId, Collection<Integer> roomIds);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomId» · phòng cần xử lý (Integer).
     * Trả về «List<RoomUtilityReading>».
     * Điểm gọi trong mã gồm «RentalContractService.electricityHandoverHint».
     */
    List<RoomUtilityReading> findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(
            Integer ownerId, Integer roomId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findOutsideWindow».
     * Đầu vào gồm «tenancyIds» (Collection<Long>), «first» (LocalDate), «last» (LocalDate).
     * Trả về «List<RoomUtilityReading>».
     * Truy vấn khai báo riêng ràng buộc «tenancyIds», «first», «last».
     */
    @Query("""
            select r from RoomUtilityReading r
            where r.tenancyId in :tenancyIds and (
                r.billingMonth = (select max(p.billingMonth) from RoomUtilityReading p
                                  where p.tenancyId = r.tenancyId and p.billingMonth < :first)
                or r.billingMonth = (select min(n.billingMonth) from RoomUtilityReading n
                                     where n.tenancyId = r.tenancyId and n.billingMonth > :last))
            """)
    List<RoomUtilityReading> findOutsideWindow(Collection<Long> tenancyIds, LocalDate first, LocalDate last);
    /*
     * Xử lý «existsByTenancyIdAndReadOnAfter» trong phạm vi đợt thuê.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «date» · ngày (LocalDate).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.close».
     */
    boolean existsByTenancyIdAndReadOnAfter(Long tenancyId, LocalDate date);
    /*
     * Xử lý «existsByTenancyId» trong phạm vi đợt thuê.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.canReviewSheetHistory», «RoomTenancyService.syncDates».
     */
    boolean existsByTenancyId(Long tenancyId);
}
