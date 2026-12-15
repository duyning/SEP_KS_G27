package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import org.hlrcs.repository.RealtimeEventLogRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import java.time.*;
import java.util.*;

@Component @lombok.extern.slf4j.Slf4j
public class RealtimeDispatcher {
    private final RealtimeEventLogRepository events;
    private final RealtimeGateway gateway;
    private final PushNotificationService push;
    private final TransactionTemplate tx;
    private final SingleDueWakeup sseWakeup,pushWakeup;
    public RealtimeDispatcher(RealtimeEventLogRepository events,RealtimeGateway gateway,PushNotificationService push,PlatformTransactionManager manager){this.events=events;this.gateway=gateway;this.push=push;this.tx=new TransactionTemplate(manager);this.sseWakeup=new SingleDueWakeup("live-outbox",this::drainOutbox);this.pushWakeup=new SingleDueWakeup("live-push-due",this::deliverPush);}

    @TransactionalEventListener public void committed(RealtimeOutbox.Ready ignored){wake();pushWakeup.request();}
    @EventListener(ApplicationReadyEvent.class) public void recover(){wake();pushWakeup.request();}
    // Only indexed, due outbox entries. This is not a scan of business tables.
    @Scheduled(fixedDelayString="${app.realtime.outbox.delay-ms:60000}",initialDelayString="${app.realtime.outbox.delay-ms:60000}")
    public void wake(){sseWakeup.request();}
    public void dispatch(){drainOutbox();}
    private Instant drainOutbox(){
        for(int batch=0;batch<10;batch++){
            var due=events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc(Instant.now());
            // A commit can land while a query bound to an earlier 'now' is running.
            // Recheck the pending head and arm it, rather than sleeping until recovery.
            if(due.isEmpty())return events.findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc().map(org.hlrcs.entity.RealtimeEventLog::getDispatchAt).orElse(null);
            gateway.deliver(due);
            tx.executeWithoutResult(status->events.dispatched(due.stream().map(org.hlrcs.entity.RealtimeEventLog::getId).toList(),Instant.now()));
        }
        return Instant.now();
    }
    private Instant deliverPush(){
        for(var item:events.findTop20ByNextPushAtLessThanEqualOrderByIdAsc(Instant.now())){
            var now=Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MILLIS);
            var lease=now.plusSeconds(60);
            int attempts=Objects.requireNonNullElse(item.getPushAttempts(),0);
            if(attempts>=5){tx.executeWithoutResult(status->events.finishPush(item.getId(),item.getNextPushAt(),attempts,null));continue;}
            boolean claimed=Boolean.TRUE.equals(tx.execute(status->events.claimPush(item.getId(),item.getNextPushAt(),now,lease,attempts)==1));
            if(!claimed)continue;
            boolean accepted=false;
            try{if(!push.isEnabled())accepted=true;else accepted=push.sendToUser(Integer.parseInt(item.getScopeKey().substring(5)),"NestHub","Có cập nhật mới trong ứng dụng.",Map.of("type",item.getType(),"resource_id",item.getResourceId(),"version",item.getScopeSequence(),"event_id",item.getEventId())).success();}catch(RuntimeException ignored){}
            final boolean success=accepted;
            var next=success||attempts+1>=5?null:Instant.now().plusSeconds(60L*(attempts+1));
            tx.executeWithoutResult(status->events.finishPush(item.getId(),lease,attempts+1,next));
        }
        return events.findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc().map(org.hlrcs.entity.RealtimeEventLog::getNextPushAt).orElse(null);
    }
    @Scheduled(fixedDelayString="PT1H",initialDelayString="PT1H")
    public void prune(){tx.executeWithoutResult(status->events.prune(Instant.now().minus(Duration.ofHours(24))));}
    @PreDestroy public void stop(){pushWakeup.close();sseWakeup.close();}
}
