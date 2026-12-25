/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của thuê phòng · hợp đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RentalContract.java», «User.java», «UserRole.java», «UserStatus.java», «RentalContractRepository.java», «UserRepository.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «RentalContractLocalSigningTests», «saveContractForLocalSigning», «localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite», «localEmailInvitationCanOnlyBeIssuedAndOpenedOnTheLocalFrontend», «post».
 * RentalContractLocalSigningTests.java · F01930 · docs/modules/M03.md. Bảng liên quan gồm users, rental_contracts.
 */
package org.hlrcs;

import org.hlrcs.entity.RentalContract;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.RentalContractRepository;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.PhoneOtpProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/* Kiểm thử các trường hợp của thuê phòng · hợp đồng. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "app.maps.vietmap.enabled=false", "app.contract-signing.public-url=http://localhost:5173",
        "app.contract-signing.otp-template=OTP {code}", "app.registration.mail-from=local@nesthub.example",
        "app.billing.email.allowlist="})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class RentalContractLocalSigningTests {
    private static final String VITE_ORIGIN = "http://127.0.0.1:5173";
    private static final String GUEST = "/api/rental-contract-signing";

    @LocalServerPort int port;
    @Autowired UserRepository users;
    @Autowired RentalContractRepository contracts;
    @Autowired JwtTokenProvider jwt;
    @Autowired ObjectMapper json;
    @MockitoBean PhoneOtpProvider sms;
    @MockitoBean JavaMailSender mailSender;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.saveAndFlush», «User.builder», «contract.setRoomId», «contract.setOwnerId», «owner.getUserId».
     * Đầu vào gồm «ownerEmail» (String), «roomId» · phòng cần xử lý (int).
     * Trả về «User» với các giá trị trực tiếp như «owner».
     * Điểm gọi trong mã gồm «RentalContractLocalSigningTests.localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite», «RentalContractLocalSigningTests.localEmailInvitationCanOnlyBeIssuedAndOpenedOnTheLocalFrontend».
     * H09950 · users, rental_contracts.
     */
    private User saveContractForLocalSigning(String ownerEmail, int roomId) {
        var owner = users.saveAndFlush(User.builder().email(ownerEmail).fullName("Chủ trọ kiểm thử")
                .passwordHash("test-only").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
        var contract = new RentalContract();
        contract.setRoomId(roomId);
        contract.setOwnerId(owner.getUserId());
        contract.setStatus("SCHEDULED");
        contract.setPropertyName("Nhà trọ kiểm thử");
        contract.setRoomNumber("P.701");
        contract.setStartDate(LocalDate.of(2026, 11, 27));
        contract.setEndDate(LocalDate.of(2027, 5, 27));
        contract.setDetailsJson(json.writeValueAsString(Map.of("tenantName", "Người thuê kiểm thử",
                "tenantPhone", "0912345678", "landlordName", owner.getFullName(), "reviewed", true)));
        contract.setOwnerSignatureJson(json.writeValueAsString(Map.of("signerUserId", owner.getUserId(),
                "signature", Map.of("name", owner.getFullName(), "method", "OTP", "signedAt", Instant.now().toString()))));
        contracts.saveAndFlush(contract);
        return owner;
    }

    /* Thao tác chính đi qua «saveContractForLocalSigning», «contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc», «owner.getUserId», «jwt.generateTokenFromUser», «assertEquals». H09951 · rental_contracts. T01053 đối chiếu qua assertEquals, verifyNoInteractions, assertTrue. Thiết lập phụ thuộc qua when. */
    @Test
    void localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite() throws Exception {
        var owner = saveContractForLocalSigning("local-signing@test.invalid", 701);
        long contractId = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(701, owner.getUserId()).get(0).getId();
        String path = "/api/host/rental-contracts/" + contractId + "/signing-link";
        String host = jwt.generateTokenFromUser(owner);

        assertEquals(400, post(path, null, VITE_ORIGIN, host).statusCode());
        assertEquals(404, post(path + "/local", null, null, host).statusCode());
        var generated = post(path + "/local", null, VITE_ORIGIN, host);
        assertEquals(200, generated.statusCode(), generated.body());
        verifyNoInteractions(sms);
        verifyNoInteractions(mailSender);

        String token = json.readTree(generated.body()).path("data").path("token").asText();
        assertTrue(token.startsWith("local."));
        var link = Map.of("token", token);
        assertEquals(404, post(GUEST + "/open", link, null, null).statusCode());
        var opened = post(GUEST + "/open", link, VITE_ORIGIN, null);
        assertEquals(200, opened.statusCode(), opened.body());
        assertTrue(opened.headers().firstValue("Cache-Control").orElse("").contains("no-store"));

        String hash = json.readTree(opened.body()).path("data").path("documentHash").asText();
        var code = new AtomicReference<String>();
        when(sms.sendMessage(eq("+84912345678"), anyString())).thenAnswer(call -> {
            code.set(call.<String>getArgument(1).substring(4));
            return "local-test-reference";
        });
        var challenge = Map.of("token", token, "documentHash", hash);
        assertEquals(404, post(GUEST + "/signature/otp", challenge, null, null).statusCode());
        assertEquals(200, post(GUEST + "/signature/otp", challenge, VITE_ORIGIN, null).statusCode());
        var signing = Map.of("token", token, "signature", Map.of("documentHash", hash, "confirmed", true, "code", code.get()));
        assertEquals(404, post(GUEST + "/signature", signing, null, null).statusCode());
        var signed = post(GUEST + "/signature", signing, VITE_ORIGIN, null);
        assertEquals(200, signed.statusCode(), signed.body());
        assertEquals("OTP", json.readTree(signed.body()).path("data").path("tenantSignature").path("method").asText());
        assertNull(contracts.findById(contractId).orElseThrow().getSigningLinkSentAt());
    }

    /* Thao tác chính đi qua «saveContractForLocalSigning», «contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc», «owner.getUserId», «jwt.generateTokenFromUser», «assertEquals». H09952 · rental_contracts. T01054 đối chiếu qua assertEquals, verifyNoInteractions, verify. Thiết lập phụ thuộc qua org.mockito.ArgumentCaptor.forClass. */
    @Test
    void localEmailInvitationCanOnlyBeIssuedAndOpenedOnTheLocalFrontend() throws Exception {
        var owner = saveContractForLocalSigning("local-email@test.invalid", 702);
        long contractId = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(702, owner.getUserId()).get(0).getId();
        String path = "/api/host/rental-contracts/" + contractId + "/signing-link";
        String host = jwt.generateTokenFromUser(owner);
        var recipient = Map.of("email", "tenant@nesthub.example");

        assertEquals(403, post(path, recipient, null, host).statusCode());
        verifyNoInteractions(mailSender);
        var emailed = post(path, recipient, VITE_ORIGIN, host);
        assertEquals(200, emailed.statusCode(), emailed.body());
        var message = org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(message.capture());
        assertArrayEquals(new String[]{"tenant@nesthub.example"}, message.getValue().getTo());
        assertTrue(message.getValue().getSubject().startsWith("[TEST]"));
        String url = message.getValue().getText().lines().filter(line -> line.startsWith("http://localhost:5173/"))
                .findFirst().orElseThrow();
        String token = URI.create(url).getFragment();
        assertTrue(token.startsWith("local."));
        assertFalse(emailed.body().contains(token));
        var link = Map.of("token", token);
        assertEquals(404, post(GUEST + "/open", link, null, null).statusCode());
        assertEquals(200, post(GUEST + "/open", link, VITE_ORIGIN, null).statusCode());
        verifyNoInteractions(sms);
        assertEquals(429, post(path, recipient, VITE_ORIGIN, host).statusCode());

        var saved = contracts.findById(contractId).orElseThrow();
        saved.setSigningLinkIssuedAt(Instant.now().minusSeconds(61));
        contracts.saveAndFlush(saved);
        doThrow(new MailSendException("simulated SMTP error")).when(mailSender).send(any(SimpleMailMessage.class));
        var fallback = post(path, recipient, VITE_ORIGIN, host);
        assertEquals(200, fallback.statusCode(), fallback.body());
        var share = json.readTree(fallback.body()).path("data").path("shareUrl").asText();
        assertTrue(share.startsWith("http://localhost:5173/contracts/sign#local."));
        assertEquals(200, post(GUEST + "/open", Map.of("token", URI.create(share).getFragment()), VITE_ORIGIN, null).statusCode());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «request.header», «http.send», «request.POST».
     * Đầu vào gồm «path» (String), «body» · nội dung gửi (Object), «origin» (String), «token» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «RentalContractLocalSigningTests.localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite», «RentalContractLocalSigningTests.localEmailInvitationCanOnlyBeIssuedAndOpenedOnTheLocalFrontend».
     */
    private HttpResponse<String> post(String path, Object body, String origin, String token) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path));
        if (origin != null) request.header("Origin", origin);
        if (token != null) request.header("Authorization", "Bearer " + token);
        if (body != null) request.header("Content-Type", "application/json");
        return http.send(request.POST(body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(), HttpResponse.BodyHandlers.ofString());
    }
}
