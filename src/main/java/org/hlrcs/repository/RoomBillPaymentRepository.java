/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · hóa đơn · thanh toán trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomBillPayment.java».
 * Được tham chiếu từ «InvoicePaymentService.java», «PropertyBillingConfigService.java», «ManualPaymentConfirmationE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillPaymentRepository», «findByBillIdOrderByPaidOnDescIdDesc», «findByBillIdInOrderByPaidOnDescIdDesc», «findByBillIdAndRequestKey», «findPaymentsWithBillInRange».
 * RoomBillPaymentRepository.java · F01683 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu phòng · hóa đơn · thanh toán qua Spring Data. */
public interface RoomBillPaymentRepository extends JpaRepository<RoomBillPayment, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdOrderByPaidOnDescIdDesc».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «List<RoomBillPayment>».
     * Điểm gọi trong mã gồm «InvoicePaymentService.buildPaymentDetails», «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    List<RoomBillPayment> findByBillIdOrderByPaidOnDescIdDesc(Long id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdInOrderByPaidOnDescIdDesc».
     * Đầu vào gồm «billIds» (java.util.Collection<Long>).
     * Trả về «List<RoomBillPayment>».
     */
    List<RoomBillPayment> findByBillIdInOrderByPaidOnDescIdDesc(java.util.Collection<Long> billIds);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdAndRequestKey».
     * Đầu vào gồm «id» · định danh (Long), «key» (String).
     * Trả về «Optional<RoomBillPayment>».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.applyTransactionToBill».
     */
    Optional<RoomBillPayment> findByBillIdAndRequestKey(Long id, String key);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findPaymentsWithBillInRange».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «propertyId» · nhà trọ (Integer), «fromDate» (LocalDate), «toDate» (LocalDate).
     * Trả về «List<Object[]>».
     * Truy vấn khai báo riêng ràng buộc «ownerId», «propertyId», «fromDate», «toDate».
     */
    @Query("select p, b from RoomBillPayment p join RoomBill b on b.id = p.billId"
            + " where b.ownerId = :ownerId and b.propertyId = :propertyId"
            + " and b.cancelledAt is null and p.paidOn between :fromDate and :toDate")
    List<Object[]> findPaymentsWithBillInRange(Integer ownerId, Integer propertyId, LocalDate fromDate, LocalDate toDate);
}
