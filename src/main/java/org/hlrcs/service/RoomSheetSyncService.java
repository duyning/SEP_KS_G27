/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · bảng tính · dịch vụ.
 * Phụ thuộc nội bộ gồm «Property.java», «Room.java», «RoomSheetConnection.java», «Service.java», «UserRole.java», «UserStatus.java», «AppException.java».
 * Được tham chiếu từ «HostRoomSheetController.java», «RoomSheetWebhookController.java», «RegistrationOtp.java», «RoomTypeAmenityId.java», «RoomSheetPoller.java», «RoomSheetSyncTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomSheetSyncService», «Wake», «changed», «State», «Column», «Inspection», «Issue».
 * RoomSheetSyncService.java · F01844 · docs/modules/M05.md. Bảng liên quan gồm room_sheet_connections, users, properties, rooms.
 */
package org.hlrcs.service;

import org.hlrcs.entity.Property;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomSheetConnection;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.RoomRepository;
import org.hlrcs.repository.RoomSheetConnectionRepository;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.service.RoomSheetData.*;
import org.hlrcs.service.sheets.GoogleSheetClient;
import org.hlrcs.service.sheets.GoogleSheetClient.Cell;
import org.hlrcs.service.sheets.GoogleSheetClient.Tab;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Pattern;

import static org.hlrcs.service.RoomSheetData.*;
import static org.hlrcs.service.RoomTenancyService.SheetHistory.*;

/* Cung cấp «RoomSheetSyncService» trong phạm vi phòng · bảng tính · dịch vụ. */
@Service
public class RoomSheetSyncService {
    @org.springframework.beans.factory.annotation.Autowired private HostPlanService hostPlans;
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    @org.springframework.beans.factory.annotation.Autowired private org.springframework.context.ApplicationEventPublisher liveEvents;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Wake». */
    public record Wake() {}
    /*
     * Thao tác chính đi qua «realtime.record», «property.getPropertyId», «property.getOwner».
     * Đầu vào gồm «property» (Property).
     * Điểm gọi trong mã gồm «RoomSheetSyncService.prepare», «RoomSheetSyncService.activate», «RoomSheetSyncService.disconnect».
     */
    private void changed(Property property) { realtime.record("sheet.updated",property.getPropertyId(),List.of("user:"+property.getOwner().getUserId())); }
    public static final String WEBHOOK_PATH = "/api/integrations/google-drive/room-sheets";
    private static final Pattern SHEET_LINK = Pattern.compile("https://docs\\.google\\.com/spreadsheets/d/([A-Za-z0-9_-]{10,128})(?:/[^#?]*)?(?:[?#].*)?");
    private static final String MANAGED_HEADING = "TRANG THAI NESTHUB";
    private static final TypeReference<Map<Integer, Baseline>> BASELINES = new TypeReference<>() {};

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «State». */
    public record State(boolean configured, String serviceEmail, String spreadsheetUrl, String proofTab,
                        boolean active, Mapping mapping, Instant lastSyncAt, Instant nextSyncAt, String error, Summary summary,
                        boolean webhookActive) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Column». */
    public record Column(int index, String title) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Inspection». */
    public record Inspection(List<Tab> tabs, List<Column> columns) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Issue». */
    public record Issue(String room, String message) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «LeaseReview». */
    public record LeaseReview(int roomId, String room, LocalDate startDate, LocalDate endDate, String revision) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Summary». */
    public record Summary(int matchedRooms, int importedRooms, int exportedCells, int unlinkedGroups, int unlinkedRows,
                          int issueCount, List<Issue> issues, Integer managementContracts, List<LeaseReview> leaseReviews) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «LocalChange». */
    private record LocalChange(Room room, String status, java.time.LocalDate start, java.time.LocalDate end) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ManagementChange». */
    private record ManagementChange(Room room, RoomSheetManagementData.Draft draft) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý gói sử dụng. */
    private record Plan(List<Cell> writes, List<LocalChange> imports, List<ManagementChange> contracts,
                        List<ManagementChange> identityUpdates, Map<Integer, Baseline> baselines, Summary summary) {}

    private final RoomSheetConnectionRepository connections;
    private final RoomRepository rooms;
    private final PropertyRepository properties;
    private final UserRepository users;
    private final AuthService auth;
    private final HostRoomsService hostRooms;
    private final RoomTenancyService tenancies;
    private final RentalContractService rentalContracts;
    private final GoogleSheetClient google;
    private final ObjectMapper json;
    private final Duration interval;
    private final String webhookUrl;

    /*
     * Khởi tạo «RoomSheetSyncService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «connections» (RoomSheetConnectionRepository), «rooms» (RoomRepository), «properties» (PropertyRepository), «users» (UserRepository), «auth» (AuthService), «hostRooms» (HostRoomsService), «tenancies» (RoomTenancyService), «rentalContracts» (RentalContractService), «google» (GoogleSheetClient), «json» (ObjectMapper), «interval» (Duration @Value(…)), «webhookUrl» (String @Value(…)).
     * Thao tác chính đi qua «interval.compareTo», «Duration.ofSeconds», «callbackUrl».
     */
    public RoomSheetSyncService(RoomSheetConnectionRepository connections, RoomRepository rooms, PropertyRepository properties,
                               UserRepository users, AuthService auth, HostRoomsService hostRooms, RoomTenancyService tenancies,
                               RentalContractService rentalContracts, GoogleSheetClient google,
                               ObjectMapper json, @Value("${app.room-sheet.poll-interval:PT2M}") Duration interval,
                               @Value("${app.room-sheet.webhook-url:}") String webhookUrl) {
        this.connections = connections;
        this.rooms = rooms;
        this.properties = properties;
        this.users = users;
        this.auth = auth;
        this.hostRooms = hostRooms;
        this.tenancies = tenancies;
        this.rentalContracts = rentalContracts;
        this.google = google;
        this.json = json;
        this.interval = interval.compareTo(Duration.ofSeconds(30)) < 0 ? Duration.ofSeconds(30) : interval;
        this.webhookUrl = callbackUrl(webhookUrl);
    }

