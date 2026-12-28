/*
 * Module Gói chủ trọ và quản trị · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · gói sử dụng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «HostPlan.java», «HostSubscription.java», «User.java», «UserRole.java», «UserStatus.java», «AppException.java», «PayOsClient.java».
 * Điểm đọc đầu tiên gồm «HostPlanPayOsTests», «provider», «grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod», «user», «plan», «event».
 * HostPlanPayOsTests.java · F01914 · docs/modules/M07.md. Bảng liên quan gồm host_plan_purchases, users.
 */
package org.hlrcs;

import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.AdvertisementOrder;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdModerationStatus;
import org.hlrcs.entity.enums.AdOrderType;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.repository.AdvertisementCampaignRepository;
import org.hlrcs.repository.AdvertisementOrderRepository;
import org.hlrcs.repository.AdvertisementPackageRepository;
import org.hlrcs.entity.HostPlan;
import org.hlrcs.entity.HostSubscription;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.payment.provider.PayOsClient;
import org.hlrcs.repository.HostPlanPurchaseRepository;
import org.hlrcs.repository.HostPlanRepository;
import org.hlrcs.repository.HostSubscriptionRepository;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.HostPlanPurchaseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

/* Kiểm thử các trường hợp của chủ trọ · gói sử dụng. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {"app.payos.poll-interval-ms=600000", "app.ads.service-qr-amount-vnd=5000"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class HostPlanPayOsTests {
    private static final String ORDERS = "/api/host/plan-purchases";
    private static final String WEBHOOK = "/api/webhooks/payos/host-plans";

    @Autowired UserRepository users;
    @Autowired HostPlanRepository catalog;
    @Autowired HostSubscriptionRepository subscriptions;
    @Autowired HostPlanPurchaseRepository purchases;
    @Autowired AdvertisementCampaignRepository campaigns;
    @Autowired AdvertisementOrderRepository adOrders;
    @Autowired AdvertisementPackageRepository adPackages;
    @Autowired HostPlanPurchaseService service;
    @Autowired JwtTokenProvider tokens;
    @Autowired Environment environment;
    @Autowired ObjectMapper json;
    @MockitoBean PayOsClient payOs;
    @MockitoBean org.hlrcs.service.ServicePublicationService publication;
    @Autowired org.hlrcs.repository.PostRepository posts;
    @Autowired org.hlrcs.repository.PropertyRepository properties;
    @Autowired org.hlrcs.repository.PropertyRegistrationRepository registrations;
    @Autowired org.hlrcs.repository.RoomTypeRepository roomTypes;
    @Autowired org.hlrcs.repository.ServiceRepository services;
    @Autowired org.hlrcs.repository.ServiceCategoryRepository serviceCategories;
    @Autowired org.hlrcs.repository.AdCheckoutRepository adCheckouts;
    @Autowired org.hlrcs.service.AdvertisementCheckoutService adPayments;

    private final HttpClient http = HttpClient.newHttpClient();
    private final Map<Long, PayOsClient.Link> providerOrders = new ConcurrentHashMap<>();

    /*
     * Thao tác chính đi qua «when», «payOs.enabled», «payOs.create», «anyLong», «any».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!….equals(payload.path(…).asText())) → dừng bằng ngoại lệ».
     */
    @BeforeEach
    void provider() {
        when(payOs.enabled()).thenReturn(true);
        when(payOs.create(anyLong(), anyLong(), any())).thenAnswer(call -> {
            long orderCode = call.getArgument(0);
            long amount = call.getArgument(1);
            var link = new PayOsClient.Link(orderCode, "payos-test-" + orderCode, amount, 0, amount, "PENDING");
            providerOrders.put(orderCode, link);
            return new PayOsClient.Created(link,
                    new PayOsClient.BankTransfer("970422", "00012345678", "NESTHUB TEST",
                            "GOI TEST", "000201-test-vietqr"));
        });
        when(payOs.lookup(anyLong())).thenAnswer(call -> Optional.ofNullable(providerOrders.get(call.getArgument(0))));
        when(payOs.verifyWebhook(any())).thenAnswer(call -> {
            JsonNode payload = call.getArgument(0);
            if (!"signed".equals(payload.path("signature").asText())) {
                throw new AppException("Invalid signature", HttpStatus.BAD_REQUEST);
            }
            return payload.path("data").path("orderCode").longValue();
        });
    }

    /* Thao tác chính đi qua «user», «plan», «plan.getId», «plan.getRevision», «assertEquals». T00958 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce() throws Exception {
        var host = user(UserRole.ROOM_HOST);
        var other = user(UserRole.ROOM_HOST);
        var plan = plan(299_000);
        var input = Map.of("planId", plan.getId(), "revision", plan.getRevision());
        assertEquals(403, call(user(UserRole.USER), "POST", ORDERS, input).statusCode());

        var created = call(host, "POST", ORDERS, input);
        assertEquals(200, created.statusCode(), created.body());
        long code = data(created).path("orderCode").longValue();
        assertEquals(299_000, data(created).path("amount").intValue());
        var transfer = data(created).path("bankTransfer");
        assertEquals("970422", transfer.path("bankBin").asText());
        assertEquals("00012345678", transfer.path("accountNumber").asText());
        assertEquals("NESTHUB TEST", transfer.path("accountName").asText());
        assertEquals("GOI TEST", transfer.path("description").asText());
        assertEquals("000201-test-vietqr", transfer.path("qrPayload").asText());
        var resumed = data(call(host, "POST", ORDERS, input));
        assertEquals(code, resumed.path("orderCode").longValue());
        assertEquals(transfer, resumed.path("bankTransfer"));
        assertEquals(transfer, data(call(host, "GET", ORDERS + "/" + code, null)).path("bankTransfer"));
        assertEquals(404, call(other, "GET", ORDERS + "/" + code, null).statusCode());
        assertEquals(400, call(null, "POST", WEBHOOK, event(code, "fake")).statusCode());

        var link = providerOrders.get(code);
        providerOrders.put(code, new PayOsClient.Link(code, link.id(), 299_000, 100_000, 199_000, "UNDERPAID"));
        assertEquals(200, call(null, "POST", WEBHOOK, event(code, "signed")).statusCode());
        var underpaid = data(call(host, "GET", ORDERS + "/" + code + "?status=PAID", null));
        assertEquals("OPEN", underpaid.path("status").asText());
        assertTrue(underpaid.path("transferReceived").asBoolean());
        assertTrue(underpaid.path("bankTransfer").isNull());
        assertTrue(subscriptions.findTop50ByHostIdOrderByIdDesc(host.getUserId()).isEmpty());

        plan.setPrice(BigDecimal.valueOf(499_000));
        plan.setUtilityBilling(false);
        catalog.saveAndFlush(plan);
        providerOrders.put(code, new PayOsClient.Link(code, link.id(), 299_000, 299_000, 0, "PAID"));
        var first = http.sendAsync(request(null, "POST", WEBHOOK, event(code, "signed")), HttpResponse.BodyHandlers.ofString());
        var repeated = http.sendAsync(request(null, "POST", WEBHOOK, event(code, "signed")), HttpResponse.BodyHandlers.ofString());
        assertEquals(200, first.get().statusCode());
        assertEquals(200, repeated.get().statusCode());

        var rows = subscriptions.findTop50ByHostIdOrderByIdDesc(host.getUserId());
        assertEquals(1, rows.size());
        assertEquals(299_000, rows.get(0).getPrice().longValueExact());
        assertTrue(rows.get(0).isUtilityBilling());
        var paid = data(call(host, "GET", ORDERS + "/" + code, null));
        assertEquals("PAID", paid.path("status").asText());
        assertTrue(paid.path("bankTransfer").isNull());
        var access = data(call(host, "GET", "/api/host/plan", null));
        assertEquals("PAID", access.path("type").asText());
        assertEquals(json.readTree("[\"UTILITY_BILLING\"]"), access.path("features"));
        assertEquals(403, call(host, "GET", "/api/host/sepay/accounts", null).statusCode());
        assertEquals(403, call(host, "GET", "/api/host/sepay/setup", null).statusCode());
        assertEquals(200, call(host, "GET", "/api/host/deposits", null).statusCode());
    }

    /* Thao tác chính đi qua «user», «plan», «Instant.now», «before.plus», «existing.setHostId». H09735 · host_plan_purchases. T00959 đối chiếu qua assertEquals. */
    @Test
    void backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod() throws Exception {
        var host = user(UserRole.ROOM_HOST);
        var plan = plan(199_000);
        Instant before = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant end = before.plus(7, ChronoUnit.DAYS);
        var existing = new HostSubscription();
        existing.setHostId(host.getUserId());
        existing.setPlanId(plan.getId());
        existing.setPlanName("Gói đang dùng");
        existing.setPlanType("PAID");
        existing.setPrice(plan.getPrice());
        existing.setStartsAt(before.minus(1, ChronoUnit.DAYS));
        existing.setExpiresAt(end);
        subscriptions.saveAndFlush(existing);

        var created = call(host, "POST", ORDERS, Map.of("planId", plan.getId(), "revision", plan.getRevision()));
        assertEquals(200, created.statusCode(), created.body());
        long code = data(created).path("orderCode").longValue();
        var reserved = purchases.findById(code).orElseThrow();
        reserved.setNextCheckAt(before.minusSeconds(1));
        purchases.saveAndFlush(reserved);
        var link = providerOrders.get(code);
        providerOrders.put(code, new PayOsClient.Link(code, link.id(), 199_000, 199_000, 0, "PAID"));

        service.reconcileOpenOrders();
        service.reconcileOpenOrders();
        var rows = subscriptions.findTop50ByHostIdOrderByIdDesc(host.getUserId());
        assertEquals(2, rows.size());
        assertEquals(end, rows.get(0).getStartsAt());
        assertEquals(end.plus(30, ChronoUnit.DAYS), rows.get(0).getExpiresAt());
        assertEquals("Gói đang dùng", data(call(host, "GET", "/api/host/plan", null)).path("name").asText());
    }

    /*
     * Thao tác chính đi qua «users.saveAndFlush», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod».
     * H09736 · users.
     */
    @Test
    void advertisementUsesHostChannelAndSettlesOnlyItsOwnVerifiedLinkOnce() throws Exception {
        var admin = user(UserRole.ADMIN);
        var settings = data(call(admin, "GET", "/api/admin/advertisements/settings", null));
        assertTrue(settings.path("payOsEnabled").asBoolean(), settings.toString());
        assertFalse(settings.has("webhookSecret"));
        assertFalse(settings.has("accountNumber"));

        var host = user(UserRole.ROOM_HOST);
        var pkg = adPackages.findByTargetTypeAndActiveTrueOrderByDisplayOrderAscDurationDaysAsc(AdTargetType.PROPERTY).get(0);
        var campaign = campaigns.saveAndFlush(AdvertisementCampaign.builder()
                .owner(host).targetType(AdTargetType.PROPERTY).targetId(123).targetTitleSnapshot("Quảng cáo thử")
                .adPackage(pkg).packageNameSnapshot(pkg.getName()).priceSnapshot(pkg.getPrice())
                .durationDaysSnapshot(pkg.getDurationDays()).moderationStatus(AdModerationStatus.NOT_REQUIRED)
                .paymentStatus(AdPaymentStatus.PENDING).status(AdCampaignStatus.PENDING_PAYMENT).build());
        var order = adOrders.saveAndFlush(AdvertisementOrder.builder()
                .orderCode("ADS123456TEST01").campaign(campaign).buyer(host).adPackage(pkg)
                .orderType(AdOrderType.INITIAL).packageNameSnapshot(pkg.getName())
                .durationDaysSnapshot(pkg.getDurationDays()).expectedAmount(pkg.getPrice())
                .paymentStatus(AdPaymentStatus.PENDING).transferContent("ADS123456TEST01")
                .expiresAt(java.time.LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).plusMinutes(30)).build());
        long code = 1_000_000_000_000_000L + order.getOrderId();
        long amount = pkg.getPrice().longValueExact();
        var link = new PayOsClient.Link(code, "ad-link", amount, 0, amount, "PENDING");
        providerOrders.put(code, link);
        when(payOs.createAdvertisement(eq(code), eq(amount), any(), eq(true))).thenReturn(
                new PayOsClient.Created(link, new PayOsClient.BankTransfer(
                        "970436", "00099887766", "TEST PAYOS", "ADS TEST", "000201-test-ad-qr")));
        var path = "/api/advertisements/orders/" + order.getOrderCode() + "/checkout";
        assertEquals(404, call(user(UserRole.USER), "POST", path, null).statusCode());
        var response = call(host, "POST", path, null);
        assertEquals(200, response.statusCode(), response.body());
        var checkout = data(response);
        assertEquals("970436", checkout.path("bankBin").asText());
        assertEquals("00099887766", checkout.path("accountNumber").asText());
        assertEquals("TEST PAYOS", checkout.path("accountName").asText());
        assertEquals("ADS TEST", checkout.path("transferContent").asText());
        assertTrue(checkout.path("qrDataUrl").asText().startsWith("data:image/png"));
        assertEquals(PayOsClient.checkoutUrl("ad-link"), checkout.path("checkoutUrl").asText());
        assertEquals(200, call(host, "POST", path, null).statusCode());
        org.mockito.Mockito.verify(payOs).createAdvertisement(eq(code), eq(amount), any(), eq(true));

        providerOrders.put(code, new PayOsClient.Link(code, "other-link", amount, amount, 0, "PAID"));
        assertEquals(502, call(null, "POST", WEBHOOK, event(code, "signed")).statusCode());
        providerOrders.put(code, new PayOsClient.Link(code, link.id(), amount, amount, 0, "PAID"));
        assertEquals(400, call(null, "POST", WEBHOOK, event(code, "fake")).statusCode());
        assertEquals(AdPaymentStatus.PENDING, adOrders.findById(order.getOrderId()).orElseThrow().getPaymentStatus());
        for (int i = 0; i < 2; i++) {
            var result = call(null, "POST", WEBHOOK, event(code, "signed"));
            assertEquals(200, result.statusCode(), result.body());
        }
        var active = campaigns.findById(campaign.getCampaignId()).orElseThrow();
        assertEquals(AdCampaignStatus.ACTIVE, active.getStatus());
        assertEquals(0, pkg.getPrice().compareTo(active.getTotalSpent()));
        assertTrue(subscriptions.findTop50ByHostIdOrderByIdDesc(host.getUserId()).isEmpty());
    }

    @Test
    void serviceAdOnlyEntersHistoryOnceMoneyArrives() throws Exception {
        var buyer = user(UserRole.USER);
        var category = serviceCategories.saveAndFlush(org.hlrcs.entity.ServiceCategory.builder().name("Test").build());
        var listing = services.saveAndFlush(org.hlrcs.entity.Service.builder().serviceName("Test service")
                .category(category).provider(buyer).status("ACTIVE").build());
        when(publication.isPublic(any())).thenReturn(true);
        var packages = adPackages.findByTargetTypeAndActiveTrueOrderByDisplayOrderAscDurationDaysAsc(AdTargetType.SERVICE_POST);
        var catalogue = data(call(null, "GET", "/api/advertisements/packages?targetType=SERVICE_POST", null));
        assertEquals(5_000, catalogue.get(0).path("checkoutAmount").intValue());
        assertEquals(packages.get(0).getPrice().longValueExact(), catalogue.get(0).path("price").longValue());
        when(payOs.createAdvertisement(anyLong(), anyLong(), any(), eq(false))).thenAnswer(invocation -> {
            long code = invocation.getArgument(0);
            long price = invocation.getArgument(1);
            var link = new PayOsClient.Link(code, "link" + code, price, 0, price, "PENDING");
            providerOrders.put(code, link);
            return new PayOsClient.Created(link, new PayOsClient.BankTransfer(
                    "970436", "00001234", "TEST", "ADS TEST", "000201-qr-test"));
        });
        String path = "/api/advertisements/service-checkouts";
        var first = Map.of("serviceId", listing.getServiceId(), "packageId", packages.get(0).getPackageId());
        assertEquals(403, call(user(UserRole.USER), "POST", path, first).statusCode());
        var preview = call(buyer, "POST", path, first);
        assertEquals(200, preview.statusCode(), preview.body());
        assertTrue(data(preview).path("qrDataUrl").asText().startsWith("data:image/png"));
        var firstLink = providerOrders.values().iterator().next();
        assertEquals(5_000, firstLink.amount());
        assertEquals(5_000, data(preview).path("expectedAmount").intValue());
        var next = call(buyer, "POST", path,
                Map.of("serviceId", listing.getServiceId(), "packageId", packages.get(1).getPackageId(), "durationDays", 1));
        assertEquals(200, next.statusCode(), next.body());
        String orderCode = data(next).path("orderCode").asText();
        assertNotEquals(data(preview).path("orderCode").asText(), orderCode);
        assertTrue(campaigns.findByOwner_UserIdOrderByCreatedAtDesc(buyer.getUserId()).isEmpty());
        assertTrue(adOrders.findByBuyer_UserIdOrderByCreatedAtDesc(buyer.getUserId()).isEmpty());
        var second = providerOrders.values().stream().filter(l -> l != firstLink).findFirst().orElseThrow();
        assertEquals(5_000, second.amount());
        providerOrders.put(firstLink.orderCode(), new PayOsClient.Link(firstLink.orderCode(), firstLink.id(),
                firstLink.amount(), 0, firstLink.amount(), "EXPIRED"));
        adPayments.poll();
        assertEquals(1, adCheckouts.count());
        providerOrders.put(second.orderCode(), new PayOsClient.Link(second.orderCode(), second.id(),
                second.amount(), second.amount(), 0, "PAID"));
        for (int i = 0; i < 2; i++) {
            var paid = call(null, "POST", WEBHOOK, event(second.orderCode(), "signed"));
            assertEquals(200, paid.statusCode(), paid.body());
        }
        assertEquals("PAID", data(call(buyer, "POST", path + "/" + orderCode + "/status", null))
                .path("paymentStatus").asText());
        var active = campaigns.findByOwner_UserIdOrderByCreatedAtDesc(buyer.getUserId());
        assertEquals(1, active.size());
        assertEquals(AdCampaignStatus.ACTIVE, active.get(0).getStatus());
        assertEquals(0, packages.get(1).getPrice().compareTo(active.get(0).getPriceSnapshot()));
        assertEquals(5_000, active.get(0).getTotalSpent().longValueExact());
        var receipt = adOrders.findByBuyer_UserIdOrderByCreatedAtDesc(buyer.getUserId()).get(0);
        assertEquals(5_000, receipt.getExpectedAmount().longValueExact());
        assertEquals(5_000, receipt.getReceivedAmount().longValueExact());
        assertEquals(0, adCheckouts.count());
        var current = active.get(0);
        var premium = packages.get(2);
        var renewal = call(buyer, "POST", path, Map.of("serviceId", listing.getServiceId(),
                "packageId", premium.getPackageId(), "durationDays", 3, "renewalId", current.getCampaignId()));
        assertEquals(200, renewal.statusCode(), renewal.body());
        assertEquals(5_000, data(renewal).path("expectedAmount").intValue());
        assertEquals(1, adOrders.findByBuyer_UserIdOrderByCreatedAtDesc(buyer.getUserId()).size());
        var unchanged = campaigns.findById(current.getCampaignId()).orElseThrow();
        assertEquals(current.getPackageNameSnapshot(), unchanged.getPackageNameSnapshot());
        assertEquals(current.getEndAt(), unchanged.getEndAt());
        var link = providerOrders.values().stream().filter(l -> l != firstLink && l != second
                && l.status().equals("PENDING")).findFirst().orElseThrow();
        providerOrders.put(link.orderCode(), new PayOsClient.Link(link.orderCode(), link.id(),
                link.amount(), link.amount(), 0, "PAID"));
        adPayments.poll();
        adPayments.webhook(link.orderCode());
        var renewed = campaigns.findById(current.getCampaignId()).orElseThrow();
        assertEquals(current.getStartAt(), renewed.getStartAt());
        assertEquals(current.getEndAt().plusDays(3), renewed.getEndAt());
        assertEquals(premium.getName(), renewed.getPackageNameSnapshot());
        assertEquals(premium.getPriorityWeight(), renewed.getPriorityWeightSnapshot());
        assertEquals(premium.getDisplayStyle(), renewed.getDisplayStyleSnapshot());
        assertEquals(premium.getBenefitsJson(), renewed.getBenefitsSnapshotJson());
        assertEquals(10_000, renewed.getTotalSpent().longValueExact());
        var summary = data(call(buyer, "GET", "/api/advertisements/my/campaigns?targetType=SERVICE_POST", null)).get(0);
        assertEquals(premium.getPackageId().longValue(), summary.path("packageId").longValue());
        assertEquals(premium.getName(), summary.path("packageName").asText());
        assertEquals(premium.getDisplayStyle().name(), summary.path("displayStyle").asText());
        assertTrue(summary.path("remainingSeconds").longValue() > 3 * 86400);
        assertFalse(summary.path("endAt").asText().isBlank());
    }

    @Test
    void approvedPostAndRoomGoDirectlyToPayOsAtTheirOwnRates() throws Exception {
        var buyer = user(UserRole.ROOM_HOST);
        var post = posts.saveAndFlush(org.hlrcs.entity.Post.builder().author(buyer)
                .postType(org.hlrcs.entity.enums.PostType.PASS_ROOM).title("Test room")
                .status(org.hlrcs.entity.enums.PostStatus.PENDING).build());
        var reg = registrations.saveAndFlush(org.hlrcs.entity.PropertyRegistration.builder().user(buyer)
                .name("Test registration").status(org.hlrcs.entity.enums.RegistrationStatus.APPROVED).build());
        var property = properties.saveAndFlush(org.hlrcs.entity.Property.builder()
                .name("Test property").registration(reg).owner(buyer).status("ACTIVE").build());
        var room = roomTypes.saveAndFlush(org.hlrcs.entity.RoomType.builder()
                .property(property).roomType("Studio").build());
        var community = adPackages.findByTargetTypeAndActiveTrueOrderByDisplayOrderAscDurationDaysAsc(AdTargetType.COMMUNITY_POST).get(0);
        var housing = adPackages.findByTargetTypeAndActiveTrueOrderByDisplayOrderAscDurationDaysAsc(AdTargetType.PROPERTY).get(0);
        String path = "/api/advertisements/checkouts";
        var boost = Map.of("targetType", "COMMUNITY_POST", "targetId", post.getPostId(),
                "packageId", community.getPackageId(), "durationDays", 7);
        var rent = Map.of("targetType", "PROPERTY", "targetId", property.getPropertyId(),
                "targetSubId", room.getRoomTypeId(), "packageId", housing.getPackageId(), "durationDays", 3);
        assertEquals(400, call(buyer, "POST", path, boost).statusCode());
        post.setStatus(org.hlrcs.entity.enums.PostStatus.APPROVED);
        posts.saveAndFlush(post);
        assertEquals(403, call(user(UserRole.USER), "POST", path, boost).statusCode());
        when(payOs.createAdvertisement(anyLong(), anyLong(), any(), anyBoolean())).thenAnswer(invocation -> {
            long code = invocation.getArgument(0);
            long amount = invocation.getArgument(1);
            var link = new PayOsClient.Link(code, "link" + code, amount, 0, amount, "PENDING");
            providerOrders.put(code, link);
            return new PayOsClient.Created(link, new PayOsClient.BankTransfer(
                    "970436", "00001234", "TEST", "ADS TEST", "000201-qr-test"));
        });
        var qr = data(call(buyer, "POST", path, boost));
        assertEquals(63_000, qr.path("expectedAmount").intValue());
        org.mockito.Mockito.verify(payOs).createAdvertisement(anyLong(), eq(63_000L), any(), eq(false));
        assertTrue(qr.path("qrDataUrl").asText().startsWith("data:image/png"));
        var propertyQr = data(call(buyer, "POST", path, rent));
        assertEquals(75_000, propertyQr.path("expectedAmount").intValue());
        org.mockito.Mockito.verify(payOs).createAdvertisement(anyLong(), eq(75_000L), any(), eq(true));
        assertTrue(campaigns.findByOwner_UserIdOrderByCreatedAtDesc(buyer.getUserId()).isEmpty());
        assertTrue(adOrders.findByBuyer_UserIdOrderByCreatedAtDesc(buyer.getUserId()).isEmpty());
        for (var link : java.util.List.copyOf(providerOrders.values())) {
            providerOrders.put(link.orderCode(), new PayOsClient.Link(link.orderCode(), link.id(),
                    link.amount(), link.amount(), 0L, "PAID"));
            adPayments.webhook(link.orderCode());
            adPayments.webhook(link.orderCode());
        }
        var active = campaigns.findByOwner_UserIdOrderByCreatedAtDesc(buyer.getUserId());
        assertEquals(2, active.size());
        for (var campaign : active) {
            assertEquals(AdCampaignStatus.ACTIVE, campaign.getStatus());
            assertEquals(org.hlrcs.entity.enums.AdModerationStatus.NOT_REQUIRED, campaign.getModerationStatus());
            if (campaign.getTargetType() == AdTargetType.PROPERTY) {
                assertEquals(room.getRoomTypeId(), campaign.getTargetSubId());
            } else if (campaign.getTargetType() == AdTargetType.COMMUNITY_POST) {
                var renewal = data(call(buyer, "POST", path, Map.of(
                        "targetType", "COMMUNITY_POST", "targetId", post.getPostId(),
                        "packageId", community.getPackageId(), "durationDays", 30,
                        "renewalId", campaign.getCampaignId())));
                assertEquals(270_000, renewal.path("expectedAmount").intValue());
                org.mockito.Mockito.verify(payOs).createAdvertisement(anyLong(), eq(270_000L), any(), eq(false));
                var pending = providerOrders.values().stream().filter(l -> "PENDING".equals(l.status())).findFirst().orElseThrow();
                providerOrders.put(pending.orderCode(), new PayOsClient.Link(pending.orderCode(), pending.id(),
                        pending.amount(), pending.amount(), 0L, "PAID"));
                adPayments.webhook(pending.orderCode());
                var renewed = campaigns.findById(campaign.getCampaignId()).orElseThrow();
                assertEquals(campaign.getEndAt().plusDays(30), renewed.getEndAt());
                assertEquals(333_000, renewed.getTotalSpent().longValueExact());
            }
        }
        assertEquals("PAID", data(call(buyer, "POST", path + "/" + qr.path("orderCode").asText() + "/status", null))
                .path("paymentStatus").asText());
    }

    private User user(UserRole role) {
        return users.saveAndFlush(User.builder().email(UUID.randomUUID() + "@test.invalid")
                .fullName("Chủ trọ kiểm thử payOS").passwordHash("unused-but-required")
                .role(role).status(UserStatus.ACTIVE).build());
    }

    /*
     * Thao tác chính đi qua «plan.setName», «plan.setType», «plan.setPrice», «BigDecimal.valueOf», «plan.setDurationDays».
     * Đầu vào gồm «amount» · số tiền (long).
     * Trả về «HostPlan».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod».
     */
    private HostPlan plan(long amount) {
        var plan = new HostPlan();
        plan.setName("Gói thử payOS");
        plan.setType("PAID");
        plan.setPrice(BigDecimal.valueOf(amount));
        plan.setDurationDays(30);
        plan.setActive(true);
        plan.setUtilityBilling(true);
        return catalog.saveAndFlush(plan);
    }

    /*
     * Xử lý «event» trong phạm vi sự kiện.
     * Đầu vào gồm «code» · mã (long), «signature» (String).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce».
     */
    private Map<String, Object> event(long code, String signature) {
        return Map.of("data", Map.of("orderCode", code), "signature", signature);
    }

    /*
     * Thao tác chính đi qua «json.readTree», «response.body».
     * Đầu vào gồm «response» · phản hồi (HttpResponse<String>).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod».
     */
    private JsonNode data(HttpResponse<String> response) {
        return json.readTree(response.body()).path("data");
    }

    /*
     * Thao tác chính đi qua «http.send», «request», «HttpResponse.BodyHandlers.ofString».
     * Đầu vào gồm «user» (User), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod».
     */
    private HttpResponse<String> call(User user, String method, String path, Object body) throws Exception {
        return http.send(request(user, method, path, body), HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «environment.getProperty», «builder.header», «tokens.generateTokenFromUser».
     * Đầu vào gồm «user» (User), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpRequest».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce», «HostPlanPayOsTests.call».
     */
    private HttpRequest request(User user, String method, String path, Object body) {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + environment.getProperty("local.server.port") + path));
        if (user != null) builder.header("Authorization", "Bearer " + tokens.generateTokenFromUser(user));
        if (body != null) builder.header("Content-Type", "application/json");
        return builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build();
    }
}
