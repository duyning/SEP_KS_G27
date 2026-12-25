/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · hóa đơn · thanh toán trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomBillPaymentProof.java».
 * Được tham chiếu từ «InvoicePaymentService.java», «RoomBillingService.java», «TenantBillingService.java», «ManualPaymentConfirmationE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillPaymentProofRepository», «findByBillIdOrderByCreatedAtDescIdDesc», «findByIdAndBillId», «findByBillIdAndIdempotencyKey», «countByBillIdAndStatus», «findByBillIdInAndStatus», «findByBillIdInOrderByCreatedAtDescIdDesc».
 * RoomBillPaymentProofRepository.java · F01682 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillPaymentProof;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu phòng · hóa đơn · thanh toán qua Spring Data. */
public interface RoomBillPaymentProofRepository extends JpaRepository<RoomBillPaymentProof, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «billId» (Long).
     * Trả về «List<RoomBillPaymentProof>».
     * Điểm gọi trong mã gồm «InvoicePaymentService.submitTenantPaymentConfirmation», «InvoicePaymentService.buildPaymentDetails», «RoomBillingService.detail».
     */
    List<RoomBillPaymentProof> findByBillIdOrderByCreatedAtDescIdDesc(Long billId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndBillId».
     * Đầu vào gồm «id» · định danh (Long), «billId» (Long).
     * Trả về «Optional<RoomBillPaymentProof>».
     * Điểm gọi trong mã gồm «RoomBillingService.approveProof», «RoomBillingService.rejectProof».
     */
    Optional<RoomBillPaymentProof> findByIdAndBillId(Long id, Long billId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdAndIdempotencyKey».
     * Đầu vào gồm «billId» (Long), «idempotencyKey» (String).
     * Trả về «Optional<RoomBillPaymentProof>».
     * Điểm gọi trong mã gồm «InvoicePaymentService.submitTenantPaymentConfirmation», «TenantBillingService.submitPaymentProof».
     */
    Optional<RoomBillPaymentProof> findByBillIdAndIdempotencyKey(Long billId, String idempotencyKey);
    /*
     * Xử lý «countByBillIdAndStatus» trong phạm vi hóa đơn.
     * Đầu vào gồm «billId» (Long), «status» · trạng thái (RoomBillPaymentProof.Status).
     * Trả về «long».
     * Điểm gọi trong mã gồm «RoomBillingService.view».
     */
    long countByBillIdAndStatus(Long billId, RoomBillPaymentProof.Status status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdInAndStatus».
     * Đầu vào gồm «billIds» (Collection<Long>), «status» · trạng thái (RoomBillPaymentProof.Status).
     * Trả về «List<RoomBillPaymentProof>».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger», «TenantBillingService.listMyBills», «TenantBillingService.getMyBalanceSummary».
     */
    List<RoomBillPaymentProof> findByBillIdInAndStatus(Collection<Long> billIds, RoomBillPaymentProof.Status status);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdInOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «billIds» (Collection<Long>).
     * Trả về «List<RoomBillPaymentProof>».
     * Điểm gọi trong mã gồm «TenantBillingService.getMyPaymentHistory».
     */
    List<RoomBillPaymentProof> findByBillIdInOrderByCreatedAtDescIdDesc(Collection<Long> billIds);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findForLandlord».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer @Param(…)), «propertyId» · nhà trọ (Integer @Param(…)), «status» · trạng thái (RoomBillPaymentProof.Status @Param(…)).
     * Trả về «List<RoomBillPaymentProof>».
     * Truy vấn khai báo riêng ràng buộc «ownerId», «propertyId», «status» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «RoomBillingService.listSubmissions».
     */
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
