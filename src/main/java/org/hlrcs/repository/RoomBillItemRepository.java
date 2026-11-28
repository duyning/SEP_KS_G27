package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface RoomBillItemRepository extends JpaRepository<RoomBillItem, Long> {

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