    /*
     * Thao tác chính đi qua «owned», «auth.getCurrentUser», «state», «connections.findById».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «State».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostRoomSheetController.state», «RoomSheetSyncService.state», «RoomSheetSyncService.prepare».
     * H08842 · room_sheet_connections.
     */
    @Transactional(readOnly = true)
    public State state(Integer propertyId) {
        owned(propertyId, auth.getCurrentUser().getUserId());
        return state(connections.findById(propertyId).orElse(null));
    }

    /*
     * Thao tác chính đi qua «hostForUpdate», «google.email», «spreadsheetId», «connections.lock», «connection.getMappingJson».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «spreadsheetUrl» (String).
     * Trả về «State».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(connection.getMappingJson() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomSheetController.prepare».
     * H08843 · room_sheet_connections.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public State prepare(Integer propertyId, String spreadsheetUrl) {
        hostForUpdate(propertyId);
        google.email();
        String spreadsheetId = spreadsheetId(spreadsheetUrl);
        var connection = connections.lock(propertyId).orElseGet(RoomSheetConnection::new);
        if (connection.getMappingJson() != null) throw conflict("Hãy ngắt kết nối hiện tại trước khi đổi file.");
        if (!spreadsheetId.equals(connection.getSpreadsheetId())) {
            connection.setPropertyId(propertyId);
            connection.setSpreadsheetId(spreadsheetId);
            connection.setProofTab("NestHub-" + UUID.randomUUID().toString().replace("-", ""));
            connections.save(connection);
        }
        changed(owned(propertyId,auth.getCurrentUser().getUserId()));
        return state(connection);
    }

    /*
     * Thao tác chính đi qua «owned», «auth.getCurrentUser», «draft», «connections.findById», «verifiedTabs».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «tabId» (Integer), «headerRow» (int).
     * Trả về «Inspection».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(tabId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «HostRoomSheetController.inspect».
     * H08844 · room_sheet_connections.
     */
    @Transactional(readOnly = true)
    public Inspection inspect(Integer propertyId, Integer tabId, int headerRow) {
        owned(propertyId, auth.getCurrentUser().getUserId());
        var connection = draft(connections.findById(propertyId).orElseThrow(RoomSheetSyncService::notConnected));
        var tabs = verifiedTabs(connection);
        if (tabId == null) return new Inspection(tabs, List.of());
        var tab = tab(tabs, tabId, headerRow);
        return new Inspection(tabs, headerColumns(connection, tab, headerRow));
    }

    /*
     * Thao tác chính đi qua «owned», «auth.getCurrentUser», «draft», «connections.findById», «tab».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «mapping» (Mapping).
     * Trả về «Summary».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostRoomSheetController.preview».
     * H08845 · room_sheet_connections.
     */
    @Transactional(readOnly = true)
    public Summary preview(Integer propertyId, Mapping mapping) {
        var property = owned(propertyId, auth.getCurrentUser().getUserId());
        var connection = draft(connections.findById(propertyId).orElseThrow(RoomSheetSyncService::notConnected));
        var tab = tab(verifiedTabs(connection), mapping.tabId(), mapping.headerRow());
        var saved = saveHeaders(connection, tab, mapping);
        var input = read(connection, tab, saved);
        return plan(property, saved, connection.getProofTab(), input, Map.of(), Map.of(), Set.of()).summary();
    }

    /*
     * Thao tác chính đi qua «hostForUpdate», «draft», «connections.lock», «tab», «verifiedTabs».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «mapping» (Mapping).
     * Trả về «State».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(preview.matchedRooms() == 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomSheetController.activate».
     * H08846 · room_sheet_connections.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public State activate(Integer propertyId, Mapping mapping) {
        var property = hostForUpdate(propertyId);
        var connection = draft(connections.lock(propertyId).orElseThrow(RoomSheetSyncService::notConnected));
        var tab = tab(verifiedTabs(connection), mapping.tabId(), mapping.headerRow());
        var saved = saveHeaders(connection, tab, mapping);
        var preview = plan(property, saved, connection.getProofTab(), read(connection, tab, saved), Map.of(), Map.of(), Set.of()).summary();
        if (preview.matchedRooms() == 0) throw new BadRequestException("Chưa có mã phòng nào khớp với nhà trọ.");
        connection.setSourceKey(connection.getSpreadsheetId() + ":" + tab.id());
        connection.setMappingJson(encode(saved));
        connection.setSummaryJson(encode(preview));
        connection.setNextSyncAt(Instant.now().truncatedTo(ChronoUnit.MICROS));
        try {
            connections.flush();
        } catch (org.springframework.dao.DataIntegrityViolationException duplicate) {
            throw conflict("Trang tính này đang được kết nối với một nhà trọ khác.");
        }
        changed(owned(propertyId,auth.getCurrentUser().getUserId()));
        return state(connection);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «owned», «user.getUserId», «users.findForRegistrationUpdate», «connections.lock».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostRoomSheetController.disconnect».
     * H08847 · users, room_sheet_connections.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void disconnect(Integer propertyId) {
        var user = auth.getCurrentUser();
        owned(propertyId, user.getUserId());
        users.findForRegistrationUpdate(user.getUserId()).orElseThrow(RoomSheetSyncService::notConnected);
        connections.lock(propertyId).ifPresent(connections::delete);
        changed(owned(propertyId,user.getUserId()));
    }

    /*
     * Thao tác chính đi qua «google.configured», «connections.due», «Instant.now», «PageRequest.of».
     * Trả về «List<Integer>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(!google.configured()) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetPoller.poll».
     * H08848 · room_sheet_connections.
     */
    @Transactional(readOnly = true)
    public List<Integer> due() {
        if (!google.configured()) return List.of();
        return connections.due(Instant.now(), PageRequest.of(0, 12));
    }

