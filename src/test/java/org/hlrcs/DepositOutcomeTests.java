/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của đặt cọc qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RoomTenancyRepository.java», «AuthService.java», «BillingEmailService.java», «HostDashboardService.java», «HostPlanService.java», «RoomDepositReservations.java», «RoomDepositService.java».
 * Điểm đọc đầu tiên gồm «DepositOutcomeTests», «Fixture», «tx», «prepare», «fixture», «create», «order».
 * DepositOutcomeTests.java · F01906 · docs/modules/M02.md. Bảng liên quan gồm deposit_email_deliveries, users, property_registrations, properties.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.awaitility.Awaitility.await;

/* Kiểm thử các trường hợp của đặt cọc. */
@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:deposit-outcomes;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.show-sql=false","app.deposits.email.enabled=false","app.push.expo.enabled=false",
        "app.sepay.poll-enabled=false","app.room-sheet.worker-delay=PT1H"})
@ActiveProfiles("test")
class DepositOutcomeTests {
    @Autowired RoomDepositService service;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired DepositLogRepository deposits;
    @Autowired DepositEmailDeliveryRepository deliveries;
    @Autowired SepayConnectionRepository links;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RentalContractRepository contracts;
    @Autowired ContractRenewals renewals;
    @Autowired ContractRenewalRepository invitations;
    @Autowired RoomMapping mapping;
    @Autowired HostDashboardService dashboard;
    @Autowired RoomDepositReservations reservations;
    @Autowired RealtimeOutbox realtime;
    @Autowired PlatformTransactionManager manager;
    @Autowired jakarta.validation.Validator validator;
    @Autowired ObjectProvider<JavaMailSender> mailProvider;
    @Autowired ObjectMapper json;
    @MockitoBean AuthService auth;
    @MockitoBean HostPlanService plans;
    @MockitoBean SepayLinkService sepay;
    @MockitoBean PropertyBillingConfigService reconciliation;
    @MockitoBean JavaMailSender sender;
    @MockitoBean BillingEmailService emailSettings;
    private static final AtomicInteger phones=new AtomicInteger();
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Fixture». */
    record Fixture(User owner,Property house,Room room) {}
    /*
     * Xử lý «tx» trong phạm vi đặt cọc.
     * Trả về «TransactionTemplate».
     * Điểm gọi trong mã gồm «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail», «DepositOutcomeTests.cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce», «DepositOutcomeTests.lateAndMismatchedTransfersNotifyWithoutFalselyReservingRoom».
     */
    private TransactionTemplate tx(){return new TransactionTemplate(manager);}

