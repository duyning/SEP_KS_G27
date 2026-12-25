/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · đợt thuê trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomTenancy.java».
 * Được tham chiếu từ «BillingNotificationService.java», «InvoicePaymentService.java», «PaymentQrAssetService.java», «PropertyGroupLifecycleService.java», «RentalContractService.java», «RoomDepositReservations.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTenancyRepository», «findByActiveRoomIdAndOwnerId», «findByContractId», «findByRoomIdAndOwnerIdOrderByIdDesc», «findByOwnerIdAndRoomIdIn», «findWithOccupantsById», «findWithOccupantsByIdIn».
 * RoomTenancyRepository.java · F01687 · docs/modules/M03.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomTenancy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu phòng · đợt thuê qua Spring Data. */
public interface RoomTenancyRepository extends JpaRepository<RoomTenancy, Long> {
    @Query("""
            select count(t) > 0 from RoomTenancy t
            join RentalContract c on c.id = t.contractId and c.roomId = t.roomId and c.ownerId = t.ownerId
            join t.occupants o
            where t.activeRoomId = t.roomId and t.closedDate is null and t.ownerId <> :userId
              and c.status = 'ACTIVE' and c.closedAt is null
              and :today between c.startDate and c.endDate
              and :today between t.startDate and t.endDate
              and o.primaryTenant = true and o.joinedOn <= :today and o.leftOn is null
              and (o.phone in :phones or exists (
                  select b.id from RoomBill b where b.tenancyId = t.id
                    and b.tenantUserId = :userId and b.issuedAt is not null
              ))
            """)
    boolean hasActiveTenantContract(@Param("userId") Integer userId,
                                    @Param("phones") Collection<String> phones,
                                    @Param("today") LocalDate today);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByActiveRoomIdAndOwnerId».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<RoomTenancy>».
     * Điểm gọi trong mã gồm «RentalContractService.activateScheduledContract», «RoomDepositReservations.completeWhenOccupied», «RoomDepositService.remaining».
     */
    Optional<RoomTenancy> findByActiveRoomIdAndOwnerId(Integer roomId, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByContractId».
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «Optional<RoomTenancy>».
     * Điểm gọi trong mã gồm «PropertyGroupLifecycleService.extractContractTenantEmail».
     */
    Optional<RoomTenancy> findByContractId(Long contractId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomIdAndOwnerIdOrderByIdDesc».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<RoomTenancy>».
     * Điểm gọi trong mã gồm «RentalContractService.electricityHandoverHint», «RoomTenancyService.profile», «RoomTenancyService.checkNoOverlappingPeriod».
     */
    List<RoomTenancy> findByRoomIdAndOwnerIdOrderByIdDesc(Integer roomId, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdIn».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomIds» (Collection<Integer>).
     * Trả về «List<RoomTenancy>».
     * Điểm gọi trong mã gồm «RoomUtilityService.scope», «UtilityModuleService.loadScope».
     */
    @EntityGraph(attributePaths = "occupants")
    List<RoomTenancy> findByOwnerIdAndRoomIdIn(Integer ownerId, Collection<Integer> roomIds);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findWithOccupantsById».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «Optional<RoomTenancy>».
     * Điểm gọi trong mã gồm «BillingNotificationService.resolveTenantUserForTenancy», «BillingNotificationService.recipientInfoForBill», «BillingNotificationService.notifyPaymentConfirmed».
     */
    @EntityGraph(attributePaths = "occupants")
    Optional<RoomTenancy> findWithOccupantsById(Long id);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findWithOccupantsByIdIn».
     * Đầu vào gồm «ids» (Collection<Long>).
     * Trả về «List<RoomTenancy>».
     * Điểm gọi trong mã gồm «BillingNotificationService.notifyUtilityReadings».
     */
    @EntityGraph(attributePaths = "occupants")
    List<RoomTenancy> findWithOccupantsByIdIn(Collection<Long> ids);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPrimaryTenantPhoneIn».
     * Đầu vào gồm «phones» (Collection<String> @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<RoomTenancy>».
     * Điểm gọi trong mã gồm «TenantBillingService.findAccessibleBills».
     */
    @org.springframework.data.jpa.repository.Query("select distinct t from RoomTenancy t join t.occupants o where o.primaryTenant = true and o.phone in :phones")
    List<RoomTenancy> findByPrimaryTenantPhoneIn(@org.springframework.data.repository.query.Param("phones") Collection<String> phones);
}
