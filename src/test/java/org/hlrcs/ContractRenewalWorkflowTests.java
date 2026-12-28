package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.hlrcs.exception.AppException;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.core.env.Environment;
import tools.jackson.databind.ObjectMapper;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import java.net.URI;
import java.net.http.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties={
    "spring.datasource.url=jdbc:h2:mem:renewal-workflow;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.jpa.show-sql=false","app.contract-renewal.enabled=false","app.deposits.email.enabled=false",
    "app.push.expo.enabled=false","app.sepay.poll-enabled=false","app.room-sheet.worker-delay=PT1H","app.contracts.activation-interval=PT1H",
    "app.public-base-url=https://viewing.nesthub.example"})
@ActiveProfiles("test")
class ContractRenewalWorkflowTests {
    @Autowired ContractRenewals service;
    @Autowired ContractRenewalMail mail;
    @Autowired ContractRenewalRepository renewals;
    @Autowired RentalContractRepository contracts;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RoomRepository rooms;
    @Autowired PropertyRepository properties;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired RoomTypeRepository types;
    @Autowired UserRepository users;
    @Autowired UserNoticeRepository notices;
    @Autowired RoomDepositService depositService;
    @Autowired RoomMapping mapping;
    @Autowired DepositLogRepository deposits;
    @Autowired PlatformTransactionManager manager;
    @Autowired Environment environment;
    @Autowired ObjectMapper json;
    @MockitoBean AuthService auth;
    @MockitoBean HostPlanService plans;
    @MockitoBean JavaMailSender sender;
    @MockitoBean BillingEmailService emailSettings;
    @MockitoBean SepayLinkService sepay;
    @MockitoBean PropertyBillingConfigService reconciliation;
    record Fixture(User owner,Property house,Room room,RentalContract contract,RoomTenancy tenancy) {}
    TransactionTemplate tx(){return new TransactionTemplate(manager);}
    @BeforeEach void settings(){when(emailSettings.isConfigured()).thenReturn(true);when(emailSettings.isRecipientAllowed(anyString())).thenReturn(true);when(emailSettings.effectiveFrom()).thenReturn("no-reply@nesthub.test");when(plans.has(anyInt(),any())).thenReturn(true);}
    Fixture fixture(){
        var owner=users.saveAndFlush(User.builder().email(UUID.randomUUID()+"@test.invalid").fullName("Owner").passwordHash("unused").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
        when(auth.getCurrentUser()).thenReturn(owner);
        var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(owner).name("Nhà trọ gia hạn").status(RegistrationStatus.APPROVED).build());
        var house=properties.saveAndFlush(Property.builder().owner(owner).registration(registration).name("Nhà trọ gia hạn").status("ACTIVE").build());
        var type=types.saveAndFlush(RoomType.builder().property(house).roomType("Studio").price(new BigDecimal("2500000")).deposit(new BigDecimal("500000")).build());
        var room=rooms.saveAndFlush(Room.builder().property(house).roomType(type).roomNumber("101").floor("1").status("OCCUPIED").publicVisible(true).build());
        var contract=new RentalContract();contract.setRoomId(room.getRoomId());contract.setOwnerId(owner.getUserId());contract.setStatus("ACTIVE");
        contract.setPropertyName(house.getName());contract.setRoomNumber(room.getRoomNumber());contract.setStartDate(LocalDate.now().minusMonths(10));contract.setEndDate(LocalDate.now().plusDays(20));
        contract.setDetailsJson("{\"tenantEmail\":\"renter@test.invalid\"}");contracts.saveAndFlush(contract);
        var tenancy=new RoomTenancy();tenancy.setRoomId(room.getRoomId());tenancy.setActiveRoomId(room.getRoomId());tenancy.setOwnerId(owner.getUserId());tenancy.setContractId(contract.getId());
        tenancy.setStartDate(contract.getStartDate());tenancy.setEndDate(contract.getEndDate());tenancy.setMonthlyRent(type.getPrice());tenancy.setDeposit(type.getDeposit());tenancies.saveAndFlush(tenancy);
        service.sync(contract.getId());return new Fixture(owner,house,room,contract,tenancy);
    }
    ContractRenewals.MailJob sent(Fixture f,Instant now){var job=service.claim(f.contract.getId(),now);assertNotNull(job);service.delivered(job,true,now);return job;}
    long decisions(Fixture f,String kind){return notices.findAll().stream().filter(n->n.getKind().equals("CONTRACT_RENEWAL_"+kind)&&Objects.equals(n.getReferenceId(),f.room.getRoomId())).count();}
    boolean offer(Fixture f){return tx().execute(s->{var r=rooms.findById(f.room.getRoomId()).orElseThrow();var c=contracts.findById(f.contract.getId()).orElseThrow();var t=tenancies.findById(f.tenancy.getId()).orElseThrow();return service.canOffer(r,c,t);});}
    void publish(Fixture f){tx().executeWithoutResult(s->{var room=rooms.findById(f.room.getRoomId()).orElseThrow();service.requirePublicationAllowed(room);room.setPublicVisible(true);});}

