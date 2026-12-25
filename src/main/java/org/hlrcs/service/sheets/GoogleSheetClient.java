/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho Google · bảng tính.
 * Phụ thuộc nội bộ gồm «MediaType.java», «AppException.java».
 * Được tham chiếu từ «BillingNotificationService.java», «RoomSheetData.java», «RoomSheetManagementData.java», «RoomSheetSyncService.java», «RoomSheetSyncTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleSheetClient», «Tab», «Cell», «Channel», «Credential», «AccessToken», «timedClient».
 * GoogleSheetClient.java · F01879 · docs/modules/M04.md.
 */
package org.hlrcs.service.sheets;

import io.jsonwebtoken.Jwts;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

/* Cung cấp «GoogleSheetClient» trong phạm vi Google · bảng tính. */
@Component
public class GoogleSheetClient {
    private static final String TOKEN = "https://oauth2.googleapis.com/token";
    private static final String SHEETS = "https://sheets.googleapis.com/v4/spreadsheets/{id}";
    private static final String DRIVE = "https://www.googleapis.com/drive/v3/files/{id}";
    private static final String SCOPES = "https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.metadata.readonly";
    public static final int MAX_COLUMNS = 60;
    public static final int MAX_DATA_ROWS = 2000;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Tab». */
    public record Tab(int id, String title, int rows, int columns) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Cell». */
    public record Cell(int row, int column, String value) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Channel». */
    public record Channel(String resourceId, Instant expiresAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Credential». */
    private record Credential(String email, String keyId, PrivateKey key) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý token. */
    private record AccessToken(String value, Instant validUntil) {}

    private final ObjectMapper json;
    private final RestClient http;
    private final String credentialsFile;
    private Credential credential;
    private AccessToken accessToken;

    /*
     * Khởi tạo «GoogleSheetClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «credentialsFile» (String @Value(…)).
     * Thao tác chính đi qua «this», «timedClient».
     */
    @Autowired
    public GoogleSheetClient(ObjectMapper json, @Value("${app.room-sheet.credentials-file:}") String credentialsFile) {
        this(json, credentialsFile, timedClient());
    }

    /*
     * Khởi tạo «GoogleSheetClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper), «credentialsFile» (String), «http» (RestClient).
     */
    GoogleSheetClient(ObjectMapper json, String credentialsFile, RestClient http) {
        this.json = json;
        this.credentialsFile = credentialsFile;
        this.http = http;
    }

    /*
     * Thao tác chính đi qua «HttpClient.newBuilder», «Duration.ofSeconds», «factory.setReadTimeout», «RestClient.builder».
     * Trả về «RestClient».
     * Điểm gọi trong mã gồm «GoogleSheetClient.GoogleSheetClient».
     */
    private static RestClient timedClient() {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build());
        factory.setReadTimeout(Duration.ofSeconds(8));
        return RestClient.builder().requestFactory(factory).build();
    }

    /*
     * Thao tác chính đi qua «credentialsFile.isBlank».
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.due», «RoomSheetSyncService.state», «GoogleSheetClient.loadCredential».
     */
    public boolean configured() {
        return !credentialsFile.isBlank();
    }

    /*
     * Thao tác chính đi qua «loadCredential».
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.prepare», «RoomSheetSyncService.state», «RoomSheetSyncTests.setup».
     */
    public String email() {
        return loadCredential().email();
    }

    /*
     * Thao tác chính đi qua «google», «http.get», «headers.setBearerAuth», «token», «result.path».
     * Đầu vào gồm «spreadsheetId» (String).
     * Trả về «List<Tab>» với các giá trị trực tiếp như «tabs».
     * Điểm dừng trong thân hàm gồm «(!….equals(property.path(…).asString())) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize», «RoomSheetSyncService.verifiedTabs», «RoomSheetSyncTests.setup».
     */
    public List<Tab> tabs(String spreadsheetId) {
        var result = google(() -> http.get().uri(SHEETS + "?fields=sheets(properties(sheetId,title,sheetType,gridProperties(rowCount,columnCount)))",
                spreadsheetId).headers(headers -> headers.setBearerAuth(token())).retrieve().body(JsonNode.class));
        var tabs = new ArrayList<Tab>();
        for (var entry : result.path("sheets")) {
            var property = entry.path("properties");
            if (!"GRID".equals(property.path("sheetType").asString())) continue;
            var dimensions = property.path("gridProperties");
            tabs.add(new Tab(property.path("sheetId").asInt(), property.path("title").asString(),
                    dimensions.path("rowCount").asInt(), dimensions.path("columnCount").asInt()));
        }
        return tabs;
    }

