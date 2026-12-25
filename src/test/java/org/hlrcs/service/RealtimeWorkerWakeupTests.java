/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của cập nhật thời gian thực qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RealtimeEventLogRepository.java».
 * Điểm đọc đầu tiên gồm «RealtimeWorkerWakeupTests», «connectionAddedDuringPermissionReadIsNotMistakenForRevoked», «emptyPushQueueDoesNotReadAgainEverySecond», «commitArrivingDuringDispatchIsDrainedWithoutWaitingForRecoverySweep».
 * RealtimeWorkerWakeupTests.java · F01984 · docs/modules/M10.md.
 */
package org.hlrcs.service;

import org.hlrcs.repository.RealtimeEventLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.PlatformTransactionManager;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicBoolean;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của cập nhật thời gian thực. */
class RealtimeWorkerWakeupTests {
    /* Thao tác chính đi qua «mock», «when», «flags.enabled», «flags.allows», «anyString». T01245 đối chiếu qua assertTrue, assertEquals. Thiết lập phụ thuộc qua mock, when. */
    @Test void connectionAddedDuringPermissionReadIsNotMistakenForRevoked() throws Exception {
        var users=mock(UserRepository.class);var flags=mock(RealtimeFlags.class);
        when(flags.enabled()).thenReturn(true);when(flags.allows(anyString())).thenReturn(true);
        var block=new AtomicBoolean();var reading=new CountDownLatch(1);var release=new CountDownLatch(1);
        when(users.livePrincipals(anyCollection())).thenAnswer(inv->{
            Collection<Integer> ids=inv.getArgument(0);
            if(ids.contains(1)&&block.get()){reading.countDown();assertTrue(release.await(2,TimeUnit.SECONDS));}
            var result=new ArrayList<UserRepository.LivePrincipal>();
            for(var id:ids){var principal=mock(UserRepository.LivePrincipal.class);when(principal.getUserId()).thenReturn(id);
                when(principal.getRole()).thenReturn(UserRole.USER);when(principal.getStatus()).thenReturn(UserStatus.ACTIVE);
                when(principal.getSessionVersion()).thenReturn(0L);result.add(principal);}
            return result;
        });
        var gateway=new RealtimeGateway(mock(RealtimeScopeRepository.class),mock(RealtimeEventLogRepository.class),users,
                mock(PropertyRepository.class),mock(RoomDepositService.class),new tools.jackson.databind.ObjectMapper(),flags);
        var pool=Executors.newSingleThreadExecutor();
        try{
            var first=User.builder().userId(1).role(UserRole.USER).status(UserStatus.ACTIVE).build();
            var second=User.builder().userId(2).role(UserRole.USER).status(UserStatus.ACTIVE).build();
            gateway.connect(gateway.session(first,List.of(),List.of()),null);block.set(true);
            var event=new RealtimeEventLog();event.setScopeKey("user:1");event.setScopeSequence(1);event.setEventId("fixture");event.setType("booking.updated");event.setResourceId("1");
            var pending=pool.submit(()->gateway.deliver(List.of(event)));
            assertTrue(reading.await(2,TimeUnit.SECONDS));
            gateway.connect(gateway.session(second,List.of(),List.of()),null);release.countDown();pending.get(2,TimeUnit.SECONDS);
            var clients=(Set<?>)org.springframework.test.util.ReflectionTestUtils.getField(gateway,"clients");
            assertEquals(2,clients.size());
        }finally{release.countDown();pool.shutdownNow();gateway.shutdown();}
    }

    /* Thao tác chính đi qua «mock», «when», «events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc», «any», «read.countDown». T01246 đối chiếu qua assertTrue, verifyNoInteractions. Thiết lập phụ thuộc qua mock, when. */
    @Test void emptyPushQueueDoesNotReadAgainEverySecond() throws Exception {
        var events=mock(RealtimeEventLogRepository.class);var read=new CountDownLatch(2);
        when(events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc(any())).thenAnswer(inv->{read.countDown();return List.of();});
        when(events.findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc()).thenAnswer(inv->{read.countDown();return Optional.empty();});
        var worker=new RealtimeDispatcher(events,mock(RealtimeGateway.class),mock(PushNotificationService.class),mock(PlatformTransactionManager.class));
        try{
            worker.recover();assertTrue(read.await(2,TimeUnit.SECONDS));Thread.sleep(100);
            clearInvocations(events);Thread.sleep(2200);verifyNoInteractions(events);
        }finally{worker.stop();}
    }

    /* Thao tác chính đi qua «mock», «when», «events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc», «any», «reads.incrementAndGet». T01247 đối chiếu qua assertTrue, assertEquals. Thiết lập phụ thuộc qua mock, when. */
    @Test void commitArrivingDuringDispatchIsDrainedWithoutWaitingForRecoverySweep() throws Exception {
        var events=mock(RealtimeEventLogRepository.class);var reading=new CountDownLatch(1);
        var release=new CountDownLatch(1);var reread=new CountDownLatch(1);var reads=new AtomicInteger();
        when(events.findTop100ByDispatchAtLessThanEqualOrderByIdAsc(any())).thenAnswer(inv->{
            if(reads.incrementAndGet()==1){reading.countDown();assertTrue(release.await(2,TimeUnit.SECONDS));}
            else reread.countDown();return List.of();
        });
        var worker=new RealtimeDispatcher(events,mock(RealtimeGateway.class),mock(PushNotificationService.class),mock(PlatformTransactionManager.class));
        try{
            worker.wake();assertTrue(reading.await(2,TimeUnit.SECONDS));
            worker.committed(new RealtimeOutbox.Ready());release.countDown();
            assertTrue(reread.await(2,TimeUnit.SECONDS));assertEquals(2,reads.get());
        }finally{release.countDown();worker.stop();}
    }
}
