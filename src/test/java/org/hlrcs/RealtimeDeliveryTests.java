/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của cập nhật thời gian thực qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «JwtTokenProvider.java», «RealtimeOutbox.java», «RoomRealtime.java».
 * Được tham chiếu từ «RoomBillingService.java», «RoomSheetData.java», «RoomSheetManagementData.java», «RoomTenancyService.java», «ServiceRatingFlowUnitTest.java», «ServiceRegistrationSubmitUnitTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeDeliveryTests», «tx», «user», «cookie», «cursor», «change», «coalescingRollbackAndCommitSequence».
 * RealtimeDeliveryTests.java · F01927 · docs/modules/M10.md. Bảng liên quan gồm users, realtime_scopes, property_registrations, properties.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.*;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của cập nhật thời gian thực. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties={
    "spring.datasource.url=jdbc:h2:mem:live-delivery;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.jpa.show-sql=false","app.push.expo.enabled=false","app.sepay.poll-enabled=false",
    "app.deposits.email.enabled=false","app.room-sheet.worker-delay=PT1H"})
@ActiveProfiles("test")
class RealtimeDeliveryTests {
    @LocalServerPort int port;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired DepositLogRepository deposits;
    @Autowired RealtimeEventLogRepository log;
    @Autowired RealtimeScopeRepository scopes;
    @Autowired RealtimeOutbox outbox;
    @Autowired UserNoticeRepository notices;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired org.springframework.context.ApplicationEventPublisher publisher;
    @Autowired PostRepository posts;
    @Autowired RoomRealtime roomRealtime;
    @Autowired PlatformTransactionManager manager;
    @Autowired JwtTokenProvider jwt;
    @Autowired ObjectMapper json;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    /*
     * Xử lý «tx» trong phạm vi cập nhật thời gian thực.
     * Trả về «TransactionTemplate».
     * Điểm gọi trong mã gồm «RealtimeDeliveryTests.change», «RealtimeDeliveryTests.coalescingRollbackAndCommitSequence», «RealtimeDeliveryTests.oneTransactionPublishesOneFinalInvoiceSignal».
     */
    private TransactionTemplate tx(){return new TransactionTemplate(manager);}
    /*
     * Thao tác chính đi qua «users.saveAndFlush», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «RealtimeDeliveryTests.coalescingRollbackAndCommitSequence», «RealtimeDeliveryTests.concurrentCommitsAllocateUniqueOrderedScopeVersions», «RealtimeDeliveryTests.oneTransactionPublishesOneFinalInvoiceSignal».
     * H09913 · users.
     */
    private User user(UserRole role){return users.saveAndFlush(User.builder().email(UUID.randomUUID()+"@test.invalid").fullName("Live fixture").passwordHash("unused").role(role).status(UserStatus.ACTIVE).build());}
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «request.header», «jwt.generateTokenFromUser», «http.send».
     * Đầu vào gồm «user» (User), «houses» (List<Integer>), «receipts» (List<Map<String, String>>).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RealtimeDeliveryTests.measureLocalCommitToSseArrival», «RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents», «RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields».
     */
    private String cookie(User user,List<Integer> houses,List<Map<String,String>> receipts)throws Exception{
        var request=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/live/session")).header("Content-Type","application/json");
        if(user!=null)request.header("Authorization","Bearer "+jwt.generateTokenFromUser(user));
        var response=http.send(request.POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("houses",houses,"deposits",receipts)))).build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,response.statusCode(),response.body());String header=response.headers().firstValue("Set-Cookie").orElseThrow();assertTrue(header.contains("HttpOnly"));return header.split(";",2)[0];
    }
    /*
     * Thao tác chính đi qua «Base64.getUrlEncoder», «json.writeValueAsBytes».
     * Đầu vào gồm «values» (Map<String, Long>).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RealtimeDeliveryTests.measureLocalCommitToSseArrival», «RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents», «RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields».
     */
    private String cursor(Map<String,Long> values){return Base64.getUrlEncoder().withoutPadding().encodeToString(json.writeValueAsBytes(values));}
    /*
     * Thao tác chính đi qua «tx», «outbox.record».
     * Đầu vào gồm «type» · loại (String), «id» · định danh (String), «audience» (String[]).
     * Điểm gọi trong mã gồm «RealtimeDeliveryTests.coalescingRollbackAndCommitSequence», «RealtimeDeliveryTests.concurrentCommitsAllocateUniqueOrderedScopeVersions», «RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents».
     */
    private void change(String type,String id,String... audience){tx().executeWithoutResult(s->outbox.record(type,id,List.of(audience)));}

    /* Thao tác chính đi qua «user», «tx», «outbox.record», «assertEquals», «scopes.findById». H09917 · realtime_scopes. T01035 đối chiếu qua assertEquals. */
    @Test void coalescingRollbackAndCommitSequence(){
        String scope="user:"+user(UserRole.USER).getUserId();long before=log.count();
        tx().executeWithoutResult(s->{outbox.record("booking.updated","100",List.of(scope));outbox.record("booking.updated","100",List.of(scope));});
        assertEquals(before+1,log.count());assertEquals(1,scopes.findById(scope).orElseThrow().getLastSequence());
        tx().executeWithoutResult(s->{outbox.record("booking.updated","101",List.of(scope));s.setRollbackOnly();});
        assertEquals(before+1,log.count());assertEquals(1,scopes.findById(scope).orElseThrow().getLastSequence());
        change("booking.updated","102",scope);assertEquals(2,scopes.findById(scope).orElseThrow().getLastSequence());
    }

    /*
     * Thao tác chính đi qua «user», «Executors.newFixedThreadPool», «futures.add», «workers.submit», «ready.countDown».
     * Có nhánh phát sinh «IllegalStateException».
     * T01036 đối chiếu qua assertTrue, assertEquals.
     */
    @Test void concurrentCommitsAllocateUniqueOrderedScopeVersions()throws Exception{
        String scope="user:"+user(UserRole.USER).getUserId();
        var workers=Executors.newFixedThreadPool(4);var ready=new CountDownLatch(4);var start=new CountDownLatch(1);
        try{
            var futures=new ArrayList<Future<?>>();
            for(int i=0;i<4;i++){final int id=i;futures.add(workers.submit(()->{ready.countDown();try{start.await();}catch(InterruptedException e){Thread.currentThread().interrupt();throw new IllegalStateException(e);}change("booking.updated","concurrent-"+id,scope);}));}
            assertTrue(ready.await(5,TimeUnit.SECONDS));start.countDown();for(var future:futures)future.get(15,TimeUnit.SECONDS);
            var rows=log.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(scope,0,org.springframework.data.domain.PageRequest.of(0,10));
            assertEquals(List.of(1L,2L,3L,4L),rows.stream().map(RealtimeEventLog::getScopeSequence).toList());
            assertEquals(4,rows.stream().map(RealtimeEventLog::getEventId).distinct().count());
        }finally{workers.shutdownNow();}
    }

    /* Thao tác chính đi qua «user», «tx», «outbox.record», «org.springframework.data.domain.PageRequest.of», «assertEquals». T01037 đối chiếu qua assertEquals. */
    @Test void oneTransactionPublishesOneFinalInvoiceSignal(){
        String scope="user:"+user(UserRole.USER).getUserId();
        tx().executeWithoutResult(s->{outbox.record("invoice.updated","12345",List.of(scope));outbox.record("invoice.paid","12345",List.of(scope));outbox.record("invoice.payment.recorded","12345",List.of(scope));});
        var rows=log.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(scope,0,org.springframework.data.domain.PageRequest.of(0,10));
        assertEquals(1,rows.size());assertEquals("invoice.paid",rows.get(0).getType());
    }

    /* Thao tác chính đi qua «user», «registrations.saveAndFlush», «PropertyRegistration.builder», «properties.saveAndFlush», «Property.builder». H09920 · property_registrations, properties. T01038 đối chiếu qua assertTrue, assertFalse. */
    @Test void planEntitlementInvalidatesOnlyTheOwnersPublicHouse(){
        var owner=user(UserRole.ROOM_HOST);var foreign=user(UserRole.ROOM_HOST);
        var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(owner).name("Plan visibility fixture").status(RegistrationStatus.APPROVED).build());
        var visible=properties.saveAndFlush(Property.builder().owner(owner).registration(registration).name("Visible fixture").status("ACTIVE").build());
        var hidden=properties.saveAndFlush(Property.builder().owner(owner).name("Hidden fixture").status("INACTIVE").build());
        properties.saveAndFlush(Property.builder().owner(foreign).name("Other owner").status("ACTIVE").build());
        tx().executeWithoutResult(s->roomRealtime.entitlement(owner.getUserId()));
        var rows=log.findAll().stream().filter(row->row.getType().equals("room.inventory.changed")).toList();
        assertTrue(rows.stream().anyMatch(row->row.getScopeKey().equals("house:"+visible.getPropertyId())));
        assertFalse(rows.stream().anyMatch(row->row.getScopeKey().equals("house:"+hidden.getPropertyId())));
    }

    /* Thao tác chính đi qua «user», «registrations.saveAndFlush», «PropertyRegistration.builder», «properties.saveAndFlush», «Property.builder». H09921 · property_registrations, properties, room_types. T01039 đối chiếu qua assertEquals, assertNotEquals. */
    @Test void conditionalReadsRecheckVisibilityAndOwnerBeforeReturningNotModified()throws Exception{
        var host=user(UserRole.ROOM_HOST);var foreign=user(UserRole.ROOM_HOST);
        var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(host).name("ETag fixture").status(RegistrationStatus.APPROVED).build());
        var house=properties.saveAndFlush(Property.builder().owner(host).registration(registration).name("ETag fixture").status("ACTIVE").build());
        var type=types.saveAndFlush(RoomType.builder().property(house).roomType("ETag type").price(java.math.BigDecimal.TEN).build());
        var room=rooms.saveAndFlush(Room.builder().property(house).roomType(type).roomNumber("ETag 1").floor("1").status("VACANT").publicVisible(true).build());
        String path="http://127.0.0.1:"+port+"/api/public/houses/"+house.getPropertyId()+"/viewing-rooms";
        var first=http.send(HttpRequest.newBuilder(URI.create(path)).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,first.statusCode(),first.body());String etag=first.headers().firstValue("ETag").orElseThrow();
        var unchanged=http.send(HttpRequest.newBuilder(URI.create(path)).header("If-None-Match",etag).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(304,unchanged.statusCode());assertEquals("",unchanged.body());
        room.setPublicVisible(false);rooms.saveAndFlush(room);
        var hiddenRoom=http.send(HttpRequest.newBuilder(URI.create(path+"/"+room.getRoomId())).GET().build(),HttpResponse.BodyHandlers.ofString());assertEquals(404,hiddenRoom.statusCode(),hiddenRoom.body());
        var changed=http.send(HttpRequest.newBuilder(URI.create(path)).header("If-None-Match",etag).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,changed.statusCode());assertNotEquals(etag,changed.headers().firstValue("ETag").orElseThrow());assertEquals(0,json.readTree(changed.body()).path("data").path("rooms").size());
        var denied=http.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/host/rooms?propertyId="+house.getPropertyId())).header("Authorization","Bearer "+jwt.generateTokenFromUser(foreign)).header("If-None-Match",etag).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(404,denied.statusCode(),denied.body());
    }

    /* Thao tác chính đi qua «user», «posts.saveAndFlush», «Post.builder», «PostType.values», «tx». H09922 · posts. T01040 đối chiếu qua assertFalse, assertTrue. */
    @Test void moderationOnHiddenPostDoesNotPublishItsIdToPublicScope(){
        var author=user(UserRole.USER);
        var post=posts.saveAndFlush(Post.builder().author(author).postType(PostType.values()[0]).title("Private moderation fixture").status(PostStatus.HIDDEN).build());
        tx().executeWithoutResult(s->publisher.publishEvent(CommunityRealtimeEvent.comments(post.getPostId())));
        var rows=log.findAll().stream().filter(row->row.getType().equals("community.comment.updated")&&row.getResourceId().equals(post.getPostId().toString())).toList();
        assertFalse(rows.isEmpty());assertTrue(rows.stream().noneMatch(row->row.getScopeKey().equals("public")));
    }

    /* Thao tác chính đi qua «user», «posts.saveAndFlush», «Post.builder», «PostType.values», «tx». H09923 · posts. T01041 đối chiếu qua assertEquals. */
    @Test void communityPushSignalUsesThePostIdAndOnlyItsIntendedRecipient(){
        var author=user(UserRole.USER);var recipient=user(UserRole.USER);
        var post=posts.saveAndFlush(Post.builder().author(author).postType(PostType.values()[0]).title("Targeted community signal").status(PostStatus.APPROVED).build());
        tx().executeWithoutResult(s->publisher.publishEvent(new CommunityNotificationEvent(recipient,post,123,"Fixture actor","COMMENT",null,"live-test-"+UUID.randomUUID())));
        var rows=log.findAll().stream().filter(row->row.getType().equals("community.comment.updated")&&row.getResourceId().equals(post.getPostId().toString())).toList();
        assertEquals(1,rows.size());assertEquals("user:"+recipient.getUserId(),rows.get(0).getScopeKey());
    }

    /* Thao tác chính đi qua «user», «member.getUserId», «cookie», «cursor», «scopes.findById». H09924 · realtime_scopes. T01042 đối chiếu qua fail, assertTrue. */
    @Test void measureLocalCommitToSseArrival()throws Exception{
        var member=user(UserRole.USER);String scope="user:"+member.getUserId();var elapsed=new ArrayList<Double>();
        try(var stream=new Stream(cookie(member,List.of(),List.of()),cursor(Map.of(scope,0L,"public",scopes.findById("public").map(RealtimeScope::getLastSequence).orElse(0L))))){
            for(int i=0;i<40;i++){
                String resource="latency-"+i;var committed=new java.util.concurrent.atomic.AtomicLong();
                tx().executeWithoutResult(s->{org.springframework.transaction.support.TransactionSynchronizationManager.registerSynchronization(new org.springframework.transaction.support.TransactionSynchronization(){/* Thao tác chính đi qua «committed.set», «System.nanoTime». */ @Override public void afterCommit(){committed.set(System.nanoTime());}});outbox.record("booking.updated",resource,List.of(scope));});
                try{stream.take(1);}catch(AssertionError failure){
                    var rows=log.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(scope,0,org.springframework.data.domain.PageRequest.of(0,100));
                    fail("Missing "+resource+"; controls="+stream.controls+", dispatch="+rows.stream().map(row->row.getResourceId()+":"+row.getDispatchAt()).toList(),failure);
                }
                elapsed.add((stream.arrivals.get(resource)-committed.get())/1_000_000d);
            }
        }
        Collections.sort(elapsed);var report=Map.of("environment","isolated H2 localhost HTTP SSE; Expo delivery disabled","samples",40,"p50Ms",elapsed.get(19),"p95Ms",elapsed.get(37),"stagingP95","NOT_MEASURED");
        java.nio.file.Files.createDirectories(java.nio.file.Path.of(".local"));java.nio.file.Files.writeString(java.nio.file.Path.of(".local/realtime-local-latency.json"),json.writerWithDefaultPrettyPrinter().writeValueAsString(report));
        assertTrue(elapsed.get(0)>=0,"Frame must follow the transaction commit");
    }

    /* Thao tác chính đi qua «user», «member.getUserId», «cookie», «cursor», «scopes.findById». H09926 · realtime_scopes, users. T01043 đối chiếu qua fail, assertNull. */
    @Test void revokedPrincipalStopsReceivingPrivateEvents()throws Exception{
        var member=user(UserRole.USER);String scope="user:"+member.getUserId();
        try(var stream=new Stream(cookie(member,List.of(),List.of()),cursor(Map.of(scope,0L,"public",scopes.findById("public").map(RealtimeScope::getLastSequence).orElse(0L))))){
            member.setSessionVersion(member.getSessionVersion()+1);users.saveAndFlush(member);
            change("booking.updated","must-not-arrive",scope);
            try{org.awaitility.Awaitility.await().atMost(Duration.ofSeconds(5)).until(()->stream.controls.contains("reauth"));}
            catch(org.awaitility.core.ConditionTimeoutException timeout){
                var rows=log.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(scope,0,org.springframework.data.domain.PageRequest.of(0,10));
                fail("Missing reauth; controls="+stream.controls+", domain="+stream.domain+", dispatch="+rows.stream().map(row->row.getResourceId()+":"+row.getDispatchAt()).toList()+", sessionVersion="+users.findById(member.getUserId()).orElseThrow().getSessionVersion(),timeout);
            }
            assertNull(stream.domain.poll(100,TimeUnit.MILLISECONDS));
        }
    }

    /* Thao tác chính đi qua «user», «LocalDateTime.now», «notice.setRecipient», «notice.setCategory», «notice.setKind». H09927 · user_notices. T01044 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void inboxKeysetKeepsEqualTimestampsAndLiteralSearchInsideRecipientScope()throws Exception{
        var member=user(UserRole.USER);var foreign=user(UserRole.USER);var now=LocalDateTime.now().withNano(0);
        for(int i=0;i<31;i++){var notice=new UserNotice();notice.setRecipient(member);notice.setCategory("ADMIN");notice.setKind("ANNOUNCEMENT");notice.setTitle("Literal 10%_ "+i);notice.setContent("Public fixture body");notice.setCreatedAt(now);notices.save(notice);}
        var secret=new UserNotice();secret.setRecipient(foreign);secret.setCategory("ADMIN");secret.setKind("ANNOUNCEMENT");secret.setTitle("Literal 10%_ foreign");secret.setContent("foreign confidential");secret.setCreatedAt(now);notices.saveAndFlush(secret);
        String token=jwt.generateTokenFromUser(member),offset="";var seen=new HashSet<String>();
        do{
            var response=http.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/notifications?q="+URLEncoder.encode("10%_",StandardCharsets.UTF_8)+(offset.isEmpty()?"":"&before="+URLEncoder.encode(offset,StandardCharsets.UTF_8)))).header("Authorization","Bearer "+token).GET().build(),HttpResponse.BodyHandlers.ofString());
            assertEquals(200,response.statusCode(),response.body());var data=json.readTree(response.body()).path("data");
            for(var row:data.path("items")){assertTrue(seen.add(row.path("id").asString()),"Cursor repeated an item");assertFalse(row.path("content").asString().contains("confidential"));}
            offset=data.path("nextCursor").asString("");
        }while(!offset.isEmpty());
        assertEquals(31,seen.size());
    }

    /* Thao tác chính đi qua «user», «registrations.saveAndFlush», «PropertyRegistration.builder», «properties.saveAndFlush», «Property.builder». H09928 · property_registrations, properties, deposit_logs. T01045 đối chiếu qua assertEquals, assertNull, assertFalse. */
    @Test void everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields()throws Exception{
        var member=user(UserRole.USER);var other=user(UserRole.USER);var host=user(UserRole.ROOM_HOST);var staff=user(UserRole.STAFF);var admin=user(UserRole.ADMIN);
        var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(host).name("Live fixture").status(RegistrationStatus.APPROVED).build());
        var house=properties.saveAndFlush(Property.builder().owner(host).registration(registration).name("Public fixture").status("ACTIVE").build());
        var deposit=new DepositLog();deposit.setHouseId(house.getPropertyId());deposit.setRoomId(987654);deposit.setOwnerId(host.getUserId());deposit.setTenantName("Must not appear in events");deposit.setTenantPhone("0912345678");deposit.setTenantEmail("private@test.invalid");deposit.setAmount(java.math.BigDecimal.ONE);deposit.setPaymentMethod("CASH");deposit.setStatus("PENDING_CASH_CONFIRM");deposit.setOrderCode("COC"+UUID.randomUUID().toString().replace("-","").substring(0,20));deposit.setReceiptHash(SepayLinkService.hash("receipt-test-secret"));deposit.setCreatedAt(Instant.now());deposit.setExpiresAt(Instant.now().plusSeconds(600));deposit=deposits.saveAndFlush(deposit);
        String own="user:"+member.getUserId(),foreign="user:"+other.getUserId(),houseScope="house:"+house.getPropertyId(),depositScope="deposit:"+deposit.getId();
        Map<String,Long> zero=new HashMap<>();for(String key:List.of("public","operations","admin",own,foreign,houseScope,depositScope))zero.put(key,0L);
        String offset=cursor(zero);
        try(var guest=new Stream(cookie(null,List.of(),List.of()),offset);var mine=new Stream(cookie(member,List.of(house.getPropertyId()),List.of(Map.of("code",deposit.getOrderCode(),"token","receipt-test-secret"))),offset);var another=new Stream(cookie(other,List.of(),List.of()),offset);var reviewer=new Stream(cookie(staff,List.of(),List.of()),offset);var administrator=new Stream(cookie(admin,List.of(),List.of()),offset)){
            change("room.updated","public-visible","public");change("booking.updated","private-member",own);change("booking.updated","private-other",foreign);change("service.application.updated","ops-only","operations");change("community.report.updated","admin-only","admin");change("room.updated","house-only",houseScope);change("deposit.updated","deposit-only",depositScope);change("deposit.updated","not-subscribed","deposit:99999999");
            var guestEvents=guest.take(1);assertEquals(Set.of("public-visible"),resources(guestEvents));
            assertEquals(Set.of("public-visible","private-member","house-only","deposit-only"),resources(mine.take(4)));
            assertEquals(Set.of("public-visible","private-other"),resources(another.take(2)));
            assertEquals(Set.of("public-visible","ops-only"),resources(reviewer.take(2)));
            assertEquals(Set.of("public-visible","ops-only","admin-only"),resources(administrator.take(3)));
            for(var stream:List.of(guest,mine,another,reviewer,administrator))assertNull(stream.domain.poll(200,TimeUnit.MILLISECONDS));
            var envelope=guestEvents.get(0);var fields=new HashSet<String>();for(String field:envelope.propertyNames())fields.add(field);assertEquals(Set.of("event_id","type","resource_id","version","scope","occurred_at"),fields);
            assertFalse(envelope.toString().contains("private@test.invalid"));assertFalse(envelope.toString().contains("0912345678"));
        }
        var denied=http.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/live/session")).header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("deposits",List.of(Map.of("code",deposit.getOrderCode(),"token","wrong")))))).build(),HttpResponse.BodyHandlers.ofString());assertEquals(404,denied.statusCode());
    }

    /* Thao tác chính đi qua «user», «user.getUserId», «cookie», «cursor», «scopes.findById». H09929 · realtime_scopes. T01046 đối chiếu qua assertEquals, assertTrue, assertNull. */
    @Test void sixtySecondDisconnectReplaysIdsWithoutAnyListRequest()throws Exception{
        var user=user(UserRole.USER);String scope="user:"+user.getUserId(),session=cookie(user,List.of(),List.of());String last;
        try(var first=new Stream(session,cursor(Map.of(scope,0L,"public",scopes.findById("public").map(RealtimeScope::getLastSequence).orElse(0L))))){change("booking.updated","before-disconnect",scope);assertEquals("before-disconnect",first.take(1).get(0).path("resource_id").asString());last=first.lastId;}
        change("booking.updated","missed-one",scope);change("booking.updated","missed-two",scope);
        Thread.sleep(60_000); // Deliberate connection outage; no REST list is requested by this client.
        try(var resumed=new Stream(session,last)){
            var events=resumed.take(2);assertEquals(Set.of("missed-one","missed-two"),resources(events));
            assertTrue(events.get(0).path("version").asLong()<events.get(1).path("version").asLong());
            assertNull(resumed.domain.poll(200,TimeUnit.MILLISECONDS));
        }
    }

    /* Thao tác chính đi qua «user», «user.getUserId», «change», «tx», «org.springframework.data.domain.PageRequest.of». T01047 đối chiếu qua assertTrue, assertNull. */
    @Test void replayOutsideWindowRequestsOneSnapshot()throws Exception{
        var user=user(UserRole.USER);String scope="user:"+user.getUserId();change("booking.updated","too-old",scope);
        tx().executeWithoutResult(s->{var row=log.findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence(scope,0,org.springframework.data.domain.PageRequest.of(0,10)).get(0);row.setOccurredAt(Instant.now().minusSeconds(16*60));log.save(row);});
        try(var stream=new Stream(cookie(user,List.of(),List.of()),cursor(Map.of(scope,0L,"public",0L)))){assertTrue(stream.controls.contains("reload.required"));assertNull(stream.domain.poll(100,TimeUnit.MILLISECONDS));}
    }
    /*
     * Thao tác chính đi qua «events.stream», «e.path», «java.util.stream.Collectors.toSet».
     * Đầu vào gồm «events» (List<JsonNode>).
     * Trả về «Set<String>».
     * Điểm gọi trong mã gồm «RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields», «RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest».
     */
    private Set<String> resources(List<JsonNode> events){return events.stream().map(e->e.path("resource_id").asString()).collect(java.util.stream.Collectors.toSet());}
    /* Cung cấp «Stream» trong phạm vi «Stream». */
    private class Stream implements AutoCloseable {
        final BlockingQueue<JsonNode> domain=new LinkedBlockingQueue<>();final Map<String,Long> arrivals=new ConcurrentHashMap<>();final Set<String> controls=ConcurrentHashMap.newKeySet();final InputStream body;volatile String lastId="";final ExecutorService reader=Executors.newSingleThreadExecutor();
        /*
         * Khởi tạo «Stream» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «cookie» (String), «offset» (String).
         * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «http.send», «HttpResponse.BodyHandlers.ofInputStream», «assertEquals».
         */
        Stream(String cookie,String offset)throws Exception{
            var request=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/live/stream")).header("Cookie",cookie).header("Last-Event-ID",offset).GET().build();
            var response=http.send(request,HttpResponse.BodyHandlers.ofInputStream());assertEquals(200,response.statusCode());body=response.body();
            var started=new CountDownLatch(1);reader.submit(()->{try(var lines=new BufferedReader(new InputStreamReader(body,StandardCharsets.UTF_8))){String line,event="",id="";var data=new StringBuilder();while((line=lines.readLine())!=null){if(line.isEmpty()){if(!id.isEmpty())lastId=id;if(!data.isEmpty()){var parsed=json.readTree(data.toString());if(event.equals("domain")){arrivals.put(parsed.path("resource_id").asString(),System.nanoTime());domain.add(parsed);}if(event.equals("control")){controls.add(parsed.path("type").asString());started.countDown();}}event="";id="";data.setLength(0);}else if(line.startsWith("event:"))event=line.substring(6).strip();else if(line.startsWith("id:"))id=line.substring(3).strip();else if(line.startsWith("data:"))data.append(line.substring(5).strip());}}catch(Exception ignored){started.countDown();}});
            assertTrue(started.await(5,TimeUnit.SECONDS));
        }
        /*
         * Thao tác chính đi qua «domain.poll», «assertNotNull», «events.add».
         * Đầu vào gồm «count» (int).
         * Trả về «List<JsonNode>» với các giá trị trực tiếp như «events».
         */
        List<JsonNode> take(int count)throws Exception{var events=new ArrayList<JsonNode>();for(int i=0;i<count;i++){var event=domain.poll(5,TimeUnit.SECONDS);assertNotNull(event,"Missing event "+i);events.add(event);}return events;}
        /* Thao tác chính đi qua «body.close», «reader.shutdownNow». */
        public void close()throws Exception{body.close();reader.shutdownNow();}
    }
}