    /* Thao tác chính đi qua «deliveries.deleteAll», «when», «emailSettings.isConfigured», «emailSettings.isRecipientAllowed», «anyString». H09542 · deposit_email_deliveries. */
    @BeforeEach void prepare(){
        deliveries.deleteAll();
        when(emailSettings.isConfigured()).thenReturn(true);when(emailSettings.isRecipientAllowed(anyString())).thenReturn(true);
        when(emailSettings.effectiveFrom()).thenReturn("nesthub@test.invalid");
        when(plans.has(anyInt(),any())).thenReturn(true);
    }
    /*
     * Thao tác chính đi qua «users.saveAndFlush», «User.builder», «UUID.randomUUID», «when», «auth.getCurrentUser».
     * Trả về «Fixture».
     * Điểm gọi trong mã gồm «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail», «DepositOutcomeTests.cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce», «DepositOutcomeTests.transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook».
     * H09543 · users, property_registrations, properties.
     */
    private Fixture fixture(){
        var owner=users.saveAndFlush(User.builder().email(UUID.randomUUID()+"@test.invalid").fullName("Owner fixture").passwordHash("test").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
        when(auth.getCurrentUser()).thenReturn(owner);
        var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(owner).name("Deposit fixture").status(RegistrationStatus.APPROVED).build());
        var house=properties.saveAndFlush(Property.builder().owner(owner).registration(registration).name("Deposit fixture").status("ACTIVE").build());
        var type=types.saveAndFlush(RoomType.builder().property(house).roomType("Studio").price(new BigDecimal("2500000")).deposit(new BigDecimal("500000")).build());
        var room=rooms.saveAndFlush(Room.builder().property(house).roomType(type).roomNumber("101").floor("1").status("VACANT").publicVisible(true).build());
        var bank=new SepayConnection();bank.setOwnerId(owner.getUserId());bank.setPersonalTokenCipher("test-only");bank.setPersonalAccountId(UUID.randomUUID().toString());bank.setAccountNumber("123456789");bank.setBankCode("MB");links.saveAndFlush(bank);
        return new Fixture(owner,house,room);
    }
    /*
     * Thao tác chính đi qua «service.create», «f.house.getPropertyId», «f.room.getRoomId», «phones.incrementAndGet».
     * Đầu vào gồm «f» (Fixture), «method» (String).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail», «DepositOutcomeTests.cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce», «DepositOutcomeTests.transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook».
     */
    @SuppressWarnings("unchecked") private Map<String,Object> create(Fixture f,String method){
        return (Map<String,Object>)service.create(f.house.getPropertyId(),f.room.getRoomId(),"Người đặt cọc","09"+String.format("%08d",phones.incrementAndGet()),"tenant@test.invalid",method);
    }
    /*
     * Thao tác chính đi qua «deposits.findById», «result.get».
     * Đầu vào gồm «result» (Map<String, Object>).
     * Trả về «DepositLog».
     * Điểm gọi trong mã gồm «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail», «DepositOutcomeTests.cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce», «DepositOutcomeTests.transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook».
     * H09545 · deposit_logs.
     */
    @SuppressWarnings("unchecked") private DepositLog order(Map<String,Object> result){return deposits.findById(((Number)((Map<String,Object>)result.get("order")).get("id")).longValue()).orElseThrow();}
    /*
     * Thao tác chính đi qua «deliveries.findAll», «e.getDepositId», «order.getId».
     * Đầu vào gồm «order» (DepositLog).
     * Trả về «List<DepositEmailDelivery>».
     * Điểm gọi trong mã gồm «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail», «DepositOutcomeTests.cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce», «DepositOutcomeTests.transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook».
     * H09546 · deposit_email_deliveries.
     */
    private List<DepositEmailDelivery> mail(DepositLog order){return deliveries.findAll().stream().filter(e->e.getDepositId().equals(order.getId())).toList();}
    /*
     * Xử lý «worker» trong phạm vi đặt cọc.
     * Trả về «DepositEmailNotifications».
     * Điểm gọi trong mã gồm «DepositOutcomeTests.successfulAndFailedOutcomesAreDeliveredToEmailAndRetryDoesNotUndoPayment», «DepositOutcomeTests.bothSuccessfulPaymentMethodsSendSuccessEmailOnceWithCompetingWorkers».
     */
    private DepositEmailNotifications worker(){return new DepositEmailNotifications(deposits,deliveries,rooms,mailProvider,emailSettings,event->{},manager,validator,realtime,true);}
    /*
     * Thao tác chính đi qua «service.webhook», «f.owner.getUserId», «json.valueToTree», «order.getOrderCode».
     * Đầu vào gồm «f» (Fixture), «order» (DepositLog), «event» · sự kiện (String), «account» (String), «amount» · số tiền (int).
     * Điểm gọi trong mã gồm «DepositOutcomeTests.transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook», «DepositOutcomeTests.lateAndMismatchedTransfersNotifyWithoutFalselyReservingRoom», «DepositOutcomeTests.bothSuccessfulPaymentMethodsSendSuccessEmailOnceWithCompetingWorkers».
     */
    private void transfer(Fixture f,DepositLog order,String event,String account,int amount){
        service.webhook(f.owner.getUserId(),"Apikey test",json.valueToTree(Map.of("id",event,"transferType","in","transferAmount",amount,"accountNumber",account,"content",order.getOrderCode(),"referenceCode",event)));
    }

