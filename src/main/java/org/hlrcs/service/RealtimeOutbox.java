/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «RealtimeEventLog.java», «Service.java», «RealtimeFlags.java».
 * Được tham chiếu từ «AdminOverviewService.java», «DepositEmailNotifications.java», «HostApplicationService.java», «HostPlanPurchaseService.java», «HostPlanService.java», «IncidentReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeOutbox», «Ready», «Change», «record», «suspend», «resume», «beforeCommit».
 * RealtimeOutbox.java · F01828 · docs/modules/M10.md. Bảng liên quan gồm realtime_event_log.
 */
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

/* Cung cấp «RealtimeOutbox» trong phạm vi cập nhật thời gian thực. */
@Service @RequiredArgsConstructor
public class RealtimeOutbox {
    private final RealtimeScopeRepository scopes;
    private final RealtimeEventLogRepository events;
    private final RealtimeFlags flags;
    private final ApplicationEventPublisher publisher;
    private static final Object TRANSACTION_KEY=new Object();
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Ready». */
    public record Ready() {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Change». */
    private record Change(String type,String resourceId,Set<String> scopes) {}

    /*
     * Thao tác chính đi qua «type.matches», «resourceId.matches», «flags.allows», «scope.matches», «allowed.add».
     * Đầu vào gồm «type» · loại (String), «resource» (Object), «audience» (Collection<String>).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «IllegalArgumentException», «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(!type.matches(…) || !resourceId.matches(…)) → dừng bằng ngoại lệ», «(!flags.allows(type)) → trả về sớm», «(allowed.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «AdminOverviewService.changeAccountStatus», «DepositEmailNotifications.syncStatus», «HostApplicationService.submit».
     */
    @Transactional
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
                /* Thao tác chính đi qua «TransactionSynchronizationManager.unbindResourceIfPossible». */
                @Override public void suspend(){TransactionSynchronizationManager.unbindResourceIfPossible(TRANSACTION_KEY);}
                /* Thao tác chính đi qua «TransactionSynchronizationManager.bindResource». */
                @Override public void resume(){TransactionSynchronizationManager.bindResource(TRANSACTION_KEY,pending);}
                /*
                 * Thao tác chính đi qua «persist», «pending.values».
                 * Đầu vào gồm «readOnly» (boolean).
                 * Có nhánh phát sinh «IllegalStateException».
                 * Điểm dừng trong thân hàm gồm «(readOnly) → dừng bằng ngoại lệ».
                 */
                @Override public void beforeCommit(boolean readOnly){if(readOnly)throw new IllegalStateException("Cannot emit changes in a read-only transaction");persist(pending.values());}
                /*
                 * Thao tác chính đi qua «TransactionSynchronizationManager.unbindResourceIfPossible».
                 * Đầu vào gồm «status» · trạng thái (int).
                 */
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
    /*
     * Xử lý «invoicePriority» trong phạm vi hóa đơn.
     * Đầu vào gồm «type» · loại (String).
     * Trả về «int».
     * Điểm gọi trong mã gồm «RealtimeOutbox.record».
     */
    private static int invoicePriority(String type){return switch(type){case "invoice.paid"->4;case "invoice.issued"->3;case "invoice.payment.recorded"->2;default->1;};}

    /*
     * Thao tác chính đi qua «changes.forEach», «keys.addAll», «c.scopes», «scopes.ensure», «locked.put».
     * Đầu vào gồm «changes» (Collection<Change>).
     * Điểm gọi trong mã gồm «RealtimeOutbox.record», «RealtimeOutbox.beforeCommit».
     * H08542 · realtime_event_log.
     */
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
