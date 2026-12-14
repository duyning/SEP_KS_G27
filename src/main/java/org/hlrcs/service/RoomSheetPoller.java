package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@Component
public class RoomSheetPoller {
    private static final Logger log = LoggerFactory.getLogger(RoomSheetPoller.class);
    private final RoomSheetSyncService service;
    private final AtomicBoolean running = new AtomicBoolean();
    private final java.util.concurrent.ExecutorService worker = Executors.newSingleThreadExecutor(task -> {
        var thread = new Thread(task, "room-sheet-poller");
        thread.setDaemon(true);
        return thread;
    });

    public RoomSheetPoller(RoomSheetSyncService service) {
        this.service = service;
    }
    @org.springframework.transaction.event.TransactionalEventListener
    public void webhookCommitted(RoomSheetSyncService.Wake ignored){poll();}

    @Scheduled(fixedDelayString = "${app.room-sheet.worker-delay:PT10S}", initialDelayString = "${app.room-sheet.worker-delay:PT10S}")
    public void poll() {
        if (worker.isShutdown() || !running.compareAndSet(false, true)) return;
        worker.execute(() -> {
            try {
                for (var id : service.due()) {
                    try {
                        service.poll(id);
                    } catch (RuntimeException ignored) {
                        log.warn("Room sheet synchronization failed unexpectedly for property {}", id);
                        service.deferAfterFailure(id);
                    }
                }
            } finally {
                running.set(false);
            }
        });
    }

    @PreDestroy
    void shutdown() {
        worker.shutdownNow();
    }
}
