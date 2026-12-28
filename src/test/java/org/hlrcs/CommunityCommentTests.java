/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng · bình luận qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «CommunityCommentTests», «actors», «data», «register», «post», «editedCommentHistoryIsPublicOnlyWhileCommentAndPostRemainVisible», «replyHistoryPaginatesAndDoesNotInventMissingLegacyOriginal».
 * CommunityCommentTests.java · F01895 · docs/modules/M08.md.
 */
package org.hlrcs;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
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
 * Kiểm thử các trường hợp của cộng đồng · bình luận.
 * Kế thừa «RegistrationOtpTestSupport».
 */
@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:community-comments;MODE=MySQL;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CommunityCommentTests extends RegistrationOtpTestSupport {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired org.springframework.jdbc.core.JdbcTemplate jdbc;
    private String author;
    private String commenter;
    private String staff;

    /* Thao tác chính đi qua «register», «data». */
    @BeforeEach
    void actors() throws Exception {
        author = register("Post owner");
        commenter = register("Comment author");
        staff = data("POST", "/api/auth/login", Map.of("email", "staff@hlrcs.com", "password", "123456"), null, 200)
                .path("accessToken").asString();
    }

    /*
     * Thao tác chính đi qua «MockMvcRequestBuilders.request», «java.net.URI.create», «request.header», «request.contentType», «json.writeValueAsString».
     * Đầu vào gồm «method» (String), «path» (String), «body» · nội dung gửi (Object), «token» (String), «expected» (int).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «CommunityCommentTests.actors», «CommunityCommentTests.register», «CommunityCommentTests.post».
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
     * Đầu vào gồm «name» · tên (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityCommentTests.actors», «CommunityCommentTests.postAuthorCanHideAndUnhideCommentsWhileAdminStillSeesAndCommentAuthorCannot».
     */
    private String register(String name) throws Exception {
        String email = "comment-" + UUID.randomUUID() + "@hlrcs.test";
        return data("POST", "/api/auth/register", Map.of("email", email,
                "password", "Password@123", "fullName", name, "verificationToken", verifyContact(email)), null, 201).path("accessToken").asString();
    }

    /*
     * Thao tác chính đi qua «data».
     * Đầu vào gồm «approve» (boolean).
     * Trả về «int» với các giá trị trực tiếp như «id».
     * Điểm gọi trong mã gồm «CommunityCommentTests.editedCommentHistoryIsPublicOnlyWhileCommentAndPostRemainVisible», «CommunityCommentTests.replyHistoryPaginatesAndDoesNotInventMissingLegacyOriginal», «CommunityCommentTests.authorCanCreateEditDeleteAndPublicCanReadPaginatedComments».
     */
    private int post(boolean approve) throws Exception {
        int id = data("POST", "/api/community/posts", Map.of("type", "SECOND_HAND", "title", "Bài viết kiểm thử bình luận",
                "content", "Nội dung bài viết đủ dài để kiểm tra chức năng bình luận cộng đồng.",
                "location", "Tân Xã, Hòa Lạc", "authorName", "Liên hệ chủ bài", "authorPhone", "0912345678"), author, 201).path("id").asInt();
        if (approve) data("POST", "/api/staff/community/posts/" + id + "/review", Map.of("decision", "APPROVE"), staff, 200);
        return id;
    }

    /* Thao tác chính đi qua «post», «path», «data», «created.path», «assertEquals». T00790 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void editedCommentHistoryIsPublicOnlyWhileCommentAndPostRemainVisible() throws Exception {
        int post=post(true);String base=path(post);
        var created=data("POST",base,Map.of("content","Nội dung gốc của bình luận."),commenter,201);
        int id=created.path("id").asInt();String url=base+"/"+id;
        assertEquals(0,data("GET",url+"/history",null,null,200).path("content").size());
        data("PUT",url,Map.of("content","Nội dung gốc của bình luận."),commenter,200);
        assertEquals(0,data("GET",url+"/history",null,null,200).path("content").size());
        for(String content:java.util.List.of("Nội dung sau khi chỉnh sửa lần một.","Nội dung sau khi chỉnh sửa lần hai."))
            data("PUT",url,Map.of("content",content),commenter,200);
        var history=data("GET",url+"/history",null,null,200);
        assertEquals(3,history.path("content").size());
        assertTrue(history.path("content").get(0).path("current").asBoolean());
        assertEquals("Nội dung sau khi chỉnh sửa lần hai.",history.path("content").get(0).path("content").asString());
        assertTrue(history.path("content").get(2).path("original").asBoolean());
        assertEquals("Nội dung gốc của bình luận.",history.path("content").get(2).path("content").asString());
        assertEquals(created.path("createdAt"),data("GET",base,null,null,200).path("content").get(0).path("createdAt"));
        data("GET",url+"/history?page=-1",null,null,400);
        data("GET",path(post+10000)+"/"+id+"/history",null,null,404);
        jdbc.update("update comments set hidden_at=CURRENT_TIMESTAMP where comment_id=?",id);
        data("GET",url+"/history",null,null,404);data("GET",url+"/history",null,commenter,404);
        jdbc.update("update comments set hidden_at=null where comment_id=?",id);
        jdbc.update("update posts set status='HIDDEN' where post_id=?",post);
        data("GET",url+"/history",null,null,404);
        jdbc.update("update posts set status='APPROVED' where post_id=?",post);
        data("DELETE",url,null,commenter,200);data("GET",url+"/history",null,null,404);
    }

    /* Thao tác chính đi qua «post», «path», «data», «jdbc.update», «assertTrue». T00791 đối chiếu qua assertTrue, assertEquals, assertFalse. */
    @Test
    void replyHistoryPaginatesAndDoesNotInventMissingLegacyOriginal() throws Exception {
        int post=post(true);String base=path(post);
        int root=data("POST",base,Map.of("content","Bình luận gốc"),author,201).path("id").asInt();
        int reply=data("POST",base+"/"+root+"/replies",Map.of("content","Bản trước khi có tính năng lịch sử"),commenter,201).path("id").asInt();
        String url=base+"/"+reply;
        jdbc.update("update comments set updated_at=CURRENT_TIMESTAMP where comment_id=?",reply);
        var unknown=data("GET",url+"/history",null,null,200);
        assertTrue(unknown.path("partial").asBoolean());assertEquals(0,unknown.path("content").size());
        for(int index=0;index<21;index++)data("PUT",url,Map.of("content","Phiên bản phản hồi số "+index),commenter,200);
        var first=data("GET",url+"/history",null,null,200);var second=data("GET",url+"/history?page=1",null,null,200);
        assertEquals(20,first.path("content").size());assertEquals(2,first.path("totalPages").asInt());
        assertEquals(2,second.path("content").size());assertTrue(second.path("partial").asBoolean());
        assertFalse(second.path("content").get(1).path("original").asBoolean());
        assertEquals("Bản trước khi có tính năng lịch sử",second.path("content").get(1).path("content").asString());
        data("DELETE",base+"/"+root,null,author,200);data("GET",url+"/history",null,null,404);
    }

    /*
     * Xử lý «path» trong phạm vi cộng đồng · bình luận.
     * Đầu vào gồm «postId» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityCommentTests.editedCommentHistoryIsPublicOnlyWhileCommentAndPostRemainVisible», «CommunityCommentTests.replyHistoryPaginatesAndDoesNotInventMissingLegacyOriginal», «CommunityCommentTests.authorCanCreateEditDeleteAndPublicCanReadPaginatedComments».
     */
    private String path(int postId) { return "/api/community/posts/" + postId + "/comments"; }

    /*
     * Thao tác chính đi qua «data», «post.path», «fail».
     * Đầu vào gồm «postId» (int).
     * Trả về «int».
     * Điểm dừng trong thân hàm gồm «(post.path(…).asInt() == postId) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentTests.authorCanCreateEditDeleteAndPublicCanReadPaginatedComments», «CommunityCommentTests.repliesStayInTheirThreadAndEditingKeepsOwnershipAndTimestamps», «CommunityCommentTests.postAuthorCanHideAndUnhideCommentsWhileAdminStillSeesAndCommentAuthorCannot».
     */
    private int feedCount(int postId) throws Exception {
        for (var post : data("GET", "/api/community/posts", null, null, 200)) {
            if (post.path("id").asInt() == postId) return post.path("commentCount").asInt(-1);
        }
        fail("Post missing from published feed");
        return -1;
    }

    /* Thao tác chính đi qua «post», «path», «assertEquals», «feedCount», «data». T00792 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test
    void authorCanCreateEditDeleteAndPublicCanReadPaginatedComments() throws Exception {
        int post = post(true);
        String path = path(post);
        assertEquals(0, feedCount(post));
        var first = data("POST", path, Map.of("content", "  Hàng còn không bạn?  "), commenter, 201);
        int id = first.path("id").asInt();
        assertEquals("Hàng còn không bạn?", first.path("content").asString());
        assertEquals("Comment author", first.path("authorName").asString());
        assertEquals(post, first.path("postId").asInt());
        assertFalse(first.path("createdAt").isNull());
        assertTrue(first.path("authorId").asInt() > 0);
        assertFalse(first.has("email"));
        data("POST", path, Map.of("content", "Mình muốn xem hàng."), author, 201);
        assertEquals(2, feedCount(post));
        var page = data("GET", path + "?page=0&size=1", null, null, 200);
        assertEquals(2, page.path("totalElements").asInt());
        assertEquals(2, page.path("totalPages").asInt());
        assertEquals(id, page.path("content").get(0).path("id").asInt());
        var second = data("GET", path + "?page=1&size=1", null, null, 200);
        assertNotEquals(id, second.path("content").get(0).path("id").asInt());
        assertEquals(0, data("GET", path + "?page=5", null, null, 200).path("content").size());
        assertEquals("Mình lấy chiều nay nhé.", data("PUT", path + "/" + id,
                Map.of("content", "Mình lấy chiều nay nhé."), commenter, 200).path("content").asString());
        data("DELETE", path + "/" + id, null, commenter, 200);
        assertEquals(1, feedCount(post));
        assertEquals(1, data("GET", path, null, null, 200).path("totalElements").asInt());
        data("DELETE", path + "/" + id, null, commenter, 404);
    }

    /* Thao tác chính đi qua «post», «path», «data». */
    @Test
    void authenticationOwnershipAndPostScopeAreEnforced() throws Exception {
        int post = post(true);
        String path = path(post);
        int id = data("POST", path, Map.of("content", "Bình luận của người khác"), commenter, 201).path("id").asInt();
        data("POST", path, Map.of("content", "Chưa đăng nhập"), null, 401);
        data("PUT", path + "/" + id, Map.of("content", "Không được sửa"), null, 401);
        data("DELETE", path + "/" + id, null, null, 401);
        data("PUT", path + "/" + id, Map.of("content", "Chủ bài không được sửa"), author, 404);
        data("DELETE", path + "/" + id, null, author, 404);
        data("PUT", path + "/" + id, Map.of("content", "Staff không được sửa"), staff, 404);
        String otherPost = path(post(true));
        data("PUT", otherPost + "/" + id, Map.of("content", "Sai bài viết"), commenter, 404);
        data("DELETE", otherPost + "/" + id, null, staff, 404);
        data("DELETE", path + "/" + id, null, staff, 200);
    }

    /* Thao tác chính đi qua «post», «decision.equals», «data», «path». */
    @Test
    void unpublishedPostsAndInvalidContentAreRejected() throws Exception {
        for (String decision : new String[]{"PENDING", "REJECT", "REQUEST_CHANGES"}) {
            int post = post(false);
            if (!decision.equals("PENDING")) data("POST", "/api/staff/community/posts/" + post + "/review",
                    Map.of("decision", decision, "note", "Vui lòng chỉnh lại nội dung bài."), staff, 200);
            data("GET", path(post), null, null, 404);
            data("POST", path(post), Map.of("content", "Bài chưa công khai"), author, 404);
        }
        String path = path(post(true));
        for (Object body : new Object[]{Map.of(), Map.of("content", " \n\t "), Map.of("content", "x".repeat(2001))}) {
            data("POST", path, body, commenter, 400);
        }
        int id = data("POST", path, Map.of("content", "x".repeat(2000)), commenter, 201).path("id").asInt();
        data("PUT", path + "/" + id, Map.of("content", " "), commenter, 400);
        data("POST", path(2147483647), Map.of("content", "Bài không tồn tại"), commenter, 404);
        for (String query : new String[]{"?page=-1", "?size=0", "?size=101", "?page=abc", "?page=2147483647"}) {
            data("GET", path + query, null, null, 400);
        }
    }

    /* Thao tác chính đi qua «post», «path», «data», «root.path», «assertTrue». T00795 đối chiếu qua assertTrue, assertEquals, assertFalse. */
    @Test
    void repliesStayInTheirThreadAndEditingKeepsOwnershipAndTimestamps() throws Exception {
        int post = post(true);
        String path = path(post);
        var root = data("POST", path, Map.of("content", "Bàn còn không bạn?"), commenter, 201);
        int rootId = root.path("id").asInt();
        assertTrue(root.path("updatedAt").isNull());
        int firstReply = data("POST", path + "/" + rootId + "/replies", Map.of("content", "Bàn vẫn còn nhé."), author, 201).path("id").asInt();
        var nested = data("POST", path + "/" + firstReply + "/replies", Map.of("content", "Mình qua xem chiều nay."), commenter, 201);
        assertEquals(rootId, nested.path("parentId").asInt());
        assertEquals(firstReply, nested.path("replyToId").asInt());
        assertEquals("Post owner", nested.path("replyToAuthorName").asString());
        var roots = data("GET", path, null, null, 200);
        assertEquals(1, roots.path("totalElements").asInt());
        assertEquals(3, roots.path("commentCount").asInt());
        assertEquals(2, roots.path("content").get(0).path("replyCount").asInt());
        var replies = data("GET", path + "/" + rootId + "/replies?size=1", null, null, 200);
        assertEquals(2, replies.path("totalPages").asInt());
        assertEquals(firstReply, replies.path("content").get(0).path("id").asInt());
        assertEquals(3, feedCount(post));
        var edited = data("PUT", path + "/" + rootId, Map.of("content", "Mình cần xem bàn trước."), commenter, 200);
        assertEquals(root.path("createdAt"), edited.path("createdAt"));
        assertFalse(edited.path("updatedAt").isNull());
        assertEquals(edited.path("updatedAt"), data("PUT", path + "/" + rootId,
                Map.of("content", "  Mình cần xem bàn trước.  "), commenter, 200).path("updatedAt"));
        data("PUT", path + "/" + firstReply, Map.of("content", "Không được sửa phản hồi"), commenter, 404);
        data("PUT", path + "/" + firstReply, Map.of("content", "Bạn qua xem nhé."), author, 200);
        data("POST", path + "/" + rootId + "/replies", Map.of("content", "Chưa đăng nhập"), null, 401);
        data("POST", path + "/" + rootId + "/replies", Map.of("content", "  "), author, 400);
        data("POST", path(post(true)) + "/" + rootId + "/replies", Map.of("content", "Sai bài viết"), commenter, 404);
        data("GET", path(post(false)) + "/" + rootId + "/replies", null, null, 404);
        data("DELETE", path + "/" + firstReply, null, author, 200);
        var remaining = data("GET", path + "/" + rootId + "/replies", null, null, 200);
        assertEquals(1, remaining.path("totalElements").asInt());
        assertTrue(remaining.path("content").get(0).path("replyToId").isNull());
        data("DELETE", path + "/" + rootId, null, commenter, 200);
        assertEquals(0, feedCount(post));
        assertEquals(0, data("GET", path, null, null, 200).path("totalElements").asInt());
        data("POST", path + "/" + rootId + "/replies", Map.of("content", "Bình luận đã xóa"), author, 404);
    }

    /* Thao tác chính đi qua «post», «data», «path». */
    @Test
    void deletingPostAlsoDeletesCommentsAndPreventsFurtherAccess() throws Exception {
        int post = post(true);
        int id = data("POST", path(post), Map.of("content", "Bình luận trước khi xóa bài"), commenter, 201).path("id").asInt();
        data("POST", path(post) + "/" + id + "/replies", Map.of("content", "Phản hồi trước khi xóa bài"), author, 201);
        data("DELETE", "/api/community/posts/" + post, null, author, 200);
        data("GET", path(post), null, null, 404);
        data("POST", path(post), Map.of("content", "Không thể gửi"), commenter, 404);
        data("PUT", path(post) + "/" + id, Map.of("content", "Không thể sửa"), commenter, 404);
        data("DELETE", path(post) + "/" + id, null, commenter, 404);
    }

    /* Thao tác chính đi qua «data», «register», «post», «path», «assertTrue». T00797 đối chiếu qua assertTrue, assertFalse, assertEquals. */
    @Test
    void postAuthorCanHideAndUnhideCommentsWhileAdminStillSeesAndCommentAuthorCannot() throws Exception {
        String admin = data("POST", "/api/auth/login", Map.of("email", "admin@hlrcs.com", "password", "admin123"), null, 200)
                .path("accessToken").asString();
        String outsider = register("Other reader");
        int post = post(true);
        String base = path(post);
        int rudeRoot = data("POST", base, Map.of("content", "Bình luận bất lịch sự cần ẩn"), commenter, 201).path("id").asInt();
        int ownRoot = data("POST", base, Map.of("content", "Bình luận của chính chủ bài viết"), author, 201).path("id").asInt();
        int cleanRoot = data("POST", base, Map.of("content", "Bình luận lịch sự"), outsider, 201).path("id").asInt();
        int rudeReply = data("POST", base + "/" + cleanRoot + "/replies", Map.of("content", "Phản hồi bất lịch sự"), commenter, 201).path("id").asInt();

        // Non-post-owner cannot hide comments; post owner cannot hide their own comment.
        data("PUT", base + "/" + rudeRoot + "/hidden", Map.of("hidden", true), commenter, 403);
        data("PUT", base + "/" + rudeRoot + "/hidden", Map.of("hidden", true), outsider, 403);
        data("PUT", base + "/" + ownRoot + "/hidden", Map.of("hidden", true), author, 403);

        // Post author hides both the rude root comment and the rude reply (not deleted!).
        var hiddenRoot = data("PUT", base + "/" + rudeRoot + "/hidden", Map.of("hidden", true), author, 200);
        assertTrue(hiddenRoot.path("hiddenByPostAuthor").asBoolean());
        assertFalse(hiddenRoot.path("hidden").asBoolean());
        var hiddenReply = data("PUT", base + "/" + rudeReply + "/hidden", Map.of("hidden", true), author, 200);
        assertTrue(hiddenReply.path("hiddenByPostAuthor").asBoolean());

        // Comment author, other users, and guests cannot see the hidden comment or reply at all.
        for (String viewer : new String[]{null, commenter, outsider}) {
            var list = data("GET", base, null, viewer, 200);
            assertEquals(2, list.path("totalElements").asInt());
            assertEquals(2, list.path("commentCount").asInt());
            assertEquals(ownRoot, list.path("content").get(0).path("id").asInt());
            assertEquals(cleanRoot, list.path("content").get(1).path("id").asInt());
            assertEquals(0, list.path("content").get(1).path("replyCount").asInt());
            var replies = data("GET", base + "/" + cleanRoot + "/replies", null, viewer, 200);
            assertEquals(0, replies.path("totalElements").asInt());
            data("GET", base + "/" + rudeRoot + "/replies", null, viewer, 404);
            data("GET", base + "/" + rudeRoot + "/history", null, viewer, 404);
        }
        // Feed count excludes hidden comments.
        assertEquals(2, feedCount(post));

        // Comment author cannot edit, reply to, delete, or report their own hidden comment.
        data("PUT", base + "/" + rudeRoot, Map.of("content", "Cố sửa bình luận đã bị ẩn"), commenter, 404);
        data("POST", base + "/" + rudeRoot + "/replies", Map.of("content", "Cố trả lời"), commenter, 404);
        data("DELETE", base + "/" + rudeRoot, null, commenter, 404);
        data("POST", base + "/" + rudeRoot + "/reports", Map.of("reason", "SPAM", "details", "test"), outsider, 404);

        // Post author CAN still see the hidden comment and report it to admin.
        var ownerView = data("GET", base, null, author, 200);
        assertEquals(3, ownerView.path("totalElements").asInt());
        assertTrue(ownerView.path("content").get(0).path("hiddenByPostAuthor").asBoolean());
        int reportId = data("POST", base + "/" + rudeRoot + "/reports",
                Map.of("reason", "INAPPROPRIATE", "details", "Bình luận xúc phạm"), author, 201).path("id").asInt();

        // Admin CAN see the hidden comment in normal feed list AND in report review detail.
        var adminView = data("GET", base, null, admin, 200);
        assertEquals(3, adminView.path("totalElements").asInt());
        assertEquals("Bình luận bất lịch sự cần ẩn", adminView.path("content").get(0).path("content").asString());
        assertTrue(adminView.path("content").get(0).path("hiddenByPostAuthor").asBoolean());
        var reportDetail = data("GET", "/api/admin/community/comment-reports/" + reportId, null, admin, 200);
        assertEquals("Bình luận bất lịch sự cần ẩn", reportDetail.path("comment").path("content").asString());
        assertTrue(reportDetail.path("comment").path("available").asBoolean());

        // Post author can unhide the comment, making it visible to everyone again.
        var unhidden = data("PUT", base + "/" + rudeRoot + "/hidden", Map.of("hidden", false), author, 200);
        assertFalse(unhidden.path("hiddenByPostAuthor").asBoolean());
        assertEquals(3, data("GET", base, null, commenter, 200).path("totalElements").asInt());
        assertEquals(3, feedCount(post));
    }
}
