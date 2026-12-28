/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «SingleDueWakeupTests» qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «SingleDueWakeupTests», «emptyQueueDoesNotPollWhileIdle», «earlierCommittedWorkReplacesTheExistingAlarm», «cancellationRemovesThePreviousAlarm», «changeDuringReadIsNotLost».
 * SingleDueWakeupTests.java · F01994 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của «SingleDueWakeupTests». */
class SingleDueWakeupTests {
    /* Thao tác chính đi qua «calls.incrementAndGet», «read.countDown», «timer.request», «assertTrue», «read.await». T01312 đối chiếu qua assertTrue, assertEquals. */
    @Test void emptyQueueDoesNotPollWhileIdle() throws Exception {
        var calls=new AtomicInteger();var read=new CountDownLatch(1);
        try(var timer=new SingleDueWakeup("test-idle",()->{calls.incrementAndGet();read.countDown();return null;})){
            timer.request();assertTrue(read.await(2,TimeUnit.SECONDS));
            Thread.sleep(2200);assertEquals(1,calls.get());
        }
    }

    /* Thao tác chính đi qua «Instant.now», «calls.incrementAndGet», «initialized.countDown», «next.get», «due.isAfter». T01313 đối chiếu qua assertTrue, assertEquals. */
    @Test void earlierCommittedWorkReplacesTheExistingAlarm() throws Exception {
        var next=new AtomicReference<>(Instant.now().plusSeconds(30));
        var initialized=new CountDownLatch(1);var fired=new CountDownLatch(1);var calls=new AtomicInteger();
        try(var timer=new SingleDueWakeup("test-earlier",()->{
            calls.incrementAndGet();initialized.countDown();
            var due=next.get();if(due!=null&&!due.isAfter(Instant.now())){next.set(null);fired.countDown();return null;}return due;
        })){
            timer.request();assertTrue(initialized.await(2,TimeUnit.SECONDS));
            next.set(Instant.now().plusMillis(200));timer.request();
            assertTrue(fired.await(3,TimeUnit.SECONDS));
            Thread.sleep(200);assertEquals(3,calls.get());
        }
    }

    /* Thao tác chính đi qua «Instant.now», «calls.incrementAndGet», «initialized.countDown», «cancelled.countDown», «next.get». T01314 đối chiếu qua assertTrue, assertEquals. */
    @Test void cancellationRemovesThePreviousAlarm() throws Exception {
        var next=new AtomicReference<>(Instant.now().plusMillis(800));
        var initialized=new CountDownLatch(1);var cancelled=new CountDownLatch(1);var calls=new AtomicInteger();
        try(var timer=new SingleDueWakeup("test-cancel",()->{int n=calls.incrementAndGet();if(n==1)initialized.countDown();else cancelled.countDown();return next.get();})){
            timer.request();assertTrue(initialized.await(2,TimeUnit.SECONDS));
            next.set(null);timer.request();assertTrue(cancelled.await(2,TimeUnit.SECONDS));
            Thread.sleep(1100);assertEquals(2,calls.get());
        }
    }

    /*
     * Thao tác chính đi qua «calls.incrementAndGet», «started.countDown», «assertTrue», «release.await», «reread.countDown».
     * Có nhánh phát sinh «IllegalStateException».
     * T01315 đối chiếu qua assertTrue, assertEquals.
     */
    @Test void changeDuringReadIsNotLost() throws Exception {
        var started=new CountDownLatch(1);var release=new CountDownLatch(1);var reread=new CountDownLatch(1);var calls=new AtomicInteger();
        try(var timer=new SingleDueWakeup("test-race",()->{
            if(calls.incrementAndGet()==1){started.countDown();try{assertTrue(release.await(2,TimeUnit.SECONDS));}catch(InterruptedException e){throw new IllegalStateException(e);}}
            else reread.countDown();return null;
        })){
            timer.request();assertTrue(started.await(2,TimeUnit.SECONDS));
            for(int i=0;i<100;i++)timer.request();release.countDown();
            assertTrue(reread.await(2,TimeUnit.SECONDS));Thread.sleep(100);assertEquals(2,calls.get());
        }
    }
}
