package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.RealtimeEventLog;
import org.hlrcs.repository.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.*;
import java.time.Instant;
import java.util.*;

@Service @RequiredArgsConstructor
public class RealtimeOutbox {
    private final RealtimeScopeRepository scopes;
    private final RealtimeEventLogRepository events;
    private final RealtimeFlags flags;
    private final ApplicationEventPublisher publisher;
    private static final Object TRANSACTION_KEY=new Object();
    public record Ready() {}
    private record Change(String type,String resourceId,Set<String> scopes) {}

    @Transactional
    // Ghi loại sự kiện, tài nguyên và nhóm người được nhận để cập nhật lịch đến đúng hai tài khoản.
    public void record(String type,Object resource,Collection<String> audience){
        String resourceId=String.valueOf(resource);
        if(!type.matches("[a-z][a-z.]{2,63}")||!resourceId.matches("[A-Za-z0-9:_-]{1,64}"))throw new IllegalArgumentException("Invalid event metadata");
        if(!flags.allows(type))return;
        var allowed=new TreeSet<String>();for(String scope:audience){if(scope!=null&&scope.matches("public|operations|admin|user:[0-9]+|house:[0-9]+|deposit:[0-9]+"))allowed.add(scope);else throw new IllegalArgumentException("Invalid scope");}
        if(allowed.isEmpty())return;
        @SuppressWarnings("unchecked") var changes=(Map<String,Change>)TransactionSynchronizationManager.getResource(TRANSACTION_KEY);
        if(changes==null){
            changes=new LinkedHashMap<>();TransactionSynchronizationManager.bindResource(TRANSACTION_KEY,changes);
            final var pending=changes;
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){
                @Override public void suspend(){TransactionSynchronizationManager.unbindResourceIfPossible(TRANSACTION_KEY);}
                @Override public void resume(){TransactionSynchronizationManager.bindResource(TRANSACTION_KEY,pending);}
                @Override public void beforeCommit(boolean readOnly){if(readOnly)throw new IllegalStateException("Cannot emit changes in a read-only transaction");persist(pending.values());}
                @Override public void afterCompletion(int status){TransactionSynchronizationManager.unbindResourceIfPossible(TRANSACTION_KEY);}
            });
            // Register AFTER_COMMIT delivery while the transaction is still executing,
            // before Spring takes its completion callback snapshot. Rows are persisted
            // later by beforeCommit; rollback still suppresses Ready entirely.
            publisher.publishEvent(new Ready());
        }
        String key=(type.startsWith("invoice.")?"invoice":type)+":"+resourceId;
        var previous=changes.get(key);if(previous!=null)allowed.addAll(previous.scopes());
        if(previous!=null&&type.startsWith("invoice.")&&invoicePriority(previous.type())>invoicePriority(type))type=previous.type();
        changes.put(key,new Change(type,resourceId,Set.copyOf(allowed)));
    }
    private static int invoicePriority(String type){return switch(type){case "invoice.paid"->4;case "invoice.issued"->3;case "invoice.payment.recorded"->2;default->1;};}

    private void persist(Collection<Change> changes){
        // Stable lock order for multi-recipient events; scope lock survives through commit.
        var keys=new TreeSet<String>();changes.forEach(c->keys.addAll(c.scopes()));
        var locked=new HashMap<String,org.hlrcs.entity.RealtimeScope>();
        for(String key:keys){scopes.ensure(key);locked.put(key,scopes.locked(key).orElseThrow());}
        for(var change:changes){String eventId=UUID.randomUUID().toString();Instant now=Instant.now();for(String key:new TreeSet<>(change.scopes())){
            var head=locked.get(key);head.setLastSequence(head.getLastSequence()+1);
            var row=new RealtimeEventLog();row.setScopeKey(key);row.setScopeSequence(head.getLastSequence());row.setEventId(eventId);
            row.setType(change.type());row.setResourceId(change.resourceId());row.setOccurredAt(now);row.setDispatchAt(now);
            if(key.startsWith("user:")&&!change.type().startsWith("message.")){row.setNextPushAt(now);row.setPushAttempts(0);}
            events.save(row);
        }}
    }
}