    /*
     * Thao tác chính đi qua «Instant.now», «connections.defer», «now.plus».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomSheetPoller.poll».
     * H08849 · room_sheet_connections.
     */
    @Transactional
    public void deferAfterFailure(Integer propertyId) {
        var now = Instant.now();
        connections.defer(propertyId, now, now.plus(interval), "Đồng bộ gặp lỗi. NestHub sẽ thử lại ở lượt kế tiếp.");
    }

    /*
     * Thao tác chính đi qua «wake».
     * Đầu vào gồm «channelId» (String), «channelToken» (String), «resourceId» (String), «resourceState» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RoomSheetWebhookController.notify», «RoomSheetSyncService.wake».
     */
    @Transactional
    public void wake(String channelId, String channelToken, String resourceId, String resourceState) {
        wake(channelId,channelToken,resourceId,resourceState,"");
    }
    /*
     * Thao tác chính đi qua «channelId.length», «channelToken.matches», «resourceId.isBlank», «resourceId.length», «Instant.now».
     * Đầu vào gồm «channelId» (String), «channelToken» (String), «resourceId» (String), «resourceState» (String), «message» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!message.matches(…)) → trả về sớm», «(number.signum() <= 0) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetWebhookController.notify», «RoomSheetSyncService.wake».
     * H08851 · room_sheet_connections.
     */
    @Transactional
    public void wake(String channelId, String channelToken, String resourceId, String resourceState,String message) {
        if (channelId.length() != 36 || !channelToken.matches("[a-f0-9]{64}") || resourceId.isBlank()
                || resourceId.length() > 255 || !Set.of("update", "change", "trash", "untrash", "remove").contains(resourceState)) return;
        var now=Instant.now().truncatedTo(ChronoUnit.MICROS);
        if(message.isBlank()){connections.wake(channelId,channelToken,resourceId,now);return;}
        if(!message.matches("[0-9]{1,30}"))return;
        var number=new java.math.BigInteger(message);if(number.signum()<=0)return;
        if(connections.wakeNumbered(channelId,channelToken,resourceId,number,now)>0)liveEvents.publishEvent(new Wake());
    }

