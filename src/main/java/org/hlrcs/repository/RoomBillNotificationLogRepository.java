/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · hóa đơn · thông báo trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomBillNotificationLog.java».
 * Được tham chiếu từ «BillingNotificationService.java», «InvoiceAndDebtRedesignE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillNotificationLogRepository», «findByBillIdOrderBySentAtDescIdDesc», «findByBillIdAndChannelAndRequestKey».
 * RoomBillNotificationLogRepository.java · F01681 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillNotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu phòng · hóa đơn · thông báo qua Spring Data. */
public interface RoomBillNotificationLogRepository extends JpaRepository<RoomBillNotificationLog, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdOrderBySentAtDescIdDesc».
     * Đầu vào gồm «billId» (Long).
     * Trả về «List<RoomBillNotificationLog>».
     * Điểm gọi trong mã gồm «BillingNotificationService.logsForBill», «InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd».
     */
    List<RoomBillNotificationLog> findByBillIdOrderBySentAtDescIdDesc(Long billId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByBillIdAndChannelAndRequestKey».
     * Đầu vào gồm «billId» (Long), «channel» (RoomBillNotificationLog.Channel), «requestKey» (String).
     * Trả về «Optional<RoomBillNotificationLog>».
     * Điểm gọi trong mã gồm «BillingNotificationService.dispatchBillInternal».
     */
    Optional<RoomBillNotificationLog> findByBillIdAndChannelAndRequestKey(
            Long billId, RoomBillNotificationLog.Channel channel, String requestKey);
}
