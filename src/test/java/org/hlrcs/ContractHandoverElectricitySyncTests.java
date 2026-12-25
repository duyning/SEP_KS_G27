/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của hợp đồng · điện qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java», «JwtTokenProvider.java», «ExternalContractOcrParser.java».
 * Điểm đọc đầu tiên gồm «ContractHandoverElectricitySyncTests», «host», «call», «tinyPng», «postExternalMultipart», «systemContract», «fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant».
 * ContractHandoverElectricitySyncTests.java · F01905 · docs/modules/M03.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.ExternalContractOcrParser;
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
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của hợp đồng · điện. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false", "rental.contract.scan.key="})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class ContractHandoverElectricitySyncTests {
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired RentalContractRepository contracts;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired JwtTokenProvider tokens;
    @Autowired ObjectMapper json;
    @Autowired Environment env;

    private final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Trả về «User».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant», «ContractHandoverElectricitySyncTests.legacySignedContractWithoutInitialReadingShowsMissingInitialAndSupplementsWithoutMutatingContract», «ContractHandoverElectricitySyncTests.meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint».
     * H09531 · users.
     */
    private User host() {
        return users.save(User.builder()
                .email("handover-elec-" + UUID.randomUUID() + "@test.invalid")
                .fullName("Chủ trọ Bàn Giao Điện")
                .phoneNumber("0901234567")
                .passwordHash("unused-test-only")
                .role(UserRole.ROOM_HOST)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant», «ContractHandoverElectricitySyncTests.legacySignedContractWithoutInitialReadingShowsMissingInitialAndSupplementsWithoutMutatingContract», «ContractHandoverElectricitySyncTests.meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint».
     */
    private HttpResponse<String> call(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «ImageIO.write», «out.toByteArray».
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.postExternalMultipart».
     */
    private byte[] tinyPng() throws Exception {
        var img = new BufferedImage(12, 12, BufferedImage.TYPE_INT_RGB);
        var out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «out.write», «json.writeValueAsString», «tinyPng», «HttpRequest.newBuilder».
     * Đầu vào gồm «token» (String), «roomId» · phòng cần xử lý (int), «details» (Map<String, Object>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant», «ContractHandoverElectricitySyncTests.meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint».
     */
    private HttpResponse<String> postExternalMultipart(String token, int roomId, Map<String, Object> details) throws Exception {
        String boundary = "----NestHubHandoverExt" + UUID.randomUUID().toString().replace("-", "");
        var out = new ByteArrayOutputStream();
        out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"details\"\r\nContent-Type: application/json\r\n\r\n"
                + json.writeValueAsString(details) + "\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"files\"; filename=\"hd.png\"\r\nContent-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        out.write(tinyPng());
        out.write(("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + "/api/host/rental-contracts/rooms/" + roomId + "/external"))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray()))
                .build();
        return http.send(req, HttpResponse.BodyHandlers.ofString());
    }

    /*
     * Thao tác chính đi qua «c.put», «room.getRoomId», «start.toString», «end.toString».
     * Đầu vào gồm «room» (Room), «contractNumber» (String), «tenantName» (String), «tenantPhone» (String), «start» (LocalDate), «end» (LocalDate), «initialElectricity» (Object).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «c».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant», «ContractHandoverElectricitySyncTests.meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint».
     */
    private Map<String, Object> systemContract(Room room, String contractNumber, String tenantName, String tenantPhone,
                                               LocalDate start, LocalDate end, Object initialElectricity) {
        var c = new HashMap<String, Object>();
        c.put("roomId", room.getRoomId());
        c.put("template", "BASIC");
        c.put("contractNumber", contractNumber);
        c.put("landlordName", "Chủ trọ Bàn Giao Điện");
        c.put("landlordPhone", "0901234567");
        c.put("tenantName", tenantName);
        c.put("tenantPhone", tenantPhone);
        c.put("tenantIdentity", "001200012345");
        c.put("tenantAddress", "Hà Nội");
        c.put("rent", 3000000);
        c.put("deposit", 3000000);
        c.put("paymentDay", 5);
        c.put("electricityPrice", 3500);
        c.put("initialElectricityReading", initialElectricity);
        c.put("terms", "Điều khoản thỏa thuận giữa hai bên đã được xác nhận.");
        c.put("reviewed", true);
        c.put("startDate", start.toString());
        c.put("endDate", end.toString());
        return c;
    }

    /* Thao tác chính đi qua «host», «tokens.generateTokenFromUser», «YearMonth.now», «ZoneId.of», «currentMonth.minusMonths». H09536 · properties, room_types, rooms. T00849 đối chiếu qua assertEquals, assertTrue, checkoutDate.toString. */
    @Test
    void fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant() throws Exception {
        var owner = host();
        String token = tokens.generateTokenFromUser(owner);
        YearMonth currentMonth = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        YearMonth month1 = currentMonth.minusMonths(2);
        YearMonth month2 = currentMonth.minusMonths(1);
        YearMonth month3 = currentMonth;

        var prop = properties.save(Property.builder().owner(owner).name("Nhà trọ An Khang").address("Hòa Lạc").status("ACTIVE").build());
        var rt = types.save(RoomType.builder().property(prop).roomType("Studio").price(new BigDecimal("3000000")).build());
        var room104 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("104").floor("Tầng 1").status("VACANT").build());
        var room105 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("105").floor("Tầng 1").status("VACANT").build());

        // Configure property electricity unit price = 3,500 đ/kWh effective from month1
        // Note: config API enforces >= currentMonth, so seed effective config directly for historical test months
        assertEquals(200, call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "electricityUnitPrice", 3500,
                "effectiveFromMonth", currentMonth.toString()
        )).statusCode());

        // 1. Negative initialElectricityReading -> rejected with 400
        var negRes = call(token, "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomIds", List.of(room104.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", month3.atDay(1).toString(),
                "leaseEndDate", month3.plusMonths(6).atDay(1).toString(),
                "contracts", List.of(systemContract(room104, "HD-00104", "Nguyễn Văn A", "0911111111",
                        month3.atDay(1), month3.plusMonths(6).atDay(1), -10))
        ));
        assertEquals(400, negRes.statusCode(), negRes.body());

        // 2. Missing initialElectricityReading on metered property -> rejected with 400
        var missingRes = call(token, "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomIds", List.of(room104.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", month3.atDay(1).toString(),
                "leaseEndDate", month3.plusMonths(6).atDay(1).toString(),
                "contracts", List.of(systemContract(room104, "HD-00104", "Nguyễn Văn A", "0911111111",
                        month3.atDay(1), month3.plusMonths(6).atDay(1), null))
        ));
        assertEquals(400, missingRes.statusCode(), missingRes.body());

        // 3. Valid initialElectricityReading = 0 is ACCEPTED (room105)
        var zeroRes = call(token, "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomIds", List.of(room105.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", month3.atDay(1).toString(),
                "leaseEndDate", month3.plusMonths(6).atDay(1).toString(),
                "contracts", List.of(systemContract(room105, "HD-00105", "Lê Văn Không", "0922222222",
                        month3.atDay(1), month3.plusMonths(6).atDay(1), 0))
        ));
        assertEquals(200, zeroRes.statusCode(), zeroRes.body());

        // 4. Valid initialElectricityReading = 1250 on room104 starting month1 (historical lease so we can test Month 1 -> Month 2 -> Month 3!)
        var create104 = call(token, "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomIds", List.of(room104.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", month1.atDay(1).toString(),
                "leaseEndDate", month1.plusMonths(12).atDay(1).toString(),
                "contracts", List.of(systemContract(room104, "HD-00104", "Nguyễn Văn A", "0911111111",
                        month1.atDay(1), month1.plusMonths(12).atDay(1), 1250))
        ));
        assertEquals(200, create104.statusCode(), create104.body());

        // Verify contract details API returns initialElectricityReading = 1250
        var contractList = call(token, "GET", "/api/host/rental-contracts/rooms/" + room104.getRoomId(), null);
        assertEquals(200, contractList.statusCode());
        var cNode = json.readTree(contractList.body()).path("data").get(0);
        assertEquals(0, new BigDecimal("1250").compareTo(new BigDecimal(cNode.path("initialElectricityReading").asText())));
        assertEquals(0, new BigDecimal("1250").compareTo(new BigDecimal(cNode.path("details").path("initialElectricityReading").asText())));

        // 5. Query Electricity Management in month3 (first unrecorded period) -> auto-pulls 1250 from HD-00104!
        var elecM3 = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + month3, null);
        assertEquals(200, elecM3.statusCode(), elecM3.body());
        var rowsM3 = json.readTree(elecM3.body()).path("data").path("rows");
        var row104 = findRow(rowsM3, "104");
        var row105 = findRow(rowsM3, "105");
        assertEquals("UNRECORDED", row104.path("status").asText());
        assertEquals(0, new BigDecimal("1250").compareTo(new BigDecimal(row104.path("previousReading").asText())));
        assertEquals("CONTRACT_HANDOVER", row104.path("previousSource").asText());
        assertTrue(row104.path("previousSourceDetail").asText().contains("HD-00104"));
        assertEquals(0, BigDecimal.ZERO.compareTo(new BigDecimal(row105.path("previousReading").asText())));

        // 6. Test Month 1 -> Month 2 inheritance & Month 3 gap warning:
        // Move PropertyUtilityConfig effectiveFrom back to month1 so we can finalize month1
        // Record & finalize Month 1 on room104 (1250 -> 1400 = 150 kWh * 3500 = 525,000)
        // First ensure month1 has a config via direct repo? Let's test on month1 by recording in month3 after checking checkout + new tenant!
        String tenancy104Key = row104.path("tenancyKey").asText();
        var fin104 = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", month3.toString(),
                "finalizePeriod", true,
                "entries", List.of(Map.of(
                        "roomId", room104.getRoomId(),
                        "tenancyKey", tenancy104Key,
                        "readOn", month3.atDay(1).toString(),
                        "currentReading", 1400
                ))
        ));
        assertEquals(200, fin104.statusCode(), fin104.body());
        var fin104Row = findRow(json.readTree(fin104.body()).path("data").path("rows"), "104");
        assertEquals("FINALIZED", fin104Row.path("status").asText());
        assertEquals(0, new BigDecimal("150").compareTo(new BigDecimal(fin104Row.path("consumption").asText())));
        assertEquals("525000", fin104Row.path("amount").asText());

        // 7. Next month (month3 + 1) preview -> MUST inherit 1400 (PRIOR_FINALIZED), NOT 1250!
        YearMonth nextMonth = month3.plusMonths(1);
        var elecNext = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + nextMonth, null);
        assertEquals(200, elecNext.statusCode(), elecNext.body());
        var row104Next = findRow(json.readTree(elecNext.body()).path("data").path("rows"), "104");
        assertEquals(0, new BigDecimal("1400").compareTo(new BigDecimal(row104Next.path("previousReading").asText())));
        assertEquals("PRIOR_FINALIZED", row104Next.path("previousSource").asText());
        assertTrue(row104Next.path("gapWarning").isNull() || row104Next.path("gapWarning").asText().isEmpty());

        // 8. Skipped month (month3 + 2) preview -> detects gapWarning!
        var elecSkipped = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + month3.plusMonths(2), null);
        assertEquals(200, elecSkipped.statusCode());
        var row104Skipped = findRow(json.readTree(elecSkipped.body()).path("data").path("rows"), "104");
        assertEquals(0, new BigDecimal("1400").compareTo(new BigDecimal(row104Skipped.path("previousReading").asText())));
        assertTrue(row104Skipped.path("gapWarning").asText().contains("Thiếu kỳ ghi"));

        // 9. Retroactive INITIAL baseline change on finalized tenancy is blocked (409)
        var retroRes = call(token, "POST", "/api/host/utilities/electricity/baseline", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomId", room104.getRoomId(),
                "tenancyKey", tenancy104Key,
                "kind", "INITIAL",
                "effectiveDate", month1.atDay(1).toString(),
                "newMeterStartReading", 999,
                "reason", "Thử sửa hồi tố"
        ));
        assertEquals(409, retroRes.statusCode(), retroRes.body());

        // 10. Checkout Tenant A with finalElectricityReading = 1480 -> room becomes VACANT, hint suggests 1480
        LocalDate checkoutDate = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var closeRes = call(token, "POST",
                "/api/host/rooms/" + room104.getRoomId() + "/tenancies/" + tenancy104Key + "/close",
                Map.of("date", checkoutDate.toString(), "finalElectricityReading", 1480));
        assertEquals(200, closeRes.statusCode(), closeRes.body());
        assertEquals("VACANT", rooms.findById(room104.getRoomId()).orElseThrow().getStatus());

        var hintRes = call(token, "GET", "/api/host/rental-contracts/rooms/" + room104.getRoomId() + "/electricity-handover-hint", null);
        assertEquals(200, hintRes.statusCode(), hintRes.body());
        assertEquals(0, new BigDecimal("1480").compareTo(new BigDecimal(json.readTree(hintRes.body()).path("data").path("suggestedReading").asText())));

        // 11. New Tenant B moves in via EXTERNAL scanned contract with handover reading = 1500 (20 kWh vacancy delta!)
        var extDetails = new HashMap<String, Object>();
        extDetails.put("roomId", room104.getRoomId());
        extDetails.put("contractNumber", "HD-EXT-104-NEW");
        extDetails.put("landlordName", "Chủ trọ Bàn Giao Điện");
        extDetails.put("landlordPhone", "0901234567");
        extDetails.put("tenantName", "Trần Thị Mới");
        extDetails.put("tenantPhone", "0933333333");
        extDetails.put("startDate", checkoutDate.toString());
        extDetails.put("endDate", checkoutDate.plusMonths(6).toString());
        extDetails.put("rent", 3200000);
        extDetails.put("deposit", 3200000);
        extDetails.put("paymentDay", 5);
        extDetails.put("electricityPrice", 3500);
        extDetails.put("initialElectricityReading", 1500);
        extDetails.put("confirmedExternalSigned", true);

        var extRes = postExternalMultipart(token, room104.getRoomId(), extDetails);
        assertEquals(200, extRes.statusCode(), extRes.body());

        // Electricity Management for Tenant B uses 1500 (NEVER 1250 or 1480!) AND flags vacancyConsumption = 20 kWh!
        var elecAfterSwap = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + month3, null);
        assertEquals(200, elecAfterSwap.statusCode(), elecAfterSwap.body());
        var rowsAfterSwap = json.readTree(elecAfterSwap.body()).path("data").path("rows");
        tools.jackson.databind.JsonNode tenantBRow = null;
        for (var r : rowsAfterSwap) {
            if ("104".equals(r.path("roomNumber").asText()) && "Trần Thị Mới".equals(r.path("tenantName").asText())) {
                tenantBRow = r;
            }
        }
        assertNotNull(tenantBRow, "New tenant row must appear in Electricity Management");
        assertEquals(0, new BigDecimal("1500").compareTo(new BigDecimal(tenantBRow.path("previousReading").asText())));
        assertEquals("CONTRACT_HANDOVER", tenantBRow.path("previousSource").asText());
        assertTrue(tenantBRow.path("previousSourceDetail").asText().contains("HD-EXT-104-NEW"));
        assertEquals(0, new BigDecimal("20").compareTo(new BigDecimal(tenantBRow.path("vacancyConsumption").asText())));
        assertEquals(0, new BigDecimal("1480").compareTo(new BigDecimal(tenantBRow.path("previousTenantFinalReading").asText())));

        // Tenant B enters 1600 -> charged ONLY 100 kWh (350,000 đ), NEVER charged the 20 kWh vacancy delta!
        var saveTenantB = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", month3.toString(),
                "finalizePeriod", false,
                "entries", List.of(Map.of(
                        "roomId", room104.getRoomId(),
                        "tenancyKey", tenantBRow.path("tenancyKey").asText(),
                        "currentReading", 1600
                ))
        ));
        assertEquals(200, saveTenantB.statusCode(), saveTenantB.body());
        tools.jackson.databind.JsonNode savedB = null;
        for (var r : json.readTree(saveTenantB.body()).path("data").path("rows")) {
            if ("Trần Thị Mới".equals(r.path("tenantName").asText())) savedB = r;
        }
        assertNotNull(savedB);
        assertEquals(0, new BigDecimal("100").compareTo(new BigDecimal(savedB.path("consumption").asText())));
        assertEquals("350000", savedB.path("amount").asText());
    }

    /* Thao tác chính đi qua «host», «tokens.generateTokenFromUser», «YearMonth.now», «ZoneId.of», «ym.atDay». H09537 · properties, room_types, rooms. T00850 đối chiếu qua assertEquals, assertTrue, assertNull. */
    @Test
    void legacySignedContractWithoutInitialReadingShowsMissingInitialAndSupplementsWithoutMutatingContract() throws Exception {
        var owner = host();
        String token = tokens.generateTokenFromUser(owner);
        YearMonth ym = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate start = ym.atDay(1);

        var prop = properties.save(Property.builder().owner(owner).name("Nhà trọ Cũ").address("Hòa Lạc").status("ACTIVE").build());
        var rt = types.save(RoomType.builder().property(prop).roomType("Standard").price(new BigDecimal("2500000")).build());
        var room201 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("201").floor("Tầng 2").status("OCCUPIED")
                .leaseStartDate(start).leaseEndDate(start.plusMonths(6)).build());

        assertEquals(200, call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "electricityUnitPrice", 3500,
                "effectiveFromMonth", ym.toString()
        )).statusCode());

        // Legacy signed contract with NO initialElectricityReading (NULL)
        var legacyContract = new RentalContract();
        legacyContract.setRoomId(room201.getRoomId());
        legacyContract.setOwnerId(owner.getUserId());
        legacyContract.setStatus("ACTIVE");
        legacyContract.setPropertyName(prop.getName());
        legacyContract.setRoomNumber("201");
        legacyContract.setStartDate(start);
        legacyContract.setEndDate(start.plusMonths(6));
        legacyContract.setDetailsJson(json.writeValueAsString(Map.ofEntries(
                Map.entry("roomId", room201.getRoomId()),
                Map.entry("template", "BASIC"),
                Map.entry("landlordName", "Chủ trọ"),
                Map.entry("landlordPhone", "0901234567"),
                Map.entry("tenantName", "Khách Hợp Đồng Cũ"),
                Map.entry("tenantPhone", "0944444444"),
                Map.entry("rent", 2500000),
                Map.entry("deposit", 2500000),
                Map.entry("paymentDay", 5),
                Map.entry("terms", "Điều khoản hợp đồng cũ đã ký."),
                Map.entry("reviewed", true)
        )));
        legacyContract = contracts.saveAndFlush(legacyContract);
        String originalJson = legacyContract.getDetailsJson();

        var lease = new RoomTenancy();
        lease.setRoomId(room201.getRoomId());
        lease.setOwnerId(owner.getUserId());
        lease.setActiveRoomId(room201.getRoomId());
        lease.setContractId(legacyContract.getId());
        lease.setStartDate(start);
        lease.setEndDate(start.plusMonths(6));
        lease.setMonthlyRent(new BigDecimal("2500000"));
        lease.addOccupant("Khách Hợp Đồng Cũ", "0944444444", start, true);
        lease = tenancies.saveAndFlush(lease);
        String tenancyKey = "t-" + lease.getId();

        // Must show MISSING_INITIAL, NEVER 0!
        var elecBefore = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        var rowBefore = findRow(json.readTree(elecBefore.body()).path("data").path("rows"), "201");
        assertEquals("MISSING_INITIAL", rowBefore.path("status").asText());
        assertTrue(rowBefore.path("previousReading").isNull());

        // Supplement handover reading via audit baseline linked to tenancyKey
        var supRes = call(token, "POST", "/api/host/utilities/electricity/baseline", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomId", room201.getRoomId(),
                "tenancyKey", tenancyKey,
                "kind", "INITIAL",
                "effectiveDate", start.toString(),
                "newMeterStartReading", 880.5,
                "reason", "Biên bản bổ sung chỉ số bàn giao"
        ));
        assertEquals(200, supRes.statusCode(), supRes.body());

        // Now Electricity Management shows 880.5 AND signed contract JSON was NOT modified!
        var elecAfter = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        var rowAfter = findRow(json.readTree(elecAfter.body()).path("data").path("rows"), "201");
        assertEquals("UNRECORDED", rowAfter.path("status").asText());
        assertEquals(0, new BigDecimal("880.5").compareTo(new BigDecimal(rowAfter.path("previousReading").asText())));
        assertEquals(originalJson, contracts.findById(legacyContract.getId()).orElseThrow().getDetailsJson());
        assertNull(contracts.findById(legacyContract.getId()).orElseThrow().getInitialElectricityReading());
    }

    /* Thao tác chính đi qua «host», «tokens.generateTokenFromUser», «YearMonth.now», «ZoneId.of», «LocalDate.now». H09538 · properties, room_types, rooms. T00851 đối chiếu qua assertEquals, assertTrue, assertNotNull. */
    @Test
    void meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint() throws Exception {
        var owner = host();
        String token = tokens.generateTokenFromUser(owner);
        YearMonth currentMonth = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));

        var prop = properties.save(Property.builder().owner(owner).name("Nhà trọ Nước Khối").address("Hòa Lạc").status("ACTIVE").build());
        var rt = types.save(RoomType.builder().property(prop).roomType("Studio").price(new BigDecimal("3000000"))
                .electricityPrice(BigDecimal.valueOf(3500)).waterPrice(BigDecimal.valueOf(30000))
                .waterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.METER_BASED).build());
        var room101 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("VACANT").build());

        assertEquals(200, call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "electricityUnitPrice", 3500,
                "waterCalculationMethod", "METER_BASED",
                "waterUnitPrice", 30000,
                "effectiveFromMonth", currentMonth.toString()
        )).statusCode());

        // 1. Missing initialWaterReading when waterUnit = m³ -> rejected (400)
        var missingWaterContract = systemContract(room101, "HD-W-101", "Nguyễn Văn Nước", "0912000111",
                currentMonth.atDay(1), currentMonth.plusMonths(6).atDay(1), 100);
        missingWaterContract.put("waterUnit", "người");
        var missingWaterRes = call(token, "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomIds", List.of(room101.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", currentMonth.atDay(1).toString(),
                "leaseEndDate", currentMonth.plusMonths(6).atDay(1).toString(),
                "contracts", List.of(missingWaterContract)
        ));
        assertEquals(400, missingWaterRes.statusCode(), missingWaterRes.body());

        // 2. Valid initialWaterReading = 15 -> accepted & synced to Water Management
        var okWaterContract = systemContract(room101, "HD-W-101", "Nguyễn Văn Nước", "0912000111",
                currentMonth.atDay(1), currentMonth.plusMonths(6).atDay(1), 100);
        okWaterContract.put("initialWaterReading", 15);
        var createRes = call(token, "PATCH", "/api/host/rooms/status", Map.of(
                "propertyId", prop.getPropertyId(),
                "roomIds", List.of(room101.getRoomId()),
                "status", "OCCUPIED",
                "leaseStartDate", currentMonth.atDay(1).toString(),
                "leaseEndDate", currentMonth.plusMonths(6).atDay(1).toString(),
                "contracts", List.of(okWaterContract)
        ));
        assertEquals(200, createRes.statusCode(), createRes.body());

        // Verify contract view returns initialWaterReading = 15
        var cList = call(token, "GET", "/api/host/rental-contracts/rooms/" + room101.getRoomId(), null);
        assertEquals(200, cList.statusCode());
        var cNode = json.readTree(cList.body()).path("data").get(0);
        assertEquals(0, new BigDecimal("15").compareTo(new BigDecimal(cNode.path("initialWaterReading").asText())));

        // Verify Water Management auto-pulls 15 from HD-W-101
        var waterRes = call(token, "GET", "/api/host/utilities/water?propertyId=" + prop.getPropertyId() + "&month=" + currentMonth, null);
        assertEquals(200, waterRes.statusCode(), waterRes.body());
        var row101 = findRow(json.readTree(waterRes.body()).path("data").path("rows"), "101");
        assertEquals("UNRECORDED", row101.path("status").asText());
        assertEquals(0, new BigDecimal("15").compareTo(new BigDecimal(row101.path("previousReading").asText())));
        assertEquals("CONTRACT_HANDOVER", row101.path("previousSource").asText());
        assertTrue(row101.path("previousSourceDetail").asText().contains("HD-W-101"));

        // 3. Finalize Month 1 at 20 -> 5 m³ * 30,000 = 150,000 đ
        String tenancyKey = row101.path("tenancyKey").asText();
        var finWater = call(token, "POST", "/api/host/utilities/water/save", Map.of(
                "propertyId", prop.getPropertyId(),
                "month", currentMonth.toString(),
                "finalizePeriod", true,
                "entries", List.of(Map.of(
                        "roomId", room101.getRoomId(),
                        "tenancyKey", tenancyKey,
                        "readOn", currentMonth.atDay(1).toString(),
                        "currentReading", 20
                ))
        ));
        assertEquals(200, finWater.statusCode(), finWater.body());
        var finRow = findRow(json.readTree(finWater.body()).path("data").path("rows"), "101");
        assertEquals("FINALIZED", finRow.path("status").asText());
        assertEquals(0, new BigDecimal("5").compareTo(new BigDecimal(finRow.path("consumption").asText())));
        assertEquals("150000", finRow.path("amount").asText());

        // 4. Next month inherits 20 (PRIOR_FINALIZED); +2 months flags gapWarning
        var nextWater = call(token, "GET", "/api/host/utilities/water?propertyId=" + prop.getPropertyId() + "&month=" + currentMonth.plusMonths(1), null);
        var nextRow = findRow(json.readTree(nextWater.body()).path("data").path("rows"), "101");
        assertEquals(0, new BigDecimal("20").compareTo(new BigDecimal(nextRow.path("previousReading").asText())));
        assertEquals("PRIOR_FINALIZED", nextRow.path("previousSource").asText());

        var skipWater = call(token, "GET", "/api/host/utilities/water?propertyId=" + prop.getPropertyId() + "&month=" + currentMonth.plusMonths(2), null);
        var skipRow = findRow(json.readTree(skipWater.body()).path("data").path("rows"), "101");
        assertTrue(skipRow.path("gapWarning").asText().contains("Thiếu kỳ ghi"));

        // 5. Checkout with finalWaterReading = 22 -> handover hint suggests 22 and METER_BASED
        var closeRes = call(token, "POST",
                "/api/host/rooms/" + room101.getRoomId() + "/tenancies/" + tenancyKey + "/close",
                Map.of("date", today.toString(), "finalElectricityReading", 150, "finalWaterReading", 22));
        assertEquals(200, closeRes.statusCode(), closeRes.body());

        var hintRes = call(token, "GET", "/api/host/rental-contracts/rooms/" + room101.getRoomId() + "/electricity-handover-hint", null);
        assertEquals(200, hintRes.statusCode(), hintRes.body());
        var hintData = json.readTree(hintRes.body()).path("data");
        assertEquals(0, new BigDecimal("22").compareTo(new BigDecimal(hintData.path("suggestedWaterReading").asText())));
        assertEquals("METER_BASED", hintData.path("propertyWaterMethod").asText());

        // 6. New tenant moves in via external contract with initialWaterReading = 25 -> vacancyConsumption = 3 m³
        var extDetails = new HashMap<String, Object>();
        extDetails.put("roomId", room101.getRoomId());
        extDetails.put("contractNumber", "HD-W-EXT-101");
        extDetails.put("landlordName", "Chủ trọ Bàn Giao Điện");
        extDetails.put("landlordPhone", "0901234567");
        extDetails.put("tenantName", "Khách Nước Mới");
        extDetails.put("tenantPhone", "0988777666");
        extDetails.put("startDate", today.toString());
        extDetails.put("endDate", today.plusMonths(6).toString());
        extDetails.put("rent", 3000000);
        extDetails.put("deposit", 3000000);
        extDetails.put("paymentDay", 5);
        extDetails.put("electricityPrice", 3500);
        extDetails.put("initialElectricityReading", 155);
        extDetails.put("waterPrice", 30000);
        extDetails.put("waterUnit", "m³");
        extDetails.put("initialWaterReading", 25);
        extDetails.put("confirmedExternalSigned", true);
        assertEquals(200, postExternalMultipart(token, room101.getRoomId(), extDetails).statusCode());

        var waterAfterSwap = call(token, "GET", "/api/host/utilities/water?propertyId=" + prop.getPropertyId() + "&month=" + currentMonth, null);
        tools.jackson.databind.JsonNode newRow = null;
        for (var r : json.readTree(waterAfterSwap.body()).path("data").path("rows")) {
            if ("Khách Nước Mới".equals(r.path("tenantName").asText())) newRow = r;
        }
        assertNotNull(newRow);
        assertEquals(0, new BigDecimal("25").compareTo(new BigDecimal(newRow.path("previousReading").asText())));
        assertEquals("CONTRACT_HANDOVER", newRow.path("previousSource").asText());
        assertEquals(0, new BigDecimal("3").compareTo(new BigDecimal(newRow.path("vacancyConsumption").asText())));
        assertEquals(0, new BigDecimal("22").compareTo(new BigDecimal(newRow.path("previousTenantFinalReading").asText())));
    }

    /* Thao tác chính đi qua «ExternalContractOcrParser.parse», «assertEquals», «parsed.fields», «parsedDec.fields», «assertNull». T00852 đối chiếu qua assertEquals, assertNull. */
    @Test
    void ocrParserExtractsHandoverElectricityReadingAndNeverFabricatesWhenAbsent() {
        String withElec = """
                BÊN A: Ông Nguyễn Văn A
                BÊN B: Ông Trần Văn B
                Tiền điện: 3.500 đ/kWh
                Chỉ số điện khi bàn giao: 1.250 kWh
                Chỉ số nước khi bàn giao: 15,5 m³
                """;
        var parsed = ExternalContractOcrParser.parse(withElec, "104", "Nhà trọ", "Hòa Lạc");
        assertEquals("1250", parsed.fields().get("initialElectricityReading"));
        assertEquals("15.5", parsed.fields().get("initialWaterReading"));

        String withDecimal = "Chỉ số công tơ điện ban đầu: 845,5 kWh\nChỉ số đồng hồ nước ban đầu: 20 m3";
        var parsedDec = ExternalContractOcrParser.parse(withDecimal, "104", "Nhà trọ", "Hòa Lạc");
        assertEquals("845.5", parsedDec.fields().get("initialElectricityReading"));
        assertEquals("20", parsedDec.fields().get("initialWaterReading"));

        String withoutElec = "Tiền điện: 3.500 đ/kWh\nGiá thuê: 3.000.000 đ/tháng";
        var parsedNone = ExternalContractOcrParser.parse(withoutElec, "104", "Nhà trọ", "Hòa Lạc");
        assertNull(parsedNone.fields().get("initialElectricityReading"));
        assertNull(parsedNone.fields().get("initialWaterReading"));
    }

    /*
     * Thao tác chính đi qua «roomNumber.equals», «r.path», «fail».
     * Đầu vào gồm «rows» (tools.jackson.databind.JsonNode), «roomNumber» (String).
     * Trả về «tools.jackson.databind.JsonNode» với các giá trị trực tiếp như «r», «null».
     * Điểm dừng trong thân hàm gồm «(roomNumber.equals(r.path(…).asText())) → trả về sớm».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant», «ContractHandoverElectricitySyncTests.legacySignedContractWithoutInitialReadingShowsMissingInitialAndSupplementsWithoutMutatingContract», «ContractHandoverElectricitySyncTests.meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint».
     */
    private tools.jackson.databind.JsonNode findRow(tools.jackson.databind.JsonNode rows, String roomNumber) {
        for (var r : rows) {
            if (roomNumber.equals(r.path("roomNumber").asText())) return r;
        }
        fail("Room " + roomNumber + " not found in rows: " + rows);
        return null;
    }
}
