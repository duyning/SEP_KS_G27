package org.hlrcs;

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

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "app.payos.poll-interval-ms=600000")
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class HostPlanPayOsTests {
    private static final String ORDERS = "/api/host/plan-purchases";
    private static final String WEBHOOK = "/api/webhooks/payos/host-plans";

    @Autowired UserRepository users;
    @Autowired HostPlanRepository catalog;
    @Autowired HostSubscriptionRepository subscriptions;
    @Autowired HostPlanPurchaseRepository purchases;
    @Autowired HostPlanPurchaseService service;
    @Autowired JwtTokenProvider tokens;
    @Autowired Environment environment;
    @Autowired ObjectMapper json;
    @MockitoBean PayOsClient payOs;

    private final HttpClient http = HttpClient.newHttpClient();
    private final Map<Long, PayOsClient.Link> providerOrders = new ConcurrentHashMap<>();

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

    private User user(UserRole role) {
        return users.saveAndFlush(User.builder().email(UUID.randomUUID() + "@test.invalid")
                .fullName("Chủ trọ kiểm thử payOS").passwordHash("unused-but-required")
                .role(role).status(UserStatus.ACTIVE).build());
    }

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

    private Map<String, Object> event(long code, String signature) {
        return Map.of("data", Map.of("orderCode", code), "signature", signature);
    }

    private JsonNode data(HttpResponse<String> response) {
        return json.readTree(response.body()).path("data");
    }

    private HttpResponse<String> call(User user, String method, String path, Object body) throws Exception {
        return http.send(request(user, method, path, body), HttpResponse.BodyHandlers.ofString());
    }

    private HttpRequest request(User user, String method, String path, Object body) {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + environment.getProperty("local.server.port") + path));
        if (user != null) builder.header("Authorization", "Bearer " + tokens.generateTokenFromUser(user));
        if (body != null) builder.header("Content-Type", "application/json");
        return builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build();
    }
}
