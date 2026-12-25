/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · bảng tính.
 * Phụ thuộc nội bộ gồm «RoomSheetSyncService.java».
 * Điểm đọc đầu tiên gồm «RoomSheetPoller», «webhookCommitted», «poll», «shutdown».
 * RoomSheetPoller.java · F01843 · docs/modules/M05.md. Điểm kích hoạt ngoài HTTP gồm RoomSheetPoller.poll, RoomSheetPoller.shutdown.
 */
package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/* Cung cấp «RoomSheetPoller» trong phạm vi phòng · bảng tính. */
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

    /*
     * Khởi tạo «RoomSheetPoller» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «service» (RoomSheetSyncService).
     */
    public RoomSheetPoller(RoomSheetSyncService service) {
        this.service = service;
    }
    /*
     * Thao tác chính đi qua «poll».
     * Đầu vào gồm «ignored» (RoomSheetSyncService.Wake).
     */
    @org.springframework.transaction.event.TransactionalEventListener
    public void webhookCommitted(RoomSheetSyncService.Wake ignored){poll();}

    /*
     * Thao tác chính đi qua «worker.isShutdown», «running.compareAndSet», «worker.execute», «service.due», «service.poll».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm dừng trong thân hàm gồm «(worker.isShutdown() || !running.compareAndSet(false, true)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetPoller.webhookCommitted».
     */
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

    /* Thao tác chính đi qua «worker.shutdownNow». */
    @PreDestroy
    void shutdown() {
        worker.shutdownNow();
    }
}