    /*
     * Thao tác chính đi qua «hostForUpdate», «connections.lock», «c.getMappingJson», «confirmedLeases.isEmpty», «connection.getLastSyncAt».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «confirmedLeases» (Map<Integer, String>).
     * Trả về «State».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostRoomSheetController.sync».
     * H08852 · room_sheet_connections.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public State syncNow(Integer propertyId, Map<Integer, String> confirmedLeases) {
        var property = hostForUpdate(propertyId);
        var connection = connections.lock(propertyId).filter(c -> c.getMappingJson() != null)
                .orElseThrow(RoomSheetSyncService::notConnected);
        if (confirmedLeases.isEmpty() && connection.getLastSyncAt() != null
                && connection.getLastSyncAt().plusSeconds(10).isAfter(Instant.now())) {
            throw conflict("Vừa đồng bộ. Vui lòng thử lại sau vài giây.");
        }
        synchronize(property, connection, confirmedLeases);
        return state(connection);
    }

    /*
     * Thao tác chính đi qua «properties.findById», «connections.lock», «hostPlans.has», «property.getOwner», «users.findForRegistrationUpdate».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!hostPlans.has(property.getOwner().getUserId(), HostPlanService.Feature.SHEET_SYNC)) → trả về sớm», «(connection == null || connection.getNextSyncAt() == null || connection.getNextSyncAt().isAfter(Instant.now())) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetPoller.poll», «RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped», «RoomSheetSyncTests.runNext».
     * H08853 · properties, room_sheet_connections, users.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void poll(Integer propertyId) {
        var property = properties.findById(propertyId).orElse(null);
        if (property == null) {
            connections.lock(propertyId).ifPresent(connections::delete);
            return;
        }
        if(!hostPlans.has(property.getOwner().getUserId(),HostPlanService.Feature.SHEET_SYNC))return;
        var owner = users.findForRegistrationUpdate(property.getOwner().getUserId()).orElse(null);
        var connection = connections.lock(propertyId).orElse(null);
        if (connection == null || connection.getNextSyncAt() == null || connection.getNextSyncAt().isAfter(Instant.now())) return;
        try {
            if (owner == null || owner.getStatus() != UserStatus.ACTIVE || !Set.of(UserRole.ROOM_HOST, UserRole.ADMIN).contains(owner.getRole())) {
                throw conflict("Quyền quản lý phòng của tài khoản không còn hiệu lực.");
            }
            hostRooms.active(property);
        } catch (AppException unavailable) {
            connection.setError(unavailable.getMessage());
            connection.setNextSyncAt(Instant.now().plus(Duration.ofHours(1)));
            return;
        }
        synchronize(property, connection, Map.of());
    }

    /*
     * Thao tác chính đi qua «hostPlans.require», «property.getOwner», «connection.getSummaryJson», «connection.getBaselineJson», «connection.getError».
     * Đầu vào gồm «property» (Property), «connection» (RoomSheetConnection), «confirmedLeases» (Map<Integer, String>).
     * Điểm dừng trong thân hàm gồm «(tabs.stream().noneMatch((tab)->tab.title().equals(connection.getProofTab()))) → dừng bằng ngoại lệ», «(!input.equals(current)) → dừng bằng ngoại lệ», «(statusCell) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.syncNow», «RoomSheetSyncService.poll».
     */
    private void synchronize(Property property, RoomSheetConnection connection, Map<Integer, String> confirmedLeases) {
        hostPlans.require(property.getOwner().getUserId(),HostPlanService.Feature.SHEET_SYNC);
        String previousSummary=connection.getSummaryJson(),previousBaseline=connection.getBaselineJson(),previousError=connection.getError();
        var saved = json.readValue(connection.getMappingJson(), SavedMapping.class);
        var mapping = saved.mapping();
        Plan plan;
        try {
            google.requireEditor(connection.getSpreadsheetId());
            var tabs = google.tabs(connection.getSpreadsheetId());
            if (tabs.stream().noneMatch(tab -> tab.title().equals(connection.getProofTab()))) {
                throw conflict("Tab xác nhận đã bị đổi tên hoặc xóa. Khôi phục tab để tiếp tục đồng bộ.");
            }
            var tab = tab(tabs, mapping.tabId(), mapping.headerRow());
            var input = read(connection, tab, saved);
            var baselines = connection.getBaselineJson() == null ? Map.<Integer, Baseline>of()
                    : json.readValue(connection.getBaselineJson(), BASELINES);
            plan = plan(property, saved, connection.getProofTab(), input, baselines, confirmedLeases, Set.of());
            if (!plan.writes().isEmpty() || !confirmedLeases.isEmpty()) {
                // Recheck reviewed dates and output coordinates just before applying the plan.
                var current = read(connection, tab, saved);
                if (!input.equals(current)) throw conflict("Trang tính vừa thay đổi. Sẽ kiểm tra lại trong lần đồng bộ kế tiếp.");
            }
            if (!plan.writes().isEmpty()) {
                var columns = new HashSet<Integer>();
                plan.writes().forEach(write -> columns.add(write.column()));
                var formulas = google.columns(connection.getSpreadsheetId(), tab, mapping.headerRow(), columns, true);
                var blockedTenantRows = new HashSet<Integer>();
                for (var write : plan.writes()) {
                    int column = write.column();
                    String value = cell(formulas.get(column), write.row() - mapping.headerRow() + 1);
                    boolean statusCell = column == mapping.writeColumn();
                    if (value.startsWith("=")) {
                        if (statusCell) throw conflict("Có công thức trong ô trạng thái cần ghi. Hãy dùng cột trạng thái bằng văn bản.");
                        blockedTenantRows.add(write.row());
                        continue;
                    }
                    String expected = input.value(write.row(), column, mapping.headerRow());
                    if ((statusCell || expected.isBlank()) && !value.equals(expected)) {
                        throw conflict("Ô trên Sheet vừa thay đổi. Sẽ kiểm tra lại trong lần đồng bộ kế tiếp.");
                    }
                }
                if (!blockedTenantRows.isEmpty()) {
                    plan = plan(property, saved, connection.getProofTab(), input, baselines, confirmedLeases, blockedTenantRows);
                }
                if (!plan.writes().isEmpty()) google.write(connection.getSpreadsheetId(), tab.id(), plan.writes());
            }
        } catch (AppException failure) {
            connection.setError(failure.getMessage());
            connection.setNextSyncAt(Instant.now().plus(interval));
            if(!Objects.equals(previousError,connection.getError()))changed(property);
            return;
        }
        for (var change : plan.imports()) {
            hostRooms.applySheetStatus(change.room(), change.status(), change.start(), change.end());
        }
        for (var change : plan.contracts()) {
            var draft = change.draft();
            var room = change.room();
            if (!draft.start().equals(room.getLeaseStartDate()) || !draft.end().equals(room.getLeaseEndDate())) {
                hostRooms.applySheetStatus(room, OCCUPIED, draft.start(), draft.end());
            }
            rentalContracts.recordSheetManagement(room, draft);
        }
        for (var change : plan.identityUpdates()) {
            rentalContracts.fillMissingSheetIdentity(change.room(), change.draft());
        }
        connection.setBaselineJson(encode(plan.baselines()));
        connection.setSummaryJson(encode(plan.summary()));
        connection.setError(null);
        connection.setLastSyncAt(Instant.now());
        renewWatch(connection);
        boolean watched=connection.getChannelExpiresAt()!=null && connection.getChannelExpiresAt().isAfter(Instant.now());
        connection.setNextSyncAt(Instant.now().plus(watched?Duration.ofHours(1):interval));
        if(!Objects.equals(previousSummary,connection.getSummaryJson())||!Objects.equals(previousBaseline,connection.getBaselineJson())||previousError!=null)changed(property);
    }

