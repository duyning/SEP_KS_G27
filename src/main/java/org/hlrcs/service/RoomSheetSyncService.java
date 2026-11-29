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
import java.util.*;
import java.util.regex.Pattern;

import static org.hlrcs.service.RoomSheetData.*;

@Service
public class RoomSheetSyncService {
    public static final String WEBHOOK_PATH = "/api/integrations/google-drive/room-sheets";
    private static final Pattern SHEET_LINK = Pattern.compile("https://docs\\.google\\.com/spreadsheets/d/([A-Za-z0-9_-]{10,128})(?:/[^#?]*)?(?:[?#].*)?");
    private static final String MANAGED_HEADING = "TRANG THAI NESTHUB";
    private static final TypeReference<Map<Integer, Baseline>> BASELINES = new TypeReference<>() {};

    public record State(boolean configured, String serviceEmail, String spreadsheetUrl, String proofTab,
                        boolean active, Mapping mapping, Instant lastSyncAt, Instant nextSyncAt, String error, Summary summary,
                        boolean webhookActive) {}
    public record Column(int index, String title) {}
    public record Inspection(List<Tab> tabs, List<Column> columns) {}
    public record Issue(String room, String message) {}
    public record Summary(int matchedRooms, int importedRooms, int exportedCells, int unlinkedGroups, int unlinkedRows,
                          int issueCount, List<Issue> issues, Integer managementContracts) {}
    private record LocalChange(Room room, String status, java.time.LocalDate start, java.time.LocalDate end) {}
    private record ManagementChange(Room room, RoomSheetManagementData.Draft draft) {}
    private record Plan(List<Cell> writes, List<LocalChange> imports, List<ManagementChange> contracts,
                        Map<Integer, Baseline> baselines, Summary summary) {}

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

