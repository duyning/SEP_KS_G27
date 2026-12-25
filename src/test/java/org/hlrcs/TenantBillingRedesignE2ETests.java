/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của người thuê · hóa đơn và công nợ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «UserRole.java», «UserStatus.java», «AppException.java», «BadRequestException.java», «ResourceNotFoundException.java», «BankRepository.java».
 * Điểm đọc đầu tiên gồm «TenantBillingRedesignE2ETests», «setUp», «tearDown», «createUser», «createRoom», «createTenancy», «authenticate».
 * TenantBillingRedesignE2ETests.java · F01938 · docs/modules/M02.md. Bảng liên quan gồm properties, room_types, banks, users.
 */
package org.hlrcs;

import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của người thuê · hóa đơn và công nợ. */
@SpringBootTest
@ActiveProfiles("test")
class TenantBillingRedesignE2ETests {

    @Autowired TenantBillingService tenantBillingService;
    @Autowired RoomBillingService roomBillingService;
    @Autowired BankAccountService bankAccountService;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RoomBillRepository bills;
    @Autowired BankRepository banks;
    @Autowired PropertyPaymentSettingRepository propertyPaymentSettings;

    private User host;
    private User tenantA;
    private User tenantB;
    private Property property;
    private Room roomA;
    private Room roomB;
    private RoomTenancy tenancyA;
    private RoomTenancy tenancyB;

    /* Thao tác chính đi qua «UUID.randomUUID», «createUser», «property.setOwner», «property.setName», «property.setAddress». H10100 · properties, room_types, banks. */
    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        host = createUser("Host TenantTest " + suffix, "host-tb-" + suffix + "@test.local", UserRole.ROOM_HOST);
        tenantA = createUser("Tenant A " + suffix, "tenanta-" + suffix + "@test.local", UserRole.USER);
        tenantB = createUser("Tenant B " + suffix, "tenantb-" + suffix + "@test.local", UserRole.USER);

        property = new Property();
        property.setOwner(host);
        property.setName("Nhà trọ Minh Anh " + suffix);
        property.setAddress("Hòa Lạc");
        property.setStatus("ACTIVE");
        property = properties.saveAndFlush(property);

        RoomType rt = new RoomType();
        rt.setProperty(property);
        rt.setRoomType("Phòng Khép Kín " + suffix);
        rt.setPrice(BigDecimal.valueOf(2200000));
        rt.setAreaSqm(22f);
        rt = roomTypes.saveAndFlush(rt);

        roomA = createRoom(property, rt, "101");
        roomB = createRoom(property, rt, "102");

        tenancyA = createTenancy(roomA, tenantA);
        tenancyB = createTenancy(roomB, tenantB);

        if (banks.findByBin("970422").isEmpty()) {
            Bank mb = new Bank();
            mb.setBin("970422");
            mb.setBankCode("MB");
            mb.setName("Ngân hàng TMCP Quân đội");
            mb.setShortName("MBBank");
            mb.setTransferSupported(true);
            mb.setCreatedAt(Instant.now());
            mb.setUpdatedAt(Instant.now());
            banks.saveAndFlush(mb);
        }

