/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng · bình luận · báo cáo qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «CommunityCommentReportTests», «root», «reportUrl», «setup», «report», «detail», «decision».
 * CommunityCommentReportTests.java · F01894 · docs/modules/M08.md.
 */
package org.hlrcs;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/*
 * Kiểm thử các trường hợp của cộng đồng · bình luận · báo cáo.
 * Kế thừa «RegistrationOtpTestSupport».
 */
@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:comment-report-test;MODE=MySQL;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc @ActiveProfiles("test")
class CommunityCommentReportTests extends RegistrationOtpTestSupport {
    static final String ADMIN="/api/admin/community/comment-reports";
    @Autowired MockMvc mvc; @Autowired ObjectMapper json; @Autowired JdbcTemplate jdbc;
    String author, writer, reporter, staff, admin; int post, comment;
    /*
     * Xử lý «root» trong phạm vi cộng đồng · bình luận · báo cáo.
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.reportUrl», «CommunityCommentReportTests.setup», «CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports».
     */
    String root(){return "/api/community/posts/"+post+"/comments";}
    /*
     * Thao tác chính đi qua «root».
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.report», «CommunityCommentReportTests.restrictsAccessAndValidatesReports», «CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports».
     */
    String reportUrl(){return root()+"/"+comment+"/reports";}
    /* Thao tác chính đi qua «jdbc.update», «register», «login», «api», «root». */
    @BeforeEach void setup() throws Exception {
        jdbc.update("delete from community_comment_reports");
        author=register();writer=register();reporter=register();
        staff=login("staff@hlrcs.com","123456");admin=login("admin@hlrcs.com","admin123");
        post=api("POST","/api/community/posts",author,Map.of("type","SECOND_HAND","title","Bàn học dùng thử báo cáo bình luận",
            "content","Bài đăng hợp lệ để kiểm tra xử lý vi phạm trong phần bình luận.","location","Tân Xã, Hòa Lạc","authorName","Người đăng","authorPhone","0912345678"),201).path("id").asInt();
        api("POST","/api/staff/community/posts/"+post+"/review",staff,Map.of("decision","APPROVE"),200);
        comment=api("POST",root(),writer,Map.of("content","Chuyển tiền đặt cọc qua tài khoản giả mạo."),201).path("id").asInt();
    }
    /*
     * Thao tác chính đi qua «api», «reportUrl».
     * Đầu vào gồm «token» (String).
     * Trả về «int».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports», «CommunityCommentReportTests.preservesSnapshotAndRejectsStaleDecisionAfterAuthorEdit», «CommunityCommentReportTests.retainsEvidenceAfterAuthorDeletesCommentOrPost».
     */
    int report(String token) throws Exception {return api("POST",reportUrl(),token,Map.of("reason","FRAUD","details","Nghi ngờ yêu cầu đặt cọc giả mạo."),201).path("id").asInt();}
    /*
     * Thao tác chính đi qua «api».
     * Đầu vào gồm «id» · định danh (int).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.restrictsAccessAndValidatesReports», «CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports», «CommunityCommentReportTests.preservesSnapshotAndRejectsStaleDecisionAfterAuthorEdit».
     */
    JsonNode detail(int id) throws Exception {return api("GET",ADMIN+"/"+id,admin,null,200);}
    /*
     * Thao tác chính đi qua «view.path».
     * Đầu vào gồm «view» (JsonNode), «action» (String).
     * Trả về «Map<String, String>».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.restrictsAccessAndValidatesReports», «CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports», «CommunityCommentReportTests.preservesSnapshotAndRejectsStaleDecisionAfterAuthorEdit».
     */
    Map<String,String> decision(JsonNode view,String action){return Map.of("action",action,"reason","Đã đối chiếu nội dung bình luận và lý do báo cáo.","version",view.path("comment").path("version").asString());}

