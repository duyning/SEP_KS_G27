/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của phòng · bảng tính qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «UserRole.java», «UserStatus.java», «RentalContractRepository.java», «RoomSheetConnectionRepository.java», «RoomTenancyRepository.java», «JwtTokenProvider.java», «RoomSheetData.java».
 * Điểm đọc đầu tiên gồm «RoomSheetSyncTests», «setup», «inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets», «uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster», «notifyGoogle».
 * RoomSheetSyncTests.java · F01933 · docs/modules/M05.md. Bảng liên quan gồm properties, room_types, room_sheet_connections, rooms.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.RoomSheetData.Mapping;
import org.hlrcs.service.RoomSheetManagementData.Columns;
import org.hlrcs.service.RoomSheetSyncService;
import org.hlrcs.service.sheets.GoogleSheetClient;
import org.hlrcs.service.sheets.GoogleSheetClient.Cell;
import org.hlrcs.service.sheets.GoogleSheetClient.Channel;
import org.hlrcs.service.sheets.GoogleSheetClient.Tab;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/* Kiểm thử các trường hợp của phòng · bảng tính. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:room-sheet-sync;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "app.room-sheet.worker-delay=PT1H",
        "app.room-sheet.webhook-url=https://nesthub.example/api/integrations/google-drive/room-sheets"
})
@ActiveProfiles("test")
@AutoConfigureMockMvc
class RoomSheetSyncTests {
    private static final Tab TAB = new Tab(7, "Sổ người thuê", 100, 20);
    @Autowired RoomSheetConnectionRepository connections;
    @Autowired RoomSheetSyncService service;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired RoomTenancyRepository tenancies;
    @Autowired RentalContractRepository contracts;
    @Autowired JwtTokenProvider jwt;
    @Autowired ObjectMapper json;
    @Autowired MockMvc mvc;
    @MockitoBean GoogleSheetClient google;

    private final Map<Integer, List<String>> sheet = new HashMap<>();
    private final List<Cell> writes = new ArrayList<>();
    private final String file = "sheet_test_" + UUID.randomUUID();
    private final String spreadsheetUrl = "https://docs.google.com/spreadsheets/d/" + file + "/edit#gid=7";
    private User host;
    private Property property;
    private RoomType type;
    private String base;

    /* Thao tác chính đi qua «host», «properties.save», «Property.builder», «types.save», «RoomType.builder». H09991 · properties, room_types, room_sheet_connections. */
    @BeforeEach
    void setup() {
        host = host();
        property = properties.save(Property.builder().owner(host).name("Nhà trọ thử").status("ACTIVE").build());
        type = types.save(RoomType.builder().property(property).roomType("Studio").price(BigDecimal.valueOf(2_000_000))
                .areaSqm(20f).availabilityConfirmedAt(Instant.now()).build());
        base = "/api/host/room-sheet/" + property.getPropertyId();
        when(google.configured()).thenReturn(true);
        when(google.email()).thenReturn("sheet@example.iam.gserviceaccount.com");
        when(google.tabs(file)).thenAnswer(invocation -> {
            var connection = connections.findById(property.getPropertyId()).orElseThrow();
            return List.of(TAB, new Tab(42, connection.getProofTab(), 100, 20));
        });
        when(google.headers(file, TAB, 1)).thenAnswer(invocation -> {
            var result = new ArrayList<>(Collections.nCopies(20, ""));
            sheet.forEach((column, values) -> result.set(column, values.get(0)));
            return result;
        });
        when(google.columns(eq(file), eq(TAB), eq(1), anySet(), anyBoolean())).thenAnswer(invocation -> {
            Set<Integer> requested = invocation.getArgument(3);
            var result = new HashMap<Integer, List<String>>();
            requested.forEach(column -> result.put(column, List.copyOf(sheet.get(column))));
            return result;
        });
        doAnswer(invocation -> {
            List<Cell> cells = invocation.getArgument(2);
            for (var cell : cells) sheet.get(cell.column()).set(cell.row(), cell.value());
            writes.addAll(cells);
            return null;
        }).when(google).write(eq(file), eq(TAB.id()), anyList());
        when(google.watch(eq(file), anyString(), anyString(), anyString(), any())).thenReturn(new Channel("resource", Instant.now().plusSeconds(10000)));
    }

    /* Thao tác chính đi qua «room», «addTenancy», «values», «prepare», «requestPreview». H09992 · rooms, room_types. T01080 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport() throws Exception {
        var first = room("101", "VACANT");
        var second = room("102", "OCCUPIED");
        var protectedRoom = room("103", "OCCUPIED");
        addTenancy(protectedRoom);
        values(8, "Phòng ở", "Phòng 101", "P.0101", "102", "103", "", "999");
        values(1, "Họ và tên", "Người thử A", "Người thử B", "", "", "Thiếu mã", "");
        values(5, "Ngày đến", "25/08/2025", "26/08/2025", "", "", "", "");
        values(9, "Trạng thái NestHub", "", "", "", "", "", "");
        var mapping = new Mapping(7, 1, 8, null, 1, 5, null, 9, true, "Còn trống", "Đang thuê");
        prepare();
        var preview = requestPreview(mapping);
        assertEquals(3, preview.path("matchedRooms").asInt());
        assertEquals(2, preview.path("importedRooms").asInt());
        assertEquals(1, preview.path("issueCount").asInt());
        assertEquals(1, preview.path("unlinkedGroups").asInt());
        assertEquals(1, preview.path("unlinkedRows").asInt());
        assertFalse(preview.toString().contains("Người thử"));
        assertEquals("VACANT", statusOf(first));
        assertTrue(writes.isEmpty());
        enable(mapping);
        runNext();
        assertEquals("OCCUPIED", statusOf(first));
        assertNull(rooms.findById(first.getRoomId()).orElseThrow().getLeaseEndDate());
        assertEquals("VACANT", statusOf(second));
        assertEquals("OCCUPIED", statusOf(protectedRoom));
        assertNull(types.findById(type.getRoomTypeId()).orElseThrow().getAvailabilityConfirmedAt());
        assertEquals(List.of("Trạng thái NestHub", "Đang thuê", "Đang thuê", "Còn trống", "", "", ""), sheet.get(9));
        assertEquals("Người thử B", sheet.get(1).get(2));
        writes.clear();
        runNext();
        assertTrue(writes.isEmpty());
        markVacant(first);
        runNext();
        assertEquals(List.of(new Cell(1, 9, "Còn trống"), new Cell(2, 9, "Còn trống")), writes);
        writes.clear();
        runNext();
        assertEquals("VACANT", statusOf(first));
        assertTrue(writes.isEmpty(), "unchanged roster and our echo do not undo a NestHub change");

        sheet.get(1).set(1, "Người thử C");
        runNext();
        assertEquals("OCCUPIED", statusOf(first));
        assertEquals("Người thử C", sheet.get(1).get(1));
    }

    /* Thao tác chính đi qua «room», «values», «mvc.perform», «get», «status». H09993 · room_sheet_connections. T01081 đối chiếu qua assertTrue, assertEquals, assertFalse. Thiết lập phụ thuộc qua when. */
    @Test
    void explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped() throws Exception {
        var room = room("201", "VACANT");
        values(0, "Mã phòng", "201");
        values(2, "Trạng thái", "Còn trống");
        var mapping = new Mapping(7, 1, 0, 2, null, null, null, null, false, "Còn trống", "Đang thuê");
        mvc.perform(get(base)).andExpect(status().isUnauthorized());
        mvc.perform(get(base).header("Authorization", token(host()))).andExpect(status().isNotFound());
        prepare();
        when(google.tabs(file)).thenReturn(List.of(TAB));
        mvc.perform(get(base + "/columns").header("Authorization", token(host))).andExpect(status().isConflict());
        when(google.tabs(file)).thenReturn(List.of(TAB, new Tab(42, connection().getProofTab(), 100, 20)));
        enable(mapping);
        runNext();
        assertTrue(writes.isEmpty());
        seedLegacyOccupancy(room);
        var before = connection();
        assertTrue(before.getNextSyncAt().isAfter(Instant.now()));
        notifyGoogle("0".repeat(64));
        assertEquals(before.getNextSyncAt(), connection().getNextSyncAt());
        notifyGoogle(before.getChannelToken());
        assertFalse(connection().getNextSyncAt().isAfter(Instant.now()));
        service.poll(property.getPropertyId());
        assertEquals(List.of(new Cell(1, 2, "Đang thuê")), writes);
        writes.clear();

        // A quick second local edit still exports, even if the first outbound webhook is delayed.
        markVacant(room);
        notifyGoogle(before.getChannelToken());
        service.poll(property.getPropertyId());
        assertEquals(List.of(new Cell(1, 2, "Còn trống")), writes);
        writes.clear();
        notifyGoogle(before.getChannelToken());
        notifyGoogle(before.getChannelToken());
        service.poll(property.getPropertyId());
        assertTrue(writes.isEmpty());
        assertEquals("VACANT", statusOf(room));

        // A moved header must prevent all subsequent writes.
        sheet.get(2).set(0, "Cột khác");
        seedLegacyOccupancy(room);
        runNext();
        assertNotNull(connection().getError());
        assertTrue(writes.isEmpty());
        mvc.perform(delete(base).header("Authorization", token(host))).andExpect(status().isOk());
        assertFalse(connections.existsById(property.getPropertyId()));
    }

    /* Thao tác chính đi qua «room», «values», «prepare», «enable», «runNext». H09994 · room_sheet_connections. T01082 đối chiếu qua assertEquals. */
    @Test @org.springframework.transaction.annotation.Transactional
    void numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets() throws Exception {
        room("numbered-1","VACANT");values(0,"Mã phòng","numbered-1");values(2,"Trạng thái","Còn trống");
        prepare();enable(new Mapping(7,1,0,2,null,null,null,null,false,"Còn trống","Đang thuê"));runNext();
        var source=connection();var now=Instant.now();
        assertEquals(1,connections.wakeNumbered(source.getChannelId(),source.getChannelToken(),"resource",java.math.BigInteger.TWO,now));
        assertEquals(0,connections.wakeNumbered(source.getChannelId(),source.getChannelToken(),"resource",java.math.BigInteger.TWO,now));
        assertEquals(0,connections.wakeNumbered(source.getChannelId(),source.getChannelToken(),"resource",java.math.BigInteger.ONE,now));
        assertEquals(0,connections.wakeNumbered(source.getChannelId(),"0".repeat(64),"resource",java.math.BigInteger.TEN,now));
        assertEquals(1,connections.wakeNumbered(source.getChannelId(),source.getChannelToken(),"resource",java.math.BigInteger.TEN,now));
    }

    /* Thao tác chính đi qua «room», «values», «prepare», «enable», «runNext». T01083 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster() throws Exception {
        var room = room("301", "OCCUPIED");
        values(0, "Phòng", "301");
        values(1, "Họ tên", "");
        values(2, "Trạng thái NestHub", "");
        var mapping = new Mapping(7, 1, 0, null, 1, null, null, 2, false, "Còn trống", "Đang thuê");
        prepare();
        enable(mapping);
        runNext();
        assertEquals("OCCUPIED", statusOf(room));
        assertEquals("Đang thuê", sheet.get(2).get(1));
        assertEquals("", sheet.get(1).get(1));

        // Reconnect with the owner's explicit blank-is-vacant convention.
        mvc.perform(delete(base).header("Authorization", token(host))).andExpect(status().isOk());
        prepare();
        sheet.get(1).set(1, "Người thử A");
        enable(new Mapping(7, 1, 0, null, 1, null, null, 2, true, "Còn trống", "Đang thuê"));
        runNext();
        markVacant(room);
        runNext();
        assertEquals("Còn trống", sheet.get(2).get(1));
        sheet.get(1).set(1, "");
        seedLegacyOccupancy(room);
        writes.clear();
        runNext();
        assertEquals("OCCUPIED", statusOf(room));
        assertTrue(writes.isEmpty());
        assertTrue(connection().getSummaryJson().contains("đã thay đổi"));
    }

    /*
     * Thao tác chính đi qua «connection», «mvc.perform», «post», «connection.getChannelId», «status».
     * Đầu vào gồm «token» (String).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped».
     */
    private void notifyGoogle(String token) throws Exception {
        var connection = connection();
        mvc.perform(post(RoomSheetSyncService.WEBHOOK_PATH)
                .header("X-Goog-Channel-ID", connection.getChannelId()).header("X-Goog-Channel-Token", token)
                .header("X-Goog-Resource-ID", "resource").header("X-Goog-Resource-State", "update"))
                .andExpect(status().isNoContent());
    }

    /* Thao tác chính đi qua «room», «LocalDate.now», «java.time.ZoneId.of», «today.withDayOfMonth», «java.time.YearMonth.from». H09997 · rental_contracts, room_tenancies. T01084 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void createsOnePrivateManagementContractAndUsesMetersInTheBillingWorkflow() throws Exception {
        var room = room("401", "VACANT");
        var missingTerm = room("402", "VACANT");
        var today = LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        var start = today.withDayOfMonth(1);
        var month = java.time.YearMonth.from(today).toString();
        values(0, "Phòng ở", "Phòng 401", "401", "402");
        values(1, "Họ và tên", "Người thuê mẫu", "Người ở cùng mẫu", "Thiếu thời hạn");
        values(2, "Trạng thái NestHub", "", "", "");
        values(3, "Ngày đến", start.toString(), today.toString(), start.toString());
        values(4, "Thời hạn HĐ", "6 tháng", "", "");
        values(5, "Số CCCD", "012345678901", "", "");
        values(6, "Số điện thoại", "0912345678", "", "");
        values(7, "Email", "tenant@example.test", "", "");
        values(8, "Địa chỉ thường trú", "Hòa Lạc", "", "");
        values(9, "Ngày sinh", "10/5/2000", "", "");
        values(10, "Số điện thoại người nhà", "0900000001", "", "");
        values(11, "Số điện", "123,5", "", "");
        values(12, "Số nước", "48", "", "");
        values(13, "Ngày ghi chỉ số", today.toString(), "", "");
        var mapping = new Mapping(7, 1, 0, null, 1, 3, null, 2, true, "Còn trống", "Đang thuê",
                new Columns(9, 5, 8, 6, 7, 10, 4, 11, 12, 13));

        prepare();
        var preview = requestPreview(mapping);
        assertEquals(1, preview.path("managementContracts").asInt());
        assertEquals(1, preview.path("issueCount").asInt());
        assertFalse(preview.toString().contains("012345678901"));
        assertFalse(preview.toString().contains("tenant@example.test"));
        enable(mapping);
        runNext();
        var stored = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId());
        assertEquals(1, stored.size());
        var contract = stored.get(0);
        assertEquals(start.plusMonths(6).minusDays(1), contract.getEndDate());
        assertEquals("OCCUPIED", statusOf(missingTerm));
        assertTrue(contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(missingTerm.getRoomId(), host.getUserId()).isEmpty());

        var privatePath = "/api/host/rental-contracts/rooms/" + room.getRoomId();
        var result = mvc.perform(get(privatePath).header("Authorization", token(host))).andExpect(status().isOk()).andReturn();
        var item = json.readTree(result.getResponse().getContentAsByteArray()).path("data").get(0);
        assertTrue(item.path("managementOnly").asBoolean());
        var houseTemplate = org.hlrcs.service.RentalContractService.templates().stream()
                .filter(template -> "HOUSE_RENTAL".equals(template.id())).findFirst().orElseThrow();
        assertEquals(houseTemplate.id(), item.path("details").path("template").asString());
        assertEquals(houseTemplate.terms(), item.path("details").path("terms").asString());
        assertEquals("SHEET_MANAGEMENT", json.readTree(contract.getDetailsJson()).path("template").asString());
        assertEquals("012345678901", item.path("details").path("tenantIdentity").asString());
        assertEquals("tenant@example.test", item.path("sheetMetadata").path("tenantEmail").asString());
        mvc.perform(get(privatePath).header("Authorization", token(host()))).andExpect(status().isNotFound());
        mvc.perform(post("/api/host/rental-contracts/" + contract.getId() + "/signing-link")
                .header("Authorization", token(host))).andExpect(status().isConflict());

        var lease = tenancies.findByRoomIdAndOwnerIdOrderByIdDesc(room.getRoomId(), host.getUserId()).get(0);
        var tenancyKey = "t-" + lease.getId();
        var utilities = "/api/host/room-utilities";
        var ledger = mvc.perform(get(utilities).param("propertyId", property.getPropertyId().toString()).param("month", month)
                .header("Authorization", token(host))).andExpect(status().isOk()).andReturn();
        var utility = json.readTree(ledger.getResponse().getContentAsByteArray()).path("data").path("rows").get(0);
        assertEquals(123.5, utility.path("suggestedElectricityStart").asDouble());
        assertEquals(48, utility.path("suggestedWaterStart").asInt());
        assertEquals(today.toString(), utility.path("sheetMeterReadOn").asString());
        assertEquals(2, utility.path("suggestedOccupants").asInt());
        assertTrue(utility.path("saved").isNull());
        var entry = Map.ofEntries(Map.entry("roomId", room.getRoomId()), Map.entry("tenancyKey", tenancyKey),
                Map.entry("readOn", today.toString()), Map.entry("electricityStart", new BigDecimal("123.5")),
                Map.entry("electricityEnd", new BigDecimal("133.5")), Map.entry("electricityRate", 3000),
                Map.entry("waterMode", "METER"), Map.entry("waterStart", 48), Map.entry("waterEnd", 50), Map.entry("waterRate", 10000));
        mvc.perform(post(utilities).header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(Map.of("propertyId", property.getPropertyId(), "month", month, "entries", List.of(entry)))))
                .andExpect(status().isOk());
        var billingPeriod = Map.of("propertyId", property.getPropertyId(), "roomId", room.getRoomId(), "tenancyKey", tenancyKey, "month", month);
        var draft = mvc.perform(put("/api/host/room-billing/draft").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(Map.of("period", billingPeriod, "kind", "UTILITIES", "dueDate", today.toString(),
                        "rentAmount", 0, "includeUtilities", true, "charges", List.of())))).andExpect(status().isOk()).andReturn();
        var bill = json.readTree(draft.getResponse().getContentAsByteArray()).path("data");
        assertEquals("UTILITIES", bill.path("invoiceType").asString());
        assertEquals(30000, bill.path("electricityAmount").asInt());
        assertEquals(20000, bill.path("waterAmount").asInt());

        sheet.get(11).set(1, "900");
        sheet.get(4).set(3, "12 tháng");
        runNext();
        assertEquals(contract.getSheetMetadataJson(), contracts.findById(contract.getId()).orElseThrow().getSheetMetadataJson());
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId()).size());
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(missingTerm.getRoomId(), host.getUserId()).size());
        markVacant(room);
        mvc.perform(delete(base).header("Authorization", token(host))).andExpect(status().isOk());
        prepare();
        enable(mapping);
        runNext();
        assertEquals("VACANT", statusOf(room));
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId()).size());
    }

    /* Thao tác chính đi qua «room», «LocalDate.now», «java.time.ZoneId.of», «values», «start.toString». H09998 · rental_contracts. T01085 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test
    void importsIncompleteIdentityAndFillsItOnceForTheSameTenant() throws Exception {
        var room = room("501", "VACANT");
        var second = room("502", "VACANT");
        var start = LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        values(0, "Phòng ở", "501", "502");
        values(1, "Họ và tên", "Người thuê thứ nhất", "Người thuê thứ hai");
        values(2, "Trạng thái NestHub", "", "");
        values(3, "Ngày đến", start.toString(), start.toString());
        values(4, "Thời hạn HĐ", "6 tháng", "6 tháng");
        values(5, "Số CCCD", "12345678901", "1234567890");
        values(6, "Số điện thoại", "0912345678", "");
        var mapping = new Mapping(7, 1, 0, null, 1, 3, null, 2, true, "Còn trống", "Đang thuê",
                new Columns(null, 5, null, 6, null, null, 4, null, null, null));

        prepare();
        var preview = requestPreview(mapping);
        assertEquals(2, preview.path("managementContracts").asInt());
        assertEquals(2, preview.path("issueCount").asInt());
        assertTrue(preview.path("issues").get(0).path("message").asString().contains("dưới dạng văn bản"));
        assertFalse(preview.toString().contains("1234567890"));
        enable(mapping);
        runNext();
        assertEquals("OCCUPIED", statusOf(room));
        assertEquals("OCCUPIED", statusOf(second));
        var firstImport = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId());
        assertEquals(1, firstImport.size());
        var contractId = firstImport.get(0).getId();
        assertTrue(json.readTree(firstImport.get(0).getDetailsJson()).path("tenantIdentity").isNull());

        sheet.get(5).set(1, "012345678901");
        sheet.get(6).set(1, "0900000000");
        runNext();
        assertTrue(json.readTree(contracts.findById(contractId).orElseThrow().getDetailsJson()).path("tenantIdentity").isNull());

        sheet.get(6).set(1, "+84 912 345 678");
        runNext();
        assertEquals("012345678901",
                json.readTree(contracts.findById(contractId).orElseThrow().getDetailsJson()).path("tenantIdentity").asString());
        assertEquals(1, json.readTree(connection().getSummaryJson()).path("issueCount").asInt());

        sheet.get(5).set(1, "112345678901");
        runNext();
        var afterCorrection = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId());
        assertEquals(1, afterCorrection.size());
        assertEquals(contractId, afterCorrection.get(0).getId());
        assertEquals("012345678901", json.readTree(afterCorrection.get(0).getDetailsJson()).path("tenantIdentity").asString());
    }

    /* Thao tác chính đi qua «room», «LocalDate.now», «java.time.ZoneId.of», «today.minusMonths», «oldStart.plusMonths». H09999 · rental_contracts. T01086 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void importsSeparatePeriodsAndRequiresFreshOwnerConfirmationForUnusedOverlappingSheetHistory() throws Exception {
        var separate = room("601", "VACANT");
        var overlapping = room("602", "VACANT");
        var protectedRoom = room("603", "VACANT");
        var today = LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        var oldStart = today.minusMonths(10);
        var overlap = oldStart.plusMonths(1);
        var afterEnd = oldStart.plusMonths(4);
        values(0, "Phòng ở", "601", "602", "603");
        values(1, "Họ và tên", "Người thuê phòng một", "Người thuê phòng hai", "Người thuê phòng ba");
        values(2, "Trạng thái NestHub", "", "", "");
        values(3, "Ngày đến", oldStart.toString(), oldStart.toString(), oldStart.toString());
        values(4, "Thời hạn HĐ", "3 tháng", "3 tháng", "3 tháng");
        var mapping = new Mapping(7, 1, 0, null, 1, 3, null, 2, true, "Còn trống", "Đang thuê",
                new Columns(null, null, null, null, null, null, 4, null, null, null));
        prepare();
        enable(mapping);
        runNext();
        markVacant(separate);
        markVacant(overlapping);
        markVacant(protectedRoom);
        var protectedContract = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(protectedRoom.getRoomId(), host.getUserId()).get(0);
        protectedContract.setOwnerSignatureJson("{}");
        contracts.saveAndFlush(protectedContract);

        sheet.get(3).set(1, afterEnd.toString());
        sheet.get(3).set(2, overlap.toString());
        sheet.get(3).set(3, overlap.toString());
        mvc.perform(delete(base).header("Authorization", token(host))).andExpect(status().isOk());
        prepare();
        enable(mapping);
        runNext();
        assertEquals("OCCUPIED", statusOf(separate));
        assertEquals("VACANT", statusOf(overlapping));
        assertEquals("VACANT", statusOf(protectedRoom));
        assertEquals(List.of("Đang thuê", "Còn trống", "Còn trống"), sheet.get(2).subList(1, 4));
        var reviews = json.readTree(connection().getSummaryJson()).path("leaseReviews");
        assertEquals(1, reviews.size());
        var review = reviews.get(0);
        assertEquals(overlapping.getRoomId(), review.path("roomId").asInt());
        var request = Map.of("confirmedLeases", Map.of(overlapping.getRoomId(), review.path("revision").asString()));
        mvc.perform(post(base + "/sync").header("Authorization", token(host())).contentType("application/json")
                .content(json.writeValueAsString(request))).andExpect(status().isNotFound());

        sheet.get(4).set(2, "4 tháng");
        var stale = mvc.perform(post(base + "/sync").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(request))).andExpect(status().isOk()).andReturn();
        assertTrue(json.readTree(stale.getResponse().getContentAsByteArray()).path("data").path("error").asString().contains("đã thay đổi"));
        assertEquals("VACANT", statusOf(overlapping));
        runNext();
        var updated = json.readTree(connection().getSummaryJson()).path("leaseReviews").get(0).path("revision").asString();
        mvc.perform(post(base + "/sync").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(Map.of("confirmedLeases", Map.of(overlapping.getRoomId(), updated)))))
                .andExpect(status().isOk());
        assertEquals("OCCUPIED", statusOf(overlapping));
        assertEquals("Đang thuê", sheet.get(2).get(2));
        assertEquals("VACANT", statusOf(protectedRoom));
        runNext();
        var history = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(overlapping.getRoomId(), host.getUserId());
        assertEquals(List.of("ACTIVE", "CLOSED"), history.stream().map(RentalContract::getStatus).toList());
        assertEquals(overlap, history.get(0).getStartDate());
        assertEquals(oldStart, history.get(1).getStartDate());
        assertEquals(0, json.readTree(connection().getSummaryJson()).path("leaseReviews").size());
    }

    /* Thao tác chính đi qua «room», «LocalDate.now», «java.time.ZoneId.of», «start.plusYears», «values». H10000 · rental_contracts. T01087 đối chiếu qua assertEquals, assertNull, assertTrue. */
    @Test
    void exportsMappedContractFieldsOnWebOccupancyAndDoesNotImportItsOwnWrites() throws Exception {
        var room = room("701", "VACANT");
        var start = LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        var end = start.plusYears(1);
        values(0, "Mã phòng", "701");
        values(1, "Trạng thái NestHub", "");
        values(2, "Họ tên", "");
        values(3, "Ngày đến", start.minusMonths(3).toString());
        values(4, "Thời hạn HĐ", "");
        values(5, "Số CCCD", "");
        values(6, "Điện thoại", "");
        values(7, "Email", "");
        values(8, "Địa chỉ thường trú", "");
        values(9, "Ngày sinh", "");
        values(10, "Điện bàn giao", "");
        values(11, "Nước bàn giao", "");
        values(12, "Ngày ghi chỉ số", "");
        var mapping = new Mapping(7, 1, 0, null, 2, 3, null, 1, true, "Còn trống", "Đang thuê",
                new Columns(9, 5, 8, 6, 7, null, 4, 10, 11, 12));
        prepare();
        enable(mapping);
        runNext();
        rentOnWeb(room, start, end);
        writes.clear();
        runNext();

        assertEquals(List.of("Đang thuê", "Người thuê trên web", start.toString(), end.toString(),
                        "012345678901", "0912345678", "tenant@example.test", "Hòa Lạc", "05/06/2000", "52.5", "18", start.toString()),
                java.util.stream.IntStream.rangeClosed(1, 12).mapToObj(column -> sheet.get(column).get(1)).toList());
        assertEquals(12, writes.size());
        var originalContract = contracts.findByRoomIdAndOwnerIdAndStatus(room.getRoomId(), host.getUserId(), "ACTIVE").get(0);
        assertNull(originalContract.getSheetLeaseKey());
        assertEquals(0, json.readTree(connection().getSummaryJson()).path("importedRooms").asInt());

        writes.clear();
        runNext();
        assertTrue(writes.isEmpty());
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId()).size());
        sheet.get(7).set(1, "edited@example.test");
        runNext();
        assertTrue(writes.isEmpty());
        assertEquals("edited@example.test", sheet.get(7).get(1));
        markVacant(room);
        runNext();
        assertEquals("Còn trống", sheet.get(1).get(1));
        runNext();
        assertEquals("VACANT", statusOf(room));
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId()).size());
    }

    /* Thao tác chính đi qua «room», «LocalDate.now», «java.time.ZoneId.of», «values», «when». H10001 · rental_contracts. T01088 đối chiếu qua assertEquals, assertTrue. Thiết lập phụ thuộc qua when. */
    @Test
    void exportsStatusWhilePreservingConflictingResidentDataAndFormulas() throws Exception {
        var existing = room("702", "VACANT");
        var formula = room("703", "VACANT");
        var start = LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        values(0, "Mã phòng", "702", "703");
        values(1, "Trạng thái", "Còn trống", "Còn trống");
        values(2, "Họ tên", "", "");
        values(3, "Ngày đến", "", "");
        values(4, "Ngày hết hạn", "", "");
        values(5, "Điện thoại", "0900000000", "");
        var formulaActive = new java.util.concurrent.atomic.AtomicBoolean(true);
        when(google.columns(eq(file), eq(TAB), eq(1), anySet(), eq(true))).thenAnswer(invocation -> {
            Set<Integer> requested = invocation.getArgument(3);
            var result = new HashMap<Integer, List<String>>();
            for (int column : requested) {
                var cells = new ArrayList<>(sheet.get(column));
                if (column == 5 && formulaActive.get()) cells.set(2, "=IF(TRUE,\"\",\"x\")");
                result.put(column, cells);
            }
            return result;
        });
        var mapping = new Mapping(7, 1, 0, 1, 2, 3, 4, null, false, "Còn trống", "Đang thuê",
                new Columns(null, null, null, 5, null, null, null, null, null, null));
        prepare();
        enable(mapping);
        runNext();
        rentOnWeb(existing, start, start.plusYears(1));
        rentOnWeb(formula, start, start.plusYears(1));
        runNext();

        assertEquals(List.of("Đang thuê", "Đang thuê"), sheet.get(1).subList(1, 3));
        assertEquals(List.of("", ""), sheet.get(2).subList(1, 3));
        assertEquals("0900000000", sheet.get(5).get(1));
        assertTrue(connection().getSummaryJson().contains("có công thức"));
        assertTrue(connection().getSummaryJson().contains("có dữ liệu khác hợp đồng"));
        formulaActive.set(false);
        runNext();
        assertEquals("Người thuê trên web", sheet.get(2).get(2));
        assertEquals("0912345678", sheet.get(5).get(2));
        assertEquals("0900000000", sheet.get(5).get(1));
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(formula.getRoomId(), host.getUserId()).size());
    }

    /* Thao tác chính đi qua «room», «LocalDate.now», «java.time.ZoneId.of», «rentOnWeb», «start.plusYears». H10002 · rental_contracts. T01089 đối chiếu qua assertEquals. */
    @Test
    void retriesUnexportedContractWhenTheHostClearsAnOldTenantRow() throws Exception {
        var room = room("704", "VACANT");
        var start = LocalDate.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        rentOnWeb(room, start, start.plusYears(1));
        values(0, "Mã phòng", "704");
        values(1, "Trạng thái NestHub", "");
        values(2, "Họ tên", "Người thuê cũ");
        values(3, "Ngày đến", start.minusMonths(3).toString());
        var mapping = new Mapping(7, 1, 0, null, 2, 3, null, 1, true, "Còn trống", "Đang thuê");
        prepare();
        enable(mapping);
        runNext();
        assertEquals("Người thuê cũ", sheet.get(2).get(1));
        sheet.get(2).set(1, "");
        runNext();
        assertEquals("Người thuê trên web", sheet.get(2).get(1));
        assertEquals(start.toString(), sheet.get(3).get(1));
        assertEquals("OCCUPIED", statusOf(room));
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId()).size());
    }

    /*
     * Thao tác chính đi qua «room.getRoomId», «start.toString», «end.toString», «property.getPropertyId», «mvc.perform».
     * Đầu vào gồm «room» (Room), «start» (LocalDate), «end» (LocalDate).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.exportsMappedContractFieldsOnWebOccupancyAndDoesNotImportItsOwnWrites», «RoomSheetSyncTests.exportsStatusWhilePreservingConflictingResidentDataAndFormulas», «RoomSheetSyncTests.retriesUnexportedContractWhenTheHostClearsAnOldTenantRow».
     */
    private void rentOnWeb(Room room, LocalDate start, LocalDate end) throws Exception {
        var contract = Map.ofEntries(Map.entry("roomId", room.getRoomId()), Map.entry("template", "BASIC"),
                Map.entry("landlordName", "Chủ nhà mẫu"), Map.entry("landlordPhone", "0901234567"),
                Map.entry("tenantName", "Người thuê trên web"), Map.entry("tenantPhone", "0912345678"),
                Map.entry("tenantIdentity", "012345678901"), Map.entry("tenantAddress", "Hòa Lạc"),
                Map.entry("tenantBirthDate", "05/06/2000"), Map.entry("tenantEmail", "tenant@example.test"),
                Map.entry("rent", 2_000_000), Map.entry("deposit", 2_000_000), Map.entry("paymentDay", 5),
                Map.entry("terms", "Nội dung hợp đồng đã kiểm tra."), Map.entry("reviewed", true),
                Map.entry("startDate", start.toString()), Map.entry("endDate", end.toString()),
                Map.entry("initialElectricityReading", new BigDecimal("52.5")), Map.entry("initialWaterReading", 18));
        var body = Map.of("propertyId", property.getPropertyId(), "roomIds", List.of(room.getRoomId()),
                "status", "OCCUPIED", "contracts", List.of(contract));
        mvc.perform(patch("/api/host/rooms/status").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(body))).andExpect(status().isOk());
    }

    /*
     * Thao tác chính đi qua «property.getPropertyId», «room.getRoomId», «mvc.perform», «patch», «token».
     * Đầu vào gồm «room» (Room).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster».
     */
    private void markVacant(Room room) throws Exception {
        var body = Map.of("propertyId", property.getPropertyId(), "roomIds", List.of(room.getRoomId()), "status", "VACANT");
        mvc.perform(patch("/api/host/rooms/status").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(body))).andExpect(status().isOk());
    }

    /*
     * Thao tác chính đi qua «rooms.findById», «room.getRoomId», «stored.setStatus», «rooms.saveAndFlush».
     * Đầu vào gồm «room» (Room).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster».
     * H10005 · rooms.
     */
    private void seedLegacyOccupancy(Room room) {
        // An older roster can contain occupancy without a contract. The room status API
        // still requires a contract for a new occupancy, so seed this legacy state directly.
        var stored = rooms.findById(room.getRoomId()).orElseThrow();
        stored.setStatus("OCCUPIED");
        rooms.saveAndFlush(stored);
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «post», «token», «json.writeValueAsString», «status».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets».
     */
    private void prepare() throws Exception {
        mvc.perform(post(base + "/prepare").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(Map.of("spreadsheetUrl", spreadsheetUrl)))).andExpect(status().isOk());
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «post», «token», «json.writeValueAsString», «status».
     * Đầu vào gồm «mapping» (Mapping).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.createsOnePrivateManagementContractAndUsesMetersInTheBillingWorkflow», «RoomSheetSyncTests.importsIncompleteIdentityAndFillsItOnceForTheSameTenant».
     */
    private JsonNode requestPreview(Mapping mapping) throws Exception {
        var result = mvc.perform(post(base + "/preview").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(mapping))).andExpect(status().isOk()).andReturn();
        return json.readTree(result.getResponse().getContentAsByteArray()).path("data");
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «put», «token», «json.writeValueAsString», «status».
     * Đầu vào gồm «mapping» (Mapping).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets».
     */
    private void enable(Mapping mapping) throws Exception {
        mvc.perform(put(base).header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(mapping))).andExpect(status().isOk());
    }

    /*
     * Thao tác chính đi qua «connection», «connection.setNextSyncAt», «Instant.now», «connections.save», «service.poll».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets».
     * H10009 · room_sheet_connections.
     */
    private void runNext() {
        var connection = connection();
        connection.setNextSyncAt(Instant.now().minusSeconds(1));
        connections.save(connection);
        service.poll(property.getPropertyId());
    }

    /*
     * Thao tác chính đi qua «connections.findById», «property.getPropertyId».
     * Trả về «RoomSheetConnection».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets», «RoomSheetSyncTests.uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster».
     * H10010 · room_sheet_connections.
     */
    private RoomSheetConnection connection() {
        return connections.findById(property.getPropertyId()).orElseThrow();
    }

    /*
     * Thao tác chính đi qua «sheet.put».
     * Đầu vào gồm «column» (int), «cells» (String[]).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets».
     */
    private void values(int column, String... cells) {
        sheet.put(column, new ArrayList<>(List.of(cells)));
    }

    /*
     * Thao tác chính đi qua «rooms.save», «Room.builder».
     * Đầu vào gồm «number» (String), «status» · trạng thái (String).
     * Trả về «Room».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets».
     * H10012 · rooms.
     */
    private Room room(String number, String status) {
        return rooms.save(Room.builder().property(property).roomType(type).roomNumber(number).floor("1").status(status).build());
    }

    /*
     * Thao tác chính đi qua «lease.setRoomId», «room.getRoomId», «lease.setOwnerId», «host.getUserId», «lease.setActiveRoomId».
     * Đầu vào gồm «room» (Room).
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport».
     * H10013 · room_tenancies.
     */
    private void addTenancy(Room room) {
        var lease = new RoomTenancy();
        lease.setRoomId(room.getRoomId());
        lease.setOwnerId(host.getUserId());
        lease.setActiveRoomId(room.getRoomId());
        lease.setStartDate(LocalDate.of(2026, 10, 1));
        lease.setEndDate(LocalDate.of(2027, 9, 30));
        tenancies.save(lease);
    }

    /*
     * Thao tác chính đi qua «rooms.findById», «room.getRoomId».
     * Đầu vào gồm «room» (Room).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster».
     * H10014 · rooms.
     */
    private String statusOf(Room room) {
        return rooms.findById(room.getRoomId()).orElseThrow().getStatus();
    }

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Trả về «User».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.setup», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.createsOnePrivateManagementContractAndUsesMetersInTheBillingWorkflow».
     * H10015 · users.
     */
    private User host() {
        return users.save(User.builder().email(UUID.randomUUID() + "@test.invalid").fullName("Chủ trọ")
                .passwordHash("unused-test-only").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
    }

    /*
     * Thao tác chính đi qua «jwt.generateTokenFromUser».
     * Đầu vào gồm «user» (User).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster», «RoomSheetSyncTests.createsOnePrivateManagementContractAndUsesMetersInTheBillingWorkflow».
     */
    private String token(User user) {
        return "Bearer " + jwt.generateTokenFromUser(user);
    }
}
