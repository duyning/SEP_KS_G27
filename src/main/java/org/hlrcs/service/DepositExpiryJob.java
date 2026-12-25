/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho đặt cọc.
 * Phụ thuộc nội bộ gồm «DepositLogRepository.java», «RoomDepositService.java».
 * Điểm đọc đầu tiên gồm «DepositExpiryJob», «expire».
 * DepositExpiryJob.java · F01763 · docs/modules/M02.md. Bảng liên quan gồm deposit_logs. Điểm kích hoạt ngoài HTTP gồm DepositExpiryJob.expire.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.DepositLogRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.List;

/* Cung cấp «DepositExpiryJob» trong phạm vi đặt cọc. */
@Component @RequiredArgsConstructor @lombok.extern.slf4j.Slf4j
public class DepositExpiryJob {
    private final DepositLogRepository deposits;
    private final RoomDepositService service;
    /*
     * Thao tác chính đi qua «deposits.findTop100ByStatusInAndExpiresAtBefore», «Instant.now», «service.expireOrder», «row.getId», «e.getClass».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * H07952 · deposit_logs.
     */
    @Scheduled(fixedDelayString="${app.deposits.expiry-scan-ms:30000}", initialDelay=30000)
    public void expire() {
        for(var row:deposits.findTop100ByStatusInAndExpiresAtBefore(List.of("WAITING_TRANSFER","PENDING_CASH_CONFIRM"),Instant.now())) {
            try { service.expireOrder(row.getId()); }
            catch(Exception e) { log.warn("Could not expire deposit {}: {}",row.getId(),e.getClass().getSimpleName()); }
        }
    }
}
