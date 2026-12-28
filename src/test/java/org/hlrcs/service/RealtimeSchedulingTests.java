/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của cập nhật thời gian thực qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeDeadlineRepository.java», «RealtimeEventLogRepository.java», «RealtimeDeadlines.java», «RealtimeDispatcher.java».
 * Điểm đọc đầu tiên gồm «RealtimeSchedulingTests», «tx», «stopBackgroundWorkers», «pushRow», «worker», «subscription», «pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease».
 * RealtimeSchedulingTests.java · F01983 · docs/modules/M10.md. Bảng liên quan gồm realtime_event_log, realtime_deadlines.
 */
package org.hlrcs.service;

import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của cập nhật thời gian thực. */
@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:single-wake;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.show-sql=false","app.push.expo.enabled=false","app.sepay.poll-enabled=false",
        "app.deposits.email.enabled=false","app.room-sheet.worker-delay=PT1H"})
@ActiveProfiles("test") @TestInstance(TestInstance.Lifecycle.PER_CLASS)
class RealtimeSchedulingTests {
    @Autowired RealtimeDispatcher backgroundDispatcher;
    @Autowired RealtimeDeadlines backgroundDeadlines;
    @Autowired RealtimeEventLogRepository events;
    @Autowired RealtimeDeadlineRepository deadlines;
    @Autowired HostSubscriptionRepository subscriptions;
    @Autowired RealtimeOutbox outbox;
    @Autowired PlatformTransactionManager manager;
    /*
     * Xử lý «tx» trong phạm vi cập nhật thời gian thực.
     * Trả về «TransactionTemplate».
     * Điểm gọi trong mã gồm «RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease», «RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline», «RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm».
     */
    private TransactionTemplate tx(){return new TransactionTemplate(manager);}
    /* Thao tác chính đi qua «backgroundDispatcher.stop», «backgroundDeadlines.stop». */
    @BeforeAll void stopBackgroundWorkers(){backgroundDispatcher.stop();backgroundDeadlines.stop();}

    /*
     * Thao tác chính đi qua «row.setScopeKey», «row.setScopeSequence», «System.nanoTime», «row.setEventId», «UUID.randomUUID».
     * Đầu vào gồm «due» (Instant).
     * Trả về «RealtimeEventLog».
     * Điểm gọi trong mã gồm «RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease», «RealtimeSchedulingTests.recoveredFuturePushWaitsUntilDueAndIsSentOnce».
     * H10335 · realtime_event_log.
     */
    private RealtimeEventLog pushRow(Instant due){
        var row=new RealtimeEventLog();row.setScopeKey("user:99123");row.setScopeSequence(System.nanoTime());
        row.setEventId(UUID.randomUUID().toString());row.setType("booking.updated");row.setResourceId("42");
        row.setOccurredAt(Instant.now());row.setNextPushAt(due);row.setPushAttempts(0);return events.saveAndFlush(row);
    }
    /*
     * Xử lý «worker» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «rooms» (RoomRealtime).
     * Trả về «RealtimeDeadlines».
     * Điểm gọi trong mã gồm «RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline», «RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm», «RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim».
     */
    private RealtimeDeadlines worker(RoomRealtime rooms){return new RealtimeDeadlines(deadlines,subscriptions,outbox,rooms,event->{},manager);}
    /*
     * Thao tác chính đi qua «row.setHostId», «row.setPlanName», «row.setPlanType», «row.setStartsAt», «Instant.now».
     * Trả về «HostSubscription».
     * Điểm gọi trong mã gồm «RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline», «RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm», «RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim».
     */
    private HostSubscription subscription(){
        var row=new HostSubscription();row.setHostId(99123);row.setPlanName("Timer fixture");row.setPlanType("PAID");
        row.setStartsAt(Instant.now().minusSeconds(10));row.setExpiresAt(Instant.now().plusSeconds(300));return subscriptions.saveAndFlush(row);
    }

    /* Thao tác chính đi qua «Instant.now», «pushRow», «now.minusSeconds», «now.plusSeconds», «Executors.newFixedThreadPool». H10338 · realtime_event_log. T01240 đối chiếu qua assertEquals. */
    @Test void pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease() throws Exception {
        var now=Instant.now().truncatedTo(ChronoUnit.MILLIS);var row=pushRow(now.minusSeconds(1));var lease=now.plusSeconds(60);
        var pool=Executors.newFixedThreadPool(2);var gate=new CountDownLatch(1);
        try{
            Callable<Integer> claim=()->{gate.await();return tx().execute(s->events.claimPush(row.getId(),row.getNextPushAt(),now,lease,0));};
            var a=pool.submit(claim);var b=pool.submit(claim);gate.countDown();assertEquals(1,a.get()+b.get());
            assertEquals(0,tx().execute(s->events.finishPush(row.getId(),lease.minusSeconds(1),1,null)).intValue());
            assertEquals(lease,events.findById(row.getId()).orElseThrow().getNextPushAt());
            assertEquals(1,tx().execute(s->events.finishPush(row.getId(),lease,1,null)).intValue());
        }finally{pool.shutdownNow();events.deleteById(row.getId());}
    }