    /* Thao tác chính đi qua «api», «reportUrl», «assertFalse», «receipt.has», «receipt.path». T00781 đối chiếu qua assertFalse, assertEquals. */
    @Test void restrictsAccessAndValidatesReports() throws Exception {
        api("POST",reportUrl(),null,Map.of("reason","FRAUD"),401);
        api("POST",reportUrl(),writer,Map.of("reason","FRAUD"),403);
        api("POST",reportUrl(),reporter,Map.of("reason","INVALID"),400);
        api("POST",reportUrl(),reporter,Map.of("reason",0),400);
        api("POST",reportUrl(),reporter,Map.of("reason","OTHER","details","  "),400);
        api("POST",reportUrl(),reporter,Map.of("reason","SPAM","details","x".repeat(1001)),400);
        api("POST","/api/community/posts/"+(post+1000)+"/comments/"+comment+"/reports",reporter,Map.of("reason","SPAM"),404);
        var receipt=api("POST",reportUrl(),reporter,Map.of("reason","FRAUD"),201);
        assertFalse(receipt.has("status"));assertFalse(receipt.has("reporter"));
        int id=receipt.path("id").asInt();
        api("POST",reportUrl(),reporter,Map.of("reason","SPAM"),409);
        for(String token:List.of(author,writer,reporter,staff)) {
            api("GET",ADMIN,token,null,403);api("GET",ADMIN+"/"+id,token,null,403);
            api("POST",ADMIN+"/"+id+"/decision",token,decision(detail(id),"HIDE_COMMENT"),403);
        }
        api("GET",ADMIN, null,null,401);
        api("GET",ADMIN+"/context/"+post+"/comments",reporter,null,403);
        api("GET",ADMIN+"/context/"+post+"/comments",staff,null,403);
        var context=api("GET",ADMIN+"/context/"+post+"/comments",admin,null,200);
        assertEquals(comment,context.path("content").get(0).path("id").asInt());
        var review=detail(id);
        assertEquals(post,review.path("post").path("id").asInt());
        assertEquals(comment,review.path("focus").path("commentId").asInt());
        api("POST",ADMIN+"/"+id+"/decision",admin,Map.of("action","HIDE_COMMENT","reason"," ","version","x"),400);
        api("POST",ADMIN+"/"+id+"/decision",admin,decision(detail(id),"HIDE_POST"),400);
        api("GET",ADMIN+"?status=INVALID",admin,null,400);api("GET",ADMIN+"?page=-1",admin,null,400);
    }