    /*
     * Thao tác chính đi qua «saved.mapping», «rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc», «property.getPropertyId», «property.getOwner», «byKey.computeIfAbsent».
     * Đầu vào gồm «property» (Property), «saved» (SavedMapping), «salt» (String), «input» (Read), «previous» (Map<Integer, Baseline>), «confirmedLeases» (Map<Integer, String>), «blockedTenantRows» (Set<Integer>).
     * Trả về «Plan».
     * Điểm dừng trong thân hàm gồm «(confirmedCount != confirmedLeases.size()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.preview», «RoomSheetSyncService.activate», «RoomSheetSyncService.synchronize».
     * H08855 · rooms.
     */
    private Plan plan(Property property, SavedMapping saved, String salt, Read input, Map<Integer, Baseline> previous,
                      Map<Integer, String> confirmedLeases, Set<Integer> blockedTenantRows) {
        var mapping = saved.mapping();
        var local = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(
                property.getPropertyId(), property.getOwner().getUserId());
        var byKey = new HashMap<String, List<Room>>();
        var baselines = new HashMap<Integer, Baseline>();
        var appliedRooms = new HashMap<Integer, String>();
        for (var room : local) {
            byKey.computeIfAbsent(RoomRules.numberKey(room.getRoomNumber()), key -> new ArrayList<>()).add(room);
            if (previous.containsKey(room.getRoomId())) baselines.put(room.getRoomId(), previous.get(room.getRoomId()));
        }
        var writes = new ArrayList<Cell>();
        var imports = new ArrayList<LocalChange>();
        var contracts = new ArrayList<ManagementChange>();
        var identityUpdates = new ArrayList<ManagementChange>();
        var issues = new ArrayList<Issue>();
        var reviews = new ArrayList<LeaseReview>();
        int confirmedCount = 0;
        int matched = 0, unlinked = 0;
        for (var entry : input.sources().entrySet()) {
            var candidates = byKey.get(entry.getKey());
            if (candidates == null) {
                unlinked++;
                continue;
            }
            matched++;
            if (candidates.size() != 1) {
                issues.add(new Issue(candidates.get(0).getRoomNumber(), "Mã phòng khớp với nhiều phòng trên NestHub."));
                continue;
            }
            var room = candidates.get(0);
            var source = entry.getValue();
            if (mapping.inferred() && source.cells().stream().anyMatch(cell -> !cell.value().isBlank() && status(cell.value(), mapping) == null)) {
                issues.add(new Issue(room.getRoomNumber(), "Cột Trạng thái NestHub chứa giá trị ngoài danh sách. Hãy kiểm tra trước khi ghi."));
                continue;
            }
            if (!Set.of(VACANT, OCCUPIED).contains(room.getStatus())) {
                issues.add(new Issue(room.getRoomNumber(), "Trạng thái phòng trên NestHub nằm ngoài phạm vi đồng bộ."));
                continue;
            }
            var prior = previous.get(room.getRoomId());
            var direction = source.issue() == null ? direction(prior, source, room.getStatus()) : null;
            if (direction == Direction.CONFLICT) {
                issues.add(new Issue(room.getRoomNumber(), "Cả Google Sheets và NestHub đã thay đổi. Hãy đối chiếu để hai bên cùng trạng thái."));
                continue;
            }
            Long exportedId = prior == null ? null : prior.exportedContractId();
            if (mapping.tenantColumn() != null && OCCUPIED.equals(room.getStatus())
                    && (direction != Direction.SHEET || prior == null || mapping.inferred() && VACANT.equals(source.status()))
                    && (source.issue() == null || mapping.inferred() || source.cells().stream().allMatch(cell -> cell.value().isBlank()))) {
                var export = rentalContracts.exportToSheet(room);
                if (export != null && !Objects.equals(exportedId, export.contractId())) {
                    var tenantWrites = export.writes(mapping, input, source);
                    if (tenantWrites == null) {
                        issues.add(new Issue(room.getRoomNumber(), "Dòng người thuê trên Sheet chưa trống hoặc có dữ liệu khác hợp đồng. Hãy đối chiếu trước khi ghi."));
                    } else if (tenantWrites.stream().anyMatch(write -> blockedTenantRows.contains(write.row()))) {
                        issues.add(new Issue(room.getRoomNumber(), "Ô thông tin người thuê trên Sheet có công thức. Hãy kiểm tra dòng này trước khi ghi."));
                    } else {
                        writes.addAll(tenantWrites);
                        exportedId = export.contractId();
                        direction = Direction.NESTHUB;
                    }
                }
            }
            if (direction == null) {
                issues.add(new Issue(room.getRoomNumber(), source.issue()));
                // In inferred mode an unresolved roster can still receive the room's existing status.
                if (mapping.inferred()) addWrites(writes, mapping, source, room.getStatus());
                continue;
            }
            String desired = room.getStatus();
            if (direction == Direction.SHEET) {
                if (source.management() == null && OCCUPIED.equals(source.status()) && mapping.endColumn() != null && source.start() == null) {
                    issues.add(new Issue(room.getRoomNumber(), "Ngày bắt đầu hoặc kết thúc thuê thiếu, không hợp lệ hoặc các dòng không khớp."));
                    continue;
                }
                try {
                    hostRooms.checkSheetStatusChange(room);
                } catch (AppException protectedLease) {
                    issues.add(new Issue(room.getRoomNumber(), "Phòng có hồ sơ thuê hoặc hợp đồng đang hoạt động. Hãy xử lý trên NestHub."));
                    continue;
                }
                desired = source.status();
            }
            RoomSheetManagementData.Draft draft = null;
            if (source.management() != null && direction != Direction.NESTHUB && OCCUPIED.equals(desired)) {
                if (source.management().issue() != null) {
                    issues.add(new Issue(room.getRoomNumber(), source.management().issue()));
                }
                draft = source.management().draft();
                if (draft != null) {
                    if (rentalContracts.alreadyImported(room, draft.start())) {
                        if (direction == Direction.SHEET) {
                            issues.add(new Issue(room.getRoomNumber(), "Ngày đến trùng hợp đồng tạm đã lưu. Hãy kiểm tra ngày đến thực tế trên Sheet."));
                            if (mapping.inferred()) addWrites(writes, mapping, source, room.getStatus());
                            continue;
                        }
                        if (draft.primary().identity() != null) identityUpdates.add(new ManagementChange(room, draft));
                        draft = null;
                    } else {
                        var history = tenancies.checkSheetHistory(room, draft.start(), draft.end());
                        if (direction == Direction.SHEET && history != CLEAR) {
                            var revision = source.fingerprint() + ":" + draft.start() + ":" + draft.end();
                            if (history == PROTECTED || !revision.equals(confirmedLeases.get(room.getRoomId()))) {
                                if (history == NEEDS_CONFIRMATION) {
                                    reviews.add(new LeaseReview(room.getRoomId(), room.getRoomNumber(), draft.start(), draft.end(), revision));
                                }
                                String message = history == NEEDS_CONFIRMATION
                                        ? "Kỳ thuê trên Sheet trùng kỳ của một hợp đồng tạm đã đóng. Hãy đối chiếu và xác nhận ngày thuê."
                                        : "Kỳ thuê trên Sheet trùng lịch sử thuê cần bảo vệ. Hãy kiểm tra ngày thuê và hồ sơ của phòng.";
                                issues.add(new Issue(room.getRoomNumber(), message));
                                if (mapping.inferred()) addWrites(writes, mapping, source, room.getStatus());
                                continue;
                            }
                            confirmedCount++;
                        }
                        if ((history == CLEAR || direction == Direction.SHEET) && managementAvailable(room, draft, issues)) {
                            contracts.add(new ManagementChange(room, draft));
                        } else {
                            draft = null;
                        }
                    }
                }
            }
            if (direction == Direction.SHEET) imports.add(new LocalChange(room, source.status(),
                    draft == null ? source.start() : draft.start(), draft == null ? source.end() : draft.end()));
            if (mapping.inferred() || direction == Direction.NESTHUB) addWrites(writes, mapping, source, desired);
            baselines.put(room.getRoomId(), new Baseline(source.fingerprint(), desired, exportedId));
            appliedRooms.put(room.getRoomId(), entry.getKey());
        }
        if (confirmedCount != confirmedLeases.size()) {
            throw conflict("Dữ liệu cần xác nhận đã thay đổi. Hãy đồng bộ lại để xem kỳ thuê mới nhất.");
        }
        var projected = input.afterWrites(saved, salt, writes);
        appliedRooms.forEach((id, key) -> baselines.computeIfPresent(id, (roomId, baseline) ->
                new Baseline(projected.sources().get(key).fingerprint(), baseline.localStatus(), baseline.exportedContractId())));
        var summary = new Summary(matched, imports.size(), writes.size(), unlinked, input.rowsWithoutRoom(),
                issues.size(), issues.stream().limit(40).toList(), contracts.size(), reviews.stream().limit(40).toList());
        return new Plan(writes, imports, contracts, identityUpdates, baselines, summary);
    }

