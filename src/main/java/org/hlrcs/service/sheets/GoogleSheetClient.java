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

@Component
public class GoogleSheetClient {
    private static final String TOKEN = "https://oauth2.googleapis.com/token";
    private static final String SHEETS = "https://sheets.googleapis.com/v4/spreadsheets/{id}";
    private static final String DRIVE = "https://www.googleapis.com/drive/v3/files/{id}";
    private static final String SCOPES = "https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.metadata.readonly";
    public static final int MAX_COLUMNS = 60;
    public static final int MAX_DATA_ROWS = 2000;

    public record Tab(int id, String title, int rows, int columns) {}
    public record Cell(int row, int column, String value) {}
    public record Channel(String resourceId, Instant expiresAt) {}
    private record Credential(String email, String keyId, PrivateKey key) {}
    private record AccessToken(String value, Instant validUntil) {}

    private final ObjectMapper json;
    private final RestClient http;
    private final String credentialsFile;
    private Credential credential;
    private AccessToken accessToken;

    @Autowired
    public GoogleSheetClient(ObjectMapper json, @Value("${app.room-sheet.credentials-file:}") String credentialsFile) {
        this(json, credentialsFile, timedClient());
    }

    GoogleSheetClient(ObjectMapper json, String credentialsFile, RestClient http) {
        this.json = json;
        this.credentialsFile = credentialsFile;
        this.http = http;
    }

    private static RestClient timedClient() {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build());
        factory.setReadTimeout(Duration.ofSeconds(8));
        return RestClient.builder().requestFactory(factory).build();
    }

    public boolean configured() {
        return !credentialsFile.isBlank();
    }

    public String email() {
        return loadCredential().email();
    }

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

    public List<String> headers(String spreadsheetId, Tab tab, int headerRow) {
        var ranges = List.of(range(tab.id(), headerRow - 1, headerRow, 0, Math.min(tab.columns(), MAX_COLUMNS)));
        var response = read(spreadsheetId, ranges, "ROWS", "FORMATTED_VALUE");
        var row = response.path("valueRanges").path(0).path("valueRange").path("values").path(0);
        var result = new ArrayList<String>();
        row.forEach(value -> result.add(value.asString()));
        return result;
    }

    // Column keys are zero based. Index zero in every returned column is the header row.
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

    private JsonNode read(String id, List<GridRange> ranges, String orientation, String render) {
        return google(() -> http.post().uri(SHEETS + "/values:batchGetByDataFilter", id)
                .headers(headers -> headers.setBearerAuth(token()))
                .body(Map.of("dataFilters", ranges.stream().map(DataFilter::new).toList(), "majorDimension", orientation,
                        "valueRenderOption", render))
                .retrieve().body(JsonNode.class));
    }

    private record GridRange(int sheetId, int startRowIndex, int endRowIndex, int startColumnIndex, int endColumnIndex) {}
    private record DataFilter(GridRange gridRange) {}
    private record DataValue(DataFilter dataFilter, List<List<String>> values) {}

    private GridRange range(int tab, int firstRow, int lastRow, int firstColumn, int lastColumn) {
        return new GridRange(tab, firstRow, lastRow, firstColumn, lastColumn);
    }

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

    private AppException unavailable() {
        return new AppException("Google Sheets chưa phản hồi hợp lệ. Vui lòng thử lại sau.", HttpStatus.BAD_GATEWAY);
    }
}