    /* Thao tác chính đi qua «api», «root», «report», «assertEquals», «queue.path». T00782 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports() throws Exception {
        int child=api("POST",root()+"/"+comment+"/replies",author,Map.of("content","Mình không yêu cầu đặt cọc, hãy cẩn thận."),201).path("id").asInt();
        int id=report(reporter);report(author);
        var queue=api("GET",ADMIN,admin,null,200);
        assertEquals(1,queue.path("totalElements").asInt());assertEquals(2,queue.path("content").get(0).path("reportCount").asInt());
        var stats=api("GET",ADMIN+"/stats",admin,null,200);assertEquals(1,stats.path("OPEN").path("comments").asInt());assertEquals(2,stats.path("OPEN").path("reports").asInt());
        var view=api("POST",ADMIN+"/"+id+"/decision",admin,decision(detail(id),"HIDE_COMMENT"),200);
        for(var r:view.path("reports"))assertEquals("RESOLVED",r.path("status").asString());
        var publicView=api("GET",root(),null,null,200).path("content").get(0);
        assertTrue(publicView.path("hidden").asBoolean());assertFalse(publicView.path("content").asString().contains("giả mạo"));assertFalse(publicView.has("hiddenReason"));
        var children=api("GET",root()+"/"+comment+"/replies",null,null,200).path("content");
        assertEquals(1,children.size());assertEquals(child,children.get(0).path("id").asInt());
        api("PUT",root()+"/"+comment,writer,Map.of("content","Cố sửa để hiện lại"),409);
        api("POST",root()+"/"+comment+"/replies",author,Map.of("content","Không trả lời trực tiếp bình luận đã gỡ"),409);
        api("POST",root()+"/"+child+"/replies",reporter,Map.of("content","Vẫn phản hồi được nhánh hợp lệ"),201);
        api("POST",reportUrl(),register(),Map.of("reason","SPAM"),404);
        assertEquals("APPROVED",api("GET","/api/community/posts/feed/"+post,null,null,200).path("status").asString());
        assertEquals(1,jdbc.queryForObject("select count(*) from moderation_logs where target_type='COMMUNITY_COMMENT' and target_id=?",Integer.class,comment));
        api("POST",ADMIN+"/"+id+"/decision",admin,decision(view,"DISMISS"),409);
    }

    /* Thao tác chính đi qua «report», «detail», «api», «root», «decision». T00783 đối chiếu qua assertTrue, assertEquals, assertFalse. */
    @Test void preservesSnapshotAndRejectsStaleDecisionAfterAuthorEdit() throws Exception {
        int id=report(reporter);var before=detail(id);
        api("PUT",root()+"/"+comment,writer,Map.of("content","Nội dung mới khác với bản bị báo cáo."),200);
        api("POST",ADMIN+"/"+id+"/decision",admin,decision(before,"HIDE_COMMENT"),409);
        var latest=detail(id);
        assertTrue(latest.path("reports").get(0).path("contentSnapshot").asString().contains("giả mạo"));
        assertEquals("Nội dung mới khác với bản bị báo cáo.",latest.path("comment").path("content").asString());
        api("POST",ADMIN+"/"+id+"/decision",admin,decision(latest,"DISMISS"),200);
        assertFalse(api("GET",root(),null,null,200).path("content").get(0).path("hidden").asBoolean());
        api("POST",reportUrl(),reporter,Map.of("reason","SPAM"),409);
    }

    /* Thao tác chính đi qua «report», «api», «root», «detail», «assertFalse». T00784 đối chiếu qua assertFalse, assertTrue, assertEquals. */
    @Test void retainsEvidenceAfterAuthorDeletesCommentOrPost() throws Exception {
        int id=report(reporter);
        api("DELETE",root()+"/"+comment,writer,null,200);
        var deleted=detail(id);assertFalse(deleted.path("comment").path("available").asBoolean());assertTrue(deleted.path("reports").get(0).path("contentSnapshot").asString().contains("giả mạo"));
        api("POST",ADMIN+"/"+id+"/decision",admin,decision(deleted,"HIDE_COMMENT"),409);
        api("DELETE","/api/community/posts/"+post,author,null,200);
        var archived=detail(id);
        assertTrue(archived.path("postDeleted").asBoolean());
        assertEquals(post,archived.path("post").path("id").asInt());
        assertTrue(archived.path("post").path("content").asString().contains("kiểm tra"));
        assertFalse(archived.path("comment").path("available").asBoolean());
        api("GET","/api/community/posts/feed/"+post,null,null,404);
        api("POST",ADMIN+"/"+id+"/decision",admin,decision(detail(id),"DISMISS"),200);
    }

