/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · cập nhật thời gian thực · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «UserRepository.java», «JwtTokenProvider.java».
 * Được tham chiếu từ «CommunityRealtimeController.java», «CommunityRealtimeMatrixTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityRealtimeService», «Client», «connect», «changed», «messagesChanged», «start», «heartbeat».
 * CommunityRealtimeService.java · F01748 · docs/modules/M10.md. Bảng liên quan gồm users. Điểm kích hoạt ngoài HTTP gồm CommunityRealtimeService.changed, CommunityRealtimeService.messagesChanged, CommunityRealtimeService.shutdown.
 */
package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.security.JwtTokenProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.*;

/* Cung cấp «CommunityRealtimeService» trong phạm vi cộng đồng · cập nhật thời gian thực · dịch vụ. */
@Service @RequiredArgsConstructor
public class CommunityRealtimeService {
    private final JwtTokenProvider tokens;
    private final UserRepository users;
    private static final long CONNECTION_TTL_MS = TimeUnit.MINUTES.toMillis(5);
    private final java.util.function.LongSupplier now = System::currentTimeMillis;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Client». */
    private record Client(SseEmitter emitter, Integer userId, UserRole role, String token, long expiresAt) {}
    private final Set<Client> clients = ConcurrentHashMap.newKeySet();
    private final ScheduledExecutorService heartbeatClock = Executors.newSingleThreadScheduledExecutor(task -> {
        var thread = new Thread(task, "community-heartbeat"); thread.setDaemon(true); return thread;
    });
    private final ThreadPoolExecutor sender = new ThreadPoolExecutor(2, 4, 30, TimeUnit.SECONDS,
            new ArrayBlockingQueue<>(256), task -> { var t = new Thread(task, "community-live"); t.setDaemon(true); return t; });

    /*
     * Thao tác chính đi qua «now.getAsLong», «clients.add», «emitter.onCompletion», «clients.remove», «emitter.onTimeout».
     * Đầu vào gồm «id» · định danh (Integer), «role» (UserRole), «token» (String).
     * Trả về «SseEmitter» với các giá trị trực tiếp như «emitter».
     * Điểm gọi trong mã gồm «CommunityRealtimeController.events».
     */
    public SseEmitter connect(Integer id, UserRole role, String token) {
        var emitter = new SseEmitter(CONNECTION_TTL_MS + 5000);
        var client = new Client(emitter, id, role, token, now.getAsLong() + CONNECTION_TTL_MS);
        clients.add(client);
        emitter.onCompletion(() -> clients.remove(client));
        emitter.onTimeout(() -> close(client));
        emitter.onError(error -> clients.remove(client));
        send(client, Map.of("type", "resync"));
        return emitter;
    }

    /*
     * Thao tác chính đi qua «event.visibleTo», «client.userId», «client.role», «send», «event.postId».
     * Đầu vào gồm «event» · sự kiện (CommunityRealtimeEvent).
     * Thực thi trong transaction do Spring quản lý.
     */
    @TransactionalEventListener
    public void changed(CommunityRealtimeEvent event) {
        for (var client : clients) if (event.visibleTo(client.userId(), client.role()))
            send(client, event.postId() == null ? Map.of("type", event.type())
                    : Map.of("type", event.type(), "postId", event.postId()));
    }

    /*
     * Thao tác chính đi qua «event.visibleTo», «client.userId», «send», «event.conversationId».
     * Đầu vào gồm «event» · sự kiện (MessagingChanged).
     * Thực thi trong transaction do Spring quản lý.
     */
    @TransactionalEventListener
    public void messagesChanged(MessagingChanged event) {
        for (var client : clients) if (event.visibleTo(client.userId()))
            send(client, Map.of("type", "messages", "conversationId", event.conversationId()));
    }

    /* Thao tác chính đi qua «heartbeatClock.scheduleWithFixedDelay». */
    @jakarta.annotation.PostConstruct
    public void start() { heartbeatClock.scheduleWithFixedDelay(this::heartbeat, 15, 15, TimeUnit.SECONDS); }
    /* Thao tác chính đi qua «send», «SseEmitter.event». */
    public void heartbeat() {
        for (var client : clients) send(client, SseEmitter.event().comment("heartbeat"));
    }

    /*
     * Thao tác chính đi qua «now.getAsLong», «client.expiresAt», «client.userId», «users.findById», «u.getStatus».
     * Đầu vào gồm «client» (Client).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(now.getAsLong() >= client.expiresAt()) → trả về sớm», «(client.userId() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityRealtimeService.send».
     * H07823 · users.
     */
    private boolean valid(Client client) {
        if (now.getAsLong() >= client.expiresAt()) return false;
        if (client.userId() == null) return true;
        return users.findById(client.userId()).filter(u -> u.getStatus() == UserStatus.ACTIVE
                && u.getRole() == client.role() && tokens.isCurrentSession(client.token(), u)).isPresent();
    }
    /*
     * Thao tác chính đi qua «send», «SseEmitter.event».
     * Đầu vào gồm «client» (Client), «data» (Map<String, Object>).
     * Điểm gọi trong mã gồm «CommunityRealtimeService.connect», «CommunityRealtimeService.changed», «CommunityRealtimeService.messagesChanged».
     */
    private void send(Client client, Map<String, Object> data) {
        send(client, SseEmitter.event().name("community").data(data));
    }
    /*
     * Thao tác chính đi qua «sender.execute», «clients.contains», «valid», «close», «client.emitter».
     * Đầu vào gồm «client» (Client), «event» · sự kiện (SseEmitter.SseEventBuilder).
     * Điểm dừng trong thân hàm gồm «(!clients.contains(client)) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityRealtimeService.connect», «CommunityRealtimeService.changed», «CommunityRealtimeService.messagesChanged».
     */
    private void send(Client client, SseEmitter.SseEventBuilder event) {
        try {
            sender.execute(() -> {
                if (!clients.contains(client)) return;
                try {
                    if (!valid(client)) { close(client); return; }
                    client.emitter().send(event);
                } catch (Exception error) { close(client); }
            });
        } catch (RejectedExecutionException full) { close(client); }
    }
    /*
     * Thao tác chính đi qua «clients.remove», «client.emitter».
     * Đầu vào gồm «client» (Client).
     * Điểm gọi trong mã gồm «CommunityRealtimeService.connect», «CommunityRealtimeService.send».
     */
    private void close(Client client) { if (clients.remove(client)) client.emitter().complete(); }
    // Close long-lived requests before Tomcat starts waiting for graceful shutdown.
    /* Thao tác chính đi qua «clients.forEach». */
    @org.springframework.context.event.EventListener(org.springframework.context.event.ContextClosedEvent.class)
    public void contextClosing() { clients.forEach(this::close); }
    /*
     * Thao tác chính đi qua «clients.forEach», «heartbeatClock.shutdownNow», «sender.shutdownNow».
     * Điểm gọi trong mã gồm «F.close».
     */
    @PreDestroy public void shutdown() { clients.forEach(this::close); heartbeatClock.shutdownNow(); sender.shutdownNow(); }
}
