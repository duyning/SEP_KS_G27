/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · hóa đơn trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomBillItem.java».
 * Được tham chiếu từ «BillingNotificationService.java», «RoomBillingService.java», «TenantBillingService.java», «SeparatedInvoicesE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillItemRepository», «findByBillIdOrderByIdAsc», «findByBillIdInOrderByIdAsc», «deleteByBillId», «existsActiveBySourceKey», «findActiveSourceKeysIn».
 * RoomBillItemRepository.java · F01680 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

/* Cổng truy cập dữ liệu phòng · hóa đơn qua Spring Data. */
public interface RoomBillItemRepository extends JpaRepository<RoomBillItem, Long> {

    interface PriorPeriod {
        Long getTenancyId();
        LocalDate getRentThrough();
        String getLabel();
        LocalDate getServiceThrough();
    }

    // A pre-calendar invoice can cover just the beginning of the next billing month.
    @Query("""
            select b.tenancyId as tenancyId, b.rentThrough as rentThrough,
                   i.label as label, i.periodThrough as serviceThrough
            from RoomBill b left join RoomBillItem i on i.billId = b.id and i.sourceType = 'CONTRACT_SERVICE'
            where b.tenancyId in :ids and b.billingMonth < :first
              and b.issuedAt is not null and b.cancelledAt is null
              and (b.rentThrough >= :earliest or i.periodThrough >= :earliest)
            """)
    List<PriorPeriod> findCoverage(Collection<Long> ids, LocalDate first, LocalDate earliest);

    default List<PriorPeriod> priorPeriods(Collection<Long> ids, LocalDate first) {
        // A pre-migration bill may already contain the five days now carried forward.
        return findCoverage(ids, first, first.minusDays(5));
    }

    List<RoomBillItem> findByBillIdOrderByIdAsc(Long billId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdInOrderByIdAsc».
     * Đầu vào gồm «billIds» (Collection<Long>).
     * Trả về «List<RoomBillItem>».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger».
     */
    List<RoomBillItem> findByBillIdInOrderByIdAsc(Collection<Long> billIds);

    /*
     * Gỡ hoặc kết thúc «deleteByBillId» trong phạm vi hóa đơn.
     * Đầu vào gồm «billId» (Long).
     * Điểm gọi trong mã gồm «RoomBillingService.syncBillItems».
     */
    void deleteByBillId(Long billId);

    /*
     * Xử lý «existsActiveBySourceKey» trong phạm vi phòng · hóa đơn.
     * Đầu vào gồm «sourceKey» (String), «excludeBillId» (Long).
     * Trả về «boolean».
     * Truy vấn khai báo riêng ràng buộc «sourceKey», «excludeBillId».
     * Điểm gọi trong mã gồm «RoomBillingService.draft», «RoomBillingService.bulkCreate».
     */
    @Query("""
            select count(i) > 0 from RoomBillItem i
            join RoomBill b on b.id = i.billId
            where i.sourceKey = :sourceKey
              and b.cancelledAt is null
              and (:excludeBillId is null or b.id <> :excludeBillId)
            """)
    boolean existsActiveBySourceKey(String sourceKey, Long excludeBillId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findActiveSourceKeysIn».
     * Đầu vào gồm «sourceKeys» (Collection<String>).
     * Trả về «List<String>».
     * Truy vấn khai báo riêng ràng buộc «sourceKeys».
     */
    @Query("""
            select distinct i.sourceKey from RoomBillItem i
            join RoomBill b on b.id = i.billId
            where i.sourceKey in :sourceKeys
              and b.cancelledAt is null
            """)
    List<String> findActiveSourceKeysIn(Collection<String> sourceKeys);
}