    /* Thao tác chính đi qua «Executors.newFixedThreadPool», «start.await», «raw», «reportUrl», «pool.submit». T00785 đối chiếu qua assertEquals. */
    @Test void serializesDuplicateSubmissionsAndConcurrentDecisions() throws Exception {
        var pool=Executors.newFixedThreadPool(2);
        try {
            var start=new CountDownLatch(1);
            Callable<Integer> send=()->{start.await();return raw("POST",reportUrl(),reporter,Map.of("reason","FRAUD")).getStatus();};
            var a=pool.submit(send);var b=pool.submit(send);start.countDown();
            assertEquals(Set.of(201,409),Set.of(a.get(15,TimeUnit.SECONDS),b.get(15,TimeUnit.SECONDS)));
            int id=api("GET",ADMIN,admin,null,200).path("content").get(0).path("selectedId").asInt();
            var body=decision(detail(id),"HIDE_COMMENT");var decideStart=new CountDownLatch(1);
            Callable<Integer> decide=()->{decideStart.await();return raw("POST",ADMIN+"/"+id+"/decision",admin,body).getStatus();};
            var x=pool.submit(decide);var y=pool.submit(decide);decideStart.countDown();
            assertEquals(Set.of(200,409),Set.of(x.get(15,TimeUnit.SECONDS),y.get(15,TimeUnit.SECONDS)));
            assertEquals(1,jdbc.queryForObject("select count(*) from moderation_logs where target_type='COMMUNITY_COMMENT' and target_id=?",Integer.class,comment));
        } finally {pool.shutdownNow();}
    }

    /* Thao tác chính đi qua «api», «root», «report», «assertEquals», «first.path». T00786 đối chiếu qua assertEquals. */
    @Test void paginatesDistinctCommentsAndReportsHiddenPostIsUnavailable() throws Exception {
        for(int i=0;i<16;i++) {
            comment=api("POST",root(),writer,Map.of("content","Nội dung kiểm tra phân trang "+i),201).path("id").asInt();report(reporter);
        }
        var first=api("GET",ADMIN,admin,null,200);var second=api("GET",ADMIN+"?page=1",admin,null,200);
        assertEquals(16,first.path("totalElements").asInt());assertEquals(15,first.path("content").size());assertEquals(1,second.path("content").size());
        var grouped=api("GET",ADMIN+"/posts",admin,null,200);
        assertEquals(1,grouped.path("totalElements").asInt());assertEquals(16,grouped.path("content").get(0).path("commentCount").asInt());
        assertEquals(1,grouped.path("totalPages").asInt());
        jdbc.update("update posts set status='HIDDEN' where post_id=?",post);
        api("POST",reportUrl(),author,Map.of("reason","SPAM"),404);
        api("GET",root(),null,null,404);
        assertEquals(16,api("GET",ADMIN+"/context/"+post+"/comments",admin,null,200).path("totalElements").asInt()-1);
    }

    /* Thao tác chính đi qua «api», «root», «report», «detail», «assertEquals». T00787 đối chiếu qua assertEquals. */
    @Test void locatesReportedRepliesAndLoadsTheirTreeForAdmin() throws Exception {
        int rootComment=comment;
        comment=api("POST",root()+"/"+rootComment+"/replies",author,Map.of("content","Phản hồi cần kiểm tra trong cây bình luận."),201).path("id").asInt();
        int id=report(reporter);var review=detail(id);
        assertEquals(rootComment,review.path("focus").path("rootId").asInt());
        assertEquals(comment,review.path("focus").path("commentId").asInt());
        assertEquals(0,review.path("focus").path("page").asInt());
        var replies=api("GET",ADMIN+"/context/"+post+"/comments?parentId="+rootComment,admin,null,200);
        assertEquals(comment,replies.path("content").get(0).path("id").asInt());
    }

