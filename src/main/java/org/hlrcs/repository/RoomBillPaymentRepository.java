package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RoomBillPaymentRepository extends JpaRepository<RoomBillPayment, Long> {
    List<RoomBillPayment> findByBillIdOrderByPaidOnDescIdDesc(Long id);
    List<RoomBillPayment> findByBillIdInOrderByPaidOnDescIdDesc(java.util.Collection<Long> billIds);
    Optional<RoomBillPayment> findByBillIdAndRequestKey(Long id, String key);

    @Query("select p, b from RoomBillPayment p join RoomBill b on b.id = p.billId"
            + " where b.ownerId = :ownerId and b.propertyId = :propertyId"
            + " and b.cancelledAt is null and p.paidOn between :fromDate and :toDate")
    List<Object[]> findPaymentsWithBillInRange(Integer ownerId, Integer propertyId, LocalDate fromDate, LocalDate toDate);
}
