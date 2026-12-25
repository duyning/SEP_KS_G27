/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «RealtimeEventLogRepository.java», «PushNotificationService.java», «RealtimeGateway.java», «SingleDueWakeup.java».
 * Được tham chiếu từ «RealtimeSchedulingTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeDispatcher», «committed», «recover», «wake», «dispatch», «drainOutbox», «deliverPush».
 * RealtimeDispatcher.java · F01824 · docs/modules/M10.md. Bảng liên quan gồm realtime_event_log. Điểm kích hoạt ngoài HTTP gồm RealtimeDispatcher.committed, RealtimeDispatcher.recover, RealtimeDispatcher.wake.
 */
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

/* Cung cấp «RealtimeDispatcher» trong phạm vi cập nhật thời gian thực. */
@Component @lombok.extern.slf4j.Slf4j
public class RealtimeDispatcher {
    private final RealtimeEventLogRepository events;
    private final RealtimeGateway gateway;
    private final PushNotificationService push;
    private final TransactionTemplate tx;
    private final SingleDueWakeup sseWakeup,pushWakeup;
    /*
     * Khởi tạo «RealtimeDispatcher» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «events» (RealtimeEventLogRepository), «gateway» (RealtimeGateway), «push» (PushNotificationService), «manager» (PlatformTransactionManager).
     */
    public RealtimeDispatcher(RealtimeEventLogRepository events,RealtimeGateway gateway,PushNotificationService push,PlatformTransactionManager manager){this.events=events;this.gateway=gateway;this.push=push;this.tx=new TransactionTemplate(manager);this.sseWakeup=new SingleDueWakeup("live-outbox",this::drainOutbox);this.pushWakeup=new SingleDueWakeup("live-push-due",this::deliverPush);}

    /*
     * Thao tác chính đi qua «wake», «pushWakeup.request».
     * Đầu vào gồm «ignored» (RealtimeOutbox.Ready).
     * Thực thi trong transaction do Spring quản lý.
     */
    @TransactionalEventListener public void committed(RealtimeOutbox.Ready ignored){wake();pushWakeup.request();}
    /* Thao tác chính đi qua «wake», «pushWakeup.request». */
    @EventListener(ApplicationReadyEvent.class) public void recover(){wake();pushWakeup.request();}
    // Only indexed, due outbox entries. This is not a scan of business tables.
    /*
     * Thao tác chính đi qua «sseWakeup.request».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm gọi trong mã gồm «RealtimeDispatcher.committed», «RealtimeDispatcher.recover».
     */
    @Scheduled(fixedDelayString="${app.realtime.outbox.delay-ms:60000}",initialDelayString="${app.realtime.outbox.delay-ms:60000}")
    public void wake(){sseWakeup.request();}
    /* Thao tác chính đi qua «drainOutbox». */
    public void dispatch(){drainOutbox();}
    /*
     * Thao tác chính đi qua «events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc», «Instant.now», «due.isEmpty», «events.findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc», «gateway.deliver».
     * Trả về «Instant».
     * Điểm dừng trong thân hàm gồm «(due.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.dispatch».
     * H08507 · realtime_event_log.
     */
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
    /*
     * Thao tác chính đi qua «events.findTop20ByNextPushAtLessThanEqualOrderByIdAsc», «Instant.now», «now.plusSeconds», «item.getPushAttempts», «tx.executeWithoutResult».
     * Trả về «Instant».
     * Điểm dừng trong thân hàm gồm «(!claimed) → bỏ qua lượt này».
     * H08508 · realtime_event_log.
     */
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
    /*
     * Thao tác chính đi qua «tx.executeWithoutResult», «events.prune», «Instant.now», «Duration.ofHours».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * H08509 · realtime_event_log.
     */
    @Scheduled(fixedDelayString="PT1H",initialDelayString="PT1H")
    public void prune(){tx.executeWithoutResult(status->events.prune(Instant.now().minus(Duration.ofHours(24))));}
    /*
     * Thao tác chính đi qua «pushWakeup.close», «sseWakeup.close».
     * Điểm gọi trong mã gồm «RealtimeSchedulingTests.stopBackgroundWorkers».
     */
    @PreDestroy public void stop(){pushWakeup.close();sseWakeup.close();}
}
