/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của Google · bảng tính qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «MediaType.java».
 * Điểm đọc đầu tiên gồm «GoogleSheetClientTests», «readsOnlyMappedColumnsAndWritesOnlyTheSelectedStatusCells».
 * GoogleSheetClientTests.java · F01998 · docs/modules/M04.md.
 */
package org.hlrcs.service.sheets;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.http.client.MockClientHttpRequest;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyPairGenerator;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

/* Kiểm thử các trường hợp của Google · bảng tính. */
class GoogleSheetClientTests {
    @TempDir Path tempDir;

    /* Thao tác chính đi qua «KeyPairGenerator.getInstance», «tempDir.resolve», «Files.writeString», «mapper.writeValueAsString», «Base64.getEncoder». T01340 đối chiếu qua assertTrue, assertEquals. Thiết lập phụ thuộc qua MockRestServiceServer.bindTo. */
    @Test
    void readsOnlyMappedColumnsAndWritesOnlyTheSelectedStatusCells() throws Exception {
        var mapper = new ObjectMapper();
        var key = KeyPairGenerator.getInstance("RSA").generateKeyPair();
        var credentials = tempDir.resolve("service.json");
        Files.writeString(credentials, mapper.writeValueAsString(Map.of("type", "service_account",
                "private_key_id", "test-key", "client_email", "sheet@test.iam.gserviceaccount.com",
                "private_key", "-----BEGIN PRIVATE KEY-----\n" + Base64.getEncoder().encodeToString(key.getPrivate().getEncoded())
                        + "\n-----END PRIVATE KEY-----")));
        var builder = RestClient.builder();
        var upstream = MockRestServiceServer.bindTo(builder).build();
        var client = new GoogleSheetClient(mapper, credentials.toString(), builder.build());
        var sheet = "https://sheets.googleapis.com/v4/spreadsheets/fake_sheet";

        upstream.expect(requestTo("https://oauth2.googleapis.com/token"))
                .andExpect(method(HttpMethod.POST)).andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_FORM_URLENCODED))
                .andExpect(request -> {
                    var form = ((MockClientHttpRequest) request).getBodyAsString();
                    var assertion = form.substring(form.indexOf("assertion=") + "assertion=".length()).split("&", 2)[0];
                    var jwt = URLDecoder.decode(assertion, StandardCharsets.UTF_8).split("\\.");
                    var audience = mapper.readTree(Base64.getUrlDecoder().decode(jwt[1])).path("aud");
                    assertTrue(audience.isString());
                    assertEquals("https://oauth2.googleapis.com/token", audience.asString());
                })
                .andRespond(withSuccess("{\"access_token\":\"token_google_test\",\"expires_in\":3600}", MediaType.APPLICATION_JSON));
        upstream.expect(requestTo("https://www.googleapis.com/drive/v3/files/fake_sheet?fields=mimeType,trashed,capabilities(canEdit)&supportsAllDrives=true"))
                .andExpect(header("Authorization", "Bearer token_google_test"))
                .andRespond(withSuccess("""
                        {"mimeType":"application/vnd.google-apps.spreadsheet","trashed":false,"capabilities":{"canEdit":true}}
                        """, MediaType.APPLICATION_JSON));
        upstream.expect(requestTo(sheet + "/values:batchGetByDataFilter"))
                .andExpect(method(HttpMethod.POST)).andExpect(header("Authorization", "Bearer token_google_test"))
                .andExpect(content().json("""
                        {"dataFilters":[{"gridRange":{"sheetId":7,"startRowIndex":0,"endRowIndex":100,
                          "startColumnIndex":0,"endColumnIndex":1}},
                          {"gridRange":{"sheetId":7,"startRowIndex":0,"endRowIndex":100,"startColumnIndex":2,"endColumnIndex":3}}],
                         "majorDimension":"COLUMNS","valueRenderOption":"FORMATTED_VALUE"}
                        """))
                .andRespond(withSuccess("""
                        {"spreadsheetId":"fake_sheet","valueRanges":[
                          {"dataFilters":[{"gridRange":{"sheetId":7,"endRowIndex":100,"endColumnIndex":1}}],
                           "valueRange":{"majorDimension":"COLUMNS","values":[["Phòng","101","102"]]}},
                          {"dataFilters":[{"gridRange":{"sheetId":7,"endRowIndex":100,"startColumnIndex":2,"endColumnIndex":3}}],
                           "valueRange":{"majorDimension":"COLUMNS","values":[["Trạng thái","","Đang thuê"]]}}
                        ]}
                        """, MediaType.APPLICATION_JSON));
        upstream.expect(requestTo(sheet + "/values:batchUpdateByDataFilter"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().json("""
                        {"valueInputOption":"RAW","data":[{"dataFilter":{"gridRange":{"sheetId":7,"startRowIndex":1,
                          "endRowIndex":2,"startColumnIndex":2,"endColumnIndex":3}},"values":[["Còn trống"]]}]}
                        """))
                .andRespond(withSuccess("{\"totalUpdatedCells\":1}", MediaType.APPLICATION_JSON));
        upstream.expect(requestTo("https://www.googleapis.com/drive/v3/files/fake_sheet/watch?supportsAllDrives=true"))
                .andExpect(content().json("""
                        {"id":"channel","token":"secret","type":"web_hook","address":"https://nesthub.example/test","expiration":"1800000000000"}
                        """))
                .andRespond(withSuccess("{\"resourceId\":\"google-resource\",\"expiration\":\"1800000000000\"}", MediaType.APPLICATION_JSON));

        client.requireEditor("fake_sheet");
        var values = client.columns("fake_sheet", new GoogleSheetClient.Tab(7, "Rooms", 100, 20), 1, Set.of(2, 0), false);
        assertEquals(List.of("Phòng", "101", "102"), values.get(0));
        assertEquals(List.of("Trạng thái", "", "Đang thuê"), values.get(2));
        client.write("fake_sheet", 7, List.of(new GoogleSheetClient.Cell(1, 2, "Còn trống")));
        assertEquals("google-resource", client.watch("fake_sheet", "https://nesthub.example/test", "channel", "secret",
                Instant.ofEpochMilli(1800000000000L)).resourceId());
        upstream.verify();
    }
}
