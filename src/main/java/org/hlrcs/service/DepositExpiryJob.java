package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.DepositLogRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.List;

@Component @RequiredArgsConstructor @lombok.extern.slf4j.Slf4j
public class DepositExpiryJob {
    private final DepositLogRepository deposits;
    private final RoomDepositService service;
    @Scheduled(fixedDelayString="${app.deposits.expiry-scan-ms:30000}", initialDelay=30000)
    public void expire() {
        for(var row:deposits.findTop100ByStatusInAndExpiresAtBefore(List.of("WAITING_TRANSFER","PENDING_CASH_CONFIRM"),Instant.now())) {
            try { service.expireOrder(row.getId()); }
            catch(Exception e) { log.warn("Could not expire deposit {}: {}",row.getId(),e.getClass().getSimpleName()); }
        }
    }
}
