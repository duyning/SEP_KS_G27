package org.hlrcs.service;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Supplier;

/** One cancellable alarm, recalculated after committed changes or completed work. */
@lombok.extern.slf4j.Slf4j
final class SingleDueWakeup implements AutoCloseable {
    private final ScheduledThreadPoolExecutor executor;
    private final Supplier<Instant> drainAndFindNext;
    private final AtomicBoolean requested = new AtomicBoolean();
    private ScheduledFuture<?> alarm;
    private long generation;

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

    @Override public void close() { executor.shutdownNow(); }
}