    /* Thao tác chính đi qua «report», «api», «root», «assertEquals», «grouped.path». T00788 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void groupsCommentsByPostAndKeepsDecisionsScopedToOneComment() throws Exception {
        int firstComment=comment;int firstReport=report(reporter);report(author);
        comment=api("POST",root(),writer,Map.of("content","Bình luận khác cũng bị báo cáo trong cùng bài."),201).path("id").asInt();
        int secondComment=comment;int secondReport=report(reporter);
        var grouped=api("GET",ADMIN+"/posts",admin,null,200);
        assertEquals(1,grouped.path("totalElements").asInt());
        var row=grouped.path("content").get(0);
        assertEquals(post,row.path("postId").asInt());assertEquals(2,row.path("commentCount").asInt());
        assertEquals(secondReport,row.path("selectedReportId").asInt());
        assertEquals(3,row.path("reportCount").asInt());assertEquals(3,row.path("openCount").asInt());
        var stats=api("GET",ADMIN+"/stats",admin,null,200).path("OPEN");
        assertEquals(1,stats.path("posts").asInt());assertEquals(2,stats.path("comments").asInt());assertEquals(3,stats.path("reports").asInt());
        assertEquals(2,api("GET",ADMIN+"?postId="+post,admin,null,200).path("totalElements").asInt());
        assertEquals(0,api("GET",ADMIN+"?postId="+(post+1000),admin,null,200).path("totalElements").asInt());
        api("GET",ADMIN+"?postId=-1",admin,null,400);
        for(String token:List.of(writer,reporter,staff)) api("GET",ADMIN+"/posts",token,null,403);
        api("POST",ADMIN+"/"+firstReport+"/decision",admin,decision(detail(firstReport),"DISMISS"),200);
        row=api("GET",ADMIN+"/posts",admin,null,200).path("content").get(0);
        assertEquals(1,row.path("openCount").asInt());
        assertEquals(secondReport,row.path("selectedReportId").asInt());
        assertEquals(1,api("GET",ADMIN+"?postId="+post,admin,null,200).path("totalElements").asInt());
        assertEquals("OPEN",detail(secondReport).path("reports").get(0).path("status").asString());
        api("POST",ADMIN+"/"+secondReport+"/decision",admin,decision(detail(secondReport),"HIDE_COMMENT"),200);
        assertEquals(0,api("GET",ADMIN+"/posts",admin,null,200).path("totalElements").asInt());
        assertEquals(1,api("GET",ADMIN+"/posts?status=ALL",admin,null,200).path("totalElements").asInt());
        var publicComments=api("GET",root(),null,null,200).path("content");
        assertFalse(publicComments.get(0).path("hidden").asBoolean());assertEquals(firstComment,publicComments.get(0).path("id").asInt());
        assertTrue(publicComments.get(1).path("hidden").asBoolean());assertEquals(secondComment,publicComments.get(1).path("id").asInt());
    }

    /* Thao tác chính đi qua «api», «root», «assertFalse», «assertTrue», «adminCommentNotices.size». T00789 đối chiếu qua assertFalse, assertTrue, assertEquals. Thiết lập phụ thuộc qua MockMvcRequestBuilders.multipart. */
    @Test
    void submittingAndResolvingPostAndCommentReportsSendNotifications() throws Exception {
        int commentId=api("POST",root(),author,Map.of("content","Bình luận kiểm tra thông báo báo cáo"),201).path("id").asInt();
        assertFalse(api("GET",root(),reporter,null,200).path("content").get(1).path("reportedByMe").asBoolean());
        int commentReportId=api("POST",root()+"/"+commentId+"/reports",reporter,Map.of("reason","INAPPROPRIATE","details","Ngôn từ không lịch sự"),201).path("id").asInt();
        assertTrue(api("GET",root(),reporter,null,200).path("content").get(1).path("reportedByMe").asBoolean());
        assertFalse(api("GET",root(),author,null,200).path("content").get(1).path("reportedByMe").asBoolean());
        assertFalse(api("GET",root(),null,null,200).path("content").get(1).path("reportedByMe").asBoolean());
        var adminCommentNotices=api("GET","/api/notifications?category=COMMUNITY&kind=COMMENT_REPORT",admin,null,200).path("items");
        assertTrue(adminCommentNotices.size()>=1);
        assertEquals("/admin/community/comment-reports?id="+commentReportId+"&review=1",adminCommentNotices.get(0).path("target").asString());

        assertFalse(api("GET","/api/community/posts/feed/"+post,reporter,null,200).path("reportedByMe").asBoolean());
        var postReportRes=mvc.perform(MockMvcRequestBuilders.multipart("/api/community/posts/"+post+"/reports")
                .file(new org.springframework.mock.web.MockMultipartFile("report","report.json","application/json",
                        json.writeValueAsBytes(Map.of("reason","SPAM","details","Bài đăng trùng lặp"))))
                .header("Authorization","Bearer "+reporter)).andReturn().getResponse();
        assertEquals(201,postReportRes.getStatus(),postReportRes.getContentAsString());
        assertTrue(api("GET","/api/community/posts/feed/"+post,reporter,null,200).path("reportedByMe").asBoolean());
        assertFalse(api("GET","/api/community/posts/feed/"+post,author,null,200).path("reportedByMe").asBoolean());
        assertFalse(api("GET","/api/community/posts/feed/"+post,null,null,200).path("reportedByMe").asBoolean());
        int postReportId=json.readTree(postReportRes.getContentAsString(StandardCharsets.UTF_8)).path("data").path("id").asInt();
        var adminPostNotices=api("GET","/api/notifications?category=COMMUNITY&kind=POST_REPORT",admin,null,200).path("items");
        assertTrue(adminPostNotices.size()>=1);
        assertEquals("/admin/community/reports?id="+postReportId,adminPostNotices.get(0).path("target").asString());

        // Resolving comment report with HIDE_COMMENT notifies comment author.
        api("POST",ADMIN+"/"+commentReportId+"/decision",admin,decision(detail(commentReportId),"HIDE_COMMENT"),200);
        var authorInbox=api("GET","/api/community/notifications",author,null,200).path("items");
        boolean authorGotHidden=false;
        for(var n:authorInbox) if("COMMENT_HIDDEN".equals(n.path("kind").asString())&&commentId==n.path("commentId").asInt()) authorGotHidden=true;
        assertTrue(authorGotHidden);
    }