    /*
     * Thao tác chính đi qua «OCCUPIED.equals», «room.getStatus», «room.getLeaseStartDate», «draft.start», «room.getLeaseEndDate».
     * Đầu vào gồm «room» (Room), «draft» (RoomSheetManagementData.Draft), «issues» (List<Issue>).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.plan».
     */
    private boolean managementAvailable(Room room, RoomSheetManagementData.Draft draft, List<Issue> issues) {
        if (OCCUPIED.equals(room.getStatus()) && room.getLeaseStartDate() != null
                && (!room.getLeaseStartDate().equals(draft.start()) || !Objects.equals(room.getLeaseEndDate(), draft.end()))) {
            issues.add(new Issue(room.getRoomNumber(), "Khoảng ngày trên Sheet chưa khớp với ngày thuê đang lưu trên NestHub."));
            return false;
        }
        try {
            tenancies.requireNoCurrent(room);
        } catch (AppException protectedLease) {
            return false;
        }
        return true;
    }

    /*
     * Thao tác chính đi qua «source.cells», «desired.equals», «status», «cell.value», «writes.add».
     * Đầu vào gồm «writes» (List<Cell>), «mapping» (Mapping), «source» (Source), «desired» (String).
     * Điểm dừng trong thân hàm gồm «(!Set.of(VACANT, OCCUPIED).contains(desired)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.plan».
     */
    private void addWrites(List<Cell> writes, Mapping mapping, Source source, String desired) {
        if (!Set.of(VACANT, OCCUPIED).contains(desired)) return;
        for (var cell : source.cells()) {
            if (!desired.equals(status(cell.value(), mapping))) {
                writes.add(new Cell(cell.row(), mapping.writeColumn(), mapping.writeValue(desired)));
            }
        }
    }

    /*
     * Thao tác chính đi qua «saved.mapping», «mapping.columns», «tab.columns», «conflict», «google.columns».
     * Đầu vào gồm «connection» (RoomSheetConnection), «tab» (Tab), «saved» (SavedMapping).
     * Trả về «Read».
     * Điểm dừng trong thân hàm gồm «(mapping.columns().stream().anyMatch((index)->index >= tab.columns())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.preview», «RoomSheetSyncService.activate», «RoomSheetSyncService.synchronize».
     */
    private Read read(RoomSheetConnection connection, Tab tab, SavedMapping saved) {
        var mapping = saved.mapping();
        if (mapping.columns().stream().anyMatch(index -> index >= tab.columns())) throw conflict("Cột đã ánh xạ không còn tồn tại.");
        var data = google.columns(connection.getSpreadsheetId(), tab, mapping.headerRow(), mapping.columns(), false);
        return RoomSheetData.read(saved, data, connection.getProofTab());
    }

