package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillPaymentProof;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RoomBillPaymentProofRepository extends JpaRepository<RoomBillPaymentProof, Long> {
    List<RoomBillPaymentProof> findByBillIdOrderByCreatedAtDescIdDesc(Long billId);
    Optional<RoomBillPaymentProof> findByIdAndBillId(Long id, Long billId);
    Optional<RoomBillPaymentProof> findByBillIdAndIdempotencyKey(Long billId, String idempotencyKey);
    long countByBillIdAndStatus(Long billId, RoomBillPaymentProof.Status status);
    List<RoomBillPaymentProof> findByBillIdInAndStatus(Collection<Long> billIds, RoomBillPaymentProof.Status status);
    List<RoomBillPaymentProof> findByBillIdInOrderByCreatedAtDescIdDesc(Collection<Long> billIds);

    @Query("select p from RoomBillPaymentProof p, RoomBill b "
            + "where p.billId = b.id and b.ownerId = :ownerId "
            + "and (:propertyId is null or b.propertyId = :propertyId) "
            + "and (:status is null or p.status = :status) "
            + "order by case when p.status = org.hlrcs.entity.RoomBillPaymentProof$Status.PENDING then 0 else 1 end, "
            + "p.createdAt desc, p.id desc")
    List<RoomBillPaymentProof> findForLandlord(
            @Param("ownerId") Integer ownerId,
            @Param("propertyId") Integer propertyId,
            @Param("status") RoomBillPaymentProof.Status status);
}