    /*
     * Thao tác chính đi qua «google», «http.get», «headers.setBearerAuth», «token», «file.path».
     * Đầu vào gồm «spreadsheetId» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!….equals(file.path(…).asString()) || file.path(…).asBoolean()) → dừng bằng ngoại lệ», «(!file.path(…).path(…).asBoolean()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize», «RoomSheetSyncService.verifiedTabs».
     */
    public void requireEditor(String spreadsheetId) {
        var file = google(() -> http.get().uri(DRIVE + "?fields=mimeType,trashed,capabilities(canEdit)&supportsAllDrives=true",
                spreadsheetId).headers(headers -> headers.setBearerAuth(token())).retrieve().body(JsonNode.class));
        if (!"application/vnd.google-apps.spreadsheet".equals(file.path("mimeType").asString()) || file.path("trashed").asBoolean()) {
            throw new AppException("Hãy chọn bảng tính Google Sheets đang hoạt động.", HttpStatus.BAD_REQUEST);
        }
        if (!file.path("capabilities").path("canEdit").asBoolean()) {
            throw new AppException("Email kết nối cần quyền Người chỉnh sửa trên Google Sheets.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «range», «tab.id», «tab.columns», «read», «response.path».
     * Đầu vào gồm «spreadsheetId» (String), «tab» (Tab), «headerRow» (int).
     * Trả về «List<String>» với các giá trị trực tiếp như «result».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.saveHeaders», «RoomSheetSyncService.headerColumns», «RoomSheetSyncTests.setup».
     */
    public List<String> headers(String spreadsheetId, Tab tab, int headerRow) {
        var ranges = List.of(range(tab.id(), headerRow - 1, headerRow, 0, Math.min(tab.columns(), MAX_COLUMNS)));
        var response = read(spreadsheetId, ranges, "ROWS", "FORMATTED_VALUE");
        var row = response.path("valueRanges").path(0).path("valueRange").path("values").path(0);
        var result = new ArrayList<String>();
        row.forEach(value -> result.add(value.asString()));
        return result;
    }

    // Column keys are zero based. Index zero in every returned column is the header row.
    /*
     * Thao tác chính đi qua «tab.rows», «columns.stream», «range», «tab.id», «read».
     * Đầu vào gồm «spreadsheetId» (String), «tab» (Tab), «headerRow» (int), «columns» (Set<Integer>), «formulas» (boolean).
     * Trả về «Map<Integer, List<String>>» với các giá trị trực tiếp như «result».
     * Điểm dừng trong thân hàm gồm «(!columns.contains(column) || grid.path(…).asInt() != tab.id()) → bỏ qua lượt này», «(!result.keySet().equals(columns)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize», «RoomSheetSyncService.read», «RoomSheetSyncTests.setup».
     */
    public Map<Integer, List<String>> columns(String spreadsheetId, Tab tab, int headerRow, Set<Integer> columns, boolean formulas) {
        int last = tab.rows();
        var ranges = columns.stream().sorted().map(column -> range(tab.id(), headerRow - 1, last, column, column + 1)).toList();
        var response = read(spreadsheetId, ranges, "COLUMNS", formulas ? "FORMULA" : "FORMATTED_VALUE");
        var result = new HashMap<Integer, List<String>>();
        for (var matched : response.path("valueRanges")) {
            for (var filter : matched.path("dataFilters")) {
                var grid = filter.path("gridRange");
                int column = grid.path("startColumnIndex").asInt();
                if (!columns.contains(column) || grid.path("sheetId").asInt() != tab.id()) continue;
                var data = new ArrayList<String>();
                matched.path("valueRange").path("values").path(0).forEach(value -> data.add(value.asString()));
                result.put(column, data);
            }
        }
        if (!result.keySet().equals(columns)) throw unavailable();
        return result;
    }

    /*
     * Thao tác chính đi qua «cells.isEmpty», «cells.stream», «range», «cell.row», «cell.column».
     * Đầu vào gồm «spreadsheetId» (String), «tabId» (int), «cells» (List<Cell>).
     * Điểm dừng trong thân hàm gồm «(cells.isEmpty()) → trả về sớm», «(result.path(…).asInt() != cells.size()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize».
     */
    public void write(String spreadsheetId, int tabId, List<Cell> cells) {
        if (cells.isEmpty()) return;
        var data = cells.stream().map(cell -> new DataValue(
                new DataFilter(range(tabId, cell.row(), cell.row() + 1, cell.column(), cell.column() + 1)),
                List.of(List.of(cell.value())))).toList();
        var result = google(() -> http.post().uri(SHEETS + "/values:batchUpdateByDataFilter", spreadsheetId)
                .headers(headers -> headers.setBearerAuth(token()))
                .body(Map.of("valueInputOption", "RAW", "data", data)).retrieve().body(JsonNode.class));
        if (result.path("totalUpdatedCells").asInt() != cells.size()) throw unavailable();
    }

    /*
     * Thao tác chính đi qua «google», «http.post», «headers.setBearerAuth», «token», «Long.toString».
     * Đầu vào gồm «spreadsheetId» (String), «url» · địa chỉ (String), «channelId» (String), «channelToken» (String), «expiresAt» (Instant).
     * Trả về «Channel».
     * Điểm dừng trong thân hàm gồm «(resource.isBlank() || expiry <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.renewWatch», «RoomSheetSyncTests.setup».
     */
    public Channel watch(String spreadsheetId, String url, String channelId, String channelToken, Instant expiresAt) {
        var result = google(() -> http.post().uri(DRIVE + "/watch?supportsAllDrives=true", spreadsheetId)
                .headers(headers -> headers.setBearerAuth(token()))
                .body(Map.of("id", channelId, "token", channelToken, "type", "web_hook", "address", url,
                        "expiration", Long.toString(expiresAt.toEpochMilli())))
                .retrieve().body(JsonNode.class));
        String resource = result.path("resourceId").asString();
        long expiry = result.path("expiration").asLong();
        if (resource.isBlank() || expiry <= 0) throw unavailable();
        return new Channel(resource, Instant.ofEpochMilli(expiry));
    }

    /*
     * Thao tác chính đi qua «google», «http.post», «headers.setBearerAuth», «token», «ranges.stream».
     * Đầu vào gồm «id» · định danh (String), «ranges» (List<GridRange>), «orientation» (String), «render» (String).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «GoogleSheetClient.headers», «GoogleSheetClient.columns».
     */
    private JsonNode read(String id, List<GridRange> ranges, String orientation, String render) {
        return google(() -> http.post().uri(SHEETS + "/values:batchGetByDataFilter", id)
                .headers(headers -> headers.setBearerAuth(token()))
                .body(Map.of("dataFilters", ranges.stream().map(DataFilter::new).toList(), "majorDimension", orientation,
                        "valueRenderOption", render))
                .retrieve().body(JsonNode.class));
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «GridRange». */
    private record GridRange(int sheetId, int startRowIndex, int endRowIndex, int startColumnIndex, int endColumnIndex) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DataFilter». */
    private record DataFilter(GridRange gridRange) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DataValue». */
    private record DataValue(DataFilter dataFilter, List<List<String>> values) {}

    /*
     * Xử lý «range» trong phạm vi Google · bảng tính.
     * Đầu vào gồm «tab» (int), «firstRow» (int), «lastRow» (int), «firstColumn» (int), «lastColumn» (int).
     * Trả về «GridRange».
     * Điểm gọi trong mã gồm «GoogleSheetClient.headers», «GoogleSheetClient.columns», «GoogleSheetClient.write».
     */
    private GridRange range(int tab, int firstRow, int lastRow, int firstColumn, int lastColumn) {
        return new GridRange(tab, firstRow, lastRow, firstColumn, lastColumn);
    }

    /*
     * Thao tác chính đi qua «configured», «Files.newInputStream», «Path.of», «json.readTree», «key.path».
     * Trả về «Credential» với các giá trị trực tiếp như «credential».
     * Có nhánh phát sinh «AppException», «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(credential != null) → trả về sớm», «(!configured()) → dừng bằng ngoại lệ», «(!….equals(key.path(…).asString()) || !email.endsWith(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleSheetClient.email», «GoogleSheetClient.token».
     */
    private synchronized Credential loadCredential() {
        if (credential != null) return credential;
        if (!configured()) throw new AppException("Máy chủ chưa cấu hình email kết nối Google Sheets.", HttpStatus.SERVICE_UNAVAILABLE);
        try (var input = Files.newInputStream(Path.of(credentialsFile))) {
            var key = json.readTree(input);
            String email = key.path("client_email").asString();
            if (!"service_account".equals(key.path("type").asString()) || !email.endsWith(".gserviceaccount.com")) throw new IllegalArgumentException();
            String pem = key.path("private_key").asString()
                    .replace("-----BEGIN PRIVATE KEY-----", "").replace("-----END PRIVATE KEY-----", "").replaceAll("\\s+", "");
            var privateKey = KeyFactory.getInstance("RSA").generatePrivate(new PKCS8EncodedKeySpec(Base64.getDecoder().decode(pem)));
            credential = new Credential(email, key.path("private_key_id").asString(), privateKey);
            return credential;
        } catch (Exception ex) {
            throw new AppException("Cấu hình tài khoản Google Sheets không hợp lệ.", HttpStatus.SERVICE_UNAVAILABLE);
        }
    }

    /*
     * Thao tác chính đi qua «Instant.now», «accessToken.validUntil», «accessToken.value», «loadCredential», «Jwts.builder».
     * Trả về «String».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(accessToken != null && accessToken.validUntil().isAfter(now)) → trả về sớm», «(result == null || result.path(…).asString().isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleSheetClient.tabs», «GoogleSheetClient.requireEditor», «GoogleSheetClient.write».
     */
    private synchronized String token() {
        var now = Instant.now();
        if (accessToken != null && accessToken.validUntil().isAfter(now)) return accessToken.value();
        var identity = loadCredential();
        String assertion = Jwts.builder().header().keyId(identity.keyId()).and().issuer(identity.email())
                .audience().single(TOKEN).claim("scope", SCOPES)
                .issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(3500))).signWith(identity.key(), Jwts.SIG.RS256).compact();
        var form = new LinkedMultiValueMap<String, String>();
        form.add("grant_type", "urn:ietf:params:oauth:grant-type:jwt-bearer");
        form.add("assertion", assertion);
        try {
            var result = http.post().uri(URI.create(TOKEN)).contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form).retrieve().body(JsonNode.class);
            if (result == null || result.path("access_token").asString().isBlank()) throw unavailable();
            accessToken = new AccessToken(result.path("access_token").asString(), now.plusSeconds(Math.max(0, result.path("expires_in").asLong() - 60)));
            return accessToken.value();
        } catch (RestClientException ex) {
            throw new AppException("Không thể xác thực tài khoản kết nối Google Sheets.", HttpStatus.BAD_GATEWAY);
        }
    }

    /*
     * Thao tác chính đi qua «action.get», «result.isObject», «unavailable», «ex.getStatusCode».
     * Đầu vào gồm «action» (java.util.function.Supplier<JsonNode>).
     * Trả về «JsonNode» với các giá trị trực tiếp như «result».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(result == null || !result.isObject()) → dừng bằng ngoại lệ», «(status == 403 || status == 404) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «GoogleSheetClient.tabs», «GoogleSheetClient.requireEditor», «GoogleSheetClient.write».
     */
    private JsonNode google(java.util.function.Supplier<JsonNode> action) {
        try {
            var result = action.get();
            if (result == null || !result.isObject()) throw unavailable();
            return result;
        } catch (RestClientResponseException ex) {
            int status = ex.getStatusCode().value();
            if (status == 403 || status == 404) {
                throw new AppException("Không đọc hoặc cập nhật được bảng tính. Kiểm tra liên kết, quyền Người chỉnh sửa và vùng được bảo vệ.",
                        HttpStatus.CONFLICT);
            }
            throw unavailable();
        } catch (RestClientException ex) {
            throw unavailable();
        }
    }

    /*
     * Xử lý «unavailable» trong phạm vi Google · bảng tính.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «GoogleSheetClient.columns», «GoogleSheetClient.write», «GoogleSheetClient.watch».
     */
    private AppException unavailable() {
        return new AppException("Google Sheets chưa phản hồi hợp lệ. Vui lòng thử lại sau.", HttpStatus.BAD_GATEWAY);
    }
}
