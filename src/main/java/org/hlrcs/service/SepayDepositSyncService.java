package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.SepayConnectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.beans.factory.annotation.Value;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** Read-only provider polling complements personal webhooks and reconciles missed deliveries across all SePay-linked accounts. */
@Service @RequiredArgsConstructor
public class SepayDepositSyncService {
    private final SepayConnectionRepository connections;
    private final SepayLinkService sepay;
    private final RoomDepositService deposits;
    private final HostPlanService hostPlans;
    private final org.hlrcs.repository.DepositLogRepository orders;
    private final org.hlrcs.repository.RoomBillRepository bills;
    private final SepayBillingAccountBridge billingAccounts;
    @Value("${app.sepay.poll-enabled:true}") private boolean pollingEnabled;
    private final Set<Integer> running=ConcurrentHashMap.newKeySet();

    @Scheduled(fixedDelayString="${app.sepay.poll-delay-ms:15000}",initialDelay=15000)
    public void scheduledSync() {
        if(!pollingEnabled)return;
        for(int owner:connections.due(java.time.Instant.now(),org.springframework.data.domain.PageRequest.of(0,50))) {
            try { sync(owner); } catch(Exception ignored) { /* Per-owner failures must not block other owners. */ }
        }
    }
    public Object sync(int owner) {
        if(!hostPlans.has(owner,HostPlanService.Feature.ROOM_DEPOSIT)&&!hostPlans.has(owner,HostPlanService.Feature.E_INVOICE)&&!bills.hasOutstandingInvoices(owner)&&!orders.existsByOwnerIdAndPaymentMethodInAndCreatedAtAfter(owner,java.util.List.of("SEPAY_TRANSFER","MIXED"),java.time.Instant.now().minusSeconds(86400))){connections.defer(owner,java.time.Instant.now().plusSeconds(3600));return sepay.summary(owner);}
        if(!running.add(owner))return sepay.summary(owner);
        String fingerprint = null;
        try {
            var primary = sepay.credentials(owner);
            if(primary==null)return sepay.summary(owner);
            fingerprint = primary.fingerprint();
            sepay.refreshBankDetails(primary);
            billingAccounts.synchronize(owner);

            List<SepayLinkService.SyncCredentials> targets = sepay.allAccountCredentials(owner);
            if (targets.isEmpty()) {
                targets = List.of(primary);
            }
            for (SepayLinkService.SyncCredentials target : targets) {
                String last = target.cursor();
                boolean finished = false;
                for (int page = 1; page <= 100; page++) {
                    var response = sepay.transactions(target, page);
                    if (!response.path("data").isArray() || response.path("meta").path("pagination").path("has_more").isMissingNode()) {
                        throw new IllegalStateException("Invalid SePay pagination");
                    }
                    for (var transaction : response.path("data")) {
                        String id = transaction.path("id").asString("");
                        UUID.fromString(id);
                        deposits.apiTransfer(owner, target.accountId(), transaction);
                        last = id;
                    }
                    if (!response.path("meta").path("pagination").path("has_more").asBoolean()) {
                        // Advance per-account cursor only after every page was applied.
                        sepay.syncAccountResult(target, last);
                        finished = true;
                        break;
                    }
                }
                if (!finished) {
                    throw new IllegalStateException("SePay backlog exceeds one scan");
                }
            }
            sepay.finishOwnerSync(owner, fingerprint, null);
            return sepay.summary(owner);
        } catch(Exception e) {
            if(fingerprint!=null) {
                sepay.finishOwnerSync(owner, fingerprint, e instanceof org.hlrcs.exception.AppException
                        ? e.getMessage()
                        : "Chưa đồng bộ đủ giao dịch. Hệ thống sẽ thử lại; vui lòng kiểm tra SePay nếu lỗi kéo dài.");
            }
            return sepay.summary(owner);
        } finally { running.remove(owner); }
    }
}
