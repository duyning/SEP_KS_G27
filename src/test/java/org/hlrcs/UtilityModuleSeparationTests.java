/*
 * Module Điện, nước và phí dịch vụ · Kiểm thử.
 * Bao phủ các hành vi của điện nước qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java», «JwtTokenProvider.java».
 * Điểm đọc đầu tiên gồm «UtilityModuleSeparationTests», «host», «call», «electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings», «waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts», «fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle», «independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters».
 * UtilityModuleSeparationTests.java · F01940 · docs/modules/M01.md. Bảng liên quan gồm users, properties, room_types, rooms.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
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
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của điện nước. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"app.maps.vietmap.enabled=false"})
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class UtilityModuleSeparationTests {
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RentalContractRepository contracts;
    @Autowired JwtTokenProvider tokens;
    @Autowired ObjectMapper json;
    @Autowired Environment env;
    final HttpClient http = HttpClient.newHttpClient();

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Trả về «User».
     * Điểm gọi trong mã gồm «UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings», «UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts», «UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle».
     * H10117 · users.
     */
    private User host() {
        return users.save(User.builder()
                .email("utilv2-" + UUID.randomUUID() + "@test.invalid")
                .fullName("Chủ trọ Điện Nước")
                .passwordHash("unused-test-only")
                .role(UserRole.ROOM_HOST)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «req.header», «http.send».
     * Đầu vào gồm «token» (String), «method» (String), «path» (String), «body» · nội dung gửi (Object).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings», «UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts», «UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle».
     */
    private HttpResponse<String> call(String token, String method, String path, Object body) throws Exception {
        var req = HttpRequest.newBuilder(URI.create("http://localhost:" + env.getProperty("local.server.port") + path));
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.header("Content-Type", "application/json");
        return http.send(
                req.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    /* Thao tác chính đi qua «host», «tokens.generateTokenFromUser», «YearMonth.now», «ZoneId.of», «month.atDay». H10119 · properties, room_types, rooms. T01137 đối chiếu qua assertEquals, assertTrue, checkout.statusCode. */
    @Test
    void electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings() throws Exception {
        var owner = host();
        String token = tokens.generateTokenFromUser(owner);
        YearMonth month = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        LocalDate start = month.atDay(1);
        LocalDate end = start.plusMonths(6);
        var property = properties.save(Property.builder().owner(owner).name("Nhà trọ tính điện theo hợp đồng").status("ACTIVE").build());
        var type = types.save(RoomType.builder().property(property).roomType("Studio").price(new BigDecimal("2400000")).build());
        var entries = new ArrayList<Map<String, Object>>();
        for (int i = 0; i < 3; i++) {
            var room = rooms.save(Room.builder().property(property).roomType(type).roomNumber(String.valueOf(201 + i))
                    .floor("2").status("OCCUPIED").leaseStartDate(start).leaseEndDate(end).build());
            int handover = 100 + i * 100;
            var details = new HashMap<String, Object>();
            details.put("reviewed", true);
            details.put("initialElectricityReading", handover);
            if (i < 2) details.put("electricityPrice", 3500 + i * 700);
            var contract = new RentalContract();
            contract.setRoomId(room.getRoomId());
            contract.setOwnerId(owner.getUserId());
            contract.setStatus("ACTIVE");
            contract.setPropertyName(property.getName());
            contract.setRoomNumber(room.getRoomNumber());
            contract.setStartDate(start);
            contract.setEndDate(end);
            contract.setDetailsJson(json.writeValueAsString(details));
            if (i != 1) contract.setInitialElectricityReading(BigDecimal.valueOf(handover));
            contract = contracts.save(contract);

            var lease = new RoomTenancy();
            lease.setRoomId(room.getRoomId());
            lease.setOwnerId(owner.getUserId());
            lease.setActiveRoomId(room.getRoomId());
            lease.setContractId(contract.getId());
            lease.setStartDate(start);
            lease.setEndDate(end);
            lease.addOccupant("Người thuê", "0901111111", start, true);
            lease = tenancies.save(lease);
            entries.add(Map.of("roomId", room.getRoomId(), "tenancyKey", "t-" + lease.getId(), "currentReading", handover + 10));
        }

        String ledgerUrl = "/api/host/utilities/electricity?propertyId=" + property.getPropertyId() + "&month=" + month;
        var ledger = call(token, "GET", ledgerUrl, null);
        assertEquals(200, ledger.statusCode(), ledger.body());
        var data = json.readTree(ledger.body()).path("data");
        assertTrue(data.path("configured").asBoolean());
        assertTrue(data.path("electricityUnitPrice").isNull());
        var rows = data.path("rows");
        assertEquals("CONTRACT_HANDOVER", rows.get(0).path("previousSource").asText());
        assertEquals(100, rows.get(0).path("previousReading").asInt());
        assertEquals(3500, rows.get(0).path("unitPrice").asInt());
        assertEquals("CONTRACT_HANDOVER", rows.get(1).path("previousSource").asText());
        assertEquals(200, rows.get(1).path("previousReading").asInt());
        assertEquals(4200, rows.get(1).path("unitPrice").asInt());
        assertEquals("ISSUE", rows.get(2).path("status").asText());

        String saveUrl = "/api/host/utilities/electricity/save";
        var rejected = call(token, "POST", saveUrl, Map.of("propertyId", property.getPropertyId(),
                "month", month.toString(), "finalizePeriod", true, "entries", List.of(entries.get(2))));
        assertEquals(400, rejected.statusCode(), rejected.body());
        var saved = call(token, "POST", saveUrl, Map.of("propertyId", property.getPropertyId(),
                "month", month.toString(), "finalizePeriod", true, "entries", List.of(entries.get(0))));
        assertEquals(200, saved.statusCode(), saved.body());
        assertEquals("35000", json.readTree(saved.body()).path("data").path("rows").get(0).path("amount").asText());

        var settings = call(token, "PUT", "/api/host/utilities/config", Map.of("propertyId", property.getPropertyId(),
                "effectiveFromMonth", month.toString(), "electricityUnitPrice", 5000));
        assertEquals(200, settings.statusCode(), settings.body());
        var checkout = call(token, "POST", "/api/host/rooms/" + entries.get(1).get("roomId") + "/tenancies/"
                + entries.get(1).get("tenancyKey") + "/close",
                Map.of("date", LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString(), "finalElectricityReading", 210));
        assertEquals(200, checkout.statusCode(), checkout.body());

        var after = call(token, "GET", ledgerUrl, null);
        assertEquals(200, after.statusCode(), after.body());
        var finalRows = json.readTree(after.body()).path("data").path("rows");
        assertEquals("FINALIZED", finalRows.get(0).path("pricingSource").asText());
        assertEquals("35000", finalRows.get(0).path("amount").asText());
        assertEquals("FINALIZED", finalRows.get(1).path("status").asText());
        assertEquals("42000", finalRows.get(1).path("amount").asText());
        assertEquals("LEGACY_PROPERTY", finalRows.get(2).path("pricingSource").asText());
        assertEquals(5000, finalRows.get(2).path("unitPrice").asInt());
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts(boolean partial) throws Exception {
        var owner = host();
        String token = tokens.generateTokenFromUser(owner);
        var current = YearMonth.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var month = partial ? YearMonth.of(2026, 11) : current;
        var start = month.atDay(partial ? 15 : 1);
        var end = partial ? month.atDay(26) : start.plusMonths(6);
        var property = properties.save(Property.builder().owner(owner).name("Nhà trọ theo hợp đồng").status("ACTIVE").build());
        var type = types.save(RoomType.builder().property(property).roomType("Studio").price(BigDecimal.valueOf(2400000)).build());
        var units = List.of("m³", "người", "phòng");
        var rates = List.of(12000, 80000, 90000);
        var entries = new ArrayList<Map<String, Object>>();
        RentalContract meterContract = null;
        for (int i = 0; i < units.size(); i++) {
            var room = rooms.save(Room.builder().property(property).roomType(type).roomNumber(String.valueOf(101 + i))
                    .floor("1").status("OCCUPIED").leaseStartDate(start).leaseEndDate(end).build());
            var contract = new RentalContract();
            contract.setRoomId(room.getRoomId());
            contract.setOwnerId(owner.getUserId());
            contract.setStatus("ACTIVE");
            contract.setPropertyName(property.getName());
            contract.setRoomNumber(room.getRoomNumber());
            contract.setStartDate(start);
            contract.setEndDate(end);
            contract.setDetailsJson(json.writeValueAsString(Map.of(
                    "reviewed", true, "waterUnit", units.get(i), "waterPrice", rates.get(i))));
            if (i == 0) contract.setInitialWaterReading(BigDecimal.TEN);
            contract = contracts.save(contract);
            if (i == 0) meterContract = contract;
            var lease = new RoomTenancy();
            lease.setRoomId(room.getRoomId());
            lease.setOwnerId(owner.getUserId());
            lease.setActiveRoomId(room.getRoomId());
            lease.setContractId(contract.getId());
            lease.setStartDate(start);
            lease.setEndDate(end);
            lease.addOccupant("Người thuê", "0901111111", start, true);
            lease.addOccupant("Người ở cùng", "0902222222", start, false);
            lease = tenancies.save(lease);
            var entry = new HashMap<String, Object>();
            entry.put("roomId", room.getRoomId());
            entry.put("tenancyKey", "t-" + lease.getId());
            if (i == 0) entry.put("currentReading", 12);
            entries.add(entry);
        }

        String ledgerUrl = "/api/host/utilities/water?propertyId=" + property.getPropertyId() + "&month=" + month;
        var ledger = call(token, "GET", ledgerUrl, null);
        assertEquals(200, ledger.statusCode(), ledger.body());
        var data = json.readTree(ledger.body()).path("data");
        assertTrue(data.path("configured").asBoolean());
        assertTrue(data.path("calculationMethod").isNull());
        var rows = data.path("rows");
        assertEquals(3, rows.size());
        assertEquals("CONTRACT_HANDOVER", rows.get(0).path("previousSource").asText());
        assertEquals("CONTRACT", rows.get(0).path("pricingSource").asText());
        assertEquals("PER_PERSON", rows.get(1).path("calculationMethod").asText());
        // 12 of 30 rental days. Metered water remains 2 m³ at the full unit price.
        assertEquals(partial ? "64000" : "160000", rows.get(1).path("amount").asText());
        assertEquals(partial ? "36000" : "90000", rows.get(2).path("amount").asText());

        var conflictRate = call(token, "PUT", "/api/host/utilities/config", Map.of("propertyId", property.getPropertyId(),
                "effectiveFromMonth", current.toString(), "waterCalculationMethod", "METER_BASED",
                "waterUnitPrice", 50000, "waterMinimumCubicMeters", 5));
        assertEquals(200, conflictRate.statusCode(), conflictRate.body());
        var saved = call(token, "POST", "/api/host/utilities/water/save", Map.of("propertyId", property.getPropertyId(),
                "month", month.toString(), "finalizePeriod", true, "entries", entries));
        assertEquals(200, saved.statusCode(), saved.body());
        var finalized = json.readTree(saved.body()).path("data").path("rows");
        assertEquals("FINALIZED", finalized.get(0).path("status").asText());
        assertEquals("24000", finalized.get(0).path("amount").asText());
        assertEquals(partial ? "64000" : "160000", finalized.get(1).path("amount").asText());
        assertEquals(partial ? "36000" : "90000", finalized.get(2).path("amount").asText());

        meterContract.setDetailsJson(json.writeValueAsString(Map.of(
                "reviewed", true, "waterUnit", "phòng", "waterPrice", 120000)));
        contracts.save(meterContract);
        var after = json.readTree(call(token, "GET", ledgerUrl, null).body()).path("data").path("rows").get(0);
        assertEquals("METER_BASED", after.path("calculationMethod").asText());
        assertEquals("24000", after.path("amount").asText());
    }

    /* Thao tác chính đi qua «host», «tokens.generateTokenFromUser», «YearMonth.now», «ZoneId.of», «currentMonth.toString». H10121 · properties, room_types, rooms. T01139 đối chiếu qua assertEquals, assertFalse, failNoBase.statusCode. */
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

    /* Thao tác chính đi qua «host», «tokens.generateTokenFromUser», «YearMonth.now», «ZoneId.of», «currentMonth.toString». H10122 · properties, room_types, rooms. T01140 đối chiếu qua assertEquals. */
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
