package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.SepayConnectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.beans.factory.annotation.Value;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** Read-only provider polling complements personal webhooks and reconciles missed deliveries. */
@Service @RequiredArgsConstructor

public class SepayDepositSyncService {
    private final SepayConnectionRepository connections;
    private final SepayLinkService sepay;
    private final RoomDepositService deposits;
    private final HostPlanService hostPlans;
    private final org.hlrcs.repository.DepositLogRepository orders;
    @Value("${app.sepay.poll-enabled:true}") private boolean pollingEnabled;
    private final Set<Integer> running=ConcurrentHashMap.newKeySet();

    @Scheduled(fixedDelayString="${app.sepay.poll-delay-ms:15000}",initialDelay=15000)
    public void scheduledSync() {
        if(!pollingEnabled)return;
        for(int owner:connections.linkedOwners()) {
            try { sync(owner); } catch(Exception ignored) { /* Per-owner failures must not block other owners. */ }
        }
    }
    public Object sync(int owner) {
        if(!hostPlans.has(owner,HostPlanService.Feature.ROOM_DEPOSIT)&&!orders.existsByOwnerIdAndPaymentMethodAndCreatedAtAfter(owner,"SEPAY_TRANSFER",java.time.Instant.now().minusSeconds(86400)))return sepay.summary(owner);
        if(!running.add(owner))return sepay.summary(owner);
        SepayLinkService.SyncCredentials snapshot=null;
        try {
            snapshot=sepay.credentials(owner);
            if(snapshot==null)return sepay.summary(owner);
            String last=snapshot.cursor();
            for(int page=1;page<=100;page++) {
                var response=sepay.transactions(snapshot,page);
                if(!response.path("data").isArray()||response.path("meta").path("pagination").path("has_more").isMissingNode())
                    throw new IllegalStateException("Invalid SePay pagination");
                for(var transaction:response.path("data")) {
                    String id=transaction.path("id").asString("");
                    UUID.fromString(id);
                    deposits.apiTransfer(owner,snapshot.accountId(),transaction);
                    last=id;
                }
                if(!response.path("meta").path("pagination").path("has_more").asBoolean()) {
                    // Advance only after every page was applied. Retries reuse the same cursor and audit deduplication.
                    sepay.syncResult(snapshot,last,null);
                    return sepay.summary(owner);
                }
            }
            throw new IllegalStateException("SePay backlog exceeds one scan");
        } catch(Exception e) {
            if(snapshot!=null)sepay.syncResult(snapshot,snapshot.cursor(),e instanceof org.hlrcs.exception.AppException?e.getMessage():"Chưa đồng bộ đủ giao dịch. Hệ thống sẽ thử lại; vui lòng kiểm tra SePay nếu lỗi kéo dài.");
            return sepay.summary(owner);
        } finally { running.remove(owner); }
    }
}