    @Transactional(readOnly = true)
    public State state(Integer propertyId) {
        owned(propertyId, auth.getCurrentUser().getUserId());
        return state(connections.findById(propertyId).orElse(null));
    }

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
        return state(connection);
    }

    @Transactional(readOnly = true)
    public Inspection inspect(Integer propertyId, Integer tabId, int headerRow) {
        owned(propertyId, auth.getCurrentUser().getUserId());
        var connection = draft(connections.findById(propertyId).orElseThrow(RoomSheetSyncService::notConnected));
        var tabs = verifiedTabs(connection);
        if (tabId == null) return new Inspection(tabs, List.of());
        var tab = tab(tabs, tabId, headerRow);
        return new Inspection(tabs, headerColumns(connection, tab, headerRow));
    }

    @Transactional(readOnly = true)
    public Summary preview(Integer propertyId, Mapping mapping) {
        var property = owned(propertyId, auth.getCurrentUser().getUserId());
        var connection = draft(connections.findById(propertyId).orElseThrow(RoomSheetSyncService::notConnected));
        var tab = tab(verifiedTabs(connection), mapping.tabId(), mapping.headerRow());
        var saved = saveHeaders(connection, tab, mapping);
        var input = read(connection, tab, saved);
        return plan(property, mapping, input, Map.of()).summary();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public State activate(Integer propertyId, Mapping mapping) {
        var property = hostForUpdate(propertyId);
        var connection = draft(connections.lock(propertyId).orElseThrow(RoomSheetSyncService::notConnected));
        var tab = tab(verifiedTabs(connection), mapping.tabId(), mapping.headerRow());
        var saved = saveHeaders(connection, tab, mapping);
        var preview = plan(property, mapping, read(connection, tab, saved), Map.of()).summary();
        if (preview.matchedRooms() == 0) throw new BadRequestException("Chưa có mã phòng nào khớp với nhà trọ.");
        connection.setSourceKey(connection.getSpreadsheetId() + ":" + tab.id());
        connection.setMappingJson(encode(saved));
        connection.setSummaryJson(encode(preview));
        connection.setNextSyncAt(Instant.now());
        try {
            connections.flush();
        } catch (org.springframework.dao.DataIntegrityViolationException duplicate) {
            throw conflict("Trang tính này đang được kết nối với một nhà trọ khác.");
        }
        return state(connection);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void disconnect(Integer propertyId) {
        var user = auth.getCurrentUser();
        owned(propertyId, user.getUserId());
        users.findForRegistrationUpdate(user.getUserId()).orElseThrow(RoomSheetSyncService::notConnected);
        connections.lock(propertyId).ifPresent(connections::delete);
    }

    @Transactional(readOnly = true)
    public List<Integer> due() {
        if (!google.configured()) return List.of();
        return connections.due(Instant.now(), PageRequest.of(0, 12));
    }

    @Transactional
    public void deferAfterFailure(Integer propertyId) {
        var now = Instant.now();
        connections.defer(propertyId, now, now.plus(interval), "Đồng bộ gặp lỗi. NestHub sẽ thử lại ở lượt kế tiếp.");
    }

    @Transactional
    public void wake(String channelId, String channelToken, String resourceId, String resourceState) {
        if (channelId.length() != 36 || !channelToken.matches("[a-f0-9]{64}") || resourceId.isBlank()
                || resourceId.length() > 255 || !Set.of("update", "change", "trash", "untrash", "remove").contains(resourceState)) return;
        connections.wake(channelId, channelToken, resourceId, Instant.now());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public State syncNow(Integer propertyId) {
        var property = hostForUpdate(propertyId);
        var connection = connections.lock(propertyId).filter(c -> c.getMappingJson() != null)
                .orElseThrow(RoomSheetSyncService::notConnected);
        if (connection.getLastSyncAt() != null && connection.getLastSyncAt().plusSeconds(10).isAfter(Instant.now())) {
            throw conflict("Vừa đồng bộ. Vui lòng thử lại sau vài giây.");
        }
        synchronize(property, connection);
        return state(connection);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void poll(Integer propertyId) {
        var property = properties.findById(propertyId).orElse(null);
        if (property == null) {
            connections.lock(propertyId).ifPresent(connections::delete);
            return;
        }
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
        synchronize(property, connection);
    }

    private void synchronize(Property property, RoomSheetConnection connection) {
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
            plan = plan(property, mapping, input, baselines);
            if (!plan.writes().isEmpty()) {
                // Recheck headers, room keys, inputs and output coordinates just before a batch write.
                var current = read(connection, tab, saved);
                if (!input.equals(current)) throw conflict("Trang tính vừa thay đổi. Sẽ kiểm tra lại trong lần đồng bộ kế tiếp.");
                var targets = new HashMap<Integer, String>();
                input.sources().values().forEach(source -> source.cells().forEach(cell -> targets.put(cell.row(), cell.value())));
                var formulas = google.columns(connection.getSpreadsheetId(), tab, mapping.headerRow(), Set.of(mapping.writeColumn()), true);
                for (var write : plan.writes()) {
                    String value = cell(formulas.get(mapping.writeColumn()), write.row() - mapping.headerRow() + 1);
                    if (value.startsWith("=")) throw conflict("Có công thức trong ô trạng thái cần ghi. Hãy dùng cột trạng thái bằng văn bản.");
                    if (!value.equals(targets.get(write.row()))) throw conflict("Ô trạng thái vừa thay đổi. Sẽ kiểm tra lại trong lần đồng bộ kế tiếp.");
                }
                google.write(connection.getSpreadsheetId(), tab.id(), plan.writes());
            }
        } catch (AppException failure) {
            connection.setError(failure.getMessage());
            connection.setNextSyncAt(Instant.now().plus(interval));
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
        connection.setBaselineJson(encode(plan.baselines()));
        connection.setSummaryJson(encode(plan.summary()));
        connection.setError(null);
        connection.setLastSyncAt(Instant.now());
        connection.setNextSyncAt(Instant.now().plus(interval));
        renewWatch(connection);
    }

    private Plan plan(Property property, Mapping mapping, Read input, Map<Integer, Baseline> previous) {
        var local = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(
                property.getPropertyId(), property.getOwner().getUserId());
        var byKey = new HashMap<String, List<Room>>();
        var baselines = new HashMap<Integer, Baseline>();
        for (var room : local) {
            byKey.computeIfAbsent(RoomRules.numberKey(room.getRoomNumber()), key -> new ArrayList<>()).add(room);
            if (previous.containsKey(room.getRoomId())) baselines.put(room.getRoomId(), previous.get(room.getRoomId()));
        }
        var writes = new ArrayList<Cell>();
        var imports = new ArrayList<LocalChange>();
        var contracts = new ArrayList<ManagementChange>();
        var issues = new ArrayList<Issue>();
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
            if (source.issue() != null) {
                issues.add(new Issue(room.getRoomNumber(), source.issue()));
                // In inferred mode an unresolved roster can still receive the room's existing status.
                if (mapping.inferred()) addWrites(writes, mapping, source, room.getStatus());
                continue;
            }
            if (!Set.of(VACANT, OCCUPIED).contains(room.getStatus())) {
                issues.add(new Issue(room.getRoomNumber(), "Trạng thái phòng trên NestHub nằm ngoài phạm vi đồng bộ."));
                continue;
            }
            var direction = direction(previous.get(room.getRoomId()), source, room.getStatus());
            if (direction == Direction.CONFLICT) {
                issues.add(new Issue(room.getRoomNumber(), "Cả Google Sheets và NestHub đã thay đổi. Hãy đối chiếu để hai bên cùng trạng thái."));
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
                draft = source.management().draft();
                if (draft == null) {
                    issues.add(new Issue(room.getRoomNumber(), source.management().issue()));
                } else if (rentalContracts.alreadyImported(room, draft.start()) || tenancies.hasSheetLeaseOverlap(room, draft.start())) {
                    if (direction == Direction.SHEET) {
                        issues.add(new Issue(room.getRoomNumber(), "Ngày đến thuộc đợt thuê đã lưu. Kiểm tra hồ sơ trước khi mở lại phòng."));
                        continue;
                    }
                    draft = null;
                } else if (managementAvailable(room, draft, issues)) {
                    contracts.add(new ManagementChange(room, draft));
                } else {
                    draft = null;
                }
            }
            if (direction == Direction.SHEET) imports.add(new LocalChange(room, source.status(),
                    draft == null ? source.start() : draft.start(), draft == null ? source.end() : draft.end()));
            if (mapping.inferred() || direction == Direction.NESTHUB) addWrites(writes, mapping, source, desired);
            // The explicit column also serves as input. Record the value we just wrote as its baseline.
            String expected = !mapping.inferred() && direction == Direction.NESTHUB ? source.oppositeFingerprint() : source.fingerprint();
            baselines.put(room.getRoomId(), new Baseline(expected, desired));
        }
        var summary = new Summary(matched, imports.size(), writes.size(), unlinked, input.rowsWithoutRoom(),
                issues.size(), issues.stream().limit(40).toList(), contracts.size());
        return new Plan(writes, imports, contracts, baselines, summary);
    }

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

    private void addWrites(List<Cell> writes, Mapping mapping, Source source, String desired) {
        if (!Set.of(VACANT, OCCUPIED).contains(desired)) return;
        for (var cell : source.cells()) {
            if (!desired.equals(status(cell.value(), mapping))) {
                writes.add(new Cell(cell.row(), mapping.writeColumn(), mapping.writeValue(desired)));
            }
        }
    }

    private Read read(RoomSheetConnection connection, Tab tab, SavedMapping saved) {
        var mapping = saved.mapping();
        if (mapping.columns().stream().anyMatch(index -> index >= tab.columns())) throw conflict("Cột đã ánh xạ không còn tồn tại.");
        var data = google.columns(connection.getSpreadsheetId(), tab, mapping.headerRow(), mapping.columns(), false);
        return RoomSheetData.read(saved, data, connection.getProofTab());
    }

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

    private List<Column> headerColumns(RoomSheetConnection connection, Tab tab, int headerRow) {
        var headers = google.headers(connection.getSpreadsheetId(), tab, headerRow);
        var results = new ArrayList<Column>();
        for (int i = 0; i < headers.size(); i++) {
            String header = headers.get(i).strip();
            if (!header.isEmpty() && header.length() <= 150) results.add(new Column(i, header));
        }
        return results;
    }

    private List<Tab> verifiedTabs(RoomSheetConnection connection) {
        google.requireEditor(connection.getSpreadsheetId());
        var tabs = google.tabs(connection.getSpreadsheetId());
        if (tabs.stream().noneMatch(tab -> tab.title().equals(connection.getProofTab()))) {
            throw conflict("Chưa tìm thấy tab xác nhận. Tạo một tab mới với tên đã cấp rồi thử lại.");
        }
        return tabs.stream().filter(tab -> !tab.title().startsWith("NestHub-")).toList();
    }

    private Tab tab(List<Tab> tabs, int tabId, int headerRow) {
        var tab = tabs.stream().filter(entry -> entry.id() == tabId && !entry.title().startsWith("NestHub-")
                        && headerRow >= 1 && headerRow <= 50 && headerRow <= entry.rows() && entry.columns() > 0)
                .findFirst().orElseThrow(() -> new BadRequestException("Trang tính hoặc dòng tiêu đề không hợp lệ."));
        if (tab.rows() - headerRow > GoogleSheetClient.MAX_DATA_ROWS) {
            throw new BadRequestException("Trang tính cần tối đa 2.000 dòng bên dưới tiêu đề. Hãy thu gọn số dòng của tab.");
        }
        return tab;
    }

    private void renewWatch(RoomSheetConnection connection) {
        var now = Instant.now();
        if (webhookUrl.isBlank() || connection.getNextWatchAt() != null && connection.getNextWatchAt().isAfter(now)) return;
        String channelId = UUID.randomUUID().toString();
        String secret = (UUID.randomUUID().toString() + UUID.randomUUID()).replace("-", "");
        try {
            var channel = google.watch(connection.getSpreadsheetId(), webhookUrl, channelId, secret, now.plus(Duration.ofHours(23)));
            connection.setChannelId(channelId);
            connection.setChannelToken(secret);
            connection.setResourceId(channel.resourceId());
            connection.setChannelExpiresAt(channel.expiresAt());
            connection.setNextWatchAt(channel.expiresAt().minus(Duration.ofMinutes(10)));
        } catch (AppException unavailable) {
            connection.setNextWatchAt(now.plus(Duration.ofMinutes(15)));
        }
    }

    private Property hostForUpdate(Integer propertyId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        users.findForRegistrationUpdate(ownerId).orElseThrow(RoomSheetSyncService::notConnected);
        var property = owned(propertyId, ownerId);
        hostRooms.active(property);
        return property;
    }

    private Property owned(Integer propertyId, Integer ownerId) {
        return properties.findById(propertyId).filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
    }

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

    private RoomSheetConnection draft(RoomSheetConnection connection) {
        if (connection.getMappingJson() != null) throw conflict("Hãy ngắt kết nối trước khi thiết lập ánh xạ mới.");
        return connection;
    }

    static String spreadsheetId(String link) {
        var match = SHEET_LINK.matcher(link.strip());
        if (!match.matches()) throw new BadRequestException("Nhập liên kết Google Sheets dạng docs.google.com/spreadsheets/d/…");
        return match.group(1);
    }

    private String encode(Object value) {
        return json.writeValueAsString(value);
    }

    private static String callbackUrl(String url) {
        if (url.isBlank()) return "";
        var parsed = URI.create(url);
        if (!"https".equalsIgnoreCase(parsed.getScheme()) || parsed.getHost() == null || parsed.getUserInfo() != null
                || !WEBHOOK_PATH.equals(parsed.getPath()) || parsed.getQuery() != null || parsed.getFragment() != null) {
            throw new IllegalArgumentException("app.room-sheet.webhook-url must be the public HTTPS callback URL");
        }
        return parsed.toASCIIString();
    }

    private static ResourceNotFoundException notConnected() {
        return new ResourceNotFoundException("Chưa thiết lập kết nối Google Sheets.");
    }

    private static AppException conflict(String message) {
        return new AppException(message, HttpStatus.CONFLICT);
    }
}
