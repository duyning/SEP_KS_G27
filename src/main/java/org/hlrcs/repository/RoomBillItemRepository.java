package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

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

    List<RoomBillItem> findByBillIdInOrderByIdAsc(Collection<Long> billIds);

    void deleteByBillId(Long billId);

    @Query("""
            select count(i) > 0 from RoomBillItem i
            join RoomBill b on b.id = i.billId
            where i.sourceKey = :sourceKey
              and b.cancelledAt is null
              and (:excludeBillId is null or b.id <> :excludeBillId)
            """)
    boolean existsActiveBySourceKey(String sourceKey, Long excludeBillId);

    @Query("""
            select distinct i.sourceKey from RoomBillItem i
            join RoomBill b on b.id = i.billId
            where i.sourceKey in :sourceKeys
              and b.cancelledAt is null
            """)
    List<String> findActiveSourceKeysIn(Collection<String> sourceKeys);
}