    @Test void mixedCashUnlocksOnlyTheRemainderAndRequiresASeparateTransfer(){
        var f=fixture();var result=create(f,"MIXED");var d=order(result);
        var token=(String)result.get("receiptToken");
        assertEquals("PENDING_CASH_CONFIRM",d.getStatus());
        assertFalse(((Map<?,?>)result.get("order")).containsKey("qrUrl"));
        transfer(f,d,"early","123456789",500000);
        assertEquals("PENDING_CASH_CONFIRM",order(result).getStatus());
        var cash=BigDecimal.valueOf(200000);
        service.cash(d.getId(),true,cash);
        service.cash(d.getId(),true,cash);
        var receipt=(Map<?,?>)service.receipt(d.getOrderCode(),token);
        assertEquals("WAITING_TRANSFER",receipt.get("status"));
        assertEquals(d.getExpiresAt(),receipt.get("expiresAt"));
        assertEquals(BigDecimal.valueOf(500000),receipt.get("amount"));
        assertEquals(cash,receipt.get("cashAmount"));
        assertEquals(BigDecimal.valueOf(300000),receipt.get("transferAmount"));
        assertTrue(receipt.get("qrUrl").toString().contains("&amount=300000&des="+d.getOrderCode()));
        assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(d.getId(),true,BigDecimal.TEN));
        assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(d.getId(),false));
        assertThrows(org.hlrcs.exception.AppException.class,()->service.updateContact(d.getOrderCode(),token,"Test","0912345678","other@test.invalid"));
        transfer(f,d,"under","123456789",299999);
        assertEquals("WAITING_TRANSFER",order(result).getStatus());
        assertEquals("VACANT",rooms.findById(d.getRoomId()).orElseThrow().getStatus());
        transfer(f,d,"rest","123456789",300000);
        transfer(f,d,"rest","123456789",300000);
        assertEquals("PAID",order(result).getStatus());
        assertFalse(((Map<?,?>)service.receipt(d.getOrderCode(),token)).containsKey("qrUrl"));
        assertEquals("DEPOSITED",rooms.findById(d.getRoomId()).orElseThrow().getStatus());
        assertEquals(1,mail(d).stream().filter(m->"PAID".equals(m.getKind())).count());
    }

    @Test void mixedCashIsOwnerOnlyAndMustLeavePositiveWholeDongForQr(){
        var f=fixture();var result=create(f,"MIXED");var d=order(result);
        for(String value:List.of("-1","0","1.5","500000","500001"))
            assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(d.getId(),true,new BigDecimal(value)));
        assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(d.getId(),true));
        fixture();
        assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(d.getId(),true,BigDecimal.TEN));
        assertNull(order(result).getCashAmount());
        when(auth.getCurrentUser()).thenReturn(f.owner);
        service.cash(d.getId(),false);
        assertEquals("CANCELLED",order(result).getStatus());
        var full=order(create(f,"CASH"));
        assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(full.getId(),true,BigDecimal.TEN));
    }

    @Test void mixedExpiryKeepsCashRecordAndDoesNotAcceptLateTransfer(){
        var f=fixture();var result=create(f,"MIXED");var d=order(result);
        service.cash(d.getId(),true,BigDecimal.valueOf(100000));
        tx().executeWithoutResult(s->deposits.findById(d.getId()).orElseThrow().setExpiresAt(Instant.now().minusSeconds(1)));
        transfer(f,d,"late","123456789",400000);
        assertEquals("EXPIRED",order(result).getStatus());
        assertEquals(BigDecimal.valueOf(100000),order(result).getCashAmount());
        assertNull(order(result).getActiveRoomId());
        assertFalse(((Map<?,?>)service.receipt(d.getOrderCode(),(String)result.get("receiptToken"))).containsKey("qrUrl"));
    }

    @Test void cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail(){
        var f=fixture();var result=create(f,"CASH");var order=order(result);
        service.cash(order.getId(),true);service.cash(order.getId(),true);
        var saved=deposits.findById(order.getId()).orElseThrow();
        assertEquals("PAID",saved.getStatus());assertEquals("DEPOSITED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        assertTrue(tenancies.findByActiveRoomIdAndOwnerId(f.room.getRoomId(),f.owner.getUserId()).isEmpty());
        assertEquals(Set.of("CREATED","PAID"),mail(order).stream().map(DepositEmailDelivery::getKind).collect(java.util.stream.Collectors.toSet()));
        assertEquals(2,mail(order).size());assertEquals("PENDING",saved.getNotificationEmailStatus());
        assertThrows(org.hlrcs.exception.AppException.class,()->service.handover(order.getId()));
        var summary=tx().execute(s->mapping.summary(rooms.findById(f.room.getRoomId()).orElseThrow()));
        assertTrue(summary.depositPaid());assertFalse(summary.hasActiveContract());
        var stats=dashboard.getDashboard();assertEquals(0,stats.occupiedRoomCount());assertEquals(1,stats.depositedRoomCount());assertEquals("0%",stats.occupancyRate());
        assertThrows(org.hlrcs.exception.AppException.class,()->tx().executeWithoutResult(s->reservations.checkEdit(rooms.findById(f.room.getRoomId()).orElseThrow(),"VACANT")));
    }

    /* Thao tác chính đi qua «fixture», «order», «create», «service.cash», «cash.getId». H09550 · rooms, deposit_logs. T00854 đối chiếu qua assertEquals. */
    @Test void cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce(){
        var f=fixture();var cash=order(create(f,"CASH"));service.cash(cash.getId(),false);service.cash(cash.getId(),false);
        assertEquals(1,mail(cash).stream().filter(e->e.getKind().equals("CASH_REJECTED")).count());
        assertEquals("VACANT",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        for(String method:List.of("CASH","SEPAY_TRANSFER")){
            var expired=order(create(f,method));
            tx().executeWithoutResult(s->deposits.findById(expired.getId()).orElseThrow().setExpiresAt(Instant.now().minusSeconds(1)));
            service.expireOrder(expired.getId());service.expireOrder(expired.getId());
            assertEquals("EXPIRED",deposits.findById(expired.getId()).orElseThrow().getStatus());
            assertEquals(1,mail(expired).stream().filter(e->e.getKind().equals("EXPIRED")).count());
        }
    }

    /* Thao tác chính đi qua «fixture», «order», «create», «transfer», «assertEquals». H09551 · deposit_logs, rooms. T00855 đối chiếu qua assertEquals, assertTrue. */
    @Test void transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook(){
        var f=fixture();var order=order(create(f,"SEPAY_TRANSFER"));
        transfer(f,order,"under-1","123456789",100);transfer(f,order,"under-1","123456789",100);
        assertEquals("WAITING_TRANSFER",deposits.findById(order.getId()).orElseThrow().getStatus());
        transfer(f,order,"paid-1","123456789",500000);transfer(f,order,"paid-1","123456789",500000);
        assertEquals("DEPOSITED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        assertEquals(3,mail(order).size());assertEquals(Set.of("CREATED","UNDERPAID","PAID"),mail(order).stream().map(DepositEmailDelivery::getKind).collect(java.util.stream.Collectors.toSet()));
        assertTrue(mail(order).stream().filter(e->e.getKind().equals("UNDERPAID")).findFirst().orElseThrow().getBody().contains("chưa đủ"));
    }

    /* Thao tác chính đi qua «fixture», «order», «create», «transfer», «tx». H09552 · deposit_logs, rooms. T00856 đối chiếu qua assertEquals, assertTrue. */
    @Test void lateAndMismatchedTransfersNotifyWithoutFalselyReservingRoom(){
        var f=fixture();var order=order(create(f,"SEPAY_TRANSFER"));
        transfer(f,order,"wrong-bank","987654321",500000);
        tx().executeWithoutResult(s->deposits.findById(order.getId()).orElseThrow().setExpiresAt(Instant.now().minusSeconds(1)));
        transfer(f,order,"late-bank","123456789",500000);
        assertEquals("VACANT",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        assertEquals("EXPIRED",deposits.findById(order.getId()).orElseThrow().getStatus());
        assertTrue(mail(order).stream().anyMatch(e->e.getKind().equals("ACCOUNT_MISMATCH")));
        assertTrue(mail(order).stream().anyMatch(e->e.getKind().equals("TRANSFER_REVIEW")));
    }

    /* Thao tác chính đi qua «fixture», «LocalDate.now», «ZoneId.of», «contract.setRoomId», «f.room.getRoomId». H09553 · rental_contracts, room_tenancies, rooms. T00857 đối chiếu qua assertEquals, assertTrue. */
    @Test void oldTenantKeepsOccupancyAndBillingWhileNextTenantHasPaidDeposit(){
        var f=fixture();var today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var contract=new RentalContract();contract.setRoomId(f.room.getRoomId());contract.setOwnerId(f.owner.getUserId());contract.setStatus("ACTIVE");contract.setPropertyName("Fixture");contract.setRoomNumber("101");contract.setStartDate(today.minusMonths(1));contract.setEndDate(today.plusDays(3));contract.setDetailsJson("{}");contracts.saveAndFlush(contract);
        var lease=new RoomTenancy();lease.setRoomId(f.room.getRoomId());lease.setOwnerId(f.owner.getUserId());lease.setActiveRoomId(f.room.getRoomId());lease.setStartDate(contract.getStartDate());lease.setEndDate(contract.getEndDate());lease.setContractId(contract.getId());tenancies.saveAndFlush(lease);
        tx().executeWithoutResult(s->rooms.findById(f.room.getRoomId()).orElseThrow().setStatus("OCCUPIED"));
        // The current tenant has declined renewal and the host has republished the room.
        renewals.sync(contract.getId());
        tx().executeWithoutResult(s->{
            var invitation=invitations.findById(contract.getId()).orElseThrow();
            invitation.setStatus("DECLINED");invitation.setNextDueAt(null);
            rooms.findById(f.room.getRoomId()).orElseThrow().setPublicVisible(true);
        });
        var order=order(create(f,"CASH"));service.cash(order.getId(),true);
        assertEquals("PAID",deposits.findById(order.getId()).orElseThrow().getStatus());assertEquals("OCCUPIED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        assertEquals(lease.getId(),tenancies.findByActiveRoomIdAndOwnerId(f.room.getRoomId(),f.owner.getUserId()).orElseThrow().getId());
        assertTrue(tx().execute(s->mapping.summary(rooms.findById(f.room.getRoomId()).orElseThrow())).depositPaid());
        tx().executeWithoutResult(s->{var old=tenancies.findById(lease.getId()).orElseThrow();old.setActiveRoomId(null);old.setClosedDate(today);tenancies.flush();var room=rooms.findById(f.room.getRoomId()).orElseThrow();room.setStatus(reservations.afterCheckout(room));});
        assertEquals("DEPOSITED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
    }

    /* Thao tác chính đi qua «fixture», «order», «create», «service.cash», «order.getId». H09554 · deposit_email_deliveries, deposit_logs, rooms. T00858 đối chiếu qua verify, assertTrue, failedWorker.dispatch. Thiết lập phụ thuộc qua org.mockito.ArgumentCaptor.forClass. */
    @Test void successfulAndFailedOutcomesAreDeliveredToEmailAndRetryDoesNotUndoPayment(){
        var f=fixture();var order=order(create(f,"CASH"));service.cash(order.getId(),false);
        var worker=worker();
        try{worker.dispatch();await().atMost(Duration.ofSeconds(8)).until(()->mail(order).stream().allMatch(e->"SENT".equals(e.getStatus())));
            var messages=org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);verify(sender,atLeast(2)).send(messages.capture());
            assertTrue(messages.getAllValues().stream().allMatch(m->Arrays.asList(m.getTo()).contains("tenant@test.invalid")));
            assertTrue(messages.getAllValues().stream().anyMatch(m->m.getText().contains("hủy đơn")));
        }finally{worker.stop();}
        var paid=order(create(f,"CASH"));service.cash(paid.getId(),true);
        doThrow(new MailSendException("fixture SMTP unavailable")).when(sender).send(any(SimpleMailMessage.class));
        var failedWorker=worker();var target=mail(paid).stream().filter(e->e.getKind().equals("PAID")).findFirst().orElseThrow();
        try{
            for(int attempt=1;attempt<=5;attempt++){
                final int expected=attempt;
                tx().executeWithoutResult(s->deliveries.findById(target.getId()).orElseThrow().setNextAttemptAt(Instant.now().minusSeconds(1)));
                failedWorker.dispatch();await().atMost(Duration.ofSeconds(8)).until(()->{var e=deliveries.findById(target.getId()).orElseThrow();return e.getAttempts()>=expected&&e.getClaimToken()==null;});
            }
            assertEquals("FAILED",deliveries.findById(target.getId()).orElseThrow().getStatus());
            assertEquals("FAILED",deposits.findById(paid.getId()).orElseThrow().getNotificationEmailStatus());
            assertEquals("PAID",deposits.findById(paid.getId()).orElseThrow().getStatus());assertEquals("DEPOSITED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        }finally{failedWorker.stop();}
    }

    /* Thao tác chính đi qua «fixture», «deliveries.count», «tx», «create», «s.setRollbackOnly». H09555 · deposit_email_deliveries, users, rooms. T00859 đối chiếu qua assertEquals, verifyNoInteractions, assertThrows. Thiết lập phụ thuộc qua when. */
    @Test void rollbackAndUnauthorizedConfirmationDoNotQueueOutcomeMail(){
        var f=fixture();long before=deliveries.count();
        tx().executeWithoutResult(s->{create(f,"CASH");s.setRollbackOnly();});assertEquals(before,deliveries.count());verifyNoInteractions(sender);
        var order=order(create(f,"CASH"));var foreign=users.saveAndFlush(User.builder().email(UUID.randomUUID()+"@test.invalid").fullName("Foreign").passwordHash("test").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
        when(auth.getCurrentUser()).thenReturn(foreign);assertThrows(org.hlrcs.exception.AppException.class,()->service.cash(order.getId(),true));
        assertEquals(1,mail(order).size());assertEquals("VACANT",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
    }

    /* Thao tác chính đi qua «fixture», «order», «create», «method.equals», «service.cash». T00860 đối chiếu qua verify, assertEquals, assertTrue. Thiết lập phụ thuộc qua org.mockito.ArgumentCaptor.forClass. */
    @Test void bothSuccessfulPaymentMethodsSendSuccessEmailOnceWithCompetingWorkers(){
        for(String method:List.of("CASH","SEPAY_TRANSFER")){
            var f=fixture();var order=order(create(f,method));
            if(method.equals("CASH"))service.cash(order.getId(),true);else transfer(f,order,"success-mail-"+order.getId(),"123456789",500000);
            var first=worker();var second=worker();
            try{
                first.dispatch();second.dispatch();
                await().atMost(Duration.ofSeconds(8)).until(()->mail(order).stream().allMatch(e->e.getStatus().equals("SENT")));
                var messages=org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);verify(sender,atLeast(2)).send(messages.capture());
                var matching=messages.getAllValues().stream().filter(m->m.getSubject().contains("Đặt cọc thành công")&&m.getSubject().contains(order.getOrderCode())).toList();
                assertEquals(1,matching.size());assertTrue(matching.get(0).getText().contains(method.equals("CASH")?"Tiền mặt":"Chuyển khoản ngân hàng"));
            }finally{first.stop();second.stop();}
        }
    }

    /* Thao tác chính đi qua «fixture», «create», «order», «service.cash», «order.getId». H09557 · deposit_logs, rooms, room_tenancies. T00861 đối chiếu qua assertNotNull, assertNull, assertEquals. Thiết lập phụ thuộc qua reservations.completeWhenOccupied. */
    @Test void actualNewTenancyCompletesReservationButPaymentAloneDoesNot(){
        var f=fixture();var result=create(f,"CASH");var order=order(result);service.cash(order.getId(),true);
        assertNotNull(deposits.findById(order.getId()).orElseThrow().getActiveRoomId());
        tx().executeWithoutResult(s->{
            var room=rooms.findById(f.room.getRoomId()).orElseThrow();
            var lease=new RoomTenancy();lease.setRoomId(room.getRoomId());lease.setOwnerId(f.owner.getUserId());lease.setActiveRoomId(room.getRoomId());
            var today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));lease.setStartDate(today);lease.setEndDate(today.plusMonths(6));tenancies.saveAndFlush(lease);
            room.setStatus("OCCUPIED");reservations.completeWhenOccupied(room);
        });
        assertNull(deposits.findById(order.getId()).orElseThrow().getActiveRoomId());
        assertEquals("PAID",deposits.findById(order.getId()).orElseThrow().getStatus());
        assertEquals("OCCUPIED",rooms.findById(f.room.getRoomId()).orElseThrow().getStatus());
        assertEquals(2,mail(order).size());
    }

    /* Thao tác chính đi qua «fixture», «create», «order», «assertThrows», «service.updateContact». T00862 đối chiếu qua assertThrows, assertEquals. */
    @Test void contactCorrectionBeforeConfirmationUsesTheNewEmailAndInvalidEmailIsRejected(){
        var f=fixture();var result=create(f,"CASH");var order=order(result);
        assertThrows(org.hlrcs.exception.AppException.class,()->service.updateContact(order.getOrderCode(),(String)result.get("receiptToken"),"Tenant","0912345678","wrong-email"));
        service.updateContact(order.getOrderCode(),(String)result.get("receiptToken"),"Tenant","0912345678"," corrected@test.invalid ");service.cash(order.getId(),true);
        assertEquals("corrected@test.invalid",mail(order).stream().filter(e->e.getKind().equals("PAID")).findFirst().orElseThrow().getRecipient());
    }
}
