/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «ModerationLogRepository.java», «PostRepository.java».
 * Điểm đọc đầu tiên gồm «CommunityDeletionTests», «actors», «data», «register», «create», «contains», «authorsCanDeleteEveryReviewStatusAndPostsDisappearFromAllLists».
 * CommunityDeletionTests.java · F01897 · docs/modules/M08.md. Bảng liên quan gồm posts, moderation_logs.
 */
package org.hlrcs;

import org.hlrcs.repository.ModerationLogRepository;
import org.hlrcs.repository.PostRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/*
 * Kiểm thử các trường hợp của cộng đồng.
 * Kế thừa «RegistrationOtpTestSupport».
 */
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:community-delete-test;MODE=MySQL;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CommunityDeletionTests extends RegistrationOtpTestSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PostRepository posts;
    @Autowired ModerationLogRepository logs;
    @Autowired JdbcTemplate jdbc;
    private String author;
    private String staff;

    /* Thao tác chính đi qua «register», «data». */
    @BeforeEach
    void actors() throws Exception {
        author = register();
        staff = data("POST", "/api/auth/login", Map.of("email", "staff@hlrcs.com", "password", "123456"), null, 200)
                .path("accessToken").asString();
    }

    /*
     * Thao tác chính đi qua «MockMvcRequestBuilders.request», «java.net.URI.create», «request.header», «request.contentType», «json.writeValueAsString».
     * Đầu vào gồm «method» (String), «path» (String), «body» · nội dung gửi (Object), «token» (String), «expected» (int).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «CommunityDeletionTests.actors», «CommunityDeletionTests.register», «CommunityDeletionTests.create».
     */
    private JsonNode data(String method, String path, Object body, String token, int expected) throws Exception {
        var request = MockMvcRequestBuilders.request(method, java.net.URI.create(path));
        if (token != null) request.header("Authorization", "Bearer " + token);
        if (body != null) request.contentType("application/json").content(json.writeValueAsString(body));
        var result = mvc.perform(request).andExpect(status().is(expected)).andReturn();
        return json.readTree(result.getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8)).path("data");
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «data», «verifyContact».
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityDeletionTests.actors», «CommunityDeletionTests.deletionRequiresAuthenticationAndOwnershipEvenForStaff».
     */
    private String register() throws Exception {
        String email = "delete-" + UUID.randomUUID() + "@hlrcs.test";
        return data("POST", "/api/auth/register", Map.of("email", email,
                "password", "Password@123", "fullName", "Post Author", "verificationToken", verifyContact(email)), null, 201).path("accessToken").asString();
    }

    /*
     * Thao tác chính đi qua «data».
     * Đầu vào gồm «type» · loại (String).
     * Trả về «int».
     * Điểm gọi trong mã gồm «CommunityDeletionTests.authorsCanDeleteEveryReviewStatusAndPostsDisappearFromAllLists», «CommunityDeletionTests.deletionRequiresAuthenticationAndOwnershipEvenForStaff», «CommunityDeletionTests.deletionRemovesRelatedRowsWithoutRelyingOnDatabaseCascade».
     */
    private int create(String type) throws Exception {
        return data("POST", "/api/community/posts", Map.of("type", type, "title", "Bài viết dùng để kiểm thử xóa",
                "content", "Nội dung bài viết kiểm thử đủ dài để gửi tới hệ thống kiểm duyệt.",
                "location", "Tân Xã, Hòa Lạc", "authorName", "Người đăng", "authorPhone", "0912345678"), author, 201)
                .path("id").asInt();
    }

    /*
     * Thao tác chính đi qua «post.path».
     * Đầu vào gồm «list» (JsonNode), «id» · định danh (int).
     * Trả về «boolean» với các giá trị trực tiếp như «true», «false».
     * Điểm dừng trong thân hàm gồm «(post.path(…).asInt() == id) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityDeletionTests.authorsCanDeleteEveryReviewStatusAndPostsDisappearFromAllLists».
     */
    private boolean contains(JsonNode list, int id) {
        for (var post : list) if (post.path("id").asInt() == id) return true;
        return false;
    }

    /* Thao tác chính đi qua «create», «decision.equals», «data», «assertTrue», «contains». H09427 · posts, moderation_logs. T00799 đối chiếu qua assertTrue, assertFalse, assertEquals. */
    @Test
    void authorsCanDeleteEveryReviewStatusAndPostsDisappearFromAllLists() throws Exception {
        int retained = create("SECOND_HAND");
        for (String decision : new String[] {"PENDING", "APPROVE", "REJECT", "REQUEST_CHANGES"}) {
            int id = create("ROOM_TRANSFER");
            if (!decision.equals("PENDING")) {
                data("POST", "/api/staff/community/posts/" + id + "/review",
                        Map.of("decision", decision, "note", "Thông tin đã được kiểm tra."), staff, 200);
            }
            assertTrue(contains(data("GET", "/api/community/posts/mine", null, author, 200), id));
            if (decision.equals("APPROVE")) assertTrue(contains(data("GET", "/api/community/posts", null, null, 200), id));
            data("DELETE", "/api/community/posts/" + id, null, author, 200);
            assertFalse(posts.existsById(id));
            assertFalse(contains(data("GET", "/api/community/posts", null, null, 200), id));
            assertFalse(contains(data("GET", "/api/community/posts/mine", null, author, 200), id));
            assertFalse(contains(data("GET", "/api/staff/community/posts", null, staff, 200), id));
            data("GET", "/api/staff/community/posts/" + id, null, staff, 404);
            data("DELETE", "/api/community/posts/" + id, null, author, 404);
            data("POST", "/api/staff/community/posts/" + id + "/review", Map.of("decision", "APPROVE"), staff, 404);
            if (!decision.equals("PENDING")) assertEquals(1, logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("COMMUNITY_POST", id).size());
        }
        assertTrue(posts.existsById(retained));
    }

    /* Thao tác chính đi qua «create», «data», «register», «assertTrue», «posts.existsById». H09428 · posts. T00800 đối chiếu qua assertTrue. */
    @Test
    void deletionRequiresAuthenticationAndOwnershipEvenForStaff() throws Exception {
        int id = create("ROOMMATE");
        data("DELETE", "/api/community/posts/" + id, null, null, 401);
        data("DELETE", "/api/community/posts/" + id, null, register(), 404);
        data("DELETE", "/api/community/posts/" + id, null, staff, 404);
        data("DELETE", "/api/community/posts/2147483647", null, author, 404);
        assertTrue(posts.existsById(id));
        data("DELETE", "/api/community/posts/" + id, null, author, 200);
    }

    /* Thao tác chính đi qua «create», «jdbc.queryForObject», «jdbc.update», «data», «assertEquals». T00801 đối chiếu qua assertEquals. */
    @Test
    void deletionRemovesRelatedRowsWithoutRelyingOnDatabaseCascade() throws Exception {
        String[][] categories = {{"ROOM_TRANSFER", "pass_room_post_details"}, {"ROOMMATE", "roommate_post_details"}, {"SECOND_HAND", "pass_item_post_details"}};
        for (var category : categories) {
            int id = create(category[0]);
            int authorId = jdbc.queryForObject("select author_id from posts where post_id = ?", Integer.class, id);
            jdbc.update("insert into comments (post_id, author_id, content, created_at) values (?, ?, ?, CURRENT_TIMESTAMP)", id, authorId, "Test comment");
            jdbc.update("insert into post_media (post_id, media_type, media_url) values (?, ?, ?)", id, "IMAGE", "/test.jpg");
            jdbc.update("insert into " + category[1] + " (post_id) values (?)", id);
            data("DELETE", "/api/community/posts/" + id, null, author, 200);
            for (String table : new String[] {"posts", "comments", "post_media", category[1]}) {
                assertEquals(0, jdbc.queryForObject("select count(*) from " + table + " where post_id = ?", Integer.class, id));
            }
        }
    }
}
