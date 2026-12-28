/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho ngân hàng · đối soát trong tầng repository.
 * Phụ thuộc nội bộ gồm «BankReconciliationTransaction.java».
 * Được tham chiếu từ «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankReconciliationTransactionRepository», «findByPropertyIdAndExternalTxId», «findByIdAndOwnerId», «findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc», «countByPropertyIdAndOwnerIdAndStatus».
 * BankReconciliationTransactionRepository.java · F01622 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.BankReconciliationTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu ngân hàng · đối soát qua Spring Data. */
public interface BankReconciliationTransactionRepository extends JpaRepository<BankReconciliationTransaction, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndExternalTxId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «externalTxId» (String).
     * Trả về «Optional<BankReconciliationTransaction>».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.processWebhook».
     */
    Optional<BankReconciliationTransaction> findByPropertyIdAndExternalTxId(Integer propertyId, String externalTxId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndOwnerId».
     * Đầu vào gồm «id» · định danh (Long), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<BankReconciliationTransaction>».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.assignUnmatchedTransaction».
     */
    Optional<BankReconciliationTransaction> findByIdAndOwnerId(Long id, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<BankReconciliationTransaction>».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.getSettings».
     */
    List<BankReconciliationTransaction> findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc(Integer propertyId, Integer ownerId);
    /*
     * Xử lý «countByPropertyIdAndOwnerIdAndStatus» trong phạm vi nhà trọ.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer), «status» · trạng thái (BankReconciliationTransaction.Status).
     * Trả về «long».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.summaryForProperty», «PropertyBillingConfigService.getSettings».
     */
    long countByPropertyIdAndOwnerIdAndStatus(Integer propertyId, Integer ownerId, BankReconciliationTransaction.Status status);
}