    /*
     * Thao tác chính đi qua «mapping.validate», «google.headers», «connection.getSpreadsheetId», «mapping.headerRow», «mapping.columns».
     * Đầu vào gồm «connection» (RoomSheetConnection), «tab» (Tab), «mapping» (Mapping).
     * Trả về «SavedMapping».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(header.isBlank() || header.length() > 150) → dừng bằng ngoại lệ», «(mapping.inferred() && !MANAGED_HEADING.equals(fold(expected.get(mapping.outputColumn())))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.preview», «RoomSheetSyncService.activate».
     */
    private SavedMapping saveHeaders(RoomSheetConnection connection, Tab tab, Mapping mapping) {
        mapping.validate();
        var headers = google.headers(connection.getSpreadsheetId(), tab, mapping.headerRow());
        var expected = new TreeMap<Integer, String>();
        for (int index : mapping.columns()) {
            String header = cell(headers, index).strip();
            if (header.isBlank() || header.length() > 150) throw new BadRequestException("Các cột đã chọn cần tiêu đề từ 1 đến 150 ký tự.");
            expected.put(index, header);
        }
        if (mapping.inferred() && !MANAGED_HEADING.equals(fold(expected.get(mapping.outputColumn())))) {
            throw new BadRequestException("Hãy tạo một cột riêng có tiêu đề Trạng thái NestHub để ghi kết quả.");
        }
        return new SavedMapping(mapping, expected);
    }

    /*
     * Thao tác chính đi qua «google.headers», «connection.getSpreadsheetId», «headers.size», «headers.get», «header.isEmpty».
     * Đầu vào gồm «connection» (RoomSheetConnection), «tab» (Tab), «headerRow» (int).
     * Trả về «List<Column>» với các giá trị trực tiếp như «results».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.inspect».
     */
    private List<Column> headerColumns(RoomSheetConnection connection, Tab tab, int headerRow) {
        var headers = google.headers(connection.getSpreadsheetId(), tab, headerRow);
        var results = new ArrayList<Column>();
        for (int i = 0; i < headers.size(); i++) {
            String header = headers.get(i).strip();
            if (!header.isEmpty() && header.length() <= 150) results.add(new Column(i, header));
        }
        return results;
    }

    /*
     * Thao tác chính đi qua «google.requireEditor», «connection.getSpreadsheetId», «google.tabs», «tabs.stream», «tab.title».
     * Đầu vào gồm «connection» (RoomSheetConnection).
     * Trả về «List<Tab>».
     * Điểm dừng trong thân hàm gồm «(tabs.stream().noneMatch((tab)->tab.title().equals(connection.getProofTab()))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.inspect», «RoomSheetSyncService.preview», «RoomSheetSyncService.activate».
     */
    private List<Tab> verifiedTabs(RoomSheetConnection connection) {
        google.requireEditor(connection.getSpreadsheetId());
        var tabs = google.tabs(connection.getSpreadsheetId());
        if (tabs.stream().noneMatch(tab -> tab.title().equals(connection.getProofTab()))) {
            throw conflict("Chưa tìm thấy tab xác nhận. Tạo một tab mới với tên đã cấp rồi thử lại.");
        }
        return tabs.stream().filter(tab -> !tab.title().startsWith("NestHub-")).toList();
    }

    /*
     * Thao tác chính đi qua «tabs.stream», «entry.id», «entry.title», «entry.rows», «entry.columns».
     * Đầu vào gồm «tabs» (List<Tab>), «tabId» (int), «headerRow» (int).
     * Trả về «Tab» với các giá trị trực tiếp như «tab».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(tab.rows() - headerRow > GoogleSheetClient.MAX_DATA_ROWS) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.inspect», «RoomSheetSyncService.preview», «RoomSheetSyncService.activate».
     */
    private Tab tab(List<Tab> tabs, int tabId, int headerRow) {
        var tab = tabs.stream().filter(entry -> entry.id() == tabId && !entry.title().startsWith("NestHub-")
                        && headerRow >= 1 && headerRow <= 50 && headerRow <= entry.rows() && entry.columns() > 0)
                .findFirst().orElseThrow(() -> new BadRequestException("Trang tính hoặc dòng tiêu đề không hợp lệ."));
        if (tab.rows() - headerRow > GoogleSheetClient.MAX_DATA_ROWS) {
            throw new BadRequestException("Trang tính cần tối đa 2.000 dòng bên dưới tiêu đề. Hãy thu gọn số dòng của tab.");
        }
        return tab;
    }

