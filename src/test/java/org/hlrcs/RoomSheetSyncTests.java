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
        service.poll(property.getPropertyId());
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
        service.poll(property.getPropertyId());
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

    @Test
    void uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster() throws Exception {
        var room = room("301", "OCCUPIED");
        values(0, "Phòng", "301");
        values(1, "Họ tên", "");
        values(2, "Trạng thái NestHub", "");
        var mapping = new Mapping(7, 1, 0, null, 1, null, null, 2, false, "Còn trống", "Đang thuê");
        prepare();
        enable(mapping);
        service.poll(property.getPropertyId());
        assertEquals("OCCUPIED", statusOf(room));
        assertEquals("Đang thuê", sheet.get(2).get(1));
        assertEquals("", sheet.get(1).get(1));

        // Reconnect with the owner's explicit blank-is-vacant convention.
        mvc.perform(delete(base).header("Authorization", token(host))).andExpect(status().isOk());
        prepare();
        sheet.get(1).set(1, "Người thử A");
        enable(new Mapping(7, 1, 0, null, 1, null, null, 2, true, "Còn trống", "Đang thuê"));
        service.poll(property.getPropertyId());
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

    private void notifyGoogle(String token) throws Exception {
        var connection = connection();
        mvc.perform(post(RoomSheetSyncService.WEBHOOK_PATH)
                .header("X-Goog-Channel-ID", connection.getChannelId()).header("X-Goog-Channel-Token", token)
                .header("X-Goog-Resource-ID", "resource").header("X-Goog-Resource-State", "update"))
                .andExpect(status().isNoContent());
    }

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
        service.poll(property.getPropertyId());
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
        service.poll(property.getPropertyId());
        assertEquals("VACANT", statusOf(room));
        assertEquals(1, contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), host.getUserId()).size());
    }

    private void markVacant(Room room) throws Exception {
        var body = Map.of("propertyId", property.getPropertyId(), "roomIds", List.of(room.getRoomId()), "status", "VACANT");
        mvc.perform(patch("/api/host/rooms/status").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(body))).andExpect(status().isOk());
    }

    private void seedLegacyOccupancy(Room room) {
        // An older roster can contain occupancy without a contract. The room status API
        // still requires a contract for a new occupancy, so seed this legacy state directly.
        var stored = rooms.findById(room.getRoomId()).orElseThrow();
        stored.setStatus("OCCUPIED");
        rooms.saveAndFlush(stored);
    }

    private void prepare() throws Exception {
        mvc.perform(post(base + "/prepare").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(Map.of("spreadsheetUrl", spreadsheetUrl)))).andExpect(status().isOk());
    }

    private JsonNode requestPreview(Mapping mapping) throws Exception {
        var result = mvc.perform(post(base + "/preview").header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(mapping))).andExpect(status().isOk()).andReturn();
        return json.readTree(result.getResponse().getContentAsByteArray()).path("data");
    }

    private void enable(Mapping mapping) throws Exception {
        mvc.perform(put(base).header("Authorization", token(host)).contentType("application/json")
                .content(json.writeValueAsString(mapping))).andExpect(status().isOk());
    }

    private void runNext() {
        var connection = connection();
        connection.setNextSyncAt(Instant.now().minusSeconds(1));
        connections.save(connection);
        service.poll(property.getPropertyId());
    }

    private RoomSheetConnection connection() {
        return connections.findById(property.getPropertyId()).orElseThrow();
    }

    private void values(int column, String... cells) {
        sheet.put(column, new ArrayList<>(List.of(cells)));
    }

    private Room room(String number, String status) {
        return rooms.save(Room.builder().property(property).roomType(type).roomNumber(number).floor("1").status(status).build());
    }

    private void addTenancy(Room room) {
        var lease = new RoomTenancy();
        lease.setRoomId(room.getRoomId());
        lease.setOwnerId(host.getUserId());
        lease.setActiveRoomId(room.getRoomId());
        lease.setStartDate(LocalDate.of(2026, 10, 1));
        lease.setEndDate(LocalDate.of(2027, 9, 30));
        tenancies.save(lease);
    }

    private String statusOf(Room room) {
        return rooms.findById(room.getRoomId()).orElseThrow().getStatus();
    }

    private User host() {
        return users.save(User.builder().email(UUID.randomUUID() + "@test.invalid").fullName("Chủ trọ")
                .passwordHash("unused-test-only").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
    }

    private String token(User user) {
        return "Bearer " + jwt.generateTokenFromUser(user);
    }
}
