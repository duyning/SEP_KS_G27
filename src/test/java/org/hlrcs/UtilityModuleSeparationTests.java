package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class UtilityModuleSeparationTests {
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired JwtTokenProvider tokens;
    @Autowired ObjectMapper json;
    @Autowired Environment env;
    final HttpClient http = HttpClient.newHttpClient();

    private User host() {
        return users.save(User.builder()
                .email("utilv2-" + UUID.randomUUID() + "@test.invalid")
                .fullName("Chủ trọ Điện Nước")
                .passwordHash("unused-test-only")
                .role(UserRole.ROOM_HOST)
                .status(UserStatus.ACTIVE)
                .build());
    }

    private HttpResponse<String> call(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    @Test
    void fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle() throws Exception {
        var owner = host();
        var other = host();
        String token = tokens.generateTokenFromUser(owner);
        String otherToken = tokens.generateTokenFromUser(other);

        YearMonth currentMonth = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        String ym = currentMonth.toString();
        LocalDate startOfMonth = currentMonth.atDay(1);

        var prop = properties.save(Property.builder().owner(owner).name("Nhà trọ An Khang").address("Hòa Lạc").status("ACTIVE").build());
        var rt = types.save(RoomType.builder().property(prop).roomType("Studio").price(new BigDecimal("2500000")).build());
        var room101 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startOfMonth).leaseEndDate(startOfMonth.plusMonths(6)).build());

        var lease = new RoomTenancy();
        lease.setRoomId(room101.getRoomId());
        lease.setOwnerId(owner.getUserId());
        lease.setActiveRoomId(room101.getRoomId());
        lease.setStartDate(startOfMonth);
        lease.setEndDate(startOfMonth.plusMonths(6));
        lease.setMonthlyRent(new BigDecimal("2500000"));
        lease.addOccupant("Nguyễn Văn A", "0901111111", startOfMonth, true);
        lease.addOccupant("Trần Thị B", "0902222222", startOfMonth, false);
        lease = tenancies.save(lease);
        String tenancyKey = "t-" + lease.getId();

        // 1. Before configuration: water ledger reports configured = false (no silent default!)
        var waterUnconf = call(token, "GET", "/api/host/utilities/water?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        assertEquals(200, waterUnconf.statusCode(), waterUnconf.body());
        assertFalse(json.readTree(waterUnconf.body()).path("data").path("configured").asBoolean());

        // Cross-owner privacy check -> 404
        assertEquals(404, call(otherToken, "GET", "/api/host/utilities/config?propertyId=" + prop.getPropertyId(), null).statusCode());

        // 2. Configure property utility rates once (Electricity 3500/kWh, Water PER_PERSON 80000/person)
        var cfgRes = call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "electricityUnitPrice", 3500,
                "waterCalculationMethod", "PER_PERSON",
                "waterUnitPrice", 80000,
                "effectiveFromMonth", ym
        ));
        assertEquals(200, cfgRes.statusCode(), cfgRes.body());
        assertEquals("PER_PERSON", json.readTree(cfgRes.body()).path("data").path("activeConfig").path("waterCalculationMethod").asText());

        // 3. Electricity initially shows MISSING_INITIAL (never defaults to 0!)
        var elecBefore = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        assertEquals(200, elecBefore.statusCode());
        assertEquals("MISSING_INITIAL", json.readTree(elecBefore.body()).path("data").path("rows").get(0).path("status").asText());

        // Attempting to save electricity without baseline fails with 400
        var failNoBase = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", false,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "currentReading", 300))
        ));
        assertEquals(400, failNoBase.statusCode());

        // 4. Set initial electricity meter baseline = 100 kWh
        var baseRes = call(token, "POST", "/api/host/utilities/electricity/baseline", Map.of(
                "propertyId", prop.getPropertyId(), "roomId", room101.getRoomId(),
                "kind", "INITIAL", "effectiveDate", startOfMonth.toString(),
                "newMeterStartReading", 100, "reason", "Bàn giao đầu kỳ"
        ));
        assertEquals(200, baseRes.statusCode(), baseRes.body());

        // Decreasing reading (< 100) rejected with 400
        var decRes = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", false,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "currentReading", 90))
        ));
        assertEquals(400, decRes.statusCode());

        // 5. Save electricity draft (300 kWh -> 200 kWh * 3500 = 700,000) -> NOT pulled into billing yet!
        var saveElecDraft = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", false,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "currentReading", 300))
        ));
        assertEquals(200, saveElecDraft.statusCode(), saveElecDraft.body());
        var draftRow = json.readTree(saveElecDraft.body()).path("data").path("rows").get(0);
        assertEquals("SAVED", draftRow.path("status").asText());
        assertEquals("700000", draftRow.path("amount").asText());
        long rev1 = draftRow.path("revision").asLong();

        // Draft electricity must NOT appear as billable utilities in billing yet
        var billBeforeFin = call(token, "GET", "/api/host/room-billing?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        assertTrue(json.readTree(billBeforeFin.body()).path("data").path("candidates").get(0).path("utilities").isNull());

        // 6. Finalize electricity independently -> Water remains UNRECORDED!
        var finElec = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", true,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "revision", rev1, "currentReading", 300))
        ));
        assertEquals(200, finElec.statusCode(), finElec.body());
        var finElecRow = json.readTree(finElec.body()).path("data").path("rows").get(0);
        assertEquals("FINALIZED", finElecRow.path("status").asText());
        long rev2 = finElecRow.path("revision").asLong();

        // Cannot edit finalized electricity directly (409)
        var editFinalized = call(token, "POST", "/api/host/utilities/electricity/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", false,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "revision", rev2, "currentReading", 310))
        ));
        assertEquals(409, editFinalized.statusCode());

        // Water ledger still shows UNRECORDED with 2 occupants automatically = 160,000!
        var waterLedger = call(token, "GET", "/api/host/utilities/water?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        assertEquals(200, waterLedger.statusCode(), waterLedger.body());
        var waterRow = json.readTree(waterLedger.body()).path("data").path("rows").get(0);
        assertEquals("UNRECORDED", waterRow.path("status").asText());
        assertEquals(2, waterRow.path("occupantCount").asInt());
        assertEquals("160000", waterRow.path("amount").asText());

        // 7. Billing issues RENT_AND_SERVICE independently while Water is still unfinalized!
        var period = Map.of("propertyId", prop.getPropertyId(), "roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "month", ym);
        assertEquals(200, call(token, "PUT", "/api/host/room-billing/schedule",
                Map.of("period", period, "cycleMonths", 1, "dueDay", 5, "firstDueDate", startOfMonth.toString())).statusCode());

        var mainDraft = call(token, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", period, "kind", "MAIN", "invoiceType", "RENT_AND_SERVICE", "dueDate", startOfMonth.plusDays(4).toString(),
                "rentAmount", 2500000, "includeUtilities", false, "charges", List.of()
        ));
        assertEquals(200, mainDraft.statusCode(), mainDraft.body());
        var mainData = json.readTree(mainDraft.body()).path("data");
        assertEquals("0", mainData.path("electricityAmount").asText());
        assertEquals("0", mainData.path("waterAmount").asText());
        assertEquals("2500000", mainData.path("totalAmount").asText());
        assertEquals(200, call(token, "POST", "/api/host/room-billing/" + mainData.path("id").asLong() + "/issue",
                Map.of("revision", mainData.path("revision").asLong())).statusCode());

        // 8. Now finalize Water independently (2 occupants * 80,000 = 160,000)
        var finWater = call(token, "POST", "/api/host/utilities/water/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", true,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "revision", rev2))
        ));
        assertEquals(200, finWater.statusCode(), finWater.body());
        assertEquals("FINALIZED", json.readTree(finWater.body()).path("data").path("rows").get(0).path("status").asText());
        assertEquals("160000", json.readTree(finWater.body()).path("data").path("rows").get(0).path("amount").asText());

        // 9. Separate UTILITIES invoice picks up finalized Electricity (700,000) + Water (160,000) = 860,000!
        var supDraft = call(token, "PUT", "/api/host/room-billing/draft", Map.of(
                "period", period, "kind", "UTILITIES", "invoiceType", "UTILITIES", "dueDate", startOfMonth.plusDays(10).toString(),
                "rentAmount", 0, "includeUtilities", true, "charges", List.of()
        ));
        assertEquals(200, supDraft.statusCode(), supDraft.body());
        var supData = json.readTree(supDraft.body()).path("data");
        assertEquals("700000", supData.path("electricityAmount").asText());
        assertEquals("160000", supData.path("waterAmount").asText());
        assertEquals("860000", supData.path("totalAmount").asText());

        // 10. Updating config later NEVER alters finalized historical readings
        var nextMonth = currentMonth.plusMonths(1).toString();
        assertEquals(200, call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "electricityUnitPrice", 4000,
                "waterCalculationMethod", "FIXED_PER_ROOM",
                "waterUnitPrice", 100000,
                "effectiveFromMonth", nextMonth
        )).statusCode());
        var elecCheckAgain = call(token, "GET", "/api/host/utilities/electricity?propertyId=" + prop.getPropertyId() + "&month=" + ym, null);
        assertEquals("700000", json.readTree(elecCheckAgain.body()).path("data").path("rows").get(0).path("amount").asText());
        assertEquals("3500", json.readTree(elecCheckAgain.body()).path("data").path("rows").get(0).path("unitPrice").asText());
    }

    @Test
    void independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters() throws Exception {
        var owner = host();
        String token = tokens.generateTokenFromUser(owner);
        YearMonth currentMonth = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        String ym = currentMonth.toString();
        LocalDate startOfMonth = currentMonth.atDay(1);

        var prop = properties.save(Property.builder().owner(owner).name("Nhà trọ Minh Tâm").address("Hòa Lạc").status("ACTIVE").build());
        var rt = types.save(RoomType.builder().property(prop).roomType("Deluxe").price(new BigDecimal("3000000")).build());
        var room101 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("101").floor("Tầng 1").status("OCCUPIED")
                .leaseStartDate(startOfMonth).leaseEndDate(startOfMonth.plusMonths(6)).build());

        var lease = new RoomTenancy();
        lease.setRoomId(room101.getRoomId());
        lease.setOwnerId(owner.getUserId());
        lease.setActiveRoomId(room101.getRoomId());
        lease.setStartDate(startOfMonth);
        lease.setEndDate(startOfMonth.plusMonths(6));
        lease.setMonthlyRent(new BigDecimal("3000000"));
        lease.addOccupant("Lê Minh", "0903333333", startOfMonth, true);
        lease = tenancies.save(lease);
        String tenancyKey = "t-" + lease.getId();

        // 1. Save electricity-only settings (3,000 đ/kWh)
        var elecOnlyRes = call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "electricityUnitPrice", 3000,
                "effectiveFromMonth", ym
        ));
        assertEquals(200, elecOnlyRes.statusCode(), elecOnlyRes.body());
        assertEquals("3000", json.readTree(elecOnlyRes.body()).path("data").path("activeConfig").path("electricityUnitPrice").asText());

        // 2. Save water-only settings (METER_BASED, 30,000 đ/m³, minimum 5 m³) -> electricity price must be preserved!
        var waterOnlyRes = call(token, "PUT", "/api/host/utilities/config", Map.of(
                "propertyId", prop.getPropertyId(),
                "waterCalculationMethod", "METER_BASED",
                "waterUnitPrice", 30000,
                "waterMinimumCubicMeters", 5,
                "effectiveFromMonth", ym
        ));
        assertEquals(200, waterOnlyRes.statusCode(), waterOnlyRes.body());
        var activeCfg = json.readTree(waterOnlyRes.body()).path("data").path("activeConfig");
        assertEquals("3000", activeCfg.path("electricityUnitPrice").asText());
        assertEquals("METER_BASED", activeCfg.path("waterCalculationMethod").asText());
        assertEquals("30000", activeCfg.path("waterUnitPrice").asText());
        assertEquals(0, new BigDecimal("5").compareTo(new BigDecimal(activeCfg.path("waterMinimumCubicMeters").asText())));

        // 3. Set water meter initial baseline = 15 m³, record 17 m³ (actual 2 m³ < minimum 5 m³ -> charged 5 * 30,000 = 150,000)
        assertEquals(200, call(token, "POST", "/api/host/utilities/water/baseline", Map.of(
                "propertyId", prop.getPropertyId(), "roomId", room101.getRoomId(),
                "kind", "INITIAL", "effectiveDate", startOfMonth.toString(),
                "newMeterStartReading", 15, "reason", "Chỉ số ban đầu"
        )).statusCode());

        var saveWaterRes = call(token, "POST", "/api/host/utilities/water/save", Map.of(
                "propertyId", prop.getPropertyId(), "month", ym, "finalizePeriod", false,
                "entries", List.of(Map.of("roomId", room101.getRoomId(), "tenancyKey", tenancyKey, "currentReading", 17))
        ));
        assertEquals(200, saveWaterRes.statusCode(), saveWaterRes.body());
        var waterData = json.readTree(saveWaterRes.body()).path("data");
        assertEquals(0, new BigDecimal("5").compareTo(new BigDecimal(waterData.path("waterMinimumCubicMeters").asText())));
        var row = waterData.path("rows").get(0);
        assertEquals(0, new BigDecimal("2").compareTo(new BigDecimal(row.path("consumption").asText())));
        assertEquals("150000", row.path("amount").asText());
    }
}