        // Configure host bank account for Dynamic VietQR & assign to property
        authenticate(host);
        bankAccountService.createAccount(new BankAccountService.CreateRequest(
                BankAccount.SetupMethod.MANUAL_ACCOUNT,
                "970422", "MB", "MBBank", "0988777666", "NGUYEN VAN HOST",
                "TK chính Hòa Lạc", null, true, List.of(property.getPropertyId())
        ));
    }

    /* Thao tác chính đi qua «SecurityContextHolder.clearContext». */
    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    /*
     * Thao tác chính đi qua «u.setFullName», «u.setEmail», «u.setPhoneNumber», «u.setPasswordHash», «u.setRole».
     * Đầu vào gồm «name» · tên (String), «email» · địa chỉ thư điện tử (String), «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «TenantBillingRedesignE2ETests.setUp».
     * H10102 · users.
     */
    private User createUser(String name, String email, UserRole role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPhoneNumber("09" + (10000000 + new Random().nextInt(89999999)));
        u.setPasswordHash("x");
        u.setRole(role);
        u.setStatus(UserStatus.ACTIVE);
        u.setCreatedAt(LocalDateTime.now());
        return users.saveAndFlush(u);
    }

    /*
     * Thao tác chính đi qua «r.setProperty», «r.setRoomType», «r.setRoomNumber», «r.setFloor», «r.setStatus».
     * Đầu vào gồm «prop» (Property), «rt» (RoomType), «number» (String).
     * Trả về «Room».
     * Điểm gọi trong mã gồm «TenantBillingRedesignE2ETests.setUp».
     * H10103 · rooms.
     */
    private Room createRoom(Property prop, RoomType rt, String number) {
        Room r = new Room();
        r.setProperty(prop);
        r.setRoomType(rt);
        r.setRoomNumber(number);
        r.setFloor("1");
        r.setStatus("OCCUPIED");
        return rooms.saveAndFlush(r);
    }

    /*
     * Thao tác chính đi qua «t.setRoomId», «room.getRoomId», «t.setOwnerId», «host.getUserId», «t.setActiveRoomId».
     * Đầu vào gồm «room» (Room), «tenant» (User).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «TenantBillingRedesignE2ETests.setUp».
     * H10104 · room_tenancies.
     */
    private RoomTenancy createTenancy(Room room, User tenant) {
        RoomTenancy t = new RoomTenancy();
        t.setRoomId(room.getRoomId());
        t.setOwnerId(host.getUserId());
        t.setActiveRoomId(room.getRoomId());
        t.setStartDate(LocalDate.of(2026, 10, 1));
        t.setEndDate(LocalDate.of(2027, 10, 1));
        t.setMonthlyRent(BigDecimal.valueOf(2200000));
        t.setBillingEmail(tenant.getEmail());
        t.addOccupant(tenant.getFullName(), tenant.getPhoneNumber(), LocalDate.of(2026, 10, 1), true);
        return tenancies.saveAndFlush(t);
    }

    /*
     * Thao tác chính đi qua «user.getEmail», «SecurityContextHolder.getContext».
     * Đầu vào gồm «user» (User).
     * Điểm gọi trong mã gồm «TenantBillingRedesignE2ETests.setUp», «TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants», «TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid».
     */
    private void authenticate(User user) {
        var auth = new UsernamePasswordAuthenticationToken(user.getEmail(), null, List.of());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    /*
     * Thao tác chính đi qua «b.setOwnerId», «host.getUserId», «b.setPropertyId», «property.getPropertyId», «b.setRoomId».
     * Đầu vào gồm «tenancy» (RoomTenancy), «room» (Room), «tenant» (User), «type» · loại (RoomBill.InvoiceType), «month» · kỳ tháng (LocalDate), «rentFrom» (LocalDate), «rentThrough» (LocalDate), «dueDate» (LocalDate), «rent» (BigDecimal), «elec» (BigDecimal), «water» (BigDecimal), «cancelled» (boolean).
     * Trả về «RoomBill».
     * Điểm gọi trong mã gồm «TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants», «TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid».
     * H10106 · room_bills.
     */
    private RoomBill createIssuedBill(RoomTenancy tenancy, Room room, User tenant, RoomBill.InvoiceType type,
                                      LocalDate month, LocalDate rentFrom, LocalDate rentThrough,
                                      LocalDate dueDate, BigDecimal rent, BigDecimal elec, BigDecimal water,
                                      boolean cancelled) {
        RoomBill b = new RoomBill();
        b.setOwnerId(host.getUserId());
        b.setPropertyId(property.getPropertyId());
        b.setRoomId(room.getRoomId());
        b.setTenancyId(tenancy.getId());
        b.setTenantUserId(tenant.getUserId());
        b.setRoomNumber(room.getRoomNumber());
        b.setTenantName(tenant.getFullName());
        b.setBillingMonth(month);
        b.setKind(type == RoomBill.InvoiceType.UTILITIES ? RoomBill.Kind.UTILITIES : RoomBill.Kind.MAIN);
        b.setInvoiceType(type);
        b.setRentFrom(rentFrom);
        b.setRentThrough(rentThrough);
        b.setDueDate(dueDate);
        b.setRentAmount(rent);
        b.setElectricityAmount(elec);
        b.setWaterAmount(water);
        b.setIncludesElectricity(elec.signum() > 0);
        b.setIncludesWater(water.signum() > 0);
        b.setChargesJson("[]");
        b.setTotalAmount(rent.add(elec).add(water));
        b.setPaidAmount(BigDecimal.ZERO);
        b.setIssuedAt(Instant.now());
        if (cancelled) {
            b.setCancelledAt(Instant.now());
        }
        return bills.saveAndFlush(b);
    }

    /* Thao tác chính đi qua «createIssuedBill», «LocalDate.of», «LocalDate.now», «BigDecimal.valueOf», «authenticate». T01134 đối chiếu qua assertEquals, assertThrows, assertNull. */
    @Test
    void tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants() {
        // 1. Multi-month rent bill (3 months: 2026-11-01..2027-01-31) UNPAID overdue = 6,600,000
        RoomBill rentBill = createIssuedBill(
                tenancyA, roomA, tenantA, RoomBill.InvoiceType.RENT_AND_SERVICE,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31),
                LocalDate.now().minusDays(3), BigDecimal.valueOf(6600000), BigDecimal.ZERO, BigDecimal.ZERO,
                false
        );
        // 2. Utilities bill UNPAID not overdue = 450,000
        RoomBill utilBill = createIssuedBill(
                tenancyA, roomA, tenantA, RoomBill.InvoiceType.UTILITIES,
                LocalDate.of(2026, 11, 1), null, null,
                LocalDate.now().plusDays(5), BigDecimal.ZERO, BigDecimal.valueOf(350000), BigDecimal.valueOf(100000),
                false
        );
        // 3. Cancelled bill (must NEVER count toward debt or QR)
        RoomBill cancelledBill = createIssuedBill(
                tenancyA, roomA, tenantA, RoomBill.InvoiceType.UTILITIES,
                LocalDate.of(2026, 10, 1), null, null,
                LocalDate.now().minusDays(10), BigDecimal.ZERO, BigDecimal.valueOf(200000), BigDecimal.ZERO,
                true
        );
        // 4. Tenant B bill (must NEVER be visible to Tenant A -> IDOR protection)
        RoomBill otherTenantBill = createIssuedBill(
                tenancyB, roomB, tenantB, RoomBill.InvoiceType.RENT_AND_SERVICE,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 30),
                LocalDate.now().plusDays(5), BigDecimal.valueOf(2200000), BigDecimal.ZERO, BigDecimal.ZERO,
                false
        );

        authenticate(tenantA);
        var summary = tenantBillingService.getMyBalanceSummary();
        assertEquals("7050000", summary.totalOutstanding());
        assertEquals("6600000", summary.rentServiceOutstanding());
        assertEquals("450000", summary.utilitiesOutstanding());
        assertEquals(2, summary.unpaidBillCount());
        assertEquals(1, summary.overdueBillCount());
        assertEquals(0, summary.paidBillCount());

        // IDOR check: Tenant A cannot open Tenant B's invoice
        assertThrows(ResourceNotFoundException.class,
                () -> tenantBillingService.getMyBillDetail(otherTenantBill.getId()));

        // Cancelled invoice has no payment QR and rejects proof submission
        var cancelledDetail = tenantBillingService.getMyBillDetail(cancelledBill.getId());
        assertNull(cancelledDetail.paymentQr());
        assertThrows(AppException.class, () -> tenantBillingService.submitPaymentProof(
                cancelledBill.getId(),
                new RoomBillingRequest.ProofSubmit(
                        BigDecimal.valueOf(200000), LocalDate.now(), "test", null, Instant.now(), "idem-cancel"
                )
        ));

        // Dynamic VietQR on active unpaid utilities bill has NO static warning and exact outstanding amount
        var utilDetail = tenantBillingService.getMyBillDetail(utilBill.getId());
        assertNotNull(utilDetail.paymentQr());
        assertNotNull(utilDetail.paymentQr().qrPayload());
        assertEquals("450000", utilDetail.paymentQr().amount());
        assertNull(utilDetail.paymentDisplay().warningMessage());

        // Unpaid multi-month rent bill must NOT be marked prepaid yet
        var list = tenantBillingService.listMyBills();
        var rentSummary = list.stream().filter(b -> b.id().equals(rentBill.getId())).findFirst().orElseThrow();
        assertEquals(3, rentSummary.billingCycleMonths());
        assertFalse(rentSummary.prepaid());
        assertNull(rentSummary.paidThroughDate());
    }

    /* Thao tác chính đi qua «createIssuedBill», «LocalDate.of», «LocalDate.now», «BigDecimal.valueOf», «authenticate». T01135 đối chiếu qua assertEquals, assertThrows, assertTrue. */
    @Test
    void partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid() {
        RoomBill rentBill = createIssuedBill(
                tenancyA, roomA, tenantA, RoomBill.InvoiceType.RENT_AND_SERVICE,
                LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 31),
                LocalDate.now().plusDays(4), BigDecimal.valueOf(6600000), BigDecimal.ZERO, BigDecimal.ZERO,
                false
        );

        // 1. Tenant submits partial payment confirmation (3,000,000)
        authenticate(tenantA);
        var afterProof = tenantBillingService.submitPaymentProof(
                rentBill.getId(),
                new RoomBillingRequest.ProofSubmit(
                        BigDecimal.valueOf(3000000), LocalDate.now(), "CK dot 1", null, Instant.now(), "idem-p1"
                )
        );
        // Submitting proof MUST NOT auto-mark bill PAID
        assertEquals("UNPAID", afterProof.summary().status());
        assertEquals("0", afterProof.summary().paidAmount());
        assertEquals("6600000", afterProof.summary().outstanding());
        assertEquals(1, afterProof.summary().pendingProofCount());

        // Duplicate pending submission with same amount returns 409 Conflict
        AppException dupEx = assertThrows(AppException.class, () -> tenantBillingService.submitPaymentProof(
                rentBill.getId(),
                new RoomBillingRequest.ProofSubmit(
                        BigDecimal.valueOf(3000000), LocalDate.now(), "CK dot 1 dup", null, Instant.now(), "idem-p2"
                )
        ));
        assertEquals(HttpStatus.CONFLICT, dupEx.getStatus());

        // Payment history separates pending submission from confirmed payments
        var histBeforeConfirm = tenantBillingService.getMyPaymentHistory();
        assertTrue(histBeforeConfirm.confirmedPayments().isEmpty());
        assertEquals(1, histBeforeConfirm.paymentSubmissions().size());
        assertEquals("PENDING", histBeforeConfirm.paymentSubmissions().get(0).status());

        // 2. Host manually confirms partial payment (3,000,000)
        Long proofId = afterProof.paymentProofs().get(0).id();
        authenticate(host);
        roomBillingService.approveProof(
                rentBill.getId(), proofId,
                new RoomBillingRequest.ProofReview(
                        "Đã nhận đợt 1", UUID.randomUUID().toString(),
                        BigDecimal.valueOf(3000000), LocalDate.now(), RoomBillPayment.Method.TRANSFER
                )
        );

        // 3. Tenant checks detail -> PARTIAL, Dynamic QR auto-updated to 3,600,000, NOT prepaid yet!
        authenticate(tenantA);
        var partialDetail = tenantBillingService.getMyBillDetail(rentBill.getId());
        assertEquals("PARTIAL", partialDetail.summary().status());
        assertEquals("3000000", partialDetail.summary().paidAmount());
        assertEquals("3600000", partialDetail.summary().outstanding());
        assertFalse(partialDetail.summary().prepaid());
        assertNotNull(partialDetail.paymentQr());
        assertEquals("3600000", partialDetail.paymentQr().amount());
        assertNotNull(partialDetail.paymentQr().qrPayload());

        var histAfterPartial = tenantBillingService.getMyPaymentHistory();
        assertEquals(1, histAfterPartial.confirmedPayments().size());
        assertEquals("3000000", histAfterPartial.confirmedPayments().get(0).amount());
        assertEquals("CONFIRMED", histAfterPartial.confirmedPayments().get(0).status());

        // 4. Host manually records remaining 3,600,000 -> PAID + prepaid = true + QR hidden (paid = true)
        authenticate(host);
        roomBillingService.pay(
                rentBill.getId(),
                new RoomBillingRequest.Payment(
                        UUID.randomUUID().toString(), BigDecimal.valueOf(3600000),
                        LocalDate.now(), RoomBillPayment.Method.TRANSFER, "Đợt 2 đủ"
                )
        );

        authenticate(tenantA);
        var paidDetail = tenantBillingService.getMyBillDetail(rentBill.getId());
        assertEquals("PAID", paidDetail.summary().status());
        assertEquals("6600000", paidDetail.summary().paidAmount());
        assertEquals("0", paidDetail.summary().outstanding());
        assertTrue(paidDetail.summary().prepaid());
        assertEquals(LocalDate.of(2027, 1, 31), paidDetail.summary().paidThroughDate());
        assertEquals(LocalDate.of(2027, 2, 1), paidDetail.summary().nextBillingDate());
        assertTrue(paidDetail.paymentQr().paid());
        assertEquals("0", paidDetail.paymentQr().amount());

        var summaryAfterPaid = tenantBillingService.getMyBalanceSummary();
        assertEquals("0", summaryAfterPaid.totalOutstanding());
        assertEquals(0, summaryAfterPaid.unpaidBillCount());
        assertEquals(1, summaryAfterPaid.paidBillCount());
    }
}