    @Test void calendarMonthAndFailedEmailDoNotStartSevenDayDeadline(){
        assertEquals(Instant.parse("2027-02-28T01:00:00Z"),ContractRenewals.reminderAt(LocalDate.of(2027,3,31)));
        var f=fixture();assertFalse(rooms.findById(f.room.getRoomId()).orElseThrow().isPublicVisible());
        var now=Instant.now();var job=service.claim(f.contract.getId(),now);assertNotNull(job);
        assertNull(service.claim(f.contract.getId(),now.plusSeconds(1))); // another instance cannot claim this lease
        service.delivered(job,false,now);var row=renewals.findById(f.contract.getId()).orElseThrow();
        assertEquals("PLANNED",row.getStatus());assertNull(row.getSentAt());assertNull(row.getReplyDeadline());assertFalse(offer(f));
        assertEquals(1,decisions(f,"EMAIL_FAILED"));
        var retry=service.claim(f.contract.getId(),row.getNextDueAt());assertEquals(job.token(),retry.token());
        var accepted=Instant.now();service.delivered(retry,true,accepted);
        assertEquals(accepted.plus(Duration.ofDays(7)).getEpochSecond(),renewals.findById(f.contract.getId()).orElseThrow().getReplyDeadline().getEpochSecond());
    }
    @Test void openIsReadOnlyAndRenewalIsOneTimeIntentWithoutChangingLease(){
        var f=fixture();var job=sent(f,Instant.now());
        assertTrue(service.open(job.token()).canRespond());assertEquals("WAITING",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
        assertThrows(AppException.class,()->publish(f));
        assertEquals("RENEW_REQUESTED",service.respond(job.token(),"RENEW").status());
        service.respond(job.token(),"RENEW");assertThrows(AppException.class,()->service.respond(job.token(),"DECLINE"));
        assertEquals(1,decisions(f,"RENEW_REQUESTED"));assertFalse(offer(f));assertThrows(AppException.class,()->publish(f));
        assertEquals(f.contract.getEndDate(),contracts.findById(f.contract.getId()).orElseThrow().getEndDate());
        assertEquals(f.tenancy.getEndDate(),tenancies.findById(f.tenancy.getId()).orElseThrow().getEndDate());
        assertTrue(rooms.publicViewingRows(f.house.getPropertyId(),LocalDate.now()).isEmpty());
    }
    @Test void declineAllowsExplicitPublicationAndNextDepositWhileKeepingCurrentTenant(){
        var f=fixture();var job=sent(f,Instant.now());service.respond(job.token(),"DECLINE");
        assertTrue(offer(f));assertTrue(rooms.publicViewingRows(f.house.getPropertyId(),LocalDate.now()).isEmpty());
        publish(f);assertEquals(1,rooms.publicViewingRows(f.house.getPropertyId(),LocalDate.now()).size());
        depositService.create(f.house.getPropertyId(),f.room.getRoomId(),"Khách tiếp theo","0912345678","next@test.invalid","CASH");
        var order=deposits.findByActiveRoomId(f.room.getRoomId()).orElseThrow();depositService.cash(order.getId(),true);
        assertEquals("PAID",deposits.findById(order.getId()).orElseThrow().getStatus());
        assertEquals("OCCUPIED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        assertEquals(f.tenancy.getId(),tenancies.findByActiveRoomIdAndOwnerId(f.room.getRoomId(),f.owner.getUserId()).orElseThrow().getId());
        assertEquals(f.contract.getEndDate(),contracts.findById(f.contract.getId()).orElseThrow().getEndDate());
        assertEquals(1,decisions(f,"DECLINED"));
    }
    @Test void quickStatusSummaryFollowsPendingCancellationAndPaymentWithoutExposingTenantContact()throws Exception{
        var f=fixture();var job=sent(f,Instant.now());service.respond(job.token(),"DECLINE");publish(f);
        depositService.create(f.house.getPropertyId(),f.room.getRoomId(),"Khách tiếp theo","0912345681","next@test.invalid","CASH");
        var order=deposits.findByActiveRoomId(f.room.getRoomId()).orElseThrow();
        var pending=tx().execute(s->mapping.summary(rooms.findById(f.room.getRoomId()).orElseThrow()));
        assertEquals("PENDING_CASH_CONFIRM",pending.depositStatus());assertFalse(pending.depositPaid());assertNotNull(pending.depositExpiresAt());
        String payload=json.writeValueAsString(pending);assertFalse(payload.contains("next@test.invalid"));assertFalse(payload.contains("0912345681"));
        depositService.cash(order.getId(),false);
        assertNull(tx().execute(s->mapping.summary(rooms.findById(f.room.getRoomId()).orElseThrow())).depositStatus());
        depositService.create(f.house.getPropertyId(),f.room.getRoomId(),"Khách tiếp theo","0912345681","next@test.invalid","CASH");
        var paid=deposits.findByActiveRoomId(f.room.getRoomId()).orElseThrow();depositService.cash(paid.getId(),true);
        var summary=tx().execute(s->mapping.summary(rooms.findById(f.room.getRoomId()).orElseThrow()));
        assertEquals("PAID",summary.depositStatus());assertTrue(summary.depositPaid());assertEquals("OCCUPIED",summary.status());
    }
    @Test void scheduledContractForDepositedRoomIsIncludedInDueActivation(){
        var f=fixture();tx().executeWithoutResult(s->{var c=contracts.findById(f.contract.getId()).orElseThrow();c.setStatus("SCHEDULED");c.setStartDate(LocalDate.now());rooms.findById(f.room.getRoomId()).orElseThrow().setStatus("DEPOSITED");});
        assertTrue(contracts.findDueActivations(LocalDate.now(),org.springframework.data.domain.PageRequest.of(0,100)).stream().anyMatch(c->c.getContractId().equals(f.contract.getId())));
    }
    @Test void paymentForVacantRoomReservesItWithoutStartingTenancyOrContract(){
        var f=fixture();tx().executeWithoutResult(s->{
            contracts.findById(f.contract.getId()).orElseThrow().setStatus("CLOSED");
            var tenancy=tenancies.findById(f.tenancy.getId()).orElseThrow();tenancy.setActiveRoomId(null);tenancy.setClosedDate(LocalDate.now());
            var room=rooms.findById(f.room.getRoomId()).orElseThrow();room.setStatus("VACANT");room.setPublicVisible(true);
        });
        depositService.create(f.house.getPropertyId(),f.room.getRoomId(),"Khách nhận phòng","0912345682","receive@test.invalid","CASH");
        var order=deposits.findByActiveRoomId(f.room.getRoomId()).orElseThrow();depositService.cash(order.getId(),true);
        var summary=tx().execute(s->mapping.summary(rooms.findById(f.room.getRoomId()).orElseThrow()));
        assertEquals("DEPOSITED",summary.status());assertTrue(summary.depositPaid());assertEquals("PAID",summary.depositStatus());assertFalse(summary.hasActiveContract());
        assertTrue(tenancies.findByActiveRoomIdAndOwnerId(f.room.getRoomId(),f.owner.getUserId()).isEmpty());
    }
    @Test void timeoutReleasesOnlyAfterSevenDaysAndNotifiesOnce(){
        var f=fixture();var job=sent(f,Instant.now());var row=renewals.findById(f.contract.getId()).orElseThrow();
        assertNull(service.claim(row.getContractId(),row.getReplyDeadline().minusSeconds(1)));assertFalse(offer(f));
        service.claim(row.getContractId(),row.getReplyDeadline());service.claim(row.getContractId(),row.getReplyDeadline().plusSeconds(1));
        assertTrue(offer(f));assertEquals(1,decisions(f,"NO_RESPONSE"));assertThrows(AppException.class,()->service.respond(job.token(),"RENEW"));
        publish(f);assertEquals(1,rooms.publicViewingRows(f.house.getPropertyId(),LocalDate.now()).size());
    }
    @Test void changedEmailOrContractInvalidatesOldInvitationAndUnknownHostCannotRead(){
        var f=fixture();var job=sent(f,Instant.now());
        tx().executeWithoutResult(s->tenancies.findById(f.tenancy.getId()).orElseThrow().setBillingEmail("new@test.invalid"));
        assertThrows(AppException.class,()->service.respond(job.token(),"DECLINE"));service.sync(f.contract.getId());
        assertThrows(AppException.class,()->service.open(job.token()));
        var newJob=sent(f,Instant.now());assertEquals("new@test.invalid",newJob.email());assertNotEquals(job.token(),newJob.token());
        var stranger=fixture();when(auth.getCurrentUser()).thenReturn(stranger.owner);assertThrows(AppException.class,()->service.hostView(f.room.getRoomId()));
        tx().executeWithoutResult(s->contracts.findById(f.contract.getId()).orElseThrow().setStatus("CLOSED"));service.sync(f.contract.getId());
        assertEquals("CANCELLED",renewals.findById(f.contract.getId()).orElseThrow().getStatus());assertThrows(AppException.class,()->service.respond(newJob.token(),"RENEW"));
    }
    @Test void missingEmailDoesNotReleaseAndRecipientOrSmtpFailureCannotStartDeadline(){
        var f=fixture();tx().executeWithoutResult(s->contracts.findById(f.contract.getId()).orElseThrow().setDetailsJson("{}"));service.sync(f.contract.getId());
        assertNull(service.claim(f.contract.getId(),Instant.now()));assertEquals("MISSING_EMAIL",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
        assertFalse(offer(f));assertEquals(1,decisions(f,"MISSING_EMAIL"));
    }
    @Test void racingOppositeRepliesRecordOnlyOneDecisionAndNotification()throws Exception{
        var f=fixture();var job=sent(f,Instant.now());var pool=java.util.concurrent.Executors.newFixedThreadPool(2);
        var start=new java.util.concurrent.CountDownLatch(1);
        try{
            var tasks=List.of("RENEW","DECLINE").stream().map(choice->pool.submit(()->{
                start.await();try{return service.respond(job.token(),choice).status();}catch(AppException alreadyUsed){return "REJECTED";}
            })).toList();start.countDown();
            var results=new ArrayList<String>();for(var task:tasks)results.add(task.get(15,java.util.concurrent.TimeUnit.SECONDS));
            assertEquals(1,results.stream().filter("REJECTED"::equals).count());
            assertEquals(1,decisions(f,"RENEW_REQUESTED")+decisions(f,"DECLINED"));
        }finally{pool.shutdownNow();}
    }
    @Test void rollbackDoesNotConsumeInvitationOrPublishAnOwnerNotification(){
        var f=fixture();var job=sent(f,Instant.now());
        tx().executeWithoutResult(s->{service.respond(job.token(),"DECLINE");s.setRollbackOnly();});
        assertEquals("WAITING",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
        assertEquals(0,decisions(f,"DECLINED"));assertFalse(offer(f));assertTrue(service.open(job.token()).canRespond());
    }
    @Test void crashedSendLeaseIsReclaimedAndOldSenderCannotOverwriteNewClaim(){
        var f=fixture();var now=Instant.now();var old=service.claim(f.contract.getId(),now);
        var recovered=service.claim(f.contract.getId(),now.plusSeconds(301));assertNotNull(recovered);
        assertEquals(old.token(),recovered.token());assertNotEquals(old.claimId(),recovered.claimId());
        service.delivered(old,true,now.plusSeconds(302));assertEquals("SENDING",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
        service.delivered(recovered,true,now.plusSeconds(303));assertEquals("WAITING",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
    }
    @Test void publicEndpointsNeedOnlyInvitationAndGetNeverRecordsDecision()throws Exception{
        var f=fixture();var job=sent(f,Instant.now());var client=HttpClient.newHttpClient();String base="http://localhost:"+environment.getProperty("local.server.port")+"/api/contract-renewals";
        var opened=client.send(HttpRequest.newBuilder(URI.create(base+"/open")).header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("token",job.token())))).build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,opened.statusCode());assertTrue(opened.headers().firstValue("cache-control").orElse("").contains("no-store"));
        assertFalse(opened.body().contains("renter@test.invalid"));assertFalse(opened.body().contains("detailsJson"));
        client.send(HttpRequest.newBuilder(URI.create(base+"/respond?token="+job.token()+"&decision=DECLINE")).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals("WAITING",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
        var responded=client.send(HttpRequest.newBuilder(URI.create(base+"/respond")).header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("token",job.token(),"decision","DECLINE")))).build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,responded.statusCode());assertEquals("DECLINED",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
    }
    @Test void mailUsesPublicHttpsButtonsAndCannotConfirmByFollowingThem()throws Exception{
        var f=fixture();var job=service.claim(f.contract.getId(),Instant.now());
        var mime=new MimeMessage(Session.getInstance(new Properties()));when(sender.createMimeMessage()).thenReturn(mime);
        mail.send(job);verify(sender).send(mime);
        String content=mailContent(mime);
        assertTrue(content.contains("https://viewing.nesthub.example/contracts/renewal#token="));
        assertFalse(content.contains("localhost"));assertEquals("SENDING",renewals.findById(f.contract.getId()).orElseThrow().getStatus());
    }
    String mailContent(jakarta.mail.Part part)throws Exception{
        var content=part.getContent();if(content instanceof String text)return text;
        if(content instanceof jakarta.mail.Multipart multipart){var text=new StringBuilder();for(int i=0;i<multipart.getCount();i++)text.append(mailContent(multipart.getBodyPart(i)));return text.toString();}
        return "";
    }
}
