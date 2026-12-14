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
    public record Changed() {}

    public RealtimeDeadlines(RealtimeDeadlineRepository deadlines,HostSubscriptionRepository subscriptions,
            RealtimeOutbox outbox,RoomRealtime rooms,ApplicationEventPublisher publisher,PlatformTransactionManager manager){
        this.deadlines=deadlines;this.subscriptions=subscriptions;this.outbox=outbox;this.rooms=rooms;
        this.publisher=publisher;this.tx=new TransactionTemplate(manager);
        this.wakeup=new SingleDueWakeup("live-deadline-due",this::drainAndFindNext);
    }

    @Transactional public void schedule(HostSubscription subscription){
        reschedule(subscription,false);
        publisher.publishEvent(new Changed());
    }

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

    @TransactionalEventListener public void committed(Changed ignored){wakeup.request();}

    @EventListener(ApplicationReadyEvent.class)
    public void initializeFutureTransitions(){
        tx.executeWithoutResult(status->{
            long after=0;for(;;){var page=subscriptions.futureTransitions(after,Instant.now(),PageRequest.of(0,100));if(page.isEmpty())break;for(var subscription:page)reschedule(subscription,true);after=page.get(page.size()-1).getId();}
        });
        // Also recover overdue persisted work left by the previous JVM.
        wakeup.request();
    }

    private Instant drainAndFindNext(){
        due();
        return deadlines.findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc().map(org.hlrcs.entity.RealtimeDeadline::getDueAt).orElse(null);
    }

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
    @PreDestroy public void stop(){wakeup.close();}
}