    /*
     * Thao tác chính đi qua «Instant.now», «webhookUrl.isBlank», «connection.getNextWatchAt», «UUID.randomUUID», «google.watch».
     * Đầu vào gồm «connection» (RoomSheetConnection).
     * Điểm dừng trong thân hàm gồm «(webhookUrl.isBlank() || connection.getNextWatchAt() != null && connection.getNextWatchAt().isAfter(now)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize».
     */
    private void renewWatch(RoomSheetConnection connection) {
        var now = Instant.now();
        if (webhookUrl.isBlank() || connection.getNextWatchAt() != null && connection.getNextWatchAt().isAfter(now)) return;
        String channelId = UUID.randomUUID().toString();
        String secret = (UUID.randomUUID().toString() + UUID.randomUUID()).replace("-", "");
        try {
            var channel = google.watch(connection.getSpreadsheetId(), webhookUrl, channelId, secret, now.plus(Duration.ofHours(23)));
            connection.setChannelId(channelId);
            connection.setLastMessageNumber(java.math.BigInteger.ZERO);
            connection.setChannelToken(secret);
            connection.setResourceId(channel.resourceId());
            connection.setChannelExpiresAt(channel.expiresAt());
            connection.setNextWatchAt(channel.expiresAt().minus(Duration.ofMinutes(10)));
        } catch (AppException unavailable) {
            connection.setNextWatchAt(now.plus(Duration.ofMinutes(15)));
        }
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «users.findForRegistrationUpdate», «owned», «hostRooms.active».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «Property» với các giá trị trực tiếp như «property».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.prepare», «RoomSheetSyncService.activate», «RoomSheetSyncService.syncNow».
     * H08864 · users.
     */
    private Property hostForUpdate(Integer propertyId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        users.findForRegistrationUpdate(ownerId).orElseThrow(RoomSheetSyncService::notConnected);
        var property = owned(propertyId, ownerId);
        hostRooms.active(property);
        return property;
    }

    /*
     * Thao tác chính đi qua «properties.findById», «p.getOwner».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Property».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.state», «RoomSheetSyncService.prepare», «RoomSheetSyncService.inspect».
     * H08865 · properties.
     */
    private Property owned(Integer propertyId, Integer ownerId) {
        return properties.findById(propertyId).filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
    }

    /*
     * Thao tác chính đi qua «google.configured», «google.email», «connection.getMappingJson», «json.readValue», «connection.getSummaryJson».
     * Đầu vào gồm «connection» (RoomSheetConnection).
     * Trả về «State».
     * Điểm dừng trong thân hàm gồm «(connection == null) → trả về sớm».
     * Điểm gọi trong mã gồm «HostRoomSheetController.state», «RoomSheetSyncService.state», «RoomSheetSyncService.prepare».
     */
    private State state(RoomSheetConnection connection) {
        boolean configured = google.configured();
        String email = configured ? google.email() : null;
        if (connection == null) return new State(configured, email, null, null, false, null, null, null, null, null, false);
        var raw = connection.getMappingJson();
        var mapping = raw == null ? null : json.readValue(raw, SavedMapping.class).mapping();
        var summary = connection.getSummaryJson() == null ? null : json.readValue(connection.getSummaryJson(), Summary.class);
        return new State(configured, email, "https://docs.google.com/spreadsheets/d/" + connection.getSpreadsheetId() + "/edit",
                connection.getProofTab(), mapping != null, mapping, connection.getLastSyncAt(), connection.getNextSyncAt(),
                connection.getError(), summary, connection.getChannelExpiresAt() != null && connection.getChannelExpiresAt().isAfter(Instant.now()));
    }

    /*
     * Thao tác chính đi qua «connection.getMappingJson», «conflict».
     * Đầu vào gồm «connection» (RoomSheetConnection).
     * Trả về «RoomSheetConnection» với các giá trị trực tiếp như «connection».
     * Điểm dừng trong thân hàm gồm «(connection.getMappingJson() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.inspect», «RoomSheetSyncService.preview», «RoomSheetSyncService.activate».
     */
    private RoomSheetConnection draft(RoomSheetConnection connection) {
        if (connection.getMappingJson() != null) throw conflict("Hãy ngắt kết nối trước khi thiết lập ánh xạ mới.");
        return connection;
    }

    /*
     * Thao tác chính đi qua «SHEET_LINK.matcher», «link.strip», «match.matches», «match.group».
     * Đầu vào gồm «link» (String).
     * Trả về «String».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!match.matches()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.prepare».
     */
    static String spreadsheetId(String link) {
        var match = SHEET_LINK.matcher(link.strip());
        if (!match.matches()) throw new BadRequestException("Nhập liên kết Google Sheets dạng docs.google.com/spreadsheets/d/…");
        return match.group(1);
    }

    /*
     * Thao tác chính đi qua «json.writeValueAsString».
     * Đầu vào gồm «value» (Object).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.activate», «RoomSheetSyncService.synchronize».
     */
    private String encode(Object value) {
        return json.writeValueAsString(value);
    }

    /*
     * Thao tác chính đi qua «url.isBlank», «URI.create», «parsed.getScheme», «parsed.getHost», «parsed.getUserInfo».
     * Đầu vào gồm «url» · địa chỉ (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(url.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.RoomSheetSyncService».
     */
    private static String callbackUrl(String url) {
        if (url.isBlank()) return "";
        var parsed = URI.create(url);
        if (!"https".equalsIgnoreCase(parsed.getScheme()) || parsed.getHost() == null || parsed.getUserInfo() != null
                || !WEBHOOK_PATH.equals(parsed.getPath()) || parsed.getQuery() != null || parsed.getFragment() != null) {
            throw new IllegalArgumentException("app.room-sheet.webhook-url must be the public HTTPS callback URL");
        }
        return parsed.toASCIIString();
    }

    /*
     * Xử lý «notConnected» trong phạm vi phòng · bảng tính · dịch vụ.
     * Trả về «ResourceNotFoundException».
     */
    private static ResourceNotFoundException notConnected() {
        return new ResourceNotFoundException("Chưa thiết lập kết nối Google Sheets.");
    }

    /*
     * Xử lý «conflict» trong phạm vi phòng · bảng tính · dịch vụ.
     * Đầu vào gồm «message» (String).
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.prepare», «RoomSheetSyncService.activate», «RoomSheetSyncService.syncNow».
     */
    private static AppException conflict(String message) {
        return new AppException(message, HttpStatus.CONFLICT);
    }
}
