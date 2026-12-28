/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của thuê phòng · hợp đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RentalContractRepository.java», «RoomTenancyRepository.java», «JwtTokenProvider.java», «PhoneOtpProvider.java».
 * Điểm đọc đầu tiên gồm «RentalContractTests», «user», «Fixture», «fixture», «call», «draft», «payload».
 * RentalContractTests.java · F01931 · docs/modules/M03.md. Bảng liên quan gồm users, properties, room_types, host_applications.
 */
package org.hlrcs;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.qrcode.QRCodeWriter;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.hlrcs.service.PhoneOtpProvider;
import tools.jackson.databind.ObjectMapper;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/* Kiểm thử các trường hợp của thuê phòng · hợp đồng. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,properties={
        "app.maps.vietmap.enabled=false","rental.contract.scan.key=","tenant.identity.vlm.key=","tenant.identity.claude.key=","xai.grok.api-key=",
        "app.contract-signing.public-url=https://nesthub.example","app.contract-signing.otp-template=OTP {code}",
        "app.public-base-url=https://viewing.nesthub.example",
        "app.registration.mail-from=no-reply@nesthub.example","app.billing.email.allowlist="})
@ActiveProfiles("test") @TestPropertySource("classpath:application-test.properties")
class RentalContractTests {
    @Autowired UserRepository users;@Autowired PropertyRepository properties;@Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;@Autowired RentalContractRepository contracts;@Autowired JwtTokenProvider tokens;
    @Autowired RoomTenancyRepository billingTenancies;
    @Autowired HostApplicationRepository hostApplications;
    @Autowired HostApplicationIdentityRepository hostIdentities;
    @Autowired LandlordIdentityScanRepository landlordScans;
    @Autowired PropertyRegistrationRepository propertyRegistrations;
    @Autowired PropertyDocumentRepository propertyDocuments;
    @Autowired ObjectMapper json;@Autowired Environment env;
    @MockitoBean PhoneOtpProvider sms;
    @MockitoBean JavaMailSender mailSender;
    // This suite verifies signing mail; house-group invitations have their own messaging workflow.
    @MockitoBean org.hlrcs.service.PropertyGroupInvitationEmail groupInvitations;
    @org.junit.jupiter.api.BeforeEach void isolateGroupInvitationMail() {
        when(groupInvitations.sendInvitation(anyString(),anyString(),anyString(),anyString()))
                .thenReturn(new org.hlrcs.service.PropertyGroupInvitationEmail.DeliveryOutcome(true,null));
    }
    final HttpClient http=HttpClient.newHttpClient();
    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «RentalContractTests.fixture», «RentalContractTests.readsLandlordQrOnlyFromTheApprovedApplicationOfTheRoomOwner», «RentalContractTests.readsApprovedOnboardingDocumentsAndRequiresConsentForExternalScan».
     * H09954 · users.
     */
    User user(UserRole role){return users.save(User.builder().email("contract-"+UUID.randomUUID()+"@test.invalid").fullName("Contract fixture").passwordHash("unused-test-only").role(role).status(UserStatus.ACTIVE).build());}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Fixture». */
    record Fixture(User owner,Property property,List<Room> rooms,String token){}
    /*
     * Thao tác chính đi qua «user», «properties.save», «Property.builder», «types.save», «RoomType.builder».
     * Trả về «Fixture».
     * Điểm gọi trong mã gồm «RentalContractTests.readsLandlordQrOnlyFromTheApprovedApplicationOfTheRoomOwner», «RentalContractTests.readsApprovedOnboardingDocumentsAndRequiresConsentForExternalScan», «RentalContractTests.tenantScanRequiresRoomOwnershipConsentAndVlmConfiguration».
     * H09955 · properties, room_types.
     */
    Fixture fixture(){var u=user(UserRole.ROOM_HOST);var p=properties.save(Property.builder().owner(u).name("Nhà trọ kiểm thử").address("Hòa Lạc").status("ACTIVE").build());var t=types.save(RoomType.builder().property(p).roomType("Studio").price(new BigDecimal("2200000")).build());var rows=List.of("101","102").stream().map(n->rooms.save(Room.builder().property(p).roomType(t).roomNumber(n).floor("Tầng 1").status("VACANT").build())).toList();return new Fixture(u,p,rows,tokens.generateTokenFromUser(u));}
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «RentalContractTests.readsLandlordQrOnlyFromTheApprovedApplicationOfTheRoomOwner», «RentalContractTests.readsApprovedOnboardingDocumentsAndRequiresConsentForExternalScan», «RentalContractTests.storesSeparateOccupantsAndRejectsDuplicateIdentityWithoutChangingRoom».
     */
    HttpResponse<String> call(String token,String method,String path,Object body)throws Exception{
        var req=HttpRequest.newBuilder(URI.create("http://localhost:"+env.getProperty("local.server.port")+path));if(token!=null)req.header("Authorization","Bearer "+token);
        if(body!=null)req.header("Content-Type","application/json");
        return http.send(req.method(method,body==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «d.putAll», «r.getRoomId».
     * Đầu vào gồm «r» (Room), «name» · tên (String).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «d».
     * Điểm gọi trong mã gồm «RentalContractTests.storesSeparateOccupantsAndRejectsDuplicateIdentityWithoutChangingRoom», «RentalContractTests.billingReadsTheLinkedContractScheduleAndRetainsAnExplicitOverride», «RentalContractTests.issuesRentOnItsCycleAndRetainsPartialPaymentsAfterReturn».
     */
    Map<String,Object> draft(Room r,String name){var d=new HashMap<String,Object>();d.putAll(Map.of("roomId",r.getRoomId(),"template","BASIC","landlordName","Chủ nhà","landlordPhone","0901234567","tenantName",name,"tenantPhone","0912345678","tenantIdentity","012345678901","tenantAddress","Hà Nội","rent",2200000,"deposit",2200000));d.putAll(Map.of("paymentDay",5,"terms","Nội dung thỏa thuận đã được hai bên kiểm tra.","reviewed",true));return d;}
    /*
     * Thao tác chính đi qua «p.putAll», «f.property.getPropertyId», «f.rooms.stream».
     * Đầu vào gồm «f» (Fixture).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «p».
     * Điểm gọi trong mã gồm «RentalContractTests.storesSeparateOccupantsAndRejectsDuplicateIdentityWithoutChangingRoom», «RentalContractTests.readsLegacyContractAndImportsItOnFirstTenancyChange», «RentalContractTests.invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp».
     */
    Map<String,Object> payload(Fixture f){var p=new HashMap<String,Object>();p.putAll(Map.of("propertyId",f.property.getPropertyId(),"roomIds",f.rooms.stream().map(Room::getRoomId).toList(),"status","OCCUPIED","leaseStartDate","2026-11-18","leaseEndDate","2027-11-18"));return p;}
    private Map<String,Object> handover(Room room, Number electricity, Number water) {
        return Map.of("roomId",room.getRoomId(),"previousElectricityReading",0,"previousWaterReading",0,"finalElectricityReading",electricity,"finalWaterReading",water);
    }

    /* Thao tác chính đi qua «fixture», «application.setUser», «f.owner», «application.setStatus», «application.setIntroduction». H09959 · host_applications, host_application_identity. T01055 đối chiếu qua assertEquals, assertTrue. */
    private boolean canOpenTenantBills(String token) throws Exception {
        var response = call(token, "GET", "/api/tenant/bills/eligibility", null);
        assertEquals(200, response.statusCode(), response.body());
        var result = json.readTree(response.body()).path("data");
        assertTrue(result.isBoolean());
        return result.asBoolean();
    }

    @Test void tenantBillingScreenRequiresCurrentMoveInBeforeFirstInvoice() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var tenant = user(UserRole.USER);
        tenant.setPhoneNumber("+84972358461");
        var token = tokens.generateTokenFromUser(users.saveAndFlush(tenant));
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        assertEquals(401, call(null, "GET", "/api/tenant/bills/eligibility", null).statusCode());
        assertFalse(canOpenTenantBills(token));
        var agreement = draft(room, "Người thuê chính");
        agreement.put("tenantPhone", "0972358461");
        var result = call(f.token(), "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", f.property().getPropertyId(), "roomIds", List.of(room.getRoomId()),
                "status", "OCCUPIED", "leaseStartDate", today.minusDays(2),
                "leaseEndDate", today.plusMonths(6), "contracts", List.of(agreement)));
        assertEquals(200, result.statusCode(), result.body());
        assertTrue(canOpenTenantBills(token));
        assertFalse(canOpenTenantBills(f.token()));
        assertFalse(canOpenTenantBills(tokens.generateTokenFromUser(user(UserRole.USER))));
        var tenancy = billingTenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(), f.owner().getUserId()).orElseThrow();
        var contract = contracts.findById(tenancy.getContractId()).orElseThrow();
        contract.setStatus("SCHEDULED");
        contracts.saveAndFlush(contract);
        assertFalse(canOpenTenantBills(token));
        contract.setStatus("ACTIVE");
        contract.setEndDate(today.minusDays(1));
        contracts.saveAndFlush(contract);
        assertFalse(canOpenTenantBills(token));
        contract.setEndDate(today.plusMonths(6));
        contracts.saveAndFlush(contract);
        tenancy.setContractId(null);
        billingTenancies.saveAndFlush(tenancy);
        assertFalse(canOpenTenantBills(token));
        tenancy.setContractId(contract.getId());
        tenancy.setActiveRoomId(null);
        tenancy.setClosedDate(today);
        billingTenancies.saveAndFlush(tenancy);
        assertFalse(canOpenTenantBills(token));
    }

    @Test void readsLandlordQrOnlyFromTheApprovedApplicationOfTheRoomOwner() throws Exception {
        var f = fixture();
        var application = new HostApplication();
        application.setUser(f.owner());
        application.setStatus("PENDING_REVIEW");
        application.setIntroduction("");
        application = hostApplications.saveAndFlush(application);

        var identity = new HostApplicationIdentity();
        identity.setApplication(application);
        identity.setContentType("image/png");
        identity.setContent(qrImage("000000000001||Nguyễn Văn Mẫu|01021990|Nam|Địa chỉ kiểm thử|15052023"));
        identity.setBackContentType("image/png");
        identity.setBackContent(qrImage("000000000009||Nguyễn Văn Khác|01021990|Nam|Địa chỉ khác|15052023"));
        hostIdentities.saveAndFlush(identity);
        String path = "/api/host/rental-contracts/rooms/" + f.rooms().get(0).getRoomId() + "/landlord-identity";

        var unapproved = call(f.token(), "GET", path, null);
        assertEquals(200, unapproved.statusCode());
        assertTrue(json.readTree(unapproved.body()).path("data").isNull());

        application.setStatus("APPROVED");
        application = hostApplications.saveAndFlush(application);
        var response = call(f.token(), "GET", path, null);
        assertEquals(200, response.statusCode());
        assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        var data = json.readTree(response.body()).path("data");
        assertEquals("Nguyễn Văn Mẫu", data.path("landlordName").asText());
        assertEquals("000000000001", data.path("landlordIdentity").asText());
        assertEquals("Địa chỉ kiểm thử", data.path("landlordAddress").asText());
        assertEquals("1990-02-01", data.path("landlordBirthDate").asText());
        assertEquals("2023-05-15", data.path("landlordIdentityDate").asText());
        assertTrue(data.path("landlordIdentityPlace").isNull() || data.path("landlordIdentityPlace").isMissingNode());
        assertEquals(404, call(tokens.generateTokenFromUser(user(UserRole.ROOM_HOST)), "GET", path, null).statusCode());
        assertEquals(404, call(tokens.generateTokenFromUser(user(UserRole.ADMIN)), "GET", path, null).statusCode());

        var saved = landlordScans.findById(f.owner().getUserId()).orElseThrow();
        assertEquals("000000000001", saved.getIdentityNumber());
        var hash = saved.getFrontHash();
        // Distinguish a database hit from a second QR decode, including across rooms.
        saved.setIssuePlace("Nơi cấp đã lưu");
        landlordScans.saveAndFlush(saved);
        identity.setBackContent(identity.getContent());
        hostIdentities.saveAndFlush(identity);
        var secondRoom = "/api/host/rental-contracts/rooms/" + f.rooms().get(1).getRoomId() + "/landlord-identity";
        var reused = call(f.token(), "POST", secondRoom + "?consent=true", null);
        assertEquals(200, reused.statusCode(), reused.body());
        assertEquals("Nơi cấp đã lưu", json.readTree(reused.body()).path("data").path("landlordIdentityPlace").asText());

        identity.setContent(qrImage("000000000007||Nguyễn Văn Mới|01021990|Nam|Địa chỉ mới|15052023"));
        hostIdentities.saveAndFlush(identity);
        var changed = call(f.token(), "POST", secondRoom + "?consent=true", null);
        assertEquals("000000000007", json.readTree(changed.body()).path("data").path("landlordIdentity").asText());
        assertNotEquals(hash, landlordScans.findById(f.owner().getUserId()).orElseThrow().getFrontHash());
        application.setStatus("PENDING_REVIEW");
        hostApplications.saveAndFlush(application);
        assertTrue(json.readTree(call(f.token(), "GET", path, null).body()).path("data").isNull());
    }

    /* Thao tác chính đi qua «fixture», «propertyRegistrations.save», «PropertyRegistration.builder», «f.owner», «propertyDocuments.save». H09960 · property_registrations, property_documents. T01056 đối chiếu qua assertTrue, assertEquals. */
    @Test void readsApprovedOnboardingDocumentsAndRequiresConsentForExternalScan() throws Exception {
        var f = fixture();
        var registration = propertyRegistrations.save(PropertyRegistration.builder().user(f.owner()).name("Hồ sơ kiểm thử")
                .status(RegistrationStatus.PENDING).hostOnboarding(true).build());
        propertyDocuments.save(PropertyDocument.builder().registration(registration).documentType("ID_CARD_BACK")
                .verificationStatus("APPROVED").contentType("image/png")
                .fileContent(qrImage("000000000009||Nguyễn Văn Khác|01021990|Nam|Địa chỉ khác|15052023")).build());
        propertyDocuments.save(PropertyDocument.builder().registration(registration).documentType("ID_CARD")
                .verificationStatus("APPROVED").archivedAt(java.time.LocalDateTime.now()).contentType("image/png")
                .fileContent(qrImage("000000000003||Nguyễn Văn Mẫu|01021990|Nam|Địa chỉ cũ|15052023")).build());
        var path = "/api/host/rental-contracts/rooms/" + f.rooms().get(0).getRoomId() + "/landlord-identity";
        assertTrue(json.readTree(call(f.token(), "GET", path, null).body()).path("data").isNull());
        registration.setStatus(RegistrationStatus.APPROVED);
        propertyRegistrations.saveAndFlush(registration);
        // Neither an active back nor an archived front is a valid source for the contract.
        assertTrue(json.readTree(call(f.token(), "GET", path, null).body()).path("data").isNull());
        assertEquals(400, call(f.token(), "POST", path + "?consent=true", null).statusCode());
        propertyDocuments.save(PropertyDocument.builder().registration(registration).documentType("ID_CARD")
                .verificationStatus("APPROVED").contentType("image/png")
                .fileContent(qrImage("000000000002||Trần Văn Mẫu|01021990|Nam|Địa chỉ kiểm thử|15052023")).build());
        var response = call(f.token(), "GET", path, null);
        assertEquals(200, response.statusCode(), response.body());
        assertEquals("000000000002", json.readTree(response.body()).path("data").path("landlordIdentity").asText());
        assertEquals(400, call(f.token(), "POST", path, null).statusCode());
        assertEquals(404, call(tokens.generateTokenFromUser(user(UserRole.ROOM_HOST)),
                "POST", path + "?consent=true", null).statusCode());
        var rescanned = call(f.token(), "POST", path + "?consent=true", null);
        assertEquals(200, rescanned.statusCode(), rescanned.body());
        var card = json.readTree(rescanned.body()).path("data");
        assertEquals("QR_ONLY", card.path("scanMode").asText());
        assertEquals("000000000002", card.path("landlordIdentity").asText());
    }

    /*
     * Thao tác chính đi qua «matrix.getWidth», «matrix.getHeight», «image.setRGB», «matrix.get», «ImageIO.write».
     * Đầu vào gồm «value» (String).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «RentalContractTests.readsLandlordQrOnlyFromTheApprovedApplicationOfTheRoomOwner», «RentalContractTests.readsApprovedOnboardingDocumentsAndRequiresConsentForExternalScan».
     */
    private byte[] qrImage(String value) throws Exception {
        var matrix = new QRCodeWriter().encode(value, BarcodeFormat.QR_CODE, 320, 320,
                Map.of(EncodeHintType.CHARACTER_SET, "UTF-8"));
        var image = new BufferedImage(matrix.getWidth(), matrix.getHeight(), BufferedImage.TYPE_BYTE_BINARY);
        for (int y = 0; y < matrix.getHeight(); y++) {
            for (int x = 0; x < matrix.getWidth(); x++) {
                image.setRGB(x, y, matrix.get(x, y) ? 0xff000000 : 0xffffffff);
            }
        }
        try (var bytes = new ByteArrayOutputStream()) {
            ImageIO.write(image, "PNG", bytes);
            return bytes.toByteArray();
        }
    }

    /* Thao tác chính đi qua «URI.create», «env.getProperty», «json.writeValueAsString», «HttpRequest.newBuilder», «HttpRequest.BodyPublishers.ofString». T01057 đối chiếu qua assertEquals. */
    @Test void signingApiAcceptsOnlyTheConfiguredPublicSigningOrigin() throws Exception {
        var endpoint = URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/rental-contract-signing/open");
        var signingOrigin = "https://nesthub.example";
        var body = json.writeValueAsString(Map.of("token", "A".repeat(43)));
        var request = HttpRequest.newBuilder(endpoint).header("Content-Type", "application/json")
                .header("Origin", signingOrigin).POST(HttpRequest.BodyPublishers.ofString(body)).build();
        var accepted = http.send(request, HttpResponse.BodyHandlers.discarding());
        assertEquals(404, accepted.statusCode());
        assertEquals(signingOrigin, accepted.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());

        var unexpected = HttpRequest.newBuilder(endpoint).header("Content-Type", "application/json")
                .header("Origin", "https://unconfigured.example").POST(HttpRequest.BodyPublishers.ofString(body)).build();
        assertEquals(403, http.send(unexpected, HttpResponse.BodyHandlers.discarding()).statusCode());
        var viewing = HttpRequest.newBuilder(endpoint).header("Content-Type", "application/json")
                .header("Origin", "https://viewing.nesthub.example").POST(HttpRequest.BodyPublishers.ofString(body)).build();
        assertEquals(403, http.send(viewing, HttpResponse.BodyHandlers.discarding()).statusCode());
    }

    /* Thao tác chính đi qua «URI.create», «env.getProperty», «http.send», «depositPreflight», «HttpResponse.BodyHandlers.discarding». T01058 đối chiếu qua assertEquals. */
    @Test void depositReceiptCorsAllowsTheConfiguredViewingOrigin() throws Exception {
        var endpoint = URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/public/deposits/test");
        var viewingOrigin = "https://viewing.nesthub.example";
        var allowed = http.send(depositPreflight(endpoint, viewingOrigin), HttpResponse.BodyHandlers.discarding());
        assertEquals(200, allowed.statusCode());
        assertEquals(viewingOrigin, allowed.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
        assertEquals("X-Receipt-Token", allowed.headers().firstValue("Access-Control-Allow-Headers").orElseThrow());

        var rejected = http.send(depositPreflight(endpoint, "https://unconfigured.trycloudflare.com"), HttpResponse.BodyHandlers.discarding());
        assertEquals(403, rejected.statusCode());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «HttpRequest.BodyPublishers.noBody».
     * Đầu vào gồm «endpoint» (URI), «origin» (String).
     * Trả về «HttpRequest».
     * Điểm gọi trong mã gồm «RentalContractTests.depositReceiptCorsAllowsTheConfiguredViewingOrigin».
     */
    private static HttpRequest depositPreflight(URI endpoint, String origin) {
        return HttpRequest.newBuilder(endpoint).header("Origin", origin)
                .header("Access-Control-Request-Method", "GET")
                .header("Access-Control-Request-Headers", "X-Receipt-Token")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build();
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «body.write», «ImageIO.write», «assertEquals». T01059 đối chiếu qua assertEquals. */
    @Test void tenantScanRequiresRoomOwnershipConsentAndVlmConfiguration() throws Exception {
        var f = fixture();
        var path = "/api/host/rental-contracts/rooms/" + f.rooms().get(0).getRoomId() + "/tenant-identity";
        var boundary = "NestHubTenantIdentityFixture";
        var body = new ByteArrayOutputStream();
        body.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files\"; filename=\"card.png\"\r\n"
                + "Content-Type: image/png\r\n\r\n").getBytes(java.nio.charset.StandardCharsets.UTF_8));
        ImageIO.write(new BufferedImage(20, 12, BufferedImage.TYPE_INT_RGB), "PNG", body);
        body.write(("\r\n--" + boundary + "--\r\n").getBytes(java.nio.charset.StandardCharsets.UTF_8));

        assertEquals(400, submitTenantCard(f.token(), path, boundary, body.toByteArray()).statusCode());
        String consentPath = path + "?consent=true";
        assertEquals(503, submitTenantCard(f.token(), consentPath, boundary, body.toByteArray()).statusCode());
        assertEquals(404, submitTenantCard(tokens.generateTokenFromUser(user(UserRole.ROOM_HOST)),
                consentPath, boundary, body.toByteArray()).statusCode());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «HttpRequest.BodyPublishers.ofByteArray», «http.send».
     * Đầu vào gồm «token» (String), «path» (String), «boundary» (String), «body» · nội dung gửi (byte[]).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «RentalContractTests.tenantScanRequiresRoomOwnershipConsentAndVlmConfiguration».
     */
    private HttpResponse<String> submitTenantCard(String token, String path, String boundary, byte[] body) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(body)).build();
        return http.send(request, HttpResponse.BodyHandlers.ofString());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «payload», «group.put», «room.getRoomId». T01060 đối chiếu qua assertEquals, assertFalse. */
    @Test void storesSeparateOccupantsAndRejectsDuplicateIdentityWithoutChangingRoom() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var group = payload(f);
        group.put("roomIds", List.of(room.getRoomId()));
        var draft = draft(room, "Người thuê chính");
        draft.put("occupantCount", 2);
        draft.put("additionalOccupants", List.of(Map.of("name", "Người ở cùng", "identity", draft.get("tenantIdentity"))));
        group.put("contracts", List.of(draft));
        assertEquals(400, call(f.token(), "PATCH", "/api/host/rooms/status", group).statusCode());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());

        draft.put("additionalOccupants", List.of(Map.of("name", "Người ở cùng", "identity", "000000000002", "address", "Địa chỉ kiểm thử")));
        var saved = call(f.token(), "PATCH", "/api/host/rooms/status", group);
        assertEquals(200, saved.statusCode(), saved.body());
        var list = call(f.token(), "GET", "/api/host/rental-contracts/rooms/" + room.getRoomId(), null);
        var details = json.readTree(list.body()).path("data").path(0).path("details");
        assertEquals(2, details.path("occupantCount").asInt());
        assertEquals("000000000002", details.path("additionalOccupants").path(0).path("identity").asText());
        var tenancy = call(f.token(), "GET", "/api/host/rooms/" + room.getRoomId() + "/tenancies", null);
        var occupants = json.readTree(tenancy.body()).path("data").path("current").path("occupants");
        assertEquals(2, occupants.size(), tenancy.body());
        assertEquals("Người ở cùng", occupants.path(1).path("name").asText());
        assertFalse(occupants.path(1).has("identity"));
    }

    /*
     * Thao tác chính đi qua «fixture», «f.rooms», «YearMonth.now», «ZoneId.of», «month.atDay».
     * Đầu vào gồm «paymentCycle» (String).
     * H09968 · room_tenancies, rental_contracts. T01061 đối chiếu qua assertEquals, assertTrue, assertFalse.
     */
    @ParameterizedTest
    @ValueSource(strings = {"3", "Mỗi 3 tháng"})
    void billingReadsTheLinkedContractScheduleAndRetainsAnExplicitOverride(String paymentCycle) throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var month = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMonths(1);
        var start = month.atDay(1);
        var firstPayment = month.atDay(12);
        var draft = draft(room, "Người thuê theo hợp đồng");
        draft.put("paymentCycle", paymentCycle);
        draft.put("paymentDay", 17);
        draft.put("firstPaymentDate", firstPayment);
        var propertyId = f.property().getPropertyId();
        var created = call(f.token(), "PATCH", "/api/host/rooms/status", Map.of("propertyId", propertyId,
                "roomIds", List.of(room.getRoomId()), "status", "OCCUPIED", "leaseStartDate", start,
                "leaseEndDate", month.plusMonths(5).atEndOfMonth(), "contracts", List.of(draft)));
        assertEquals(200, created.statusCode(), created.body());

        var tenancy = billingTenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(), f.owner().getUserId()).orElseThrow();
        tenancy.setRentCycleMonths(1);
        tenancy.setRentDueDay(5);
        tenancy.setFirstRentDueDate(start);
        billingTenancies.saveAndFlush(tenancy);

        String api = "/api/host/room-billing";
        String ledgerPath = api + "?propertyId=" + propertyId + "&month=" + month;
        var ledger = call(f.token(), "GET", ledgerPath, null);
        assertEquals(200, ledger.statusCode(), ledger.body());
        var candidate = json.readTree(ledger.body()).path("data").path("candidates").path(0);
        var schedule = candidate.path("schedule");
        assertTrue(schedule.path("fromContract").asBoolean());
        assertEquals(3, schedule.path("cycleMonths").asInt());
        assertEquals(17, schedule.path("dueDay").asInt());
        assertEquals(firstPayment.toString(), schedule.path("firstDueDate").asText());
        assertEquals(firstPayment.toString(), candidate.path("dueDate").asText());
        assertEquals("6600000", candidate.path("rent").path("amount").asText());

        var nextMonth = call(f.token(), "GET", api + "?propertyId=" + propertyId + "&month=" + month.plusMonths(1), null);
        assertEquals(200, nextMonth.statusCode(), nextMonth.body());
        var betweenPayments = json.readTree(nextMonth.body()).path("data").path("candidates").path(0);
        assertEquals(3, betweenPayments.path("billingCycleMonths").asInt());
        assertEquals("NOT_DUE", betweenPayments.path("rentServicePreparationStatus").asText());

        var period = Map.of("propertyId", propertyId, "roomId", room.getRoomId(),
                "tenancyKey", candidate.path("tenancyKey").asText(), "month", month.toString());
        var adjusted = call(f.token(), "PUT", api + "/schedule", Map.of("period", period,
                "cycleMonths", 2, "dueDay", 21, "firstDueDate", month.atDay(9)));
        assertEquals(200, adjusted.statusCode(), adjusted.body());
        var refreshed = json.readTree(call(f.token(), "GET", ledgerPath, null).body()).path("data").path("candidates").path(0);
        assertFalse(refreshed.path("schedule").path("fromContract").asBoolean());
        assertEquals(2, refreshed.path("schedule").path("cycleMonths").asInt());
        assertEquals(21, refreshed.path("schedule").path("dueDay").asInt());
        assertEquals(month.atDay(9).toString(), refreshed.path("dueDate").asText());
        assertEquals("4400000", refreshed.path("rent").path("amount").asText());
        assertEquals(paymentCycle, json.readTree(contracts.findById(tenancy.getContractId()).orElseThrow().getDetailsJson())
                .path("paymentCycle").asText());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «f.property», «YearMonth.now», «ZoneId.of». T01062 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void issuesRentOnItsCycleAndRetainsPartialPaymentsAfterReturn() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        int propertyId = f.property().getPropertyId();
        var month = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMonths(4);
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var draft = draft(room, "Người thuê ba tháng");
        draft.put("paymentCycle", "3 tháng/lần");
        draft.put("firstPaymentDate", month.atDay(5));
        var status = call(f.token(), "PATCH", "/api/host/rooms/status", Map.of("propertyId", propertyId,
                "roomIds", List.of(room.getRoomId()), "status", "OCCUPIED", "leaseStartDate", month.atDay(1),
                "leaseEndDate", month.plusMonths(5).atEndOfMonth(), "contracts", List.of(draft)));
        assertEquals(200, status.statusCode(), status.body());

        String api = "/api/host/room-billing";
        String query = "?propertyId=" + propertyId + "&month=";
        var ledger = call(f.token(), "GET", api + query + month, null);
        assertEquals(200, ledger.statusCode(), ledger.body());
        var current = json.readTree(ledger.body()).path("data").path("candidates").path(0);
        assertEquals(3, current.path("schedule").path("cycleMonths").asInt());
        assertEquals("6600000", current.path("rent").path("amount").asText());
        assertEquals(month.plusMonths(2).atEndOfMonth().toString(), current.path("rent").path("through").asText());
        var between = json.readTree(call(f.token(), "GET", api + query + month.plusMonths(1), null).body()).path("data").path("candidates").path(0);
        assertTrue(between.path("rent").isNull());
        var key = current.path("tenancyKey").asText();
        var period = Map.of("propertyId", propertyId, "roomId", room.getRoomId(), "tenancyKey", key, "month", month.toString());
        var body = Map.of("period", period, "kind", "MAIN", "dueDate", month.atDay(5), "rentAmount", "6600000",
                "includeUtilities", false, "charges", List.of(Map.of("label", "Phí vệ sinh", "amount", "30000")));
        var saved = call(f.token(), "PUT", api + "/draft", body);
        assertEquals(200, saved.statusCode(), saved.body());
        var bill = json.readTree(saved.body()).path("data");
        assertEquals("DRAFT", bill.path("status").asText());
        assertEquals("6630000", bill.path("totalAmount").asText());
        long id = bill.path("id").asLong();
        String billPath = api + "/" + id;
        var entry = Map.of("requestKey", UUID.randomUUID().toString(), "amount", "2000000", "paidOn", today, "method", "TRANSFER");
        assertEquals(409, call(f.token(), "POST", billPath + "/payments", entry).statusCode());
        var issued = call(f.token(), "POST", billPath + "/issue", Map.of("revision", bill.path("revision").asLong()));
        assertEquals(200, issued.statusCode(), issued.body());
        assertEquals(409, call(f.token(), "PUT", api + "/draft", body).statusCode());
        var scheduleChange = call(f.token(), "PUT", api + "/schedule", Map.of("period", period,
                "cycleMonths", 1, "dueDay", 5, "firstDueDate", month.atDay(5)));
        assertEquals(200, scheduleChange.statusCode(), scheduleChange.body());
        var historical = json.readTree(call(f.token(), "GET", billPath, null).body()).path("data").path("bill");
        assertEquals("6630000", historical.path("totalAmount").asText());
        assertEquals(200, call(f.token(), "POST", billPath + "/payments", entry).statusCode());
        var repeated = call(f.token(), "POST", billPath + "/payments", entry);
        assertEquals(200, repeated.statusCode(), repeated.body());
        var result = json.readTree(repeated.body()).path("data");
        assertEquals("PARTIAL", result.path("bill").path("status").asText());
        assertEquals("4630000", result.path("bill").path("outstanding").asText());
        assertTrue(result.path("bill").path("overdue").asBoolean());
        assertEquals(1, result.path("payments").size());
        assertEquals(400, call(f.token(), "POST", billPath + "/payments", Map.of("requestKey", UUID.randomUUID().toString(),
                "amount", 4630001, "paidOn", today, "method", "CASH")).statusCode());
        var otherOwner = tokens.generateTokenFromUser(user(UserRole.ROOM_HOST));
        assertEquals(404, call(otherOwner, "GET", billPath, null).statusCode());
        assertEquals(404, call(otherOwner, "POST", billPath + "/payments", entry).statusCode());

        String close = "/api/host/rooms/" + room.getRoomId() + "/tenancies/" + key + "/close";
        assertEquals(200, call(f.token(), "POST", close, Map.of("date", today,"previousElectricityReading",90,"finalElectricityReading",110)).statusCode());
        var older = json.readTree(call(f.token(), "GET", api + query + month.plusMonths(1), null).body()).path("data").path("earlierDebt");
        assertEquals("Người thuê ba tháng", older.path(0).path("tenantName").asText());
        assertEquals("4630000", older.path(0).path("outstanding").asText());
        var settled = call(f.token(), "POST", billPath + "/payments", Map.of("requestKey", UUID.randomUUID().toString(),
                "amount", 4630000, "paidOn", today, "method", "CASH"));
        assertEquals(200, settled.statusCode(), settled.body());
        var paid = json.readTree(settled.body()).path("data");
        assertEquals("PAID", paid.path("bill").path("status").asText());
        assertFalse(paid.path("bill").path("overdue").asBoolean());
        assertEquals(2, paid.path("payments").size());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «YearMonth.now», «ZoneId.of», «f.property». T01063 đối chiếu qua assertEquals. */
    @Test void addsOnlyFinalReadingsAndRequiresRefreshingChangedUtilityDraft() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var month = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMonths(1);
        int propertyId = f.property().getPropertyId();
        var started = call(f.token(), "POST", "/api/host/rooms/" + room.getRoomId() + "/tenancies",
                Map.of("name", "Người thuê bổ sung", "phone", "0912345678", "startDate", month.atDay(1), "endDate", month.atEndOfMonth()));
        assertEquals(200, started.statusCode(), started.body());
        var key = json.readTree(started.body()).path("data").path("profile").path("current").path("key").asText();
        var period = Map.of("propertyId", propertyId, "roomId", room.getRoomId(), "tenancyKey", key, "month", month.toString());
        String api = "/api/host/room-billing";
        var plan = call(f.token(), "PUT", api + "/schedule", Map.of("period", period, "cycleMonths", 1,
                "dueDay", 5, "firstDueDate", month.atDay(5)));
        assertEquals(200, plan.statusCode(), plan.body());
        var base = new HashMap<String,Object>(Map.of("period", period, "kind", "MAIN", "dueDate", month.atDay(5),
                "rentAmount", 2200000, "includeUtilities", true, "charges", List.of()));
        assertEquals(400, call(f.token(), "PUT", api + "/draft", base).statusCode());
        base.put("includeUtilities", false);
        var main = call(f.token(), "PUT", api + "/draft", base);
        assertEquals(200, main.statusCode(), main.body());
        var primary = json.readTree(main.body()).path("data");
        assertEquals(200, call(f.token(), "POST", api + "/" + primary.path("id").asLong() + "/issue",
                Map.of("revision", primary.path("revision").asLong())).statusCode());

        String utilityApi = "/api/host/room-utilities";
        var reading = utilityEntry(room.getRoomId(), key, month.atDay(21), 120, 195, "FIXED");
        var usage = Map.of("propertyId", propertyId, "month", month.toString(), "entries", List.of(reading));
        var recorded = call(f.token(), "POST", utilityApi, usage);
        assertEquals(200, recorded.statusCode(), recorded.body());
        base.put("kind", "UTILITIES");
        base.put("rentAmount", 0);
        base.put("includeUtilities", true);
        var extra = call(f.token(), "PUT", api + "/draft", base);
        assertEquals(200, extra.statusCode(), extra.body());
        var supplemental = json.readTree(extra.body()).path("data");
        assertEquals("272500", supplemental.path("totalAmount").asText());
        var readingVersion = json.readTree(recorded.body()).path("data").path("rows").path(0).path("saved").path("revision").asLong();
        reading.put("revision", readingVersion);
        reading.put("electricityEnd", 196);
        assertEquals(200, call(f.token(), "POST", utilityApi, usage).statusCode());
        String issue = api + "/" + supplemental.path("id").asLong() + "/issue";
        assertEquals(409, call(f.token(), "POST", issue, Map.of("revision", supplemental.path("revision").asLong())).statusCode());
        base.put("revision", supplemental.path("revision").asLong());
        var updated = call(f.token(), "PUT", api + "/draft", base);
        assertEquals(200, updated.statusCode(), updated.body());
        var newDraft = json.readTree(updated.body()).path("data");
        assertEquals("276000", newDraft.path("totalAmount").asText());
        assertEquals(200, call(f.token(), "POST", issue, Map.of("revision", newDraft.path("revision").asLong())).statusCode());
        assertEquals(409, call(f.token(), "PUT", api + "/draft", base).statusCode());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «f.property», «YearMonth.now», «ZoneId.of». T01064 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void previewsLatestMeterReadingsInFutureWithoutWritingThem() throws Exception {
        var f = fixture();
        int roomId = f.rooms().get(0).getRoomId();
        int propertyId = f.property().getPropertyId();
        var current = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var past = current.minusMonths(1);
        var future = current.plusMonths(1);
        var started = call(f.token(), "POST", "/api/host/rooms/" + roomId + "/tenancies",
                Map.of("name", "Người thuê kiểm tra chỉ số", "phone", "0912345678",
                        "startDate", past.atDay(1), "endDate", future.atEndOfMonth()));
        assertEquals(200, started.statusCode(), started.body());
        var key = json.readTree(started.body()).path("data").path("profile").path("current").path("key").asText();
        String endpoint = "/api/host/room-utilities";
        var reading = utilityEntry(roomId, key, past.atDay(21), 0, 150, "METER");
        reading.put("waterStart", 0);
        reading.put("waterEnd", 4);
        var saved = call(f.token(), "POST", endpoint, Map.of("propertyId", propertyId, "month", past.toString(), "entries", List.of(reading)));
        assertEquals(200, saved.statusCode(), saved.body());
        String preview = endpoint + "?propertyId=" + propertyId + "&month=" + future;
        var listed = call(f.token(), "GET", preview, null);
        assertEquals(200, listed.statusCode(), listed.body());
        var data = json.readTree(listed.body()).path("data");
        assertFalse(data.path("editable").asBoolean());
        var row = data.path("rows").path(0);
        assertTrue(row.path("issue").isNull());
        assertTrue(row.path("saved").isNull());
        assertEquals(150, row.path("suggestedElectricityStart").asInt());
        assertEquals(4, row.path("suggestedWaterStart").asInt());
        assertEquals(past.atDay(21).toString(), row.path("previousReadOn").asText());
        reading.put("readOn", future.atDay(15));
        assertEquals(400, call(f.token(), "POST", endpoint,
                Map.of("propertyId", propertyId, "month", future.toString(), "entries", List.of(reading))).statusCode());
        assertEquals(404, call(tokens.generateTokenFromUser(user(UserRole.ROOM_HOST)), "GET", preview, null).statusCode());
    }

    /* Thao tác chính đi qua «fixture», «fixture.rooms», «YearMonth.now», «ZoneId.of», «month.minusMonths». T01065 đối chiếu qua assertEquals. */
    @Test void carriesMeterReadingsAcrossMonthsAndHandoverAndProtectsSavedHistory() throws Exception {
        var fixture = fixture();
        int roomId = fixture.rooms().get(0).getRoomId();
        var month = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMonths(1);
        var previous = month.minusMonths(2);
        var handover = month.atDay(15);
        String roomPath = "/api/host/rooms/" + roomId + "/tenancies";
        String utilityPath = "/api/host/room-utilities";
        int propertyId = fixture.property().getPropertyId();
        String listPath = utilityPath + "?propertyId=" + propertyId + "&month=" + month;
        String owner = fixture.token();
        var opened = call(owner, "POST", roomPath, Map.of("name", "Người thuê cũ", "phone", "0901234567",
                "startDate", previous.atDay(1), "endDate", month.atEndOfMonth()));
        assertEquals(200, opened.statusCode(), opened.body());
        String oldKey = json.readTree(opened.body()).path("data").path("profile").path("current").path("key").asText();
        var first = utilityEntry(roomId, oldKey, previous.atDay(21), 100, 120, "METER");
        first.put("electricityEnd", "120.000");
        first.put("waterEnd", "8.000");
        var firstSaved = call(owner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", previous, "entries", List.of(first)));
        assertEquals(200, firstSaved.statusCode(), firstSaved.body());
        var ledger = json.readTree(call(owner, "GET", listPath, null).body()).path("data").path("rows");
        assertEquals(120, ledger.path(0).path("suggestedElectricityStart").asInt());
        assertEquals(8, ledger.path(0).path("suggestedWaterStart").asInt());
        assertEquals(previous.atDay(21).toString(), ledger.path(0).path("previousReadOn").asText());
        var hints = call(owner,"GET","/api/host/rooms/checkout-readings?propertyId="+propertyId+"&date="+handover,null);
        assertEquals(200,hints.statusCode(),hints.body());
        assertTrue(json.readTree(hints.body()).path("data").path(0).path("previousElectricityReading").isNull());
        assertEquals(400,call(owner,"POST",roomPath+"/"+oldKey+"/close",Map.of("date",handover,"finalElectricityReading",195)).statusCode());
        var closed = call(owner, "POST", roomPath + "/" + oldKey + "/close", Map.of("date", handover,
                "previousElectricityReading",120,"finalElectricityReading",195));
        assertEquals(200, closed.statusCode(), closed.body());
        var finalReading = utilityEntry(roomId, oldKey, handover, 120, 195, "METER");
        var checkout = json.readTree(call(owner, "GET", listPath, null).body()).path("data").path("rows").path(0).path("saved");
        assertEquals(120,checkout.path("electricityStart").asInt());
        finalReading.put("revision",checkout.path("revision").asLong());
        var stored = call(owner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", month, "entries", List.of(finalReading)));
        assertEquals(200, stored.statusCode(), stored.body());
        var old = json.readTree(stored.body()).path("data").path("rows").path(0);
        assertEquals("262500", old.path("saved").path("electricityAmount").asText());
        assertEquals("40000", old.path("saved").path("waterAmount").asText());

        var next = call(owner, "POST", roomPath, Map.of("name", "Người thuê mới", "phone", "0912345678",
                "startDate", handover, "endDate", month.plusMonths(3).atEndOfMonth()));
        assertEquals(200, next.statusCode(), next.body());
        String nextKey = json.readTree(next.body()).path("data").path("profile").path("current").path("key").asText();
        assertEquals(200, call(owner, "POST", roomPath + "/" + nextKey + "/occupants",
                Map.of("name", "Người ở cùng", "joinedOn", handover.plusDays(1))).statusCode());
        var twoRows = json.readTree(call(owner, "GET", listPath, null).body()).path("data").path("rows");
        assertEquals(2, twoRows.size());
        assertEquals(nextKey, twoRows.path(1).path("tenancyKey").asText());
        assertEquals(195, twoRows.path(1).path("suggestedElectricityStart").asInt());
        var nextReading = utilityEntry(roomId, nextKey, month.atEndOfMonth(), 195, 215, "PER_PERSON");
        var newer = call(owner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", month, "entries", List.of(nextReading)));
        assertEquals(200, newer.statusCode(), newer.body());
        var perPerson = json.readTree(newer.body()).path("data").path("rows").path(1).path("saved");
        assertEquals(2, perPerson.path("occupantCount").asInt());
        // Charge the two occupants for the new tenancy's share of the month, including handover day.
        int billedDays = month.lengthOfMonth() - handover.getDayOfMonth() + 1;
        var expectedWater = BigDecimal.valueOf(2L * 10000 * billedDays)
                .divide(BigDecimal.valueOf(month.lengthOfMonth()), 0, java.math.RoundingMode.HALF_UP);
        assertEquals(expectedWater.toPlainString(), perPerson.path("waterAmount").asText());

        finalReading.put("revision", old.path("saved").path("revision").asLong());
        finalReading.put("readOn", handover.minusDays(1));
        assertEquals(400, call(owner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", month, "entries", List.of(finalReading))).statusCode());
        finalReading.put("readOn", handover);
        finalReading.put("electricityEnd", 190);
        assertEquals(400, call(owner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", month, "entries", List.of(finalReading))).statusCode());
        finalReading.put("electricityEnd", 195);
        assertEquals(409, call(owner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", month, "entries", List.of(nextReading))).statusCode());
        String otherOwner = tokens.generateTokenFromUser(user(UserRole.ROOM_HOST));
        assertEquals(404, call(otherOwner, "GET", listPath, null).statusCode());
        assertEquals(404, call(otherOwner, "POST", utilityPath, Map.of("propertyId", propertyId, "month", month, "entries", List.of(finalReading))).statusCode());
    }

    /* Thao tác chính đi qua «fixture», «YearMonth.now», «ZoneId.of», «f.rooms», «call». T01066 đối chiếu qua assertEquals, assertTrue. */
    @Test void rejectsInvalidBatchWithoutSavingAnyRowsAndRecordsFixedWaterFee() throws Exception {
        var f = fixture();
        var month = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMonths(1);
        String utilityPath = "/api/host/room-utilities";
        var entries = new ArrayList<Map<String, Object>>();
        for (var room : f.rooms()) {
            var started = call(f.token(), "POST", "/api/host/rooms/" + room.getRoomId() + "/tenancies",
                    Map.of("name", "Người thuê thử", "phone", "0912345678", "startDate", month.atDay(1), "endDate", month.atEndOfMonth()));
            assertEquals(200, started.statusCode(), started.body());
            String key = json.readTree(started.body()).path("data").path("profile").path("current").path("key").asText();
            entries.add(utilityEntry(room.getRoomId(), key, month.atEndOfMonth(), 120, 130, "FIXED"));
        }
        int propertyId = f.property().getPropertyId();
        var request = Map.of("propertyId", propertyId, "month", month, "entries", entries);
        entries.get(1).put("electricityEnd", 119);
        var rejected = call(f.token(), "POST", utilityPath, request);
        assertEquals(400, rejected.statusCode(), rejected.body());
        var list = call(f.token(), "GET", utilityPath + "?propertyId=" + propertyId + "&month=" + month, null);
        var rows = json.readTree(list.body()).path("data").path("rows");
        assertEquals(2, rows.size());
        assertTrue(rows.path(0).path("saved").isNull());
        assertTrue(rows.path(1).path("saved").isNull());
        entries.get(1).put("electricityEnd", 140);
        var valid = call(f.token(), "POST", utilityPath, request);
        assertEquals(200, valid.statusCode(), valid.body());
        var saved = json.readTree(valid.body()).path("data").path("rows");
        assertEquals("10000", saved.path(0).path("saved").path("waterAmount").asText());
        assertEquals("70000", saved.path(1).path("saved").path("electricityAmount").asText());
    }

    /*
     * Thao tác chính đi qua «row.putAll», «on.getDayOfMonth».
     * Đầu vào gồm «roomId» · phòng cần xử lý (int), «key» (String), «on» (LocalDate), «start» (int), «end» (int), «waterMode» (String).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «row».
     * Điểm gọi trong mã gồm «RentalContractTests.addsOnlyFinalReadingsAndRequiresRefreshingChangedUtilityDraft», «RentalContractTests.previewsLatestMeterReadingsInFutureWithoutWritingThem», «RentalContractTests.carriesMeterReadingsAcrossMonthsAndHandoverAndProtectsSavedHistory».
     */
    private Map<String, Object> utilityEntry(int roomId, String key, LocalDate on, int start, int end, String waterMode) {
        var row = new HashMap<String, Object>(Map.of("roomId", roomId, "tenancyKey", key, "readOn", on,
                "electricityStart", start, "electricityEnd", end, "electricityRate", 3500,
                "waterMode", waterMode, "waterRate", 10000));
        if ("METER".equals(waterMode)) row.putAll(Map.of("waterStart", on.getDayOfMonth() == 15 ? 8 : 4,
                "waterEnd", on.getDayOfMonth() == 15 ? 12 : 8));
        return row;
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «LocalDate.now», «ZoneId.of», «room.getRoomId». H09975 · rental_contracts. T01067 đối chiếu qua assertEquals, assertTrue, assertNotEquals. */
    @Test void managesOccupantsAndRetainsSeparateTenancyHistory() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        String base = "/api/host/rooms/" + room.getRoomId() + "/tenancies";
        var person = Map.of("name", "Người thuê chính kiểm thử", "phone", "0912345678",
                "startDate", today.minusDays(20), "endDate", today.plusDays(30));
        var forbidden = tokens.generateTokenFromUser(user(UserRole.USER));
        var otherOwner = tokens.generateTokenFromUser(user(UserRole.ROOM_HOST));
        assertEquals(401, call(null, "GET", base, null).statusCode());
        assertEquals(403, call(forbidden, "GET", base, null).statusCode());
        assertEquals(404, call(otherOwner, "POST", base, person).statusCode());
        var start = call(f.token(), "POST", base, person);
        assertEquals(200, start.statusCode(), start.body());
        var started = json.readTree(start.body()).path("data");
        assertEquals("OCCUPIED", started.path("room").path("status").asText());
        var current = started.path("profile").path("current");
        var key = current.path("key").asText();
        assertTrue(current.path("occupants").path(0).path("primaryTenant").asBoolean());
        assertEquals(409, call(f.token(), "POST", base, person).statusCode());

        String peoplePath = base + "/" + key + "/occupants";
        assertEquals(400, call(f.token(), "POST", peoplePath, Map.of("name", "Ngoài kỳ thuê", "joinedOn", today.minusDays(21))).statusCode());
        var companion = Map.of("name", "Người ở cùng kiểm thử", "joinedOn", today.minusDays(5));
        var added = call(f.token(), "POST", peoplePath, companion);
        assertEquals(200, added.statusCode(), added.body());
        var occupants = json.readTree(added.body()).path("data").path("current").path("occupants");
        assertEquals(2, occupants.size());
        assertEquals(409, call(f.token(), "POST", peoplePath, companion).statusCode());
        assertEquals(404, call(f.token(), "POST", peoplePath + "/" + occupants.path(0).path("id").asLong() + "/leave", Map.of("date", today)).statusCode());
        var left = call(f.token(), "POST", peoplePath + "/" + occupants.path(1).path("id").asLong() + "/leave", Map.of("date", today.minusDays(1)));
        assertEquals(200, left.statusCode(), left.body());
        assertEquals(today.minusDays(1).toString(), json.readTree(left.body()).path("data").path("current").path("occupants").path(1).path("leftOn").asText());

        var contractPath = "/api/host/rental-contracts/rooms/" + room.getRoomId();
        assertEquals(409, call(f.token(), "POST", contractPath, draft(room, "Sai người thuê")).statusCode());
        var signedDraft = draft(room, "Người thuê chính kiểm thử");
        signedDraft.put("tenantPhone", "+84912345678");
        var saved = call(f.token(), "POST", contractPath, signedDraft);
        assertEquals(200, saved.statusCode(), saved.body());
        long contractId = json.readTree(saved.body()).path("data").path("id").asLong();
        var withContract = json.readTree(call(f.token(), "GET", base, null).body()).path("data").path("current");
        assertEquals(key, withContract.path("key").asText());
        assertEquals(contractId, withContract.path("contractId").asLong());

        var closed = call(f.token(), "POST", base + "/" + key + "/close", Map.of("date", today,"previousElectricityReading",0,"finalElectricityReading",120));
        assertEquals(200, closed.statusCode(), closed.body());
        var result = json.readTree(closed.body()).path("data");
        assertEquals("VACANT", result.path("room").path("status").asText());
        var history = result.path("profile").path("history");
        assertEquals(1, history.size());
        assertEquals(2, history.path(0).path("occupants").size());
        assertEquals(contractId, history.path(0).path("contractId").asLong());
        assertEquals("CLOSED", contracts.findById(contractId).orElseThrow().getStatus());
        assertEquals(409, call(f.token(), "POST", peoplePath, companion).statusCode());
        var next = call(f.token(), "POST", base, person);
        assertEquals(200, next.statusCode(), next.body());
        assertNotEquals(key, json.readTree(next.body()).path("data").path("profile").path("current").path("key").asText());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «room.setStatus», «room.setLeaseStartDate», «LocalDate.parse». H09976 · rental_contracts. T01068 đối chiếu qua assertTrue, assertEquals. */
    @Test void readsLegacyContractAndImportsItOnFirstTenancyChange() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        // Simulate legacy occupied room already stored in DB prior to mandatory contract rule
        room.setStatus("OCCUPIED");
        room.setLeaseStartDate(LocalDate.parse("2026-11-18"));
        room.setLeaseEndDate(LocalDate.parse("2027-11-18"));
        rooms.saveAndFlush(room);
        var period = payload(f);
        period.put("roomIds", List.of(room.getRoomId()));
        String base = "/api/host/rooms/" + room.getRoomId() + "/tenancies";
        var before = json.readTree(call(f.token(), "GET", base, null).body()).path("data");
        assertTrue(before.path("current").isNull());
        var contract = new RentalContract();
        contract.setRoomId(room.getRoomId());
        contract.setOwnerId(f.owner().getUserId());
        contract.setStatus("ACTIVE");
        contract.setStartDate(LocalDate.parse("2026-11-18"));
        contract.setEndDate(LocalDate.parse("2027-11-18"));
        contract.setPropertyName(f.property().getName());
        contract.setRoomNumber(room.getRoomNumber());
        contract.setDetailsJson(json.writeValueAsString(draft(room, "Người thuê hồ sơ cũ")));
        var saved = contracts.saveAndFlush(contract);
        String legacyKey = "c-" + saved.getId();
        var profile = json.readTree(call(f.token(), "GET", base, null).body()).path("data");
        assertEquals(legacyKey, profile.path("current").path("key").asText());
        assertEquals("Người thuê hồ sơ cũ", profile.path("current").path("occupants").path(0).path("name").asText());
        var patched = call(f.token(), "POST", base + "/" + legacyKey + "/occupants",
                Map.of("name", "Người ở cùng", "joinedOn", "2026-11-19"));
        assertEquals(200, patched.statusCode(), patched.body());
        assertEquals(2, json.readTree(patched.body()).path("data").path("current").path("occupants").size());
        period.put("status", "VACANT");
        period.put("handovers", List.of(handover(room, 120, 22)));
        assertEquals(200, call(f.token(), "PATCH", "/api/host/rooms/status", period).statusCode());
        var history = json.readTree(call(f.token(), "GET", base, null).body()).path("data").path("history");
        assertEquals(1, history.size());
        assertEquals(2, history.path(0).path("occupants").size());
    }
    /* Thao tác chính đi qua «fixture», «f.owner», «users.saveAndFlush», «when», «sms.sendMessage». H09977 · users, rental_contracts. T01069 đối chiếu qua assertEquals, assertTrue, verify. Thiết lập phụ thuộc qua when, org.mockito.ArgumentCaptor.forClass. */
    @Test void invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp() throws Exception {
        var f = fixture();
        f.owner().setPhoneNumber("0935558001");
        users.saveAndFlush(f.owner());
        var sent = new java.util.concurrent.ConcurrentHashMap<String, String>();
        when(sms.sendMessage(anyString(), anyString())).thenAnswer(invocation -> {
            sent.put(invocation.<String>getArgument(0), invocation.<String>getArgument(1));
            return "mock-sms-reference";
        });
        var email = org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);

        var room = f.rooms().get(0);
        var payload = payload(f);
        payload.put("roomIds", List.of(room.getRoomId()));
        var draft = draft(room, "Người thuê ký");
        draft.put("tenantEmail", "tenant@nesthub.example");
        draft.put("sourceName", "scan-private.pdf");
        draft.put("fullScannedTranscript", "Original scan only");
        payload.put("contracts", List.of(draft));
        assertEquals(200, call(f.token(), "PATCH", "/api/host/rooms/status", payload).statusCode());

        String hostPath = "/api/host/rental-contracts";
        String tenantPath = "/api/rental-contract-signing";
        var list = call(f.token(), "GET", hostPath + "/rooms/" + room.getRoomId(), null);
        var contract = json.readTree(list.body()).path("data").path(0);
        long id = contract.path("id").asLong();
        String path = hostPath + "/" + id;
        String hash = contract.path("documentHash").asText();
        var document = Map.of("documentHash", hash);
        String otherHost = tokens.generateTokenFromUser(user(UserRole.ROOM_HOST));

        assertEquals(404, call(otherHost, "POST", path + "/signature/otp", document).statusCode());
        assertEquals(409, call(f.token(), "POST", path + "/signing-link", null).statusCode());
        assertEquals(400, call(f.token(), "POST", path + "/signature",
                Map.of("documentHash", hash, "method", "TYPED", "confirmed", true)).statusCode());
        assertTrue(sent.isEmpty());
        verify(mailSender, never()).send(any(SimpleMailMessage.class));

        var ownerOtp = call(f.token(), "POST", path + "/signature/otp", document);
        assertEquals(200, ownerOtp.statusCode(), ownerOtp.body());
        assertTrue(ownerOtp.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertEquals("••••••8001", json.readTree(ownerOtp.body()).path("data").path("maskedPhone").asText());
        String ownerCode = sent.get("+84935558001").substring(4);
        String wrong = ownerCode.equals("000000") ? "000001" : "000000";
        assertEquals(429, call(f.token(), "POST", path + "/signature/otp", document).statusCode());
        var ownerSign = Map.of("documentHash", hash, "code", ownerCode, "confirmed", true);
        var wrongSign = Map.of("documentHash", hash, "code", wrong, "confirmed", true);
        assertEquals(400, call(f.token(), "POST", path + "/signature", wrongSign).statusCode());
        var attempt = json.readTree(contracts.findById(id).orElseThrow().getOwnerSigningOtpJson());
        assertEquals(1, attempt.path("attempts").asInt());
        assertNotEquals(ownerCode, attempt.path("codeHash").asText());

        var signedOwner = call(f.token(), "POST", path + "/signature", ownerSign);
        assertEquals(200, signedOwner.statusCode(), signedOwner.body());
        assertEquals("OTP", json.readTree(signedOwner.body()).path("data").path("ownerSignature").path("method").asText());
        assertNull(contracts.findById(id).orElseThrow().getOwnerSigningOtpJson());

        assertEquals(400, call(f.token(), "POST", path + "/signing-link",
                Map.of("email", "wrong@nesthub.example")).statusCode());
        var invite = call(f.token(), "POST", path + "/signing-link", null);
        assertEquals(200, invite.statusCode(), invite.body());
        verify(mailSender).send(email.capture());
        verify(sms, never()).sendInvitation(anyString(), anyString());
        assertArrayEquals(new String[]{"tenant@nesthub.example"}, email.getValue().getTo());
        assertEquals("no-reply@nesthub.example", email.getValue().getFrom());
        assertTrue(email.getValue().getSubject().contains("Mời ký hợp đồng"));
        String token = signingTokenFromEmail(email.getValue());
        assertEquals(43, token.length());
        assertFalse(invite.body().contains(token));
        var receipt = json.readTree(invite.body()).path("data");
        assertEquals("t•••@nesthub.example", receipt.path("maskedEmail").asText());
        assertTrue(receipt.path("shareUrl").isNull() || receipt.path("shareUrl").isMissingNode());
        var refreshed = json.readTree(call(f.token(), "GET", hostPath + "/rooms/" + room.getRoomId(), null).body()).path("data").path(0);
        assertEquals("EMAIL", refreshed.path("signingLinkMode").asText());
        assertEquals(receipt.path("maskedEmail"), refreshed.path("signingInvitation").path("maskedEmail"));
        assertEquals(429, call(f.token(), "POST", path + "/signing-link", null).statusCode());
        var link = Map.of("token", token);
        var opened = call(null, "POST", tenantPath + "/open", link);
        assertEquals(200, opened.statusCode(), opened.body());
        assertTrue(opened.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertFalse(opened.body().contains("scan-private.pdf"));
        assertFalse(opened.body().contains("Original scan only"));
        assertEquals(404, call(null, "POST", tenantPath + "/open", Map.of("token", "A".repeat(43))).statusCode());

        var noOtp = Map.of("token", token, "signature", ownerSign);
        assertEquals(400, call(null, "POST", tenantPath + "/signature", noOtp).statusCode());
        var wrongDoc = Map.of("token", token, "documentHash", "0".repeat(64));
        assertEquals(409, call(null, "POST", tenantPath + "/signature/otp", wrongDoc).statusCode());
        assertEquals(200, call(null, "POST", tenantPath + "/signature/otp",
                Map.of("token", token, "documentHash", hash)).statusCode());
        String tenantCode = sent.get("+84912345678").substring(4);
        var signedTenant = call(null, "POST", tenantPath + "/signature", Map.of("token", token, "signature",
                Map.of("documentHash", hash, "code", tenantCode, "confirmed", true)));
        assertEquals(200, signedTenant.statusCode(), signedTenant.body());
        var signed = json.readTree(signedTenant.body()).path("data");
        assertEquals("Người thuê ký", signed.path("tenantSignature").path("name").asText());
        assertEquals("OTP", signed.path("tenantSignature").path("method").asText());
        assertFalse(signedTenant.body().contains("signerUserId"));
        assertFalse(signedTenant.body().contains("smsReference"));
        assertEquals(409, call(f.token(), "POST", path + "/signing-link", null).statusCode());

        payload.remove("contracts");
        payload.put("status", "VACANT");
        payload.put("handovers", List.of(handover(room, 100, 10)));
        assertEquals(200, call(f.token(), "PATCH", "/api/host/rooms/status", payload).statusCode());
        var archived = json.readTree(call(null, "POST", tenantPath + "/open", link).body()).path("data");
        assertEquals("CLOSED", archived.path("status").asText());
        assertEquals(signed.path("tenantSignature").path("signedAt"), archived.path("tenantSignature").path("signedAt"));
        assertEquals("Chủ nhà", archived.path("ownerSignature").path("name").asText());
    }
    /* Thao tác chính đi qua «fixture», «payload», «p.put», «draft», «f.rooms.get». H09978 · rental_contracts. T01070 đối chiếu qua assertEquals, assertNotNull, assertNull. */
    @Test void savesSeparateContractsWithStatusAndKeepsHistoryAfterVacancy()throws Exception{
        var f=fixture();var p=payload(f);p.put("contracts",List.of(draft(f.rooms.get(0),"Người thuê A"),draft(f.rooms.get(1),"Người thuê B")));
        var saved=call(f.token,"PATCH","/api/host/rooms/status",p);assertEquals(200,saved.statusCode(),saved.body());
        var id=f.rooms.get(0).getRoomId();var list=call(f.token,"GET","/api/host/rental-contracts/rooms/"+id,null);
        var first=json.readTree(list.body()).path("data").path(0);assertEquals("Người thuê A",first.path("details").path("tenantName").asText());assertEquals("2026-11-18",first.path("startDate").asText());assertEquals("ACTIVE",first.path("status").asText());
        var changed=new HashMap<>(p);changed.put("leaseEndDate","2028-11-18");assertEquals(409,call(f.token,"PATCH","/api/host/rooms/status",changed).statusCode());
        assertEquals(409,call(f.token,"PATCH","/api/host/rooms/status",p).statusCode());assertEquals(1,contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(id,f.owner.getUserId()).size());
        changed.remove("contracts");changed.put("status","VACANT");
        String endpoint="/api/host/rooms/status";
        assertEquals(400,call(f.token,"PATCH",endpoint,changed).statusCode());
        var a=handover(f.rooms.get(0),125.625,0);
        var b=handover(f.rooms.get(1),222,33);
        for(var invalid:List.of(List.of(a),List.of(a,a),List.of(a,handover(f.rooms.get(1),-1,33)),
                List.of(a,Map.of("roomId",f.rooms.get(1).getRoomId(),"finalElectricityReading",222)))) {
            changed.put("handovers",invalid);
            assertEquals(400,call(f.token,"PATCH",endpoint,changed).statusCode());
        }
        for(var room:f.rooms)assertEquals("OCCUPIED",rooms.findById(room.getRoomId()).orElseThrow().getStatus());
        changed.put("handovers",List.of(b,a));
        assertEquals(200,call(f.token,"PATCH",endpoint,changed).statusCode());
        var archived=contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(id,f.owner.getUserId()).get(0);assertEquals("CLOSED",archived.getStatus());assertNotNull(archived.getClosedAt());assertNull(rooms.findById(id).orElseThrow().getLeaseStartDate());
        var closed=billingTenancies.findByContractId(archived.getId()).orElseThrow();
        assertEquals(0,closed.getFinalElectricityReading().compareTo(new java.math.BigDecimal("125.625")));
        assertNull(closed.getFinalWaterReading(), "No water meter applies to this lease");
        p.put("leaseStartDate","2028-01-01");p.put("leaseEndDate","2029-01-01");assertEquals(200,call(f.token,"PATCH","/api/host/rooms/status",p).statusCode());
        var history=json.readTree(call(f.token,"GET","/api/host/rental-contracts/rooms/"+id,null).body()).path("data");assertEquals(2,history.size());assertEquals("2028-01-01",history.path(0).path("startDate").asText());assertEquals("CLOSED",history.path(1).path("status").asText());
    }

    /*
     * Thao tác chính đi qua «message.getText», «line.startsWith», «line.substring», «prefix.length».
     * Đầu vào gồm «message» (SimpleMailMessage).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractTests.invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp», «RentalContractTests.olderContractsCanSendToAnEnteredEmailAndKeepLinksAfterSmtpFailure».
     */
    private String signingTokenFromEmail(SimpleMailMessage message) {
        String prefix = "https://nesthub.example/contracts/sign#";
        return message.getText().lines().filter(line -> line.startsWith(prefix))
                .map(line -> line.substring(prefix.length())).findFirst().orElseThrow();
    }

    /*
     * Thao tác chính đi qua «fixture», «fixture.rooms», «payload», «form.put», «room.getRoomId».
     * Có nhánh phát sinh «MailSendException».
     * H09980 · rental_contracts. T01071 đối chiếu qua assertEquals, assertArrayEquals, assertTrue.
     */
    @Test void olderContractsCanSendToAnEnteredEmailAndKeepLinksAfterSmtpFailure() throws Exception {
        var fixture = fixture();
        var room = fixture.rooms().get(0);
        var form = payload(fixture);
        form.put("roomIds", List.of(room.getRoomId()));
        form.put("contracts", List.of(draft(room, "Người thuê kiểm thử")));
        assertEquals(200, call(fixture.token(), "PATCH", "/api/host/rooms/status", form).statusCode());
        var contract = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(
                room.getRoomId(), fixture.owner().getUserId()).get(0);
        contract.setOwnerSignatureJson(json.writeValueAsString(Map.of("signerUserId", fixture.owner().getUserId(),
                "signature", Map.of("name", "Chủ nhà", "method", "OTP", "signedAt", Instant.now().toString()))));
        contracts.saveAndFlush(contract);

        var deliveredToken = new java.util.concurrent.atomic.AtomicReference<String>();
        String guestEndpoint = "/api/rental-contract-signing/open";
        doAnswer(request -> {
            SimpleMailMessage message = request.getArgument(0);
            assertArrayEquals(new String[]{"legacy@nesthub.example"}, message.getTo());
            String token = signingTokenFromEmail(message);
            deliveredToken.set(token);
            assertEquals(200, call(null, "POST", guestEndpoint, Map.of("token", token)).statusCode());
            throw new MailSendException("SMTP acknowledgement was lost");
        }).when(mailSender).send(any(SimpleMailMessage.class));

        String hostEndpoint = "/api/host/rental-contracts/" + contract.getId() + "/signing-link";
        assertEquals(400, call(fixture.token(), "POST", hostEndpoint, null).statusCode());
        assertEquals(400, call(fixture.token(), "POST", hostEndpoint, Map.of("email", "invalid")).statusCode());
        var email = Map.of("email", "legacy@nesthub.example");
        var fallback = call(fixture.token(), "POST", hostEndpoint, email);
        assertEquals(200, fallback.statusCode(), fallback.body());
        assertTrue(fallback.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertNotNull(deliveredToken.get());
        assertEquals(200, call(null, "POST", guestEndpoint, Map.of("token", deliveredToken.get())).statusCode());
        var saved = contracts.findById(contract.getId()).orElseThrow();
        assertEquals(contract.getDetailsJson(), saved.getDetailsJson());
        assertNotNull(saved.getSigningLinkIssuedAt());
        assertNull(saved.getSigningLinkSentAt());
        assertEquals(429, call(fixture.token(), "POST", hostEndpoint, email).statusCode());
        var result = json.readTree(fallback.body()).path("data");
        assertTrue(result.path("deliveryError").asText().contains("Chưa xác nhận"));
        String shareUrl = result.path("shareUrl").asText();
        assertTrue(shareUrl.startsWith("https://nesthub.example/contracts/sign#"));
        assertEquals(deliveredToken.get(), URI.create(shareUrl).getFragment());
    }
    /* Thao tác chính đi qua «fixture», «payload», «draft», «f.rooms.get», «p.put». H09981 · rental_contracts. T01072 đối chiếu qua assertEquals, assertTrue. */
    @Test void invalidMissingDuplicateOrMismatchedContractRollsBackEveryRoom()throws Exception{
        var f=fixture();var p=payload(f);var a=draft(f.rooms.get(0),"A");var b=draft(f.rooms.get(1),"B");
        for(var invalid:List.of(List.of(a),List.of(a,a))){p.put("contracts",invalid);assertEquals(400,call(f.token,"PATCH","/api/host/rooms/status",p).statusCode());}
        b.put("reviewed",false);p.put("contracts",List.of(a,b));assertEquals(400,call(f.token,"PATCH","/api/host/rooms/status",p).statusCode());
        b.put("reviewed",true);b.put("roomId",Integer.MAX_VALUE);assertEquals(400,call(f.token,"PATCH","/api/host/rooms/status",p).statusCode());
        b.put("roomId",f.rooms.get(1).getRoomId());b.put("rent",-1);assertEquals(400,call(f.token,"PATCH","/api/host/rooms/status",p).statusCode());
        for(var r:f.rooms){assertEquals("VACANT",rooms.findById(r.getRoomId()).orElseThrow().getStatus());assertTrue(contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(r.getRoomId(),f.owner.getUserId()).isEmpty());}
    }
    /* Thao tác chính đi qua «fixture», «f.rooms.get», «assertEquals», «call», «tokens.generateTokenFromUser». T01073 đối chiếu qua assertEquals, assertFalse. */
    @Test void privacyUsesAuthenticatedOwnerAndContractCanBeAddedToExistingOccupiedRoom()throws Exception{
        var f=fixture();int id=f.rooms.get(0).getRoomId();String path="/api/host/rental-contracts/rooms/"+id;
        assertEquals(401,call(null,"GET",path,null).statusCode());
        for(var role:List.of(UserRole.USER,UserRole.STAFF))assertEquals(403,call(tokens.generateTokenFromUser(user(role)),"GET",path,null).statusCode());
        assertEquals(404,call(tokens.generateTokenFromUser(user(UserRole.ROOM_HOST)),"GET",path,null).statusCode());
        assertEquals(404,call(tokens.generateTokenFromUser(user(UserRole.ADMIN)),"GET",path,null).statusCode());
        assertEquals(400,call(f.token,"POST",path,draft(f.rooms.get(0),"Người thuê A")).statusCode());
        // Direct status update to OCCUPIED without contract is rejected
        assertEquals(400,call(f.token,"PATCH","/api/host/rooms/status",payload(f)).statusCode());
        // Legacy occupied room in DB can have a contract supplemented
        var legacyRoom = f.rooms.get(0);
        legacyRoom.setStatus("OCCUPIED");
        legacyRoom.setLeaseStartDate(LocalDate.parse("2026-11-18"));
        legacyRoom.setLeaseEndDate(LocalDate.parse("2027-11-18"));
        rooms.saveAndFlush(legacyRoom);
        assertEquals(200,call(f.token,"POST",path,draft(f.rooms.get(0),"Người thuê A")).statusCode());
        assertEquals(409,call(f.token,"POST",path,draft(f.rooms.get(0),"Duplicate")).statusCode());
        String publicRooms=call(null,"GET","/api/public/properties",null).body();assertFalse(publicRooms.contains("Người thuê A"));assertFalse(publicRooms.contains("012345678901"));
        var templates=call(f.token,"GET","/api/host/rental-contracts/templates",null);assertEquals(3,json.readTree(templates.body()).path("data").path("templates").size());assertFalse(json.readTree(templates.body()).path("data").path("scanAvailable").asBoolean());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «call», «f.token», «assertEquals». T01074 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void houseRentalTemplateCanBeSelectedAndSavedWithItsOwnFields() throws Exception {
        var f=fixture();
        var room=f.rooms().get(0);
        var response=call(f.token(),"GET","/api/host/rental-contracts/templates",null);
        assertEquals(200,response.statusCode());
        var template=json.readTree(response.body()).path("data").path("templates").path(1);
        assertEquals("HOUSE_RENTAL",template.path("id").asText());
        var terms=template.path("terms").asText();
        for(int article=1;article<=4;article++)assertTrue(terms.contains("ĐIỀU "+article+":"));
        assertTrue(terms.contains("1.2 Mục đích thuê nhà\nBên thuê nhà thuê nhà để ở."));
        assertTrue(terms.contains("1.4 Thời hạn cho thuê\nTrong trường hợp gia hạn"));
        assertFalse(terms.contains("Hai bên thống nhất bên chịu các khoản điện"));
        var draft=draft(room,"Người thuê mẫu 2");
        draft.put("template","HOUSE_RENTAL");
        draft.put("terms",terms);
        draft.put("rentalScope","Phòng 25 m²");
        draft.put("occupantCount",2);
        draft.put("firstPaymentDate","2026-11-20");
        draft.put("contractDate","2000-01-01");
        var payload=payload(f);
        payload.put("roomIds",List.of(room.getRoomId()));
        payload.put("contracts",List.of(draft));
        var saved=call(f.token(),"PATCH","/api/host/rooms/status",payload);
        assertEquals(200,saved.statusCode(),saved.body());
        var history=call(f.token(),"GET","/api/host/rental-contracts/rooms/"+room.getRoomId(),null);
        var stored=json.readTree(history.body()).path("data").path(0).path("details");
        assertEquals("HOUSE_RENTAL",stored.path("template").asText());
        assertEquals("Phòng 25 m²",stored.path("rentalScope").asText());
        assertEquals(2,stored.path("occupantCount").asInt());
        assertEquals("2026-11-20",stored.path("firstPaymentDate").asText());
        assertEquals(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString(),stored.path("contractDate").asText());
    }
    /* Thao tác chính đi qua «fixture», «f.rooms.get», «payload», «second.put», «b.getRoomId». H09984 · rental_contracts. T01075 đối chiếu qua assertEquals, assertTrue. */
    @Test void lateConflictRollsBackContractAlreadyFlushedForEarlierRoom()throws Exception{
        var f=fixture();var a=f.rooms.get(0);var b=f.rooms.get(1);var second=payload(f);
        second.put("roomIds",List.of(b.getRoomId()));second.put("contracts",List.of(draft(b,"Existing tenant")));
        assertEquals(200,call(f.token,"PATCH","/api/host/rooms/status",second).statusCode());
        var both=payload(f);both.put("contracts",List.of(draft(a,"Should roll back"),draft(b,"Conflict")));
        assertEquals(409,call(f.token,"PATCH","/api/host/rooms/status",both).statusCode());
        assertEquals("VACANT",rooms.findById(a.getRoomId()).orElseThrow().getStatus());
        assertTrue(contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(a.getRoomId(),f.owner.getUserId()).isEmpty());
        assertEquals(1,contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(b.getRoomId(),f.owner.getUserId()).size());
    }
    /* Thao tác chính đi qua «fixture», «f.rooms.get», «javax.imageio.ImageIO.write», «bodyOut.write», «pngOut.toByteArray». T01076 đối chiếu qua assertEquals, assertFalse. */
    @Test void scanEndpointVerifiesOwnershipWithoutLazyInitializationError()throws Exception{
        var f=fixture();int id=f.rooms.get(0).getRoomId();
        var img=new java.awt.image.BufferedImage(16,16,java.awt.image.BufferedImage.TYPE_INT_RGB);
        var pngOut=new java.io.ByteArrayOutputStream();
        javax.imageio.ImageIO.write(img,"png",pngOut);
        String boundary="----NestHubBoundary7MA4YWxkTrZu0gW";
        var bodyOut=new java.io.ByteArrayOutputStream();
        bodyOut.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\"roomId\"\r\n\r\n"+id+"\r\n"
            +"--"+boundary+"\r\nContent-Disposition: form-data; name=\"consent\"\r\n\r\ntrue\r\n"
            +"--"+boundary+"\r\nContent-Disposition: form-data; name=\"files\"; filename=\"trang-1.png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(java.nio.charset.StandardCharsets.UTF_8));
        bodyOut.write(pngOut.toByteArray());
        bodyOut.write(("\r\n--"+boundary+"--\r\n").getBytes(java.nio.charset.StandardCharsets.UTF_8));
        byte[] bodyBytes=bodyOut.toByteArray();

        var ownerReq=HttpRequest.newBuilder(URI.create("http://localhost:"+env.getProperty("local.server.port")+"/api/host/rental-contracts/scan"))
            .header("Authorization","Bearer "+f.token)
            .header("Content-Type","multipart/form-data; boundary="+boundary)
            .POST(HttpRequest.BodyPublishers.ofByteArray(bodyBytes)).build();
        var ownerRes=http.send(ownerReq,HttpResponse.BodyHandlers.ofString());
        assertEquals(503,ownerRes.statusCode(),ownerRes.body());
        assertFalse(ownerRes.body().contains("Could not initialize proxy"),ownerRes.body());

        String otherToken=tokens.generateTokenFromUser(user(UserRole.ROOM_HOST));
        var otherReq=HttpRequest.newBuilder(URI.create("http://localhost:"+env.getProperty("local.server.port")+"/api/host/rental-contracts/scan"))
            .header("Authorization","Bearer "+otherToken)
            .header("Content-Type","multipart/form-data; boundary="+boundary)
            .POST(HttpRequest.BodyPublishers.ofByteArray(bodyBytes)).build();
        var otherRes=http.send(otherReq,HttpResponse.BodyHandlers.ofString());
        assertEquals(404,otherRes.statusCode(),otherRes.body());
    }
    /* Thao tác chính đi qua «fixture», «f.rooms.get», «draft», «d.put», «payload». T01077 đối chiếu qua assertEquals. */
    @Test void savedScannedTranscriptPreservesExactCharactersAfterSaveAndReload()throws Exception{
        var f=fixture();var room=f.rooms.get(0);
        String exactTranscript=String.join("\n",
            "ĐIỀU KHOẢN THUÊ PHÒNG P.102 — Mã hồ sơ 0008.",
            "Ngày hiệu lực: 01/12/2026.",
            "Giá thuê: 2.200.000 đ/tháng | Tiền cọc: 2,200,000 đ.",
            "Bảng dịch vụ: Điện | 3.800 đ/kWh | Nước | 100.000 đ/người.",
            "Bên B giữ gìn vệ sinh và bàn giao đúng hiện trạng.");
        var d=draft(room,"Lê Minh C");
        d.put("template","OWNER_SCAN");
        d.put("sourceName","hop-dong-goc.pdf");
        d.put("terms",exactTranscript);
        d.put("fullScannedTranscript",exactTranscript+"\n\nTrang 2 — Phụ lục giữ nguyên.");
        var p=payload(f);p.put("roomIds",List.of(room.getRoomId()));p.put("contracts",List.of(d));
        var saved=call(f.token,"PATCH","/api/host/rooms/status",p);
        assertEquals(200,saved.statusCode(),saved.body());
        var list=call(f.token,"GET","/api/host/rental-contracts/rooms/"+room.getRoomId(),null);
        var details=json.readTree(list.body()).path("data").path(0).path("details");
        assertEquals(exactTranscript,details.path("terms").asText());
        assertEquals(exactTranscript+"\n\nTrang 2 — Phụ lục giữ nguyên.",details.path("fullScannedTranscript").asText());
    }
    /* Thao tác chính đi qua «fixture», «f.rooms.get», «draft», «d.put», «payload». T01078 đối chiếu qua assertEquals, assertTrue. */
    @Test void savesOfficialVietnameseTemplateFieldsAndReturnsStandardTemplates()throws Exception{
        var f=fixture();var room=f.rooms.get(0);
        var type=room.getRoomType();
        type.setElectricityPrice(BigDecimal.valueOf(3800));
        type.setWaterPrice(BigDecimal.valueOf(100000));
        type.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.PER_PERSON);
        types.save(type);
        var d=draft(room,"Trần Thị B");
        d.put("contractDate","2026-11-18");
        d.put("landlordBirthDate","1980-05-12");
        d.put("landlordAddress","Thôn 3, Thạch Hòa, Thạch Thất, Hà Nội");
        d.put("landlordIdentity","001080012345");
        d.put("landlordIdentityDate","2021-06-15");
        d.put("landlordIdentityPlace","Cục CSQLHC về TTXH");
        d.put("tenantBirthDate","2004-08-20");
        d.put("tenantIdentityDate","2022-09-10");
        d.put("tenantIdentityPlace","Cục CSQLHC về TTXH");
        d.put("paymentMethod","Chuyển khoản hoặc tiền mặt trước ngày 05 hằng tháng");
        // Custom rates are specific to this contract. The room type still determines the water unit.
        d.put("electricityPrice",4200);
        d.put("waterPrice",35000);
        d.put("waterUnit","m³");
        d.put("internetPrice",100000);
        d.put("servicePrice",50000);
        var p=payload(f);p.put("roomIds",List.of(room.getRoomId()));p.put("contracts",List.of(d));
        var saved=call(f.token,"PATCH","/api/host/rooms/status",p);
        assertEquals(200,saved.statusCode(),saved.body());
        var list=call(f.token,"GET","/api/host/rental-contracts/rooms/"+room.getRoomId(),null);
        var details=json.readTree(list.body()).path("data").path(0).path("details");
        assertEquals("2026-11-18",details.path("contractDate").asText());
        assertEquals("001080012345",details.path("landlordIdentity").asText());
        assertEquals("2004-08-20",details.path("tenantBirthDate").asText());
        assertEquals("Chuyển khoản hoặc tiền mặt trước ngày 05 hằng tháng",details.path("paymentMethod").asText());
        assertEquals(4200,details.path("electricityPrice").asInt());
        assertEquals(35000,details.path("waterPrice").asInt());
        assertEquals("người",details.path("waterUnit").asText());

        var other=f.rooms.get(1);
        var second=draft(other,"Nguyễn Văn C");
        second.put("waterPrice",0);
        var next=payload(f);
        next.put("roomIds",List.of(other.getRoomId()));
        next.put("contracts",List.of(second));
        var secondSaved=call(f.token,"PATCH","/api/host/rooms/status",next);
        assertEquals(200,secondSaved.statusCode(),secondSaved.body());
        var otherList=call(f.token,"GET","/api/host/rental-contracts/rooms/"+other.getRoomId(),null);
        var otherDetails=json.readTree(otherList.body()).path("data").path(0).path("details");
        assertEquals(3800,otherDetails.path("electricityPrice").asInt());
        assertEquals(0,otherDetails.path("waterPrice").asInt(-1));
        assertEquals(100000,types.findById(type.getRoomTypeId()).orElseThrow().getWaterPrice().intValue());

        var templates=call(f.token,"GET","/api/host/rental-contracts/templates",null);
        var basicTerms=json.readTree(templates.body()).path("data").path("templates").path(0).path("terms").asText();
        assertTrue(basicTerms.contains("1. Trách nhiệm của bên A"));
        assertTrue(basicTerms.contains("2. Trách nhiệm của bên B"));
        assertTrue(basicTerms.contains("3. Trách nhiệm chung"));
    }
}
