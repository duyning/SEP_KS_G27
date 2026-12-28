/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «HostSubscription.java», «Service.java», «HostSubscriptionRepository.java», «RealtimeDeadlineRepository.java», «RealtimeOutbox.java», «RoomRealtime.java», «SingleDueWakeup.java».
 * Được tham chiếu từ «HostPlanService.java», «RealtimeSchedulingTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeDeadlines», «Changed», «schedule», «reschedule», «committed», «initializeFutureTransitions», «drainAndFindNext».
 * RealtimeDeadlines.java · F01823 · docs/modules/M10.md. Bảng liên quan gồm realtime_deadlines. Điểm kích hoạt ngoài HTTP gồm RealtimeDeadlines.committed, RealtimeDeadlines.initializeFutureTransitions, RealtimeDeadlines.stop.
 */
package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import org.hlrcs.entity.HostSubscription;
import org.hlrcs.repository.*;
import org.springframework.context.event.EventListener;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

/* Cung cấp «RealtimeDeadlines» trong phạm vi cập nhật thời gian thực. */
/** One alarm for the nearest committed deadline; no idle periodic DB queries. */
@Service
public class RealtimeDeadlines {
    private final RealtimeDeadlineRepository deadlines;
    private final HostSubscriptionRepository subscriptions;
    private final RealtimeOutbox outbox;
    private final RoomRealtime rooms;
    private final ApplicationEventPublisher publisher;
    private final TransactionTemplate tx;
    private final SingleDueWakeup wakeup;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Changed». */
    public record Changed() {}

    /*
     * Khởi tạo «RealtimeDeadlines» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «deadlines» (RealtimeDeadlineRepository), «subscriptions» (HostSubscriptionRepository), «outbox» (RealtimeOutbox), «rooms» (RoomRealtime), «publisher» (ApplicationEventPublisher), «manager» (PlatformTransactionManager).
     */
    public RealtimeDeadlines(RealtimeDeadlineRepository deadlines,HostSubscriptionRepository subscriptions,
            RealtimeOutbox outbox,RoomRealtime rooms,ApplicationEventPublisher publisher,PlatformTransactionManager manager){
        this.deadlines=deadlines;this.subscriptions=subscriptions;this.outbox=outbox;this.rooms=rooms;
        this.publisher=publisher;this.tx=new TransactionTemplate(manager);
        this.wakeup=new SingleDueWakeup("live-deadline-due",this::drainAndFindNext);
    }

    /*
     * Thao tác chính đi qua «reschedule», «publisher.publishEvent».
     * Đầu vào gồm «subscription» (HostSubscription).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostPlanService.grant», «HostPlanService.activatePurchase», «HostPlanService.revoke».
     */
    @Transactional public void schedule(HostSubscription subscription){
        reschedule(subscription,false);
        publisher.publishEvent(new Changed());
    }

    /*
     * Thao tác chính đi qua «Instant.now», «subscription.getExpiresAt», «subscription.getSupersededAt», «subscription.getRevokedAt», «subscription.getStartsAt».
     * Đầu vào gồm «subscription» (HostSubscription), «restore» (boolean).
     * Điểm gọi trong mã gồm «RealtimeDeadlines.schedule», «RealtimeDeadlines.initializeFutureTransitions».
     * H08496 · realtime_deadlines.
     */
    private void reschedule(HostSubscription subscription,boolean restore){
        var now=Instant.now();
        var end=subscription.getExpiresAt();
        if(subscription.getSupersededAt()!=null&&(end==null||subscription.getSupersededAt().isBefore(end)))end=subscription.getSupersededAt();
        boolean valid=subscription.getRevokedAt()==null;
        var start=valid&&subscription.getStartsAt()!=null&&subscription.getStartsAt().isAfter(now)
                &&(end==null||end.isAfter(subscription.getStartsAt()))?subscription.getStartsAt():null;
        var expiry=valid&&end!=null&&end.isAfter(now)?end:null;
        if(restore){
            // Seed missing future work, preserving an existing overdue claim after a restart.
            if(start!=null)deadlines.seed("plan-start:"+subscription.getId(),subscription.getHostId(),subscription.getId(),start);
            if(expiry!=null)deadlines.seed("plan-expire:"+subscription.getId(),subscription.getHostId(),subscription.getId(),expiry);
        }else{
            deadlines.ensure("plan-start:"+subscription.getId(),subscription.getHostId(),subscription.getId(),start);
            deadlines.ensure("plan-expire:"+subscription.getId(),subscription.getHostId(),subscription.getId(),expiry);
        }
    }

    /*
     * Thao tác chính đi qua «wakeup.request».
     * Đầu vào gồm «ignored» (Changed).
     * Thực thi trong transaction do Spring quản lý.
     */
    @TransactionalEventListener public void committed(Changed ignored){wakeup.request();}

    /*
     * Thao tác chính đi qua «tx.executeWithoutResult», «subscriptions.futureTransitions», «Instant.now», «PageRequest.of», «page.isEmpty».
     * Điểm dừng trong thân hàm gồm «(page.isEmpty()) → thoát khối».
     */
    @EventListener(ApplicationReadyEvent.class)
    public void initializeFutureTransitions(){
        tx.executeWithoutResult(status->{
            long after=0;for(;;){var page=subscriptions.futureTransitions(after,Instant.now(),PageRequest.of(0,100));if(page.isEmpty())break;for(var subscription:page)reschedule(subscription,true);after=page.get(page.size()-1).getId();}
        });
        // Also recover overdue persisted work left by the previous JVM.
        wakeup.request();
    }

    /*
     * Thao tác chính đi qua «due», «deadlines.findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc».
     * Trả về «Instant».
     * H08499 · realtime_deadlines.
     */
    private Instant drainAndFindNext(){
        due();
        return deadlines.findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc().map(org.hlrcs.entity.RealtimeDeadline::getDueAt).orElse(null);
    }

    /*
     * Thao tác chính đi qua «tx.executeWithoutResult», «Instant.now», «deadlines.dueKeys», «PageRequest.of», «deadlines.locked».
     * Điểm dừng trong thân hàm gồm «(task == null || task.getDueAt() == null || task.getDueAt().isAfter(now)) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RealtimeDeadlines.drainAndFindNext».
     * H08500 · realtime_deadlines.
     */
    public void due(){
        tx.executeWithoutResult(status->{
            var now=Instant.now();for(var key:deadlines.dueKeys(now,PageRequest.of(0,100))){
                // Lock, consume and emit in one transaction; rollback restores the deadline.
                var task=deadlines.locked(key).orElse(null);if(task==null||task.getDueAt()==null||task.getDueAt().isAfter(now))continue;
                task.setDueAt(null);var source=subscriptions.findById(task.getSubscriptionId()).orElse(null);
                if(source!=null&&source.getRevokedAt()==null){outbox.record("host.plan.changed",task.getOwnerId(),List.of("user:"+task.getOwnerId(),"admin"));rooms.entitlement(task.getOwnerId());}
            }
        });
    }
    /*
     * Thao tác chính đi qua «wakeup.close».
     * Điểm gọi trong mã gồm «RealtimeSchedulingTests.stopBackgroundWorkers».
     */
    @PreDestroy public void stop(){wakeup.close();}
}
