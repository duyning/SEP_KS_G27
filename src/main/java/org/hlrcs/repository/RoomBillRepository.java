/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · hóa đơn trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomBill.java», «RoomUtilityMeterBaseline.java».
 * Được tham chiếu từ «BillingNotificationService.java», «InvoicePaymentService.java», «InvoiceTransferContentService.java», «PaymentCodeGenerator.java», «PropertyBillingConfigService.java», «RoomTenancyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillRepository», «findByIdAndOwnerId», «findByPropertyIdAndPaymentCodeIgnoreCase», «findByOwnerIdAndPaymentCodeIgnoreCase», «lockForReconciliation», «hasOutstandingInvoices», «existsByPaymentCodeIgnoreCase».
 * RoomBillRepository.java · F01684 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomBill;
import org.hlrcs.entity.RoomBill.Kind;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Collection;

/* Cổng truy cập dữ liệu phòng · hóa đơn qua Spring Data. */
public interface RoomBillRepository extends JpaRepository<RoomBill, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndOwnerId».
     * Đầu vào gồm «id» · định danh (Long), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<RoomBill>».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewSingle», «BillingNotificationService.sendSingle», «BillingNotificationService.sendInvoiceEmail».
     */
    Optional<RoomBill> findByIdAndOwnerId(Long id, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndPaymentCodeIgnoreCase».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «paymentCode» (String).
     * Trả về «Optional<RoomBill>».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.findMatchingBill».
     */
    Optional<RoomBill> findByPropertyIdAndPaymentCodeIgnoreCase(Integer propertyId, String paymentCode);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndPaymentCodeIgnoreCase».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «paymentCode» (String).
     * Trả về «Optional<RoomBill>».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.processSepayTransfer».
     */
    Optional<RoomBill> findByOwnerIdAndPaymentCodeIgnoreCase(Integer ownerId, String paymentCode);
    /*
     * Xử lý «lockForReconciliation» trong phạm vi đối soát.
     * Đầu vào gồm «id» · định danh (Long), «owner» (Integer).
     * Trả về «Optional<RoomBill>».
     * Truy vấn khai báo riêng ràng buộc «id», «owner».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.applyTransactionToBill».
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from RoomBill b where b.id = :id and b.ownerId = :owner")
    Optional<RoomBill> lockForReconciliation(Long id, Integer owner);
    /*
     * Kiểm tra điều kiện «hasOutstandingInvoices» trong phạm vi phòng · hóa đơn.
     * Đầu vào gồm «owner» (Integer).
     * Trả về «boolean».
     * Truy vấn khai báo riêng ràng buộc «owner».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     */
    @Query("select count(b)>0 from RoomBill b where b.ownerId=:owner and b.issuedAt is not null and b.cancelledAt is null and b.paidAmount<b.totalAmount")
    boolean hasOutstandingInvoices(Integer owner);
    /*
     * Xử lý «existsByPaymentCodeIgnoreCase» trong phạm vi thanh toán.
     * Đầu vào gồm «paymentCode» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PaymentCodeGenerator.generateUniqueCode».
     */
    boolean existsByPaymentCodeIgnoreCase(String paymentCode);
    /*
     * Xử lý «existsByTenancyId» trong phạm vi đợt thuê.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.canReviewSheetHistory».
     */
    boolean existsByTenancyId(Long tenancyId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndIdIn».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «ids» (Collection<Long>).
     * Trả về «List<RoomBill>».
     * Điểm gọi trong mã gồm «BillingNotificationService.previewBatch», «BillingNotificationService.sendBatch».
     */
    List<RoomBill> findByOwnerIdAndIdIn(Integer ownerId, Collection<Long> ids);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTenancyIdInAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc».
     * Đầu vào gồm «tenancyIds» (Collection<Long>).
     * Trả về «List<RoomBill>».
     * Điểm gọi trong mã gồm «TenantBillingService.findAccessibleBills».
     */
    List<RoomBill> findByTenancyIdInAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(Collection<Long> tenancyIds);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTenantUserIdAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc».
     * Đầu vào gồm «tenantUserId» (Integer).
     * Trả về «List<RoomBill>».
     * Điểm gọi trong mã gồm «TenantBillingService.findAccessibleBills».
     */
    List<RoomBill> findByTenantUserIdAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(Integer tenantUserId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «propertyId» · nhà trọ (Integer), «billingMonth» (LocalDate).
     * Trả về «List<RoomBill>».
     * Điểm gọi trong mã gồm «InvoiceTransferContentService.hasMultipleSameTypeInPeriod», «UtilityModuleService.loadScope», «BillingDispatchAndTenantPortalTests.fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow».
     */
    List<RoomBill> findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(
            Integer ownerId, Integer propertyId, LocalDate billingMonth);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findEarlierDebt».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «propertyId» · nhà trọ (Integer), «month» · kỳ tháng (LocalDate).
     * Trả về «List<RoomBill>».
     * Truy vấn khai báo riêng ràng buộc «ownerId», «propertyId», «month» với thứ tự do truy vấn xác định.
     */
    @Query("select b from RoomBill b where b.ownerId = :ownerId and b.propertyId = :propertyId and b.billingMonth < :month"
            + " and b.issuedAt is not null and b.cancelledAt is null and b.paidAmount < b.totalAmount order by b.dueDate, b.id")
    List<RoomBill> findEarlierDebt(Integer ownerId, Integer propertyId, LocalDate month);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTenancyIdAndBillingMonthAndKind».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «billingMonth» (LocalDate), «kind» (Kind).
     * Trả về «Optional<RoomBill>».
     */
    Optional<RoomBill> findByTenancyIdAndBillingMonthAndKind(Long tenancyId, LocalDate billingMonth, Kind kind);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findActiveByTenancyIdAndBillingMonthAndKind».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «billingMonth» (LocalDate), «kind» (Kind).
     * Trả về «Optional<RoomBill>».
     * Truy vấn khai báo riêng ràng buộc «tenancyId», «billingMonth», «kind».
     */
    @Query("select b from RoomBill b where b.tenancyId = :tenancyId and b.billingMonth = :billingMonth and b.kind = :kind and b.cancelledAt is null")
    Optional<RoomBill> findActiveByTenancyIdAndBillingMonthAndKind(Long tenancyId, LocalDate billingMonth, Kind kind);
    /*
     * Xử lý «existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThan» trong phạm vi đợt thuê.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «amount» · số tiền (BigDecimal).
     * Trả về «boolean».
     * Truy vấn khai báo riêng ràng buộc «tenancyId», «amount».
     */
    @Query("select count(b) > 0 from RoomBill b where b.tenancyId = :tenancyId and b.issuedAt is not null and b.cancelledAt is null and b.rentAmount > :amount")
    boolean existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThan(Long tenancyId, BigDecimal amount);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findLockedScheduleIds».
     * Đầu vào gồm «ids» (Collection<Long>).
     * Trả về «List<Long>».
     * Truy vấn khai báo riêng ràng buộc «ids».
     */
    @Query("select distinct b.tenancyId from RoomBill b where b.tenancyId in :ids and b.issuedAt is not null and b.cancelledAt is null and b.rentAmount > 0")
    List<Long> findLockedScheduleIds(Collection<Long> ids);
    /*
     * Xử lý «existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual» trong phạm vi đợt thuê.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long), «amount» · số tiền (BigDecimal), «through» (LocalDate), «from» (LocalDate).
     * Trả về «boolean».
     * Truy vấn khai báo riêng ràng buộc «tenancyId», «amount», «through», «from».
     */
    @Query("select count(b) > 0 from RoomBill b where b.tenancyId = :tenancyId and b.issuedAt is not null and b.cancelledAt is null"
            + " and b.rentAmount > :amount and b.rentFrom <= :through and b.rentThrough >= :from")
    boolean existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual(
            Long tenancyId, BigDecimal amount, LocalDate through, LocalDate from);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findActiveRentBillsOverlapping».
     * Đầu vào gồm «tenancyIds» (Collection<Long>), «from» (LocalDate), «through» (LocalDate).
     * Trả về «List<RoomBill>».
     * Truy vấn khai báo riêng ràng buộc «tenancyIds», «through», «from».
     */
    @Query("select b from RoomBill b where b.tenancyId in :tenancyIds and b.issuedAt is not null and b.cancelledAt is null"
            + " and b.rentAmount > 0 and b.rentFrom <= :through and b.rentThrough >= :from")
    List<RoomBill> findActiveRentBillsOverlapping(Collection<Long> tenancyIds, LocalDate from, LocalDate through);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAllActiveIssuedRentBillsByTenancyIds».
     * Đầu vào gồm «tenancyIds» (Collection<Long>).
     * Trả về «List<RoomBill>».
     * Truy vấn khai báo riêng ràng buộc «tenancyIds» với thứ tự do truy vấn xác định.
     */
    @Query("select b from RoomBill b where b.tenancyId in :tenancyIds and b.issuedAt is not null and b.cancelledAt is null"
            + " and b.rentAmount > 0 and b.rentFrom is not null and b.rentThrough is not null"
            + " order by b.rentThrough desc, b.id desc")
    List<RoomBill> findAllActiveIssuedRentBillsByTenancyIds(Collection<Long> tenancyIds);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findLatestIssuedRentThrough».
     * Đầu vào gồm «tenancyId» · đợt thuê (Long).
     * Trả về «LocalDate».
     * Truy vấn khai báo riêng ràng buộc «tenancyId».
     */
    @Query("select max(b.rentThrough) from RoomBill b where b.tenancyId = :tenancyId and b.issuedAt is not null"
            + " and b.cancelledAt is null and b.rentAmount > 0 and b.rentThrough is not null")
    LocalDate findLatestIssuedRentThrough(Long tenancyId);
}