    /* Thao tác chính đi qua «pushRow», «Instant.now», «mock», «when», «push.isEnabled». H10339 · realtime_event_log. T01241 đối chiếu qua assertFalse, assertTrue, assertNull. Thiết lập phụ thuộc qua mock, when. */
    @Test void recoveredFuturePushWaitsUntilDueAndIsSentOnce() throws Exception {
        var row=pushRow(Instant.now().plusMillis(1200));var push=mock(PushNotificationService.class);
        when(push.isEnabled()).thenReturn(true);var sent=new CountDownLatch(1);
        when(push.sendToUser(anyInt(),anyString(),anyString(),anyMap())).thenAnswer(inv->{
            Map<?,?> data=inv.getArgument(3);if(row.getEventId().equals(data.get("event_id")))sent.countDown();
            return new PushNotificationService.PushResult(true,1,null);
        });
        var dispatcher=new RealtimeDispatcher(events,mock(RealtimeGateway.class),push,manager);
        try{
            dispatcher.recover();assertFalse(sent.await(150,TimeUnit.MILLISECONDS));assertTrue(sent.await(4,TimeUnit.SECONDS));
            for(int i=0;i<100&&events.findById(row.getId()).orElseThrow().getNextPushAt()!=null;i++)Thread.sleep(20);
            assertNull(events.findById(row.getId()).orElseThrow().getNextPushAt());
            dispatcher.committed(new RealtimeOutbox.Ready());Thread.sleep(200);
            verify(push,times(1)).sendToUser(anyInt(),anyString(),anyString(),argThat(data->row.getEventId().equals(data.get("event_id"))));
        }finally{dispatcher.stop();events.deleteById(row.getId());}
    }

    /* Thao tác chính đi qua «subscription», «worker», «mock», «source.getId», «tx». H10340 · realtime_deadlines. T01242 đối chiếu qua assertEquals, assertNull. Thiết lập phụ thuộc qua mock. */
    @Test void editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline(){
        var source=subscription();var worker=worker(mock(RoomRealtime.class));String key="plan-expire:"+source.getId();
        try{
            tx().executeWithoutResult(s->worker.schedule(source));
            var earlier=Instant.now().plusSeconds(90).truncatedTo(ChronoUnit.MILLIS);source.setExpiresAt(earlier);
            tx().executeWithoutResult(s->worker.schedule(source));assertEquals(earlier,deadlines.findById(key).orElseThrow().getDueAt());
            source.setRevokedAt(Instant.now());tx().executeWithoutResult(s->worker.schedule(source));
            assertNull(deadlines.findById(key).orElseThrow().getDueAt());
        }finally{worker.stop();}
    }

    /* Thao tác chính đi qua «subscription», «source.setHostId», «subscriptions.saveAndFlush», «source.getId», «tx». H10341 · realtime_deadlines. T01243 đối chiếu qua assertTrue, assertNull, assertFalse. Thiết lập phụ thuộc qua mock. */
    @Test void restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm() throws Exception {
        var source=subscription();source.setHostId(99124);subscriptions.saveAndFlush(source);
        String start="plan-start:"+source.getId(),expiry="plan-expire:"+source.getId();
        tx().executeWithoutResult(s->deadlines.ensure(start,source.getHostId(),source.getId(),Instant.now().minusSeconds(2)));
        var rooms=mock(RoomRealtime.class);var recovered=new CountDownLatch(1);var expired=new CountDownLatch(1);
        var calls=new java.util.concurrent.atomic.AtomicInteger();
        doAnswer(inv->{if(calls.incrementAndGet()==1)recovered.countDown();else expired.countDown();return null;}).when(rooms).entitlement(source.getHostId());
        var worker=worker(rooms);
        try{
            worker.initializeFutureTransitions();assertTrue(recovered.await(5,TimeUnit.SECONDS));
            for(int i=0;i<100&&deadlines.findById(start).orElseThrow().getDueAt()!=null;i++)Thread.sleep(20);
            assertNull(deadlines.findById(start).orElseThrow().getDueAt());
            source.setExpiresAt(Instant.now().plusSeconds(2));
            tx().executeWithoutResult(s->{subscriptions.saveAndFlush(source);worker.schedule(source);});
            worker.committed(new RealtimeDeadlines.Changed());
            assertFalse(expired.await(100,TimeUnit.MILLISECONDS));assertTrue(expired.await(5,TimeUnit.SECONDS));
            for(int i=0;i<100&&deadlines.findById(expiry).orElseThrow().getDueAt()!=null;i++)Thread.sleep(20);
            assertNull(deadlines.findById(expiry).orElseThrow().getDueAt());assertEquals(2,calls.get());
        }finally{worker.stop();}
    }

    /* Thao tác chính đi qua «subscription», «source.getId», «mock», «worker», «tx». H10342 · realtime_deadlines. T01244 đối chiếu qua assertThrows, assertNotNull, assertNull. Thiết lập phụ thuộc qua mock. */
    @Test void concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim() throws Exception {
        var source=subscription();String key="plan-expire:"+source.getId();var rooms=mock(RoomRealtime.class);
        var worker=worker(rooms);var second=worker(rooms);
        tx().executeWithoutResult(s->deadlines.ensure(key,source.getHostId(),source.getId(),Instant.now().minusSeconds(1)));
        doThrow(new IllegalStateException("rollback fixture")).when(rooms).entitlement(source.getHostId());
        assertThrows(IllegalStateException.class,worker::due);assertNotNull(deadlines.findById(key).orElseThrow().getDueAt());
        reset(rooms);var pool=Executors.newFixedThreadPool(2);var gate=new CountDownLatch(1);
        try{
            var a=pool.submit(()->{gate.await();worker.due();return true;});
            var b=pool.submit(()->{gate.await();second.due();return true;});gate.countDown();a.get();b.get();
            assertNull(deadlines.findById(key).orElseThrow().getDueAt());verify(rooms,times(1)).entitlement(source.getHostId());
        }finally{pool.shutdownNow();worker.stop();second.stop();}
    }
}
