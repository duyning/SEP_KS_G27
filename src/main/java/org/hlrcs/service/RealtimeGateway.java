/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «Service.java», «AppException.java», «PropertyRepository.java», «UserRepository.java», «RealtimeFlags.java», «RoomDepositService.java».
 * Được tham chiếu từ «RealtimeController.java», «RealtimeDispatcher.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeGateway», «DepositProof», «toString», «Grant», «Envelope», «session», «revoke».
 * RealtimeGateway.java · F01826 · docs/modules/M10.md. Bảng liên quan gồm properties, realtime_scopes, users. Điểm kích hoạt ngoài HTTP gồm RealtimeGateway.shutdown.
 */
package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.AppException;
import org.hlrcs.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import tools.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

/* Cung cấp «RealtimeGateway» trong phạm vi cập nhật thời gian thực. */
/** Single-instance fan-out. Persistent log provides replay even when a JVM restarts. */
@Service
public class RealtimeGateway {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý đặt cọc. */
    public record DepositProof(String code,String token) { /* Chuẩn hóa hoặc chuyển đổi «toString» trong phạm vi đặt cọc. Trả về «String». */ @Override public String toString(){return "Deposit proof [redacted]";} }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Grant». */
    private record Grant(Integer userId,UserRole role,long sessionVersion,Set<String> scopes,Instant expiresAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Envelope». */
    public record Envelope(String event_id,String type,String resource_id,long version,String scope,Instant occurred_at) {}
    private final RealtimeScopeRepository scopes;
    private final RealtimeEventLogRepository log;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomDepositService deposits;
    private final ObjectMapper json;
    private final RealtimeFlags flags;
    private final Map<String,Grant> grants=new ConcurrentHashMap<>();
    private final Set<Client> clients=ConcurrentHashMap.newKeySet();
    private final ThreadPoolExecutor sender=new ThreadPoolExecutor(2,4,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(256),r->{var t=new Thread(r,"live-sender");t.setDaemon(true);return t;});
    private final ScheduledExecutorService heartbeat=Executors.newSingleThreadScheduledExecutor(r->{var t=new Thread(r,"live-heartbeat");t.setDaemon(true);return t;});
    private static final Duration REPLAY=Duration.ofMinutes(15);

    /*
     * Khởi tạo «RealtimeGateway» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «scopes» (RealtimeScopeRepository), «log» (RealtimeEventLogRepository), «users» (UserRepository), «properties» (PropertyRepository), «deposits» (RoomDepositService), «json» (ObjectMapper), «flags» (RealtimeFlags).
     * Thao tác chính đi qua «heartbeat.scheduleWithFixedDelay».
     */
    public RealtimeGateway(RealtimeScopeRepository scopes,RealtimeEventLogRepository log,UserRepository users,
            PropertyRepository properties,RoomDepositService deposits,ObjectMapper json,RealtimeFlags flags){
        this.scopes=scopes;this.log=log;this.users=users;this.properties=properties;this.deposits=deposits;this.json=json;this.flags=flags;
        heartbeat.scheduleWithFixedDelay(this::heartbeat,25,25,TimeUnit.SECONDS);
    }

    /*
     * Thao tác chính đi qua «houses.size», «receipts.size», «audience.add», «user.getStatus», «user.getUserId».
     * Đầu vào gồm «user» (User), «houses» (List<Integer>), «receipts» (List<DepositProof>).
     * Trả về «String» với các giá trị trực tiếp như «key».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(houses.size() > 8 || receipts.size() > 8) → dừng bằng ngoại lệ», «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ», «(house == null || properties.publicViewingHeader(house).isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RealtimeController.session».
     * H08515 · properties.
     */
    public String session(User user,List<Integer> houses,List<DepositProof> receipts){
        if(houses.size()>8||receipts.size()>8)throw new AppException("Quá nhiều phạm vi theo dõi.",HttpStatus.BAD_REQUEST);
        var audience=new TreeSet<String>();audience.add("public");
        if(user!=null){if(user.getStatus()!=UserStatus.ACTIVE)throw new AppException("Tài khoản không hoạt động.",HttpStatus.FORBIDDEN);
            audience.add("user:"+user.getUserId());
            if(user.getRole()==UserRole.STAFF||user.getRole()==UserRole.ADMIN)audience.add("operations");
            if(user.getRole()==UserRole.ADMIN)audience.add("admin");
        }
        for(Integer house:houses){if(house==null||properties.publicViewingHeader(house).isEmpty())throw new AppException("Nhà trọ chưa được công khai.",HttpStatus.NOT_FOUND);audience.add("house:"+house);}
        for(var proof:receipts){if(proof==null||proof.code()==null||proof.token()==null)throw new AppException("Thiếu biên nhận.",HttpStatus.BAD_REQUEST);
            @SuppressWarnings("unchecked") var receipt=(Map<String,Object>)deposits.receipt(proof.code(),proof.token());audience.add("deposit:"+receipt.get("id"));}
        grants.entrySet().removeIf(e->!e.getValue().expiresAt().isAfter(Instant.now()));
        if(grants.size()>=10000)throw new AppException("Kênh realtime đang bận.",HttpStatus.SERVICE_UNAVAILABLE);
        String key=UUID.randomUUID().toString()+UUID.randomUUID();
        grants.put(key,new Grant(user==null?null:user.getUserId(),user==null?null:user.getRole(),user==null?0:user.getSessionVersion(),Set.copyOf(audience),Instant.now().plus(Duration.ofMinutes(30))));
        return key;
    }

    /*
     * Thao tác chính đi qua «grants.remove», «close».
     * Đầu vào gồm «key» (String).
     * Điểm dừng trong thân hàm gồm «(key == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RealtimeController.session», «RealtimeController.disconnect».
     */
    public void revoke(String key){if(key==null)return;var grant=grants.remove(key);if(grant!=null)for(var client:clients)if(client.grant==grant)close(client);}

    /*
     * Thao tác chính đi qua «grants.get», «flags.enabled», «control», «grant.expiresAt», «Instant.now».
     * Đầu vào gồm «key» (String), «cursor» (String).
     * Trả về «SseEmitter» với các giá trị trực tiếp như «emitter».
     * Điểm gọi trong mã gồm «RealtimeController.stream».
     * H08517 · realtime_scopes.
     */
    public SseEmitter connect(String key,String cursor){
        var grant=key==null?null:grants.get(key);var emitter=new SseEmitter(0L);
        if(!flags.enabled()){control(emitter,"disabled");return emitter;}
        if(grant==null||!grant.expiresAt().isAfter(Instant.now())||!valid(grant)){control(emitter,"reauth");return emitter;}
        Map<String,Long> previous;try{previous=decode(cursor);}catch(AppException invalid){previous=Map.of();cursor=null;}
        var client=new Client(grant,emitter);emitter.onCompletion(()->clients.remove(client));emitter.onTimeout(()->close(client));emitter.onError(e->clients.remove(client));
        synchronized(client){
            clients.add(client);
            var heads=new HashMap<String,Long>();scopes.findAllById(grant.scopes()).forEach(s->heads.put(s.getScopeKey(),s.getLastSequence()));
            boolean initial=cursor==null||cursor.isBlank(),reset=initial;
            for(String scope:grant.scopes()){
                long head=heads.getOrDefault(scope,0L),last=Objects.requireNonNullElse(previous.get(scope),head);
                if(!initial&&!previous.containsKey(scope))reset=true;
                if(last<0||last>head){reset=true;last=head;}
                Long first=log.firstReplaySequence(scope,Instant.now().minus(REPLAY));
                if(last<head&&(first==null||last<first-1))reset=true;
                client.cursor.put(scope,last);
            }
            if(reset){client.cursor.clear();for(String scope:grant.scopes())client.cursor.put(scope,heads.getOrDefault(scope,0L));client.sendControl(initial?"ready":"reload.required");}
            else{
                for(String scope:new TreeSet<>(grant.scopes())){
                    var missed=log.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(scope,client.cursor.get(scope),PageRequest.of(0,1001));
                    if(missed.size()>1000){client.cursor.put(scope,heads.getOrDefault(scope,0L));client.sendControl("reload.required");}
                    else for(var event:missed)client.send(event);
                }
                client.sendControl("replay.complete");
            }
        }
        return emitter;
    }

    /*
     * Thao tác chính đi qua «grant.userId», «users.livePrincipals», «matches».
     * Đầu vào gồm «grant» (Grant).
     * Trả về «boolean» với các giá trị trực tiếp như «true».
     * Điểm dừng trong thân hàm gồm «(grant.userId() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RealtimeGateway.connect».
     * H08518 · users.
     */
    private boolean valid(Grant grant){
        if(grant.userId()==null)return true;
        return users.livePrincipals(List.of(grant.userId())).stream().anyMatch(u->matches(grant,u));
    }
    /*
     * Thao tác chính đi qua «user.getStatus», «user.getRole», «grant.role», «user.getSessionVersion», «grant.sessionVersion».
     * Đầu vào gồm «grant» (Grant), «user» (UserRepository.LivePrincipal).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RealtimeGateway.valid», «RealtimeGateway.deliver».
     */
    private static boolean matches(Grant grant,UserRepository.LivePrincipal user){return user.getStatus()==UserStatus.ACTIVE&&user.getRole()==grant.role()&&user.getSessionVersion()==grant.sessionVersion();}

    /*
     * Thao tác chính đi qua «events.isEmpty», «audience.stream», «c.grant.userId», «java.util.stream.Collectors.toSet», «ids.isEmpty».
     * Đầu vào gồm «events» (List<RealtimeEventLog>).
     * Điểm dừng trong thân hàm gồm «(events.isEmpty()) → trả về sớm», «(!clients.contains(client)) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RealtimeDispatcher.drainOutbox».
     * H08520 · users.
     */
    public void deliver(List<RealtimeEventLog> events){
        if(events.isEmpty())return;
        // Use the same audience snapshot for permission lookup and delivery. A connection
        // added during the DB read has not been validated by this batch yet.
        var audience=List.copyOf(clients);
        var ids=audience.stream().map(c->c.grant.userId()).filter(Objects::nonNull).collect(java.util.stream.Collectors.toSet());
        var current=new HashMap<Integer,UserRepository.LivePrincipal>();if(!ids.isEmpty())users.livePrincipals(ids).forEach(u->current.put(u.getUserId(),u));
        for(var client:audience){
            if(!clients.contains(client))continue;
            if(client.grant.userId()!=null&&(!current.containsKey(client.grant.userId())||!matches(client.grant,current.get(client.grant.userId())))){client.sendControl("reauth");close(client);continue;}
            for(var event:events)if(client.grant.scopes().contains(event.getScopeKey())&&flags.allows(event.getType()))client.enqueue(event);
        }
    }

    /* Cung cấp «Client» trong phạm vi «Client». */
    private class Client {
        final Grant grant;final SseEmitter emitter;final Map<String,Long> cursor=new TreeMap<>();
        final Queue<RealtimeEventLog> queue=new ConcurrentLinkedQueue<>();final AtomicBoolean draining=new AtomicBoolean();
        /*
         * Khởi tạo «Client» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «grant» (Grant), «emitter» (SseEmitter).
         */
        Client(Grant grant,SseEmitter emitter){this.grant=grant;this.emitter=emitter;}
        /*
         * Thao tác chính đi qua «queue.size», «close», «queue.add», «drain».
         * Đầu vào gồm «event» · sự kiện (RealtimeEventLog).
         */
        void enqueue(RealtimeEventLog event){if(queue.size()>=1000){close(this);return;}queue.add(event);drain();}
        /*
         * Thao tác chính đi qua «draining.compareAndSet», «sender.execute», «queue.poll», «clients.contains», «send».
         * Điểm dừng trong thân hàm gồm «(!draining.compareAndSet(false, true)) → trả về sớm».
         * Điểm gọi trong mã gồm «Client.enqueue», «Client.drain».
         */
        void drain(){if(!draining.compareAndSet(false,true))return;try{sender.execute(()->{try{RealtimeEventLog e;while((e=queue.poll())!=null&&clients.contains(this))synchronized(this){send(e);}}finally{draining.set(false);if(!queue.isEmpty()&&clients.contains(this))drain();}});}catch(RejectedExecutionException e){draining.set(false);close(this);}}
        /*
         * Thao tác chính đi qua «event.getScopeSequence», «cursor.getOrDefault», «event.getScopeKey», «cursor.put», «flags.allows».
         * Đầu vào gồm «event» · sự kiện (RealtimeEventLog).
         * Điểm dừng trong thân hàm gồm «(event.getScopeSequence() <= cursor.getOrDefault(event.getScopeKey(), 0L)) → trả về sớm», «(!flags.allows(event.getType())) → trả về sớm».
         * Điểm gọi trong mã gồm «Client.drain».
         */
        synchronized void send(RealtimeEventLog event){
            if(event.getScopeSequence()<=cursor.getOrDefault(event.getScopeKey(),0L))return;
            cursor.put(event.getScopeKey(),event.getScopeSequence());
            if(!flags.allows(event.getType()))return;
            try{emitter.send(SseEmitter.event().name("domain").id(encode(cursor)).data(new Envelope(event.getEventId(),event.getType(),event.getResourceId(),event.getScopeSequence(),event.getScopeKey(),event.getOccurredAt())));}catch(Exception e){close(this);}
        }
        /*
         * Thao tác chính đi qua «emitter.send», «SseEmitter.event», «encode», «close».
         * Đầu vào gồm «type» · loại (String).
         */
        synchronized void sendControl(String type){try{emitter.send(SseEmitter.event().name("control").id(encode(cursor)).reconnectTime(3000).data(Map.of("type",type)));}catch(Exception e){close(this);}}
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «value.length», «json.readValue», «Base64.getUrlDecoder».
     * Đầu vào gồm «value» (String).
     * Trả về «Map<String, Long>».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank()) → trả về sớm», «(value.length() > 8192) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RealtimeGateway.connect».
     */
    private Map<String,Long> decode(String value){if(value==null||value.isBlank())return Map.of();if(value.length()>8192)throw new AppException("Cursor quá dài.",HttpStatus.BAD_REQUEST);try{return json.readValue(new String(Base64.getUrlDecoder().decode(value),StandardCharsets.UTF_8),new tools.jackson.core.type.TypeReference<Map<String,Long>>(){});}catch(Exception e){throw new AppException("Cursor không hợp lệ.",HttpStatus.BAD_REQUEST);}}
    /*
     * Thao tác chính đi qua «Base64.getUrlEncoder», «json.writeValueAsBytes».
     * Đầu vào gồm «value» (Map<String, Long>).
     * Trả về «String».
     */
    private String encode(Map<String,Long> value){return Base64.getUrlEncoder().withoutPadding().encodeToString(json.writeValueAsBytes(value));}
    /*
     * Thao tác chính đi qua «emitter.send», «SseEmitter.event», «emitter.complete».
     * Đầu vào gồm «emitter» (SseEmitter), «type» · loại (String).
     * Điểm gọi trong mã gồm «RealtimeGateway.connect».
     */
    private void control(SseEmitter emitter,String type){try{emitter.send(SseEmitter.event().name("control").data(Map.of("type",type)));}catch(Exception ignored){}emitter.complete();}
    /*
     * Thao tác chính đi qua «clients.remove», «client.emitter.complete».
     * Đầu vào gồm «client» (Client).
     * Điểm gọi trong mã gồm «RealtimeGateway.revoke», «RealtimeGateway.connect», «RealtimeGateway.deliver».
     */
    private void close(Client client){if(clients.remove(client))client.emitter.complete();}
    /* Thao tác chính đi qua «client.grant.expiresAt», «Instant.now», «client.sendControl», «close», «client.emitter.send». */
    private void heartbeat(){for(var client:clients){
        if(!client.grant.expiresAt().isAfter(Instant.now())){client.sendControl("reauth");close(client);continue;}
        try{client.emitter.send(SseEmitter.event().comment("heartbeat"));}catch(Exception e){close(client);}
    }}
    /* Thao tác chính đi qua «clients.forEach». */
    @org.springframework.context.event.EventListener(org.springframework.context.event.ContextClosedEvent.class)
    public void stopping(){clients.forEach(this::close);}
    /* Thao tác chính đi qua «clients.forEach», «heartbeat.shutdownNow», «sender.shutdownNow», «grants.clear». */
    @PreDestroy public void shutdown(){clients.forEach(this::close);heartbeat.shutdownNow();sender.shutdownNow();grants.clear();}
}
