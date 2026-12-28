/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho «SingleDueWakeup».
 * Được tham chiếu từ «DepositEmailNotifications.java», «RealtimeDeadlines.java», «RealtimeDispatcher.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SingleDueWakeup», «request», «recalculate», «close».
 * SingleDueWakeup.java · F01862 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Supplier;

/* Cung cấp «SingleDueWakeup» trong phạm vi «SingleDueWakeup». */
/** One cancellable alarm, recalculated after committed changes or completed work. */
@lombok.extern.slf4j.Slf4j
final class SingleDueWakeup implements AutoCloseable {
    private final ScheduledThreadPoolExecutor executor;
    private final Supplier<Instant> drainAndFindNext;
    private final AtomicBoolean requested = new AtomicBoolean();
    private ScheduledFuture<?> alarm;
    private long generation;

    /*
     * Khởi tạo «SingleDueWakeup» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «name» · tên (String), «drainAndFindNext» (Supplier<Instant>).
     * Thao tác chính đi qua «thread.setDaemon», «executor.setRemoveOnCancelPolicy», «executor.setExecuteExistingDelayedTasksAfterShutdownPolicy».
     */
    SingleDueWakeup(String name, Supplier<Instant> drainAndFindNext) {
        this.drainAndFindNext = drainAndFindNext;
        executor = new ScheduledThreadPoolExecutor(1, task -> {
            var thread = new Thread(task, name);
            thread.setDaemon(true);
            return thread;
        });
        executor.setRemoveOnCancelPolicy(true);
        executor.setExecuteExistingDelayedTasksAfterShutdownPolicy(false);
    }

    /*
     * Thao tác chính đi qua «executor.isShutdown», «requested.compareAndSet», «executor.execute», «requested.set», «recalculate».
     * Điểm dừng trong thân hàm gồm «(executor.isShutdown() || !requested.compareAndSet(false, true)) → trả về sớm».
     * Điểm gọi trong mã gồm «DepositEmailNotifications.dispatch», «RealtimeDeadlines.committed», «RealtimeDeadlines.initializeFutureTransitions».
     */
    void request() {
        if (executor.isShutdown() || !requested.compareAndSet(false, true)) return;
        try {
            executor.execute(() -> {
                requested.set(false);
                recalculate();
            });
        } catch (RejectedExecutionException shutdown) {
            requested.set(false);
        }
    }

    /*
     * Thao tác chính đi qua «executor.isShutdown», «alarm.cancel», «drainAndFindNext.get», «failure.getClass», «Instant.now».
     * Điểm dừng trong thân hàm gồm «(executor.isShutdown()) → trả về sớm», «(next == null || executor.isShutdown()) → trả về sớm».
     * Điểm gọi trong mã gồm «SingleDueWakeup.request», «SingleDueWakeup.recalculate».
     */
    private void recalculate() {
        if (executor.isShutdown()) return;
        long current = ++generation;
        if (alarm != null) alarm.cancel(false);
        alarm = null;
        Instant next;
        try {
            next = drainAndFindNext.get();
        } catch (RuntimeException failure) {
            // Recovery from an actual failure, never an idle polling loop.
            log.warn("Due worker deferred ({})", failure.getClass().getSimpleName());
            next = Instant.now().plusSeconds(60);
        }
        if (next == null || executor.isShutdown()) return;
        var remaining = Duration.between(Instant.now(), next);
        long delay = remaining.isNegative() ? 0 : remaining.toMillis() + (remaining.getNano() % 1_000_000 == 0 ? 0 : 1);
        try {
            alarm = executor.schedule(() -> {
                if (current == generation) recalculate();
            }, delay, TimeUnit.MILLISECONDS);
        } catch (RejectedExecutionException shutdown) {
            // Context is stopping.
        }
    }

    /*
     * Thao tác chính đi qua «executor.shutdownNow».
     * Điểm gọi trong mã gồm «DepositEmailNotifications.stop», «RealtimeDeadlines.stop», «RealtimeDispatcher.stop».
     */
    @Override public void close() { executor.shutdownNow(); }
}
