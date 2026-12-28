/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «CommunityPostResponse.java», «MediaType.java», «ModerationLogRepository.java», «PostRepository.java», «CommunityAutoModeration.java», «GeminiCommunityScanner.java».
 * Điểm đọc đầu tiên gồm «CommunityTests», «actors», «Response», «request», «reviewAsync», «data», «register».
 * CommunityTests.java · F01903 · docs/modules/M08.md. Bảng liên quan gồm posts, moderation_logs.
 */
package org.hlrcs;

import org.hlrcs.dto.response.CommunityPostResponse.ScanFinding;
import org.hlrcs.repository.ModerationLogRepository;
import org.hlrcs.repository.PostRepository;
import org.hlrcs.service.CommunityAutoModeration;
import org.hlrcs.service.CommunityAutoModeration.Mode;
import org.hlrcs.service.GeminiCommunityScanner;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.when;

/*
 * Kiểm thử các trường hợp của cộng đồng.
 * Kế thừa «RegistrationOtpTestSupport».
 */
@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:community-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
                "community.ai.mode=OFF", "community.ai.poll-ms=3600000"})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CommunityTests extends RegistrationOtpTestSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PostRepository posts;
    @Autowired ModerationLogRepository logs;
    @Autowired CommunityAutoModeration autoModeration;
    @Autowired org.springframework.jdbc.core.JdbcTemplate jdbc;
    @MockitoBean GeminiCommunityScanner scanner;
    private String author;
    private String staff;

    /* Thao tác chính đi qua «autoModeration.changeMode», «jdbc.update», «register», «login». */
    @BeforeEach
    void actors() throws Exception {
        // AUTO now includes older pending posts; isolate each test's queue.
        autoModeration.changeMode(Mode.OFF);
        jdbc.update("update community_scans set state = 'SKIPPED' where state in ('QUEUED','RUNNING')");
        jdbc.update("update posts set status = 'REJECTED' where status = 'PENDING'");
        author = register();
        staff = login("staff@hlrcs.com", "123456");
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Response». */
    private record Response(int statusCode, String body) {}

    /*
     * Thao tác chính đi qua «MockMvcRequestBuilders.request», «HttpMethod.valueOf», «builder.header», «builder.contentType», «json.writeValueAsBytes».
     * Đầu vào gồm «method» (String), «path» (String), «body» · nội dung gửi (Object), «token» (String).
     * Trả về «Response».
     * Điểm gọi trong mã gồm «CommunityTests.reviewAsync», «CommunityTests.register», «CommunityTests.login».
     */
    private Response request(String method, String path, Object body, String token) throws Exception {
        var builder = MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path);
        if (token != null) builder.header("Authorization", "Bearer " + token);
        if (body != null) builder.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(body));
        var response = mvc.perform(builder).andReturn().getResponse();
        return new Response(response.getStatus(), response.getContentAsString(StandardCharsets.UTF_8));
    }

    /*
     * Thao tác chính đi qua «CompletableFuture.supplyAsync», «request».
     * Đầu vào gồm «id» · định danh (int), «body» · nội dung gửi (Map<String, Object>), «token» (String).
     * Trả về «CompletableFuture<Response>».
     * Có nhánh phát sinh «CompletionException».
     * Điểm gọi trong mã gồm «CommunityTests.simultaneousStaffDecisionsCreateExactlyOneAuditEntry».
     */
    private CompletableFuture<Response> reviewAsync(int id, Map<String, Object> body, String token) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return request("POST", "/api/staff/community/posts/" + id + "/review", body, token);
            } catch (Exception error) {
                throw new CompletionException(error);
            }
        });
    }

    /*
     * Thao tác chính đi qua «assertEquals», «response.statusCode», «response.body», «json.readTree».
     * Đầu vào gồm «response» · phản hồi (Response), «expected» (int).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «CommunityTests.register», «CommunityTests.login», «CommunityTests.create».
     */
    private JsonNode data(Response response, int expected) {
        assertEquals(expected, response.statusCode(), response.body());
        return json.readTree(response.body()).path("data");
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «data», «request», «verifyContact».
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityTests.actors», «CommunityTests.cursorFeedKeepsSearchSortAndOwnershipAcrossBatches», «CommunityTests.ownerCanResubmitChangesButCannotBypassAnotherReview».
     */
    private String register() throws Exception {
        String email = "community-" + UUID.randomUUID() + "@hlrcs.test";
        return data(request("POST", "/api/auth/register", Map.of("email", email,
                "password", "Password@123", "fullName", "Community Author", "verificationToken", verifyContact(email)), null), 201).path("accessToken").asString();
    }

    /*
     * Thao tác chính đi qua «data», «request».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «password» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityTests.actors», «CommunityTests.maintenanceDisablesInFlightApprovalEvenIfAutoIsImmediatelyRestored», «CommunityTests.simultaneousStaffDecisionsCreateExactlyOneAuditEntry».
     */
    private String login(String email, String password) throws Exception {
        return data(request("POST", "/api/auth/login", Map.of("email", email, "password", password), null), 200).path("accessToken").asString();
    }

    /*
     * Thao tác chính đi qua «body.put».
     * Đầu vào gồm «type» · loại (String).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «body».
     * Điểm gọi trong mã gồm «CommunityTests.create», «CommunityTests.cursorFeedKeepsSearchSortAndOwnershipAcrossBatches», «CommunityTests.cursorContinuesAfterAnchorDeletionAndDoesNotRepeatNewerPosts».
     */
    private Map<String, Object> valid(String type) {
        var body = new HashMap<String, Object>();
        body.put("type", type);
        body.put("title", "Nhượng phòng gần trường Đại học FPT");
        body.put("content", "Phòng khép kín sạch sẽ, có ban công và chỗ để xe. Liên hệ để trao đổi thông tin cụ thể.");
        body.put("price", 2200000);
        body.put("location", "Thôn 2, Tân Xã, Hòa Lạc");
        body.put("authorName", "Nguyễn Văn An");
        body.put("authorPhone", "0912345678");
        return body;
    }

    /*
     * Thao tác chính đi qua «data», «request», «valid».
     * Đầu vào gồm «type» · loại (String).
     * Trả về «int».
     * Điểm gọi trong mã gồm «CommunityTests.staffCanPublishDuringScanAndKeepLateWarningWithoutAnotherDecision», «CommunityTests.switchingFromAssistToAutoPublishesOldClearPostsAndRecordsOneSystemDecision», «CommunityTests.maintenanceDisablesInFlightApprovalEvenIfAutoIsImmediatelyRestored».
     */
    private int create(String type) throws Exception {
        return data(request("POST", "/api/community/posts", valid(type), author), 201).path("id").asInt();
    }

    /*
     * Thao tác chính đi qua «item.path».
     * Đầu vào gồm «list» (JsonNode), «id» · định danh (int).
     * Trả về «boolean» với các giá trị trực tiếp như «true», «false».
     * Điểm dừng trong thân hàm gồm «(item.path(…).asInt() == id) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityTests.cursorContinuesAfterAnchorDeletionAndDoesNotRepeatNewerPosts», «CommunityTests.staffCanPublishDuringScanAndKeepLateWarningWithoutAnotherDecision», «CommunityTests.switchingFromAssistToAutoPublishesOldClearPostsAndRecordsOneSystemDecision».
     */
    private boolean contains(JsonNode list, int id) {
        for (var item : list) if (item.path("id").asInt() == id) return true;
        return false;
    }

    /* Thao tác chính đi qua «UUID.randomUUID», «valid», «body.put», «data», «request». T00829 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test
    void cursorFeedKeepsSearchSortAndOwnershipAcrossBatches() throws Exception {
        String marker = "feed" + UUID.randomUUID().toString().replace("-", "");
        var created = new ArrayList<Integer>();
        for (int index = 0; index < 10; index++) {
            var body = valid("SECOND_HAND");
            body.put("title", marker + " bàn học");
            body.put("content", "Bàn học có điều hòa gần khu vực sinh viên.");
            body.put("price", index == 9 ? null : index * 1000);
            int id = data(request("POST", "/api/community/posts", body, author), 201).path("id").asInt();
            data(request("POST", "/api/staff/community/posts/" + id + "/review", Map.of("decision", "APPROVE"), staff), 200);
            created.add(id);
        }
        var pendingBody = valid("SECOND_HAND");
        pendingBody.put("title", marker + " bài chưa duyệt");
        int pending = data(request("POST", "/api/community/posts", pendingBody, author), 201).path("id").asInt();
        for (String sort : List.of("newest", "oldest", "price-asc", "price-desc")) {
            String path = "/api/community/posts/feed?category=SECOND_HAND&q=" + marker + "&sort=" + sort;
            var first = data(request("GET", path, null, null), 200);
            assertEquals(8, first.path("items").size());
            assertTrue(first.path("hasMore").asBoolean());
            String cursor = first.path("nextCursor").asString();
            var second = data(request("GET", path + "&cursor=" + cursor, null, null), 200);
            assertEquals(2, second.path("items").size());
            assertFalse(second.path("hasMore").asBoolean());
            assertTrue(second.path("nextCursor").isNull());
            var actual = new ArrayList<Integer>();
            for (var page : List.of(first, second)) for (var item : page.path("items")) {
                assertEquals("APPROVED", item.path("status").asString());
                assertTrue(item.path("decisionNote").isNull());
                actual.add(item.path("id").asInt());
            }
            var expected = new ArrayList<>(created);
            if (sort.equals("newest")) Collections.reverse(expected);
            if (sort.equals("price-desc")) {
                expected.remove(expected.size() - 1);
                Collections.reverse(expected);
                expected.add(created.get(9));
            }
            assertEquals(expected, actual);
            assertEquals(400, request("GET", path.replace("SECOND_HAND", "ROOMMATE") + "&cursor=" + cursor, null, null).statusCode());
        }
        assertEquals(404, request("GET", "/api/community/posts/feed/" + pending, null, null).statusCode());
        assertEquals(401, request("GET", "/api/community/posts/mine/feed", null, null).statusCode());
        assertEquals(404, request("GET", "/api/community/posts/mine/feed/" + pending, null, register()).statusCode());
        assertEquals(pending, data(request("GET", "/api/community/posts/mine/feed/" + pending, null, author), 200).path("id").asInt());
        var matching = data(request("GET", "/api/community/posts/feed?q=dieu hoa&category=SECOND_HAND&location=tan-xa", null, null), 200);
        assertTrue(matching.path("items").size() > 0);
        assertEquals(400, request("GET", "/api/community/posts/feed?cursor=invalid", null, null).statusCode());
    }

    /* Thao tác chính đi qua «UUID.randomUUID», «valid», «body.put», «data», «request». T00830 đối chiếu qua assertEquals, assertFalse, assertNotEquals. */
    @Test
    void cursorContinuesAfterAnchorDeletionAndDoesNotRepeatNewerPosts() throws Exception {
        String marker = "cursor" + UUID.randomUUID().toString().replace("-", "");
        for (int index = 0; index < 10; index++) {
            var body = valid("ROOMMATE");
            body.put("title", marker + " ở ghép");
            data(request("POST", "/api/community/posts", body, author), 201);
        }
        String path = "/api/community/posts/mine/feed?q=" + marker;
        var first = data(request("GET", path, null, author), 200);
        int anchor = first.path("items").get(7).path("id").asInt();
        data(request("DELETE", "/api/community/posts/" + anchor, null, author), 200);
        var body = valid("ROOMMATE");
        body.put("title", marker + " bài vừa thêm");
        int added = data(request("POST", "/api/community/posts", body, author), 201).path("id").asInt();
        var second = data(request("GET", path + "&cursor=" + first.path("nextCursor").asString(), null, author), 200);
        assertEquals(2, second.path("items").size());
        for (var item : second.path("items")) {
            assertFalse(contains(first.path("items"), item.path("id").asInt()));
            assertNotEquals(added, item.path("id").asInt());
        }
    }

    /* Thao tác chính đi qua «when», «scanner.configured», «scanner.scan», «anyString», «isNull». T00831 đối chiếu qua assertTrue, assertEquals, assertNotEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void staffCanPublishDuringScanAndKeepLateWarningWithoutAnotherDecision() throws Exception {
        when(scanner.configured()).thenReturn(true);
        var started = new CountDownLatch(1);
        var finish = new CountDownLatch(1);
        when(scanner.scan(anyString(), isNull())).thenAnswer(call -> {
            started.countDown();
            assertTrue(finish.await(10, TimeUnit.SECONDS));
            return new ScanFinding("UNSURE", null, null, null);
        });
        autoModeration.changeMode(Mode.AUTO);
        CompletableFuture<Void> worker = null;
        try {
            int id = create("ROOM_TRANSFER");
            String path = "/api/staff/community/posts/" + id;
            worker = CompletableFuture.runAsync(autoModeration::processNext);
            assertTrue(started.await(10, TimeUnit.SECONDS));
            var detail = data(request("GET", path, null, staff), 200);
            assertEquals("RUNNING", detail.path("scan").path("state").asString());
            data(request("POST", path + "/review", Map.of("decision", "APPROVE", "revision", 0), staff), 200);
            assertTrue(contains(data(request("GET", "/api/community/posts", null, null), 200), id));
            finish.countDown();
            worker.get(10, TimeUnit.SECONDS);
            detail = data(request("GET", path, null, staff), 200);
            assertEquals("APPROVED", detail.path("post").path("status").asString());
            assertEquals("FLAGGED", detail.path("scan").path("state").asString());
            assertEquals(1, detail.path("history").size());
            assertNotEquals("Hệ thống tự duyệt", detail.path("history").get(0).path("staffName").asString());
        } finally {
            finish.countDown();
            autoModeration.changeMode(Mode.OFF);
            if (worker != null) worker.get(10, TimeUnit.SECONDS);
        }
    }

    /* Thao tác chính đi qua «when», «scanner.configured», «autoModeration.changeMode», «create», «autoModeration.processNext». T00832 đối chiếu qua assertEquals, assertTrue. Thiết lập phụ thuộc qua when. */
    @Test
    void switchingFromAssistToAutoPublishesOldClearPostsAndRecordsOneSystemDecision() throws Exception {
        when(scanner.configured()).thenReturn(true);
        try {
            autoModeration.changeMode(Mode.ASSIST);
            int assisted = create("ROOM_TRANSFER");
            autoModeration.changeMode(Mode.AUTO);
            autoModeration.processNext();
            var detail = data(request("GET", "/api/staff/community/posts/" + assisted, null, staff), 200);
            assertEquals("CLEAR", detail.path("scan").path("state").asString());
            assertEquals("APPROVED", detail.path("post").path("status").asString());
            assertEquals(1, detail.path("history").size());

            int automated = create("SECOND_HAND");
            autoModeration.processNext();
            detail = data(request("GET", "/api/staff/community/posts/" + automated, null, staff), 200);
            assertEquals("APPROVED", detail.path("post").path("status").asString());
            assertEquals(1, detail.path("history").size());
            assertEquals("Hệ thống tự duyệt", detail.path("history").get(0).path("staffName").asString());
            assertTrue(contains(data(request("GET", "/api/community/posts", null, null), 200), automated));
        } finally {
            autoModeration.changeMode(Mode.OFF);
        }
    }

    /* Thao tác chính đi qua «when», «scanner.configured», «login», «assertEquals», «request». T00833 đối chiếu qua assertEquals, assertTrue. Thiết lập phụ thuộc qua when. */
    @Test
    void maintenanceDisablesInFlightApprovalEvenIfAutoIsImmediatelyRestored() throws Exception {
        when(scanner.configured()).thenReturn(true);
        String admin = login("admin@hlrcs.com", "admin123");
        String settings = "/api/staff/community/posts/auto-moderation";
        assertEquals(403, request("PUT", settings, Map.of("mode", "AUTO"), staff).statusCode());
        when(scanner.scan(anyString(), isNull())).thenAnswer(call -> {
            data(request("PUT", settings, Map.of("mode", "OFF"), admin), 200);
            data(request("PUT", settings, Map.of("mode", "AUTO"), admin), 200);
            return null;
        });
        autoModeration.changeMode(Mode.AUTO);
        try {
            int id = create("ROOMMATE");
            autoModeration.processNext();
            var detail = data(request("GET", "/api/staff/community/posts/" + id, null, staff), 200);
            assertEquals("CLEAR", detail.path("scan").path("state").asString());
            assertEquals("PENDING", detail.path("post").path("status").asString());
            assertTrue(detail.path("history").isEmpty());
        } finally {
            autoModeration.changeMode(Mode.OFF);
        }
    }

    /* Thao tác chính đi qua «when», «scanner.configured», «autoModeration.changeMode», «create», «valid». T00834 đối chiếu qua assertEquals, assertFalse. Thiết lập phụ thuộc qua when. */
    @Test
    void lateClearResultCannotPublishANewRevisionAndProviderFailureStaysPending() throws Exception {
        when(scanner.configured()).thenReturn(true);
        autoModeration.changeMode(Mode.AUTO);
        try {
            int id = create("ROOMMATE");
            String staffPath = "/api/staff/community/posts/" + id;
            String authorPath = "/api/community/posts/" + id;
            var revised = valid("ROOMMATE");
            revised.put("content", "Cần tìm người ở ghép. Nhà có chỗ để xe riêng và giờ giấc tự do.");
            when(scanner.scan(anyString(), isNull())).thenAnswer(call -> {
                data(request("POST", staffPath + "/review", Map.of("decision", "REQUEST_CHANGES",
                        "revision", 0, "note", "Cần bổ sung thêm thông tin sinh hoạt."), staff), 200);
                data(request("PUT", authorPath, revised, author), 200);
                return null;
            }).thenThrow(new java.io.IOException("simulated provider failure"));

            autoModeration.processNext();
            var detail = data(request("GET", staffPath, null, staff), 200);
            assertEquals(1, detail.path("revision").asInt());
            assertEquals("PENDING", detail.path("post").path("status").asString());
            assertEquals("QUEUED", detail.path("scan").path("state").asString());
            autoModeration.processNext();
            detail = data(request("GET", staffPath, null, staff), 200);
            assertEquals("FAILED", detail.path("scan").path("state").asString());
            assertEquals("PENDING", detail.path("post").path("status").asString());
            assertEquals(1, detail.path("history").size());
            assertFalse(contains(data(request("GET", "/api/community/posts", null, null), 200), id));
        } finally {
            autoModeration.changeMode(Mode.OFF);
        }
    }

    /* Thao tác chính đi qua «valid», «body.put», «body.get», «data», «request». T00835 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void allCategoriesPersistPendingAndCannotSpoofIdentityOrApproval() throws Exception {
        for (String type : List.of("ROOM_TRANSFER", "ROOMMATE", "SECOND_HAND")) {
            var body = valid(type);
            body.put("title", "  " + body.get("title") + "  ");
            body.put("authorPhone", "+84 912-345.678");
            body.put("status", "APPROVED");
            body.put("authorId", 1);
            body.put("reviewedBy", 1);
            var saved = data(request("POST", "/api/community/posts", body, author), 201);
            int id = saved.path("id").asInt();
            assertEquals(type, saved.path("type").asString());
            assertEquals("PENDING", saved.path("status").asString());
            assertEquals("+84912345678", saved.path("authorPhone").asString());
            assertFalse(saved.path("title").asString().startsWith(" "));
            assertTrue(saved.path("reviewedAt").isNull());
            var mine = data(request("GET", "/api/community/posts/mine", null, author), 200);
            assertTrue(contains(mine, id));
            assertFalse(contains(data(request("GET", "/api/community/posts?status=PENDING", null, null), 200), id));
            assertTrue(contains(data(request("GET", "/api/staff/community/posts", null, staff), 200), id));
            assertEquals("Community Author", data(request("GET", "/api/staff/community/posts/" + id, null, staff), 200).path("accountName").asString());
        }
    }

    /* Thao tác chính đi qua «posts.count», «data», «request», «invalid.keySet», «assertTrue». H09511 · posts. T00836 đối chiếu qua assertTrue, assertEquals. */
    @Test
    void invalidFieldsReturnSpecificErrorsAndNeverInsertPosts() throws Exception {
        long before = posts.count();
        Map<String, Object> invalid = Map.of("type", "INVALID", "title", "   ", "content", "short", "price", -1,
                "location", " ", "authorName", " ", "authorPhone", "12345");
        var errors = data(request("POST", "/api/community/posts", invalid, author), 400);
        for (String field : invalid.keySet()) assertTrue(errors.has(field), field + ": " + errors);
        for (var entry : Map.<String, Object>of("title", "x".repeat(101), "content", "x".repeat(2501),
                "location", "x".repeat(256), "authorName", "x".repeat(51), "price", 1_000_000_001L).entrySet()) {
            var body = valid("ROOMMATE");
            body.put(entry.getKey(), entry.getValue());
            assertTrue(data(request("POST", "/api/community/posts", body, author), 400).has(entry.getKey()));
        }
        var fractional = valid("SECOND_HAND");
        fractional.put("price", 12.5);
        assertTrue(data(request("POST", "/api/community/posts", fractional, author), 400).has("price"));
        for (String type : List.of("ROOM_TRANSFER", "ROOMMATE")) {
            var body = valid(type);
            body.put("price", 0);
            assertTrue(data(request("POST", "/api/community/posts", body, author), 400).has("price"));
        }
        assertEquals(before, posts.count());
        assertEquals(400, request("POST", "/api/community/posts", Map.of(), author).statusCode());
    }

    /* Thao tác chính đi qua «valid», «negotiable.remove», «assertTrue», «data», «request». T00837 đối chiếu qua assertTrue, assertEquals. */
    @Test
    void negotiablePriceAndFreeSecondHandPostsAreSupported() throws Exception {
        var negotiable = valid("ROOM_TRANSFER");
        negotiable.remove("price");
        assertTrue(data(request("POST", "/api/community/posts", negotiable, author), 201).path("price").isNull());
        var free = valid("SECOND_HAND");
        free.put("price", 0);
        assertEquals(0, data(request("POST", "/api/community/posts", free, author), 201).path("price").asInt());
    }

    /* Thao tác chính đi qua «create», «data», «request», «assertEquals», «detail.path». H09513 · moderation_logs. T00838 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void onlyStaffApprovalPublishesAndReviewHistoryPersists() throws Exception {
        int id = create("ROOM_TRANSFER");
        var detail = data(request("POST", "/api/staff/community/posts/" + id + "/review",
                Map.of("decision", "APPROVE", "note", "Đã xác minh thông tin liên hệ"), staff), 200);
        assertEquals("APPROVED", detail.path("post").path("status").asString());
        assertEquals(1, detail.path("history").size());
        assertFalse(detail.path("post").path("reviewedAt").isNull());
        assertEquals(1, logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("COMMUNITY_POST", id).size());
        var feed = data(request("GET", "/api/community/posts", null, null), 200);
        assertTrue(contains(feed, id));
        for (var item : feed) {
            assertEquals("APPROVED", item.path("status").asString());
            assertTrue(item.path("decisionNote").isNull());
            assertTrue(item.path("reviewedBy").isNull());
        }
        assertEquals(409, request("PUT", "/api/community/posts/" + id, valid("ROOM_TRANSFER"), author).statusCode());
        assertEquals(409, request("POST", "/api/staff/community/posts/" + id + "/review", Map.of("decision", "REJECT", "note", "Không được xử lý lặp lại"), staff).statusCode());
    }

    /* Thao tác chính đi qua «valid», «body.put», «data», «request», «saved.path». T00839 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void socialContactsPersistAcrossReviewAndCanBeChangedOrRemovedOnResubmission() throws Exception {
        var body = valid("ROOMMATE");
        body.put("facebookUrl", "https://www.facebook.com/nguyenvanan");
        body.put("zaloUrl", "https://zalo.me/0912345678");
        var saved = data(request("POST", "/api/community/posts", body, author), 201);
        int id = saved.path("id").asInt();
        assertEquals(body.get("facebookUrl"), saved.path("facebookUrl").asString());
        assertEquals(body.get("zaloUrl"), saved.path("zaloUrl").asString());
        data(request("POST", "/api/staff/community/posts/" + id + "/review",
                Map.of("decision", "REQUEST_CHANGES", "note", "Vui lòng cập nhật lại link liên hệ."), staff), 200);
        body.put("facebookUrl", "https://facebook.com/contactnew");
        body.remove("zaloUrl");
        var revised = data(request("PUT", "/api/community/posts/" + id, body, author), 200);
        assertEquals("PENDING", revised.path("status").asString());
        assertEquals(body.get("facebookUrl"), revised.path("facebookUrl").asString());
        assertTrue(revised.path("zaloUrl").isNull());
        var reviewed = data(request("POST", "/api/staff/community/posts/" + id + "/review",
                Map.of("decision", "APPROVE", "revision", 1), staff), 200);
        assertEquals(body.get("facebookUrl"), reviewed.path("post").path("facebookUrl").asString());
        var feed = data(request("GET", "/api/community/posts", null, null), 200);
        for (var post : feed) if (post.path("id").asInt() == id) {
            assertEquals(body.get("facebookUrl"), post.path("facebookUrl").asString());
            assertTrue(post.path("zaloUrl").isNull());
        }
    }

    /* Thao tác chính đi qua «create», «assertTrue», «data», «request», «assertEquals». T00840 đối chiếu qua assertTrue, assertEquals, assertFalse. */
    @Test
    void rejectionAndChangeRequestsRequireReasonAndRemainPrivate() throws Exception {
        for (String decision : List.of("REJECT", "REQUEST_CHANGES")) {
            int id = create("SECOND_HAND");
            assertTrue(data(request("POST", "/api/staff/community/posts/" + id + "/review",
                    Map.of("decision", decision, "note", "   "), staff), 400).has("note"));
            assertTrue(data(request("POST", "/api/staff/community/posts/" + id + "/review",
                    Map.of("decision", decision, "note", "x".repeat(2001)), staff), 400).has("note"));
            var reviewed = data(request("POST", "/api/staff/community/posts/" + id + "/review",
                    Map.of("decision", decision, "note", "Vui lòng mô tả rõ tình trạng của đồ dùng."), staff), 200);
            assertEquals(decision.equals("REJECT") ? "REJECTED" : "NEED_CHANGES", reviewed.path("post").path("status").asString());
            assertFalse(contains(data(request("GET", "/api/community/posts", null, null), 200), id));
            var mine = data(request("GET", "/api/community/posts/mine", null, author), 200);
            assertTrue(contains(mine, id));
            for (var item : mine) if (item.path("id").asInt() == id) assertTrue(item.path("decisionNote").asString().startsWith("Vui lòng"));
        }
    }

    /* Thao tác chính đi qua «create», «assertEquals», «request», «valid», «data». T00841 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void ownerCanResubmitChangesButCannotBypassAnotherReview() throws Exception {
        int id = create("ROOMMATE");
        assertEquals(409, request("PUT", "/api/community/posts/" + id, valid("ROOMMATE"), author).statusCode());
        data(request("POST", "/api/staff/community/posts/" + id + "/review",
                Map.of("decision", "REQUEST_CHANGES", "note", "Vui lòng ghi rõ chi phí hàng tháng."), staff), 200);
        String stranger = register();
        assertFalse(contains(data(request("GET", "/api/community/posts/mine", null, stranger), 200), id));
        assertEquals(404, request("PUT", "/api/community/posts/" + id, valid("ROOMMATE"), stranger).statusCode());
        var corrected = valid("ROOMMATE");
        corrected.put("content", "Đã bổ sung: chi phí 2.200.000 đồng mỗi tháng, chưa bao gồm tiền điện và nước.");
        corrected.put("status", "APPROVED");
        var saved = data(request("PUT", "/api/community/posts/" + id, corrected, author), 200);
        assertEquals("PENDING", saved.path("status").asString());
        assertTrue(saved.path("decisionNote").isNull());
        assertTrue(saved.path("reviewedAt").isNull());
        assertFalse(contains(data(request("GET", "/api/community/posts", null, null), 200), id));
        assertEquals(409, request("POST", "/api/staff/community/posts/" + id + "/review",
                Map.of("decision", "APPROVE", "revision", 0), staff).statusCode());
        var approved = data(request("POST", "/api/staff/community/posts/" + id + "/review",
                Map.of("decision", "APPROVE", "revision", 1), staff), 200);
        assertEquals(2, approved.path("history").size());
        assertTrue(contains(data(request("GET", "/api/community/posts", null, null), 200), id));
    }

    /* Thao tác chính đi qua «assertEquals», «request», «valid», «create», «data». T00842 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void authenticationRolesMissingIdsAndSelfReviewAreEnforced() throws Exception {
        assertEquals(401, request("POST", "/api/community/posts", valid("ROOMMATE"), null).statusCode());
        assertEquals(401, request("GET", "/api/community/posts/mine", null, null).statusCode());
        assertEquals(401, request("GET", "/api/staff/community/posts", null, null).statusCode());
        assertEquals(403, request("GET", "/api/staff/community/posts", null, author).statusCode());
        int id = create("ROOMMATE");
        assertEquals(403, request("POST", "/api/staff/community/posts/" + id + "/review", Map.of("decision", "APPROVE"), author).statusCode());
        assertEquals(404, request("GET", "/api/staff/community/posts/2147483647", null, staff).statusCode());
        assertEquals(400, request("POST", "/api/staff/community/posts/" + id + "/review", Map.of("decision", "INVALID"), staff).statusCode());
        int staffPost = data(request("POST", "/api/community/posts", valid("SECOND_HAND"), staff), 201).path("id").asInt();
        assertEquals(403, request("POST", "/api/staff/community/posts/" + staffPost + "/review", Map.of("decision", "APPROVE"), staff).statusCode());
        var dashboard = data(request("GET", "/api/staff/dashboard", null, staff), 200);
        boolean linked = false;
        for (var item : dashboard.path("queue")) if (item.path("key").asString().equals("COMMUNITY-" + id)) {
            linked = true;
            assertEquals("/staff/community/detail?id=" + id, item.path("detailLink").asString());
        }
        assertTrue(linked);
    }

    /* Thao tác chính đi qua «create», «login», «reviewAsync», «first.get», «second.get». H09518 · moderation_logs. T00843 đối chiếu qua assertEquals. */
    @Test
    void simultaneousStaffDecisionsCreateExactlyOneAuditEntry() throws Exception {
        int id = create("ROOM_TRANSFER");
        String admin = login("admin@hlrcs.com", "admin123");
        var first = reviewAsync(id, Map.of("decision", "APPROVE"), staff);
        var second = reviewAsync(id, Map.of("decision", "REJECT", "note", "Thông tin bài viết cần kiểm tra lại."), admin);
        var codes = new ArrayList<>(List.of(first.get(15, TimeUnit.SECONDS).statusCode(), second.get(15, TimeUnit.SECONDS).statusCode()));
        Collections.sort(codes);
        assertEquals(List.of(200, 409), codes);
        assertEquals(1, logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("COMMUNITY_POST", id).size());
    }
}
