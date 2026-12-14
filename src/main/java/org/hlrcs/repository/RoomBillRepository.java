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

public interface RoomBillRepository extends JpaRepository<RoomBill, Long> {
    Optional<RoomBill> findByIdAndOwnerId(Long id, Integer ownerId);
    Optional<RoomBill> findByPropertyIdAndPaymentCodeIgnoreCase(Integer propertyId, String paymentCode);
    Optional<RoomBill> findByOwnerIdAndPaymentCodeIgnoreCase(Integer ownerId, String paymentCode);
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from RoomBill b where b.id = :id and b.ownerId = :owner")
    Optional<RoomBill> lockForReconciliation(Long id, Integer owner);
    @Query("select count(b)>0 from RoomBill b where b.ownerId=:owner and b.issuedAt is not null and b.cancelledAt is null and b.paidAmount<b.totalAmount")
    boolean hasOutstandingInvoices(Integer owner);
    boolean existsByPaymentCodeIgnoreCase(String paymentCode);
    boolean existsByTenancyId(Long tenancyId);
    List<RoomBill> findByOwnerIdAndIdIn(Integer ownerId, Collection<Long> ids);
    List<RoomBill> findByTenancyIdInAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(Collection<Long> tenancyIds);
    List<RoomBill> findByTenantUserIdAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(Integer tenantUserId);
    List<RoomBill> findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(
            Integer ownerId, Integer propertyId, LocalDate billingMonth);
    @Query("select b from RoomBill b where b.ownerId = :ownerId and b.propertyId = :propertyId and b.billingMonth < :month"
            + " and b.issuedAt is not null and b.cancelledAt is null and b.paidAmount < b.totalAmount order by b.dueDate, b.id")
    List<RoomBill> findEarlierDebt(Integer ownerId, Integer propertyId, LocalDate month);
    Optional<RoomBill> findByTenancyIdAndBillingMonthAndKind(Long tenancyId, LocalDate billingMonth, Kind kind);
    @Query("select b from RoomBill b where b.tenancyId = :tenancyId and b.billingMonth = :billingMonth and b.kind = :kind and b.cancelledAt is null")
    Optional<RoomBill> findActiveByTenancyIdAndBillingMonthAndKind(Long tenancyId, LocalDate billingMonth, Kind kind);
    @Query("select count(b) > 0 from RoomBill b where b.tenancyId = :tenancyId and b.issuedAt is not null and b.cancelledAt is null and b.rentAmount > :amount")
    boolean existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThan(Long tenancyId, BigDecimal amount);
    @Query("select distinct b.tenancyId from RoomBill b where b.tenancyId in :ids and b.issuedAt is not null and b.cancelledAt is null and b.rentAmount > 0")
    List<Long> findLockedScheduleIds(Collection<Long> ids);
    @Query("select count(b) > 0 from RoomBill b where b.tenancyId = :tenancyId and b.issuedAt is not null and b.cancelledAt is null"
            + " and b.rentAmount > :amount and b.rentFrom <= :through and b.rentThrough >= :from")
    boolean existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual(
            Long tenancyId, BigDecimal amount, LocalDate through, LocalDate from);
    @Query("select b from RoomBill b where b.tenancyId in :tenancyIds and b.issuedAt is not null and b.cancelledAt is null"
            + " and b.rentAmount > 0 and b.rentFrom <= :through and b.rentThrough >= :from")
    List<RoomBill> findActiveRentBillsOverlapping(Collection<Long> tenancyIds, LocalDate from, LocalDate through);

    @Query("select b from RoomBill b where b.tenancyId in :tenancyIds and b.issuedAt is not null and b.cancelledAt is null"
            + " and b.rentAmount > 0 and b.rentFrom is not null and b.rentThrough is not null"
            + " order by b.rentThrough desc, b.id desc")
    List<RoomBill> findAllActiveIssuedRentBillsByTenancyIds(Collection<Long> tenancyIds);

    @Query("select max(b.rentThrough) from RoomBill b where b.tenancyId = :tenancyId and b.issuedAt is not null"
            + " and b.cancelledAt is null and b.rentAmount > 0 and b.rentThrough is not null")
    LocalDate findLatestIssuedRentThrough(Long tenancyId);
}
