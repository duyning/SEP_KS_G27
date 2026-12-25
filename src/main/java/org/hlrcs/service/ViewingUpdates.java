/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho lịch xem phòng.
 * Được tham chiếu từ «ViewingController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingUpdates», «Changed», «subscribe», «afterCommit», «send», «remove».
 * ViewingUpdates.java · F01874 · docs/modules/M11.md. Điểm kích hoạt ngoài HTTP gồm ViewingUpdates.afterCommit.
 */
package org.hlrcs.service;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/* Cung cấp «ViewingUpdates» trong phạm vi lịch xem phòng. */
@Component
public class ViewingUpdates {
    private final ConcurrentHashMap<Integer, Set<SseEmitter>> subscribers = new ConcurrentHashMap<>();

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Changed». */
    public record Changed(Integer userId,String type,Object resourceId) {
        /*
         * Khởi tạo «Changed» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «userId» · tài khoản (Integer).
         * Thao tác chính đi qua «this».
         */
        public Changed(Integer userId){this(userId,null,null);}
    }

    /*
     * Thao tác chính đi qua «emitter.onCompletion», «remove», «emitter.onTimeout», «emitter.onError», «subscribers.compute».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «SseEmitter» với các giá trị trực tiếp như «connections», «emitter».
     * Điểm gọi trong mã gồm «ViewingController.updates».
     */
    public SseEmitter subscribe(Integer userId) {
        // Reconnect periodically so each connection rechecks the account and JWT.
        var emitter = new SseEmitter(25_000L);
        emitter.onCompletion(() -> remove(userId, emitter));
        emitter.onTimeout(emitter::complete);
        emitter.onError(error -> remove(userId, emitter));
        subscribers.compute(userId, (id, connections) -> {
            if (connections == null) connections = ConcurrentHashMap.newKeySet();
            connections.add(emitter);
            return connections;
        });
        send(userId, emitter);
        return emitter;
    }

    /*
     * Thao tác chính đi qua «subscribers.getOrDefault», «event.userId», «send».
     * Đầu vào gồm «event» · sự kiện (Changed).
     * Thực thi trong transaction do Spring quản lý.
     */
    @TransactionalEventListener
    public void afterCommit(Changed event) {
        for (var emitter : subscribers.getOrDefault(event.userId(), Set.of())) {
            send(event.userId(), emitter);
        }
    }

    /*
     * Thao tác chính đi qua «emitter.send», «SseEmitter.event», «remove», «emitter.complete».
     * Đầu vào gồm «userId» · tài khoản (Integer), «emitter» (SseEmitter).
     * Điểm gọi trong mã gồm «ViewingUpdates.subscribe», «ViewingUpdates.afterCommit».
     */
    private void send(Integer userId, SseEmitter emitter) {
        try {
            emitter.send(SseEmitter.event().data("refresh"));
        } catch (IOException | IllegalStateException error) {
            remove(userId, emitter);
            emitter.complete();
        }
    }

    /*
     * Thao tác chính đi qua «subscribers.computeIfPresent», «connections.remove», «connections.isEmpty».
     * Đầu vào gồm «userId» · tài khoản (Integer), «emitter» (SseEmitter).
     * Điểm gọi trong mã gồm «ViewingUpdates.subscribe», «ViewingUpdates.send».
     */
    private void remove(Integer userId, SseEmitter emitter) {
        subscribers.computeIfPresent(userId, (id, connections) -> {
            connections.remove(emitter);
            return connections.isEmpty() ? null : connections;
        });
    }
}
