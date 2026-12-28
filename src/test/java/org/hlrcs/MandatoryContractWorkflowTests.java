/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của hợp đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «RoomTenancyRepository.java», «JwtTokenProvider.java», «ExternalContractOcrParser.java», «RentalContractService.java».
 * Điểm đọc đầu tiên gồm «MandatoryContractWorkflowTests», «createHost», «Fixture», «fixture», «callJson», «tinyPng», «postExternalMultipart».
 * MandatoryContractWorkflowTests.java · F01916 · docs/modules/M03.md. Bảng liên quan gồm users, properties, room_types, room_tenancies.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.ExternalContractOcrParser;
import org.hlrcs.service.RentalContractService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.ObjectMapper;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của hợp đồng. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "app.maps.vietmap.enabled=false", "rental.contract.scan.key=", "app.contracts.activation-interval=PT1H"
})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class MandatoryContractWorkflowTests {
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired RentalContractRepository contracts;
    @Autowired RentalContractService rentalContracts;
    @Autowired RentalContractDocumentRepository documents;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired JwtTokenProvider tokens;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Trả về «User».
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.fixture», «MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign».
     * H09756 · users.
     */
    private User createHost() {
        return users.save(User.builder()
                .email("mandatory-" + UUID.randomUUID() + "@test.invalid")
                .fullName("Chủ trọ Kiểm Thử")
                .phoneNumber("0901234567")
                .passwordHash("unused-test-only")
                .role(UserRole.ROOM_HOST)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Fixture». */
    private record Fixture(User owner, Property property, RoomType type, List<Room> rooms, String token) {}

    /*
     * Thao tác chính đi qua «createHost», «properties.save», «Property.builder», «types.save», «RoomType.builder».
     * Trả về «Fixture».
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.rejectsDirectOccupiedTransitionsWithoutContractAcrossAllEndpoints», «MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign», «MandatoryContractWorkflowTests.futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly».
     * H09757 · properties, room_types.
     */
    private Fixture fixture() {
        var u = createHost();
        var p = properties.save(Property.builder().owner(u).name("Nhà trọ NestHub").address("Thạch Hòa, Hòa Lạc").status("ACTIVE").build());
        var t = types.save(RoomType.builder().property(p).roomType("Studio").price(new BigDecimal("3000000")).deposit(new BigDecimal("3000000")).build());
        var rows = List.of("101", "102").stream()
                .map(n -> rooms.save(Room.builder().property(p).roomType(t).roomNumber(n).floor("Tầng 1").status("VACANT").build()))
                .toList();
        return new Fixture(u, p, t, rows, tokens.generateTokenFromUser(u));
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.rejectsDirectOccupiedTransitionsWithoutContractAcrossAllEndpoints», «MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign», «MandatoryContractWorkflowTests.futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly».
     */
    private HttpResponse<String> callJson(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «ImageIO.write», «out.toByteArray».
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign», «MandatoryContractWorkflowTests.futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly», «MandatoryContractWorkflowTests.activatesAContractOnItsStartDateAndPreservesItsExistingTenancy».
     */
    private byte[] tinyPng() throws Exception {
        var img = new BufferedImage(16, 16, BufferedImage.TYPE_INT_RGB);
        var out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «out.write», «json.writeValueAsString», «pngFiles.size», «pngFiles.get».
     * Đầu vào gồm «token» (String), «roomId» · phòng cần xử lý (int), «details» (Map<String, Object>), «pngFiles» (List<byte[]>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign», «MandatoryContractWorkflowTests.futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly», «MandatoryContractWorkflowTests.activatesAContractOnItsStartDateAndPreservesItsExistingTenancy».
     */
    private HttpResponse<String> postExternalMultipart(String token, int roomId, Map<String, Object> details, List<byte[]> pngFiles) throws Exception {
        String boundary = "----NestHubExtBoundary" + UUID.randomUUID().toString().replace("-", "");
        var out = new ByteArrayOutputStream();
        out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"details\"\r\nContent-Type: application/json\r\n\r\n"
                + json.writeValueAsString(details) + "\r\n").getBytes(StandardCharsets.UTF_8));
        for (int i = 0; i < pngFiles.size(); i++) {
            out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files\"; filename=\"trang-" + (i + 1) + ".png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            out.write(pngFiles.get(i));
            out.write("\r\n".getBytes(StandardCharsets.UTF_8));
        }
        out.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/host/rental-contracts/rooms/" + roomId + "/external"))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray()))
                .build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «map.put», «start.toString», «end.toString».
     * Đầu vào gồm «roomId» · phòng cần xử lý (int), «start» (LocalDate), «end» (LocalDate).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «map».
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign», «MandatoryContractWorkflowTests.futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly», «MandatoryContractWorkflowTests.activatesAContractOnItsStartDateAndPreservesItsExistingTenancy».
     */
    private Map<String, Object> externalDetails(int roomId, LocalDate start, LocalDate end) {
        var map = new HashMap<String, Object>();
        map.put("roomId", roomId);
        map.put("contractNumber", "HD-EXT-101");
        map.put("landlordName", "Chủ trọ Kiểm Thử");
        map.put("landlordPhone", "0901234567");
        map.put("tenantName", "Nguyễn Văn Khách");
        map.put("tenantPhone", "0988777666");
        map.put("tenantIdentity", "001200012345");
        map.put("tenantAddress", "Hà Nội");
        map.put("startDate", start.toString());
        map.put("endDate", end.toString());
        map.put("rent", 3000000);
        map.put("deposit", 3000000);
        map.put("paymentDay", 5);
        map.put("paymentCycle", "1 tháng/lần");
        map.put("ocrRawTranscript", "HỢP ĐỒNG THUÊ PHÒNG 101 - Giá thuê: 3.000.000 đ/tháng");
        map.put("confirmedExternalSigned", true);
        return map;
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «LocalDate.now», «ZoneId.of», «callJson». T00963 đối chiếu qua assertEquals. */
    @Test
    void rejectsDirectOccupiedTransitionsWithoutContractAcrossAllEndpoints() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));

        // 1. Direct PATCH /api/host/rooms/status without contracts -> 400
        var statusRes = callJson(f.token(), "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", f.property().getPropertyId(),
                "roomIds", List.of(room.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", today.toString(),
                "leaseEndDate", today.plusMonths(6).toString()
        ));
        assertEquals(400, statusRes.statusCode(), statusRes.body());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());

        // 2. Direct POST /api/host/rooms with OCCUPIED -> 400
        var createRes = callJson(f.token(), "POST", "/api/host/rooms", Map.of(
                "roomTypeId", f.type().getRoomTypeId(),
                "roomNumber", "P.999",
                "floor", "Tầng 1",
                "status", "OCCUPIED",
                "leaseStartDate", today.toString(),
                "leaseEndDate", today.plusMonths(6).toString()
        ));
        assertEquals(400, createRes.statusCode(), createRes.body());

        // 3. Direct PUT /api/host/rooms/{id} transitioning VACANT -> OCCUPIED -> 400
        var updateRes = callJson(f.token(), "PUT", "/api/host/rooms/" + room.getRoomId(), Map.of(
                "roomTypeId", f.type().getRoomTypeId(),
                "roomNumber", room.getRoomNumber(),
                "floor", room.getFloor(),
                "status", "OCCUPIED",
                "leaseStartDate", today.toString(),
                "leaseEndDate", today.plusMonths(6).toString()
        ));
        assertEquals(400, updateRes.statusCode(), updateRes.body());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «LocalDate.now», «ZoneId.of», «externalDetails». H09763 · room_tenancies. T00964 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test
    void externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var details = externalDetails(room.getRoomId(), today, today.plusMonths(12));

        // Missing original files -> 400 and room remains VACANT
        assertEquals(400, postExternalMultipart(f.token(), room.getRoomId(), details, List.of()).statusCode());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());

        // Missing confirmation checkbox -> 400
        var unconfirmed = new HashMap<>(details);
        unconfirmed.put("confirmedExternalSigned", false);
        assertEquals(400, postExternalMultipart(f.token(), room.getRoomId(), unconfirmed, List.of(tinyPng())).statusCode());

        // Mismatched roomId -> 400
        var wrongRoom = new HashMap<>(details);
        wrongRoom.put("roomId", f.rooms().get(1).getRoomId());
        assertEquals(400, postExternalMultipart(f.token(), room.getRoomId(), wrongRoom, List.of(tinyPng())).statusCode());

        // Valid multi-page upload -> 200, room becomes OCCUPIED, documents saved, tenancy linked, NO NestHub e-signature
        var ok = postExternalMultipart(f.token(), room.getRoomId(), details, List.of(tinyPng(), tinyPng()));
        assertEquals(200, ok.statusCode(), ok.body());
        var data = json.readTree(ok.body()).path("data");
        assertEquals("OCCUPIED", data.path("room").path("status").asText());
        assertTrue(data.path("room").path("hasActiveContract").asBoolean());
        assertFalse(data.path("room").path("missingContract").asBoolean());
        assertEquals("EXTERNAL_UPLOADED", data.path("contract").path("sourceType").asText());
        assertTrue(data.path("contract").path("externalSignedConfirmed").asBoolean());
        assertTrue(data.path("contract").path("ownerSignature").isNull());
        assertTrue(data.path("contract").path("tenantSignature").isNull());
        // 1 auto-compiled PDF archive (pageOrder=0, compiledPdf=true) + 2 original uploaded images
        assertEquals(3, data.path("contract").path("documents").size());
        var compiledMeta = data.path("contract").path("documents").get(0);
        assertTrue(compiledMeta.path("compiledPdf").asBoolean());
        assertEquals("application/pdf", compiledMeta.path("contentType").asText());
        assertEquals("HỢP ĐỒNG THUÊ PHÒNG 101 - Giá thuê: 3.000.000 đ/tháng", data.path("contract").path("ocrRawTranscript").asText());

        long contractId = data.path("contract").path("id").asLong();
        long docId = compiledMeta.path("id").asLong();

        // Tenancy auto-created and linked
        var tenancy = tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(), f.owner().getUserId()).orElseThrow();
        assertEquals(contractId, tenancy.getContractId());
        assertEquals(0, new BigDecimal("3000000").compareTo(tenancy.getMonthlyRent()));

        // NestHub electronic signing is rejected on EXTERNAL_UPLOADED contracts (409)
        assertEquals(409, callJson(f.token(), "POST", "/api/host/rental-contracts/" + contractId + "/signing-link", null).statusCode());

        // Compiled PDF download works privately for owner, returns valid 2-page PDF, 404 for another host
        var docReq = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port")
                + "/api/host/rental-contracts/" + contractId + "/documents/" + docId))
                .header("Authorization", "Bearer " + f.token()).GET().build();
        var docRes = http.send(docReq, HttpResponse.BodyHandlers.ofByteArray());
        assertEquals(200, docRes.statusCode());
        assertTrue(docRes.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertTrue(new String(docRes.body(), 0, 5, StandardCharsets.US_ASCII).equals("%PDF-"));
        try (var loadedPdf = org.apache.pdfbox.Loader.loadPDF(docRes.body())) {
            assertEquals(2, loadedPdf.getNumberOfPages());
        }

        // Also verify standalone /scan/compile-pdf endpoint produces a valid 2-page PDF
        String boundary = "----NestHubPdfCompile" + UUID.randomUUID().toString().replace("-", "");
        var pdfOut = new ByteArrayOutputStream();
        pdfOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"roomId\"\r\n\r\n" + room.getRoomId() + "\r\n").getBytes(StandardCharsets.UTF_8));
        for (int i = 0; i < 2; i++) {
            pdfOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files\"; filename=\"p" + (i + 1) + ".png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            pdfOut.write(tinyPng());
            pdfOut.write("\r\n".getBytes(StandardCharsets.UTF_8));
        }
        pdfOut.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        var compileReq = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/host/rental-contracts/scan/compile-pdf"))
                .header("Authorization", "Bearer " + f.token())
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(pdfOut.toByteArray())).build();
        var compileRes = http.send(compileReq, HttpResponse.BodyHandlers.ofByteArray());
        assertEquals(200, compileRes.statusCode());
        assertEquals("2", compileRes.headers().firstValue("X-Compiled-Pages").orElse(""));
        assertTrue(new String(compileRes.body(), 0, 5, StandardCharsets.US_ASCII).equals("%PDF-"));

        String otherToken = tokens.generateTokenFromUser(createHost());
        var otherDocReq = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port")
                + "/api/host/rental-contracts/" + contractId + "/documents/" + docId))
                .header("Authorization", "Bearer " + otherToken).GET().build();
        assertEquals(404, http.send(otherDocReq, HttpResponse.BodyHandlers.ofByteArray()).statusCode());

        // Overlapping upload on same room rejected with 409
        assertEquals(409, postExternalMultipart(f.token(), room.getRoomId(), details, List.of(tinyPng())).statusCode());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «LocalDate.now», «ZoneId.of», «externalDetails». H09764 · property_registrations, properties. T00965 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var futureStart = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).plusDays(15);
        var details = externalDetails(room.getRoomId(), futureStart, futureStart.plusMonths(6));

        var res = postExternalMultipart(f.token(), room.getRoomId(), details, List.of(tinyPng()));
        assertEquals(200, res.statusCode(), res.body());
        var data = json.readTree(res.body()).path("data");
        assertTrue(data.path("scheduled").asBoolean());
        assertEquals("SCHEDULED", data.path("contract").path("status").asText());
        assertEquals("VACANT", data.path("room").path("status").asText());
        assertEquals(futureStart.toString(), data.path("room").path("scheduledStartDate").asText());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());

        var registration = registrations.save(PropertyRegistration.builder().user(f.owner())
                .name(f.property().getName()).status(RegistrationStatus.APPROVED).build());
        f.property().setRegistration(registration);
        properties.save(f.property());
        for (var fixtureRoom : f.rooms()) {
            fixtureRoom.setPublicVisible(true);
            rooms.save(fixtureRoom);
        }
        var viewingRooms = callJson(null, "GET", "/api/public/houses/" + f.property().getPropertyId() + "/viewing-rooms", null);
        assertEquals(200, viewingRooms.statusCode(), viewingRooms.body());
        var available = json.readTree(viewingRooms.body()).path("data").path("rooms");
        assertEquals(1, available.size());
        assertEquals(f.rooms().get(1).getRoomId(), available.get(0).path("roomId").asInt());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «LocalDate.now», «ZoneId.of», «today.plusDays». H09765 · room_tenancies, rental_contracts. T00966 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void activatesAContractOnItsStartDateAndPreservesItsExistingTenancy() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var futureStart = today.plusDays(2);
        var end = futureStart.plusMonths(6);
        var response = postExternalMultipart(f.token(), room.getRoomId(),
                externalDetails(room.getRoomId(), futureStart, end), List.of(tinyPng()));
        assertEquals(200, response.statusCode(), response.body());
        var contractId = json.readTree(response.body()).path("data").path("contract").path("id").asLong();
        var ownerId = f.owner().getUserId();
        var tenancyId = tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(), ownerId).orElseThrow().getId();

        rentalContracts.activateScheduledContracts();
        assertEquals("SCHEDULED", contracts.findById(contractId).orElseThrow().getStatus());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());

        // Move the persisted schedule to today's Vietnam date without changing the machine clock.
        var contract = contracts.findById(contractId).orElseThrow();
        contract.setStartDate(today);
        contracts.saveAndFlush(contract);
        rentalContracts.activateScheduledContracts();
        rentalContracts.activateScheduledContracts();

        var current = rooms.findById(room.getRoomId()).orElseThrow();
        assertEquals("OCCUPIED", current.getStatus());
        assertEquals(today, current.getLeaseStartDate());
        assertEquals(end, current.getLeaseEndDate());
        assertEquals("ACTIVE", contracts.findById(contractId).orElseThrow().getStatus());
        var lease = tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(), ownerId).orElseThrow();
        assertEquals(tenancyId, lease.getId());
        assertEquals(contractId, lease.getContractId());
        assertEquals(today, lease.getStartDate());
        assertEquals(1, tenancies.findByRoomIdAndOwnerIdOrderByIdDesc(room.getRoomId(), ownerId).size());

        var list = callJson(f.token(), "GET", "/api/host/rooms?propertyId=" + f.property().getPropertyId(), null);
        assertEquals(200, list.statusCode(), list.body());
        var summary = json.readTree(list.body()).path("data").path("rooms").get(0);
        assertEquals(room.getRoomId(), summary.path("roomId").asInt());
        assertEquals("OCCUPIED", summary.path("status").asText());
        assertTrue(summary.path("hasActiveContract").asBoolean());
        assertTrue(summary.path("scheduledStartDate").isNull());
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «LocalDate.now», «ZoneId.of», «room.setStatus». T00967 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test
    void legacyOccupiedRoomShowsMissingContractFlagAndSupportsExternalSupplementAndVacancyHistory() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);
        var today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        // Simulate legacy occupied room without contract
        room.setStatus("OCCUPIED");
        room.setLeaseStartDate(today.minusMonths(2));
        room.setLeaseEndDate(today.plusMonths(4));
        rooms.saveAndFlush(room);

        var listBefore = callJson(f.token(), "GET", "/api/host/rooms?propertyId=" + f.property().getPropertyId(), null);
        assertEquals(200, listBefore.statusCode());
        var roomBefore = json.readTree(listBefore.body()).path("data").path("rooms").get(0);
        assertTrue(roomBefore.path("missingContract").asBoolean());
        assertFalse(roomBefore.path("hasActiveContract").asBoolean());

        // Supplement with external contract
        var supRes = postExternalMultipart(f.token(), room.getRoomId(),
                externalDetails(room.getRoomId(), today.minusMonths(2), today.plusMonths(4)),
                List.of(tinyPng()));
        assertEquals(200, supRes.statusCode(), supRes.body());
        var supData = json.readTree(supRes.body()).path("data");
        assertFalse(supData.path("room").path("missingContract").asBoolean());
        assertTrue(supData.path("room").path("hasActiveContract").asBoolean());

        // Return room to VACANT -> contract preserved in CLOSED history
        var vacate = callJson(f.token(), "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", f.property().getPropertyId(),
                "roomIds", List.of(room.getRoomId()),
                "status", "VACANT",
                "handovers", List.of(Map.of("roomId",room.getRoomId(),"previousElectricityReading",0,"previousWaterReading",0,"finalElectricityReading",300,"finalWaterReading",50))
        ));
        assertEquals(200, vacate.statusCode(), vacate.body());
        var history = callJson(f.token(), "GET", "/api/host/rental-contracts/rooms/" + room.getRoomId(), null);
        assertEquals(1, json.readTree(history.body()).path("data").size());
        assertEquals("CLOSED", json.readTree(history.body()).path("data").get(0).path("status").asText());
        assertEquals("EXTERNAL_UPLOADED", json.readTree(history.body()).path("data").get(0).path("sourceType").asText());
    }

    /* Thao tác chính đi qua «ExternalContractOcrParser.parse», «assertEquals», «parsed.fields», «parsed.detectedRoomNumber», «assertTrue». T00968 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void ocrParserExtractsVietnameseFieldsDetectsRoomMismatchAndNeverFabricatesMissingData() {
        String transcript = """
                Số hợp đồng: HD-2026/202
                Hôm nay ngày 15 tháng 11 năm 2026; tại địa chỉ: Thạch Hòa, Hòa Lạc
                BÊN A (BÊN CHO THUÊ):
                Ông/bà: Trần Văn Chủ
                CMND/CCCD số: 001080012345
                Số điện thoại: 0901234567
                BÊN B (BÊN THUÊ):
                Ông/bà: Lê Thị Khách
                Số CMND/CCCD: 001204056789
                Số điện thoại: 0987654321
                Bên A đồng ý cho bên B thuê Phòng 202
                Giá thuê: 3.500.000 đ/tháng
                Tiền đặt cọc: 3.500.000 đ
                Chu kỳ: 3 tháng/lần, thanh toán vào ngày 05 hằng tháng
                Tiền điện: 3.800 đ/kWh
                Hợp đồng có giá trị kể từ 01/12/2026 đến 01/12/2027.
                """;
        var parsed = ExternalContractOcrParser.parse(transcript, "101", "Nhà trọ NestHub", "Thạch Hòa");
        assertEquals("HD-2026/202", parsed.fields().get("contractNumber"));
        assertEquals("2026-11-15", parsed.fields().get("contractDate"));
        assertEquals("Trần Văn Chủ", parsed.fields().get("landlordName"));
        assertEquals("Lê Thị Khách", parsed.fields().get("tenantName"));
        assertEquals("0987654321", parsed.fields().get("tenantPhone"));
        assertEquals("001204056789", parsed.fields().get("tenantIdentity"));
        assertEquals("2026-12-01", parsed.fields().get("startDate"));
        assertEquals("2027-12-01", parsed.fields().get("endDate"));
        assertEquals("3500000", parsed.fields().get("rent"));
        assertEquals("3500000", parsed.fields().get("deposit"));
        assertEquals("3800", parsed.fields().get("electricityPrice"));
        assertEquals("5", parsed.fields().get("paymentDay"));
        assertEquals("3 tháng/lần", parsed.fields().get("paymentCycle"));
        assertEquals("202", parsed.detectedRoomNumber());
        assertTrue(parsed.warnings().stream().anyMatch(w -> w.contains("202") && w.contains("101")));

        // Dotted-line form artifacts, spaced CCCD, multi-phone, and birth/issued dates must still extract cleanly
        String dottedTranscript = """
                BÊN A (BÊN CHO THUÊ):
                Ông/bà: ...Nguyễn Văn Chủ...
                Điện thoại: 0901.234.567
                BÊN B (BÊN THUÊ):
                Ông/bà: ....Đào Duy Ninh....   Sinh ngày: 15/08/2003
                Số CCCD: ...036 204 001 234...   Cấp ngày: 10/05/2021   tại: Cục CSQLHC về TTXH
                Nơi đăng ký HKTT: ....Xã Thạch Hòa, Huyện Thạch Thất, Hà Nội……
                Số điện thoại: ....0987.654.321 / 0912.345.678....
                ĐIỀU 1: NỘI DUNG HỢP ĐỒNG
                Giá thuê: 2.200.000 đ/tháng
                """;
        var dottedParsed = ExternalContractOcrParser.parse(dottedTranscript, "P.101", "Nhà trọ An Khang", "Thạch Hòa");
        assertEquals("Đào Duy Ninh", dottedParsed.fields().get("tenantName"));
        assertEquals("2003-08-15", dottedParsed.fields().get("tenantBirthDate"));
        assertEquals("036204001234", dottedParsed.fields().get("tenantIdentity"));
        assertEquals("2021-05-10", dottedParsed.fields().get("tenantIdentityDate"));
        assertEquals("Cục CSQLHC về TTXH", dottedParsed.fields().get("tenantIdentityPlace"));
        assertEquals("Xã Thạch Hòa, Huyện Thạch Thất, Hà Nội", dottedParsed.fields().get("tenantAddress"));
        assertEquals("0987654321", dottedParsed.fields().get("tenantPhone"));

        // Blank/unreadable OCR must never fabricate values
        var empty = ExternalContractOcrParser.parse("", "101", "Nhà trọ", "Hòa Lạc");
        assertTrue(empty.fields().isEmpty());
        assertTrue(empty.lowConfidenceFields().contains("tenantName"));
        assertTrue(empty.lowConfidenceFields().contains("rent"));
    }

    /* Thao tác chính đi qua «fixture», «f.rooms», «doc.addPage», «cs.beginText», «cs.setFont». T00969 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void vlmScanEndpointEnforcesConsentOwnershipAndExtractsPdfTextFallback() throws Exception {
        var f = fixture();
        var room = f.rooms().get(0);

        // Build a 1-page PDF with ASCII contract fields for fallback test (no Gemini key in test env)
        byte[] samplePdf;
        try (var doc = new org.apache.pdfbox.pdmodel.PDDocument();
             var out = new ByteArrayOutputStream()) {
            var page = new org.apache.pdfbox.pdmodel.PDPage();
            doc.addPage(page);
            try (var cs = new org.apache.pdfbox.pdmodel.PDPageContentStream(doc, page)) {
                cs.beginText();
                cs.setFont(new org.apache.pdfbox.pdmodel.font.PDType1Font(
                        org.apache.pdfbox.pdmodel.font.Standard14Fonts.FontName.HELVETICA), 12);
                cs.newLineAtOffset(50, 700);
                cs.showText("So hop dong: HD-VLM-101");
                cs.newLineAtOffset(0, -20);
                cs.showText("Gia thue: 3.500.000 d/thang");
                cs.newLineAtOffset(0, -20);
                cs.showText("Tien dat coc: 3.500.000 d");
                cs.endText();
            }
            doc.save(out);
            samplePdf = out.toByteArray();
        }

        // Missing consent -> 400
        String boundary = "----NestHubVlm" + UUID.randomUUID().toString().replace("-", "");
        var badOut = new ByteArrayOutputStream();
        badOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"roomId\"\r\n\r\n" + room.getRoomId() + "\r\n").getBytes(StandardCharsets.UTF_8));
        badOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"consent\"\r\n\r\nfalse\r\n").getBytes(StandardCharsets.UTF_8));
        badOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files\"; filename=\"hd.pdf\"\r\nContent-Type: application/pdf\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        badOut.write(samplePdf);
        badOut.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        var noConsentReq = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/host/rental-contracts/scan/vlm"))
                .header("Authorization", "Bearer " + f.token())
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(badOut.toByteArray())).build();
        assertEquals(400, http.send(noConsentReq, HttpResponse.BodyHandlers.ofString()).statusCode());

        // Valid consent -> 200 with PDF_TEXT_FALLBACK when Gemini key is unconfigured
        var okOut = new ByteArrayOutputStream();
        okOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"roomId\"\r\n\r\n" + room.getRoomId() + "\r\n").getBytes(StandardCharsets.UTF_8));
        okOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"consent\"\r\n\r\ntrue\r\n").getBytes(StandardCharsets.UTF_8));
        okOut.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files\"; filename=\"hd.pdf\"\r\nContent-Type: application/pdf\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        okOut.write(samplePdf);
        okOut.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        var okReq = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/host/rental-contracts/scan/vlm"))
                .header("Authorization", "Bearer " + f.token())
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(okOut.toByteArray())).build();
        var okRes = http.send(okReq, HttpResponse.BodyHandlers.ofString());
        assertEquals(200, okRes.statusCode(), okRes.body());
        var vlmData = json.readTree(okRes.body()).path("data");
        assertEquals(1, vlmData.path("totalPages").asInt());
        assertEquals(1, vlmData.path("pages").size());
        assertTrue(vlmData.path("rawTranscript").asText().contains("HD-VLM-101"));
    }
}