    /*
     * Thao tác chính đi qua «UUID.randomUUID», «api», «verifyContact».
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.setup», «CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports».
     */
    private String register() throws Exception {
        String email="comment-report-"+UUID.randomUUID()+"@hlrcs.test";
        return api("POST","/api/auth/register",null,Map.of("email",email,"password","Password@123","fullName","Community Member","verificationToken",verifyContact(email)),201).path("accessToken").asString();
    }
    /*
     * Thao tác chính đi qua «api».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «password» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.setup».
     */
    private String login(String email,String password) throws Exception {return api("POST","/api/auth/login",null,Map.of("email",email,"password",password),200).path("accessToken").asString();}
    /*
     * Thao tác chính đi qua «MockMvcRequestBuilders.request», «java.net.URI.create», «request.header», «request.contentType», «json.writeValueAsString».
     * Đầu vào gồm «method» (String), «path» (String), «token» (String), «body» · nội dung gửi (Object).
     * Trả về «org.springframework.mock.web.MockHttpServletResponse».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.serializesDuplicateSubmissionsAndConcurrentDecisions», «CommunityCommentReportTests.api».
     */
    private org.springframework.mock.web.MockHttpServletResponse raw(String method,String path,String token,Object body) throws Exception {
        var request=MockMvcRequestBuilders.request(method,java.net.URI.create(path));
        if(token!=null)request.header("Authorization","Bearer "+token);
        if(body!=null)request.contentType("application/json").content(json.writeValueAsString(body));
        return mvc.perform(request).andReturn().getResponse();
    }
    /*
     * Thao tác chính đi qua «raw», «assertEquals», «response.getStatus», «response.getContentAsString», «json.readTree».
     * Đầu vào gồm «method» (String), «path» (String), «token» (String), «body» · nội dung gửi (Object), «expected» (int).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «CommunityCommentReportTests.setup», «CommunityCommentReportTests.report», «CommunityCommentReportTests.detail».
     */
    private JsonNode api(String method,String path,String token,Object body,int expected) throws Exception {
        var response=raw(method,path,token,body);assertEquals(expected,response.getStatus(),method+" "+path+": "+response.getContentAsString());
        return json.readTree(response.getContentAsString(StandardCharsets.UTF_8)).path("data");
    }
}
