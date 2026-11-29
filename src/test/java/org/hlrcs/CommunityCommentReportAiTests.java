package org.hlrcs;

import org.hlrcs.entity.enums.ReportStatus;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.transaction.PlatformTransactionManager;
import tools.jackson.databind.*;
import java.util.*;
import java.time.LocalDateTime;
import java.io.IOException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:comment-report-ai;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "community.comment-report-ai.enabled=true","community.comment-report-ai.poll-ms=3600000","community.report-ai.enabled=false"})
@AutoConfigureMockMvc @ActiveProfiles("test")
class CommunityCommentReportAiTests extends RegistrationOtpTestSupport {
    @Autowired MockMvc mvc; @Autowired ObjectMapper json;
    @Autowired CommunityCommentReportAssistant assistant;
    @Autowired CommunityCommentReportAnalysisRepository jobs;
    @Autowired CommunityCommentReportRepository reports;
    @Autowired CommentRepository comments; @Autowired PostRepository posts;
    @Autowired AuthService auth; @Autowired ApplicationEventPublisher events; @Autowired PlatformTransactionManager transactions;
    @MockitoBean GeminiCommunityScanner scanner;
    String author,writer,reporter,staff,admin;int post,comment;
    static final String BASE="/api/admin/community/comment-reports";
    String root(){return "/api/community/posts/"+post+"/comments";}
    @BeforeEach void setup()throws Exception {
        jobs.deleteAll();reports.deleteAll();reset(scanner);
        when(scanner.configured()).thenReturn(true);when(scanner.modelName()).thenReturn("test-model");
        when(scanner.assessCommentReport(anyString())).thenAnswer(call->result("NO_VISIBLE_VIOLATION","NO_VISIBLE_VIOLATION",""));
        author=register();writer=register();reporter=register();staff=login("staff@hlrcs.com","123456");admin=login("admin@hlrcs.com","admin123");
        post=api("POST","/api/community/posts",author,Map.of("type","SECOND_HAND","title","Bàn học dùng thử AI bình luận",
            "content","Bài đăng hợp lệ kiểm tra AI hỗ trợ xử lý báo cáo bình luận.","location","Tân Xã, Hòa Lạc","authorName","Người đăng","authorPhone","0912345678"),201).path("id").asInt();
        api("POST","/api/staff/community/posts/"+post+"/review",staff,Map.of("decision","APPROVE"),200);
        comment=api("POST",root(),writer,Map.of("content","Bạn có giao hàng trong khu vực không?"),201).path("id").asInt();
    }
    int report(String reason)throws Exception{return api("POST",root()+"/"+comment+"/reports",reporter,Map.of("reason",reason,"details","Nhờ kiểm tra lại nội dung bình luận này."),201).path("id").asInt();}
    void run(){for(int i=0;i<3;i++)assistant.runNext();}
    JsonNode ai(int id)throws Exception{return api("GET",BASE+"/"+id+"/ai",admin,null,200);}
    JsonNode result(String assessment,String rule,String quote){return json.valueToTree(Map.of("assessment",assessment,"rule",rule,"explanation","Đã đối chiếu nội dung hiện tại với lý do báo cáo.","commentQuote",quote,"reportQuote",""));}

    @Test void handlesExistingReportsAndKeepsAllBusinessStateUnchanged()throws Exception {
        int id=report("INAPPROPRIATE");assertTrue(jobs.findById(id).isEmpty());
        for(String token:List.of(author,writer,reporter,staff))api("GET",BASE+"/"+id+"/ai",token,null,403);
        api("GET",BASE+"/"+id+"/ai",null,null,401);
        run();assertEquals("SUGGEST_KEEP",ai(id).path("recommendation").asString());
        assertEquals(ReportStatus.OPEN,reports.findById(id).orElseThrow().getStatus());
        assertNull(comments.findById(comment).orElseThrow().getHiddenAt());
        verify(scanner,times(1)).assessCommentReport(anyString());verify(scanner,never()).assessReport(anyString(),any());
        assertTrue(ai(id).path("enabled").asBoolean());assertEquals(8,ai(id).path("rules").size());
    }
    @Test void onlyExactTargetQuotesCanSuggestRemovalAndClaimsAreNotFacts()throws Exception {
        String threat="Tao sẽ đánh mày khi gặp ngoài đường.";
        api("PUT",root()+"/"+comment,writer,Map.of("content",threat),200);
        int id=report("INAPPROPRIATE");when(scanner.assessCommentReport(anyString())).thenReturn(result("VIOLATION","THREATS_HARASSMENT",threat));
        run();assertEquals("SUGGEST_HIDE",ai(id).path("recommendation").asString());assertNull(comments.findById(comment).orElseThrow().getHiddenAt());
        String otherReporter=register();int second=api("POST",root()+"/"+comment+"/reports",otherReporter,Map.of("reason","FRAUD"),201).path("id").asInt();
        when(scanner.assessCommentReport(anyString())).thenReturn(result("VIOLATION","THREATS_HARASSMENT","Trích dẫn không nằm trong bình luận"));
        run();assertEquals("ADMIN_REVIEW",jobs.findById(second).orElseThrow().getRecommendation());
        assertEquals(ReportStatus.OPEN,reports.findById(second).orElseThrow().getStatus());
    }
    @Test void neverClearsFraudFromAbsenceOfEvidenceAndNeverSendsIdentityFields()throws Exception {
        int id=report("FRAUD");run();assertEquals("ADMIN_REVIEW",ai(id).path("recommendation").asString());
        var capture=org.mockito.ArgumentCaptor.forClass(String.class);verify(scanner).assessCommentReport(capture.capture());
        var context=json.readTree(capture.getValue());assertEquals(comments.findById(comment).orElseThrow().getContent(),context.path("CURRENT_COMMENT").asString());
        assertFalse(context.has("reporter"));assertFalse(context.has("author"));assertFalse(context.path("POST_CONTEXT").has("phone"));
    }
    @Test void editsDuringNetworkCallInvalidateResultAndSnapshotDifferencesNeedAdmin()throws Exception {
        int id=report("INAPPROPRIATE");
        when(scanner.assessCommentReport(anyString())).thenAnswer(call->{api("PUT",root()+"/"+comment,writer,Map.of("content","Nội dung mới cần được đối chiếu sau chỉnh sửa."),200);return result("VIOLATION","SPAM","Bạn có giao hàng trong khu vực không?");});
        assistant.runNext();assertEquals("SKIPPED",jobs.findById(id).orElseThrow().getState());
        assertEquals("STALE",ai(id).path("items").get(0).path("state").asString());
        var previous=jobs.findById(id).orElseThrow();previous.setRequestedAt(LocalDateTime.now().minusMinutes(2));jobs.saveAndFlush(previous);
        when(scanner.assessCommentReport(anyString())).thenReturn(result("NO_VISIBLE_VIOLATION","NO_VISIBLE_VIOLATION",""));
        run();assertEquals("ADMIN_REVIEW",ai(id).path("recommendation").asString());
        assertEquals(ReportStatus.OPEN,reports.findById(id).orElseThrow().getStatus());
    }
    @Test void adminCanCloseWhileAiRunsAndDeletedTargetsAreNotSentToProvider()throws Exception {
        int id=report("INAPPROPRIATE");
        when(scanner.assessCommentReport(anyString())).thenAnswer(call->{
            var detail=api("GET",BASE+"/"+id,admin,null,200);
            api("POST",BASE+"/"+id+"/decision",admin,Map.of("action","DISMISS","reason","Đã kiểm tra và giữ nguyên bình luận này.","version",detail.path("comment").path("version").asString()),200);
            return result("VIOLATION","SPAM","Bạn có giao hàng trong khu vực không?");
        });
        assistant.runNext();assertEquals("SKIPPED",jobs.findById(id).orElseThrow().getState());
        assertEquals("CLOSED",ai(id).path("recommendation").asString());assertEquals(ReportStatus.DISMISSED,reports.findById(id).orElseThrow().getStatus());
        comment=api("POST",root(),writer,Map.of("content","Bình luận thứ hai sẽ được xóa."),201).path("id").asInt();int second=report("SPAM");
        api("DELETE",root()+"/"+comment,writer,null,200);clearInvocations(scanner);run();verify(scanner,never()).assessCommentReport(anyString());
        assertEquals("UNAVAILABLE",ai(second).path("items").get(0).path("state").asString());
    }
    @Test void providerFailureIsAdvisoryAndRetryIsAdminOnlyWithCooldown()throws Exception {
        int id=report("INAPPROPRIATE");when(scanner.assessCommentReport(anyString())).thenThrow(new IOException("provider unavailable"));
        run();assertEquals("FAILED",jobs.findById(id).orElseThrow().getState());verify(scanner,times(1)).assessCommentReport(anyString());
        assertEquals("INCOMPLETE",ai(id).path("recommendation").asString());
        api("POST",BASE+"/"+id+"/ai/retry",reporter,null,403);api("POST",BASE+"/"+id+"/ai/retry",admin,null,409);
        var job=jobs.findById(id).orElseThrow();job.setRequestedAt(LocalDateTime.now().minusMinutes(2));jobs.saveAndFlush(job);
        api("POST",BASE+"/"+id+"/ai/retry",admin,null,200);
        doReturn(result("NO_VISIBLE_VIOLATION","NO_VISIBLE_VIOLATION","")).when(scanner).assessCommentReport(anyString());run();assertEquals("SUGGEST_KEEP",ai(id).path("recommendation").asString());
    }
    @Test void authorHiddenRootPreventsSendingItsReportedRepliesToAi()throws Exception {
        int rootId=comment;
        comment=api("POST",root()+"/"+rootId+"/replies",writer,Map.of("content","Phản hồi trong nhánh sẽ được ẩn."),201).path("id").asInt();
        int id=report("INAPPROPRIATE");
        var root=comments.findById(rootId).orElseThrow();root.setHiddenByPostAuthorAt(LocalDateTime.now());comments.saveAndFlush(root);
        run();verify(scanner,never()).assessCommentReport(anyString());
        assertEquals("UNAVAILABLE",ai(id).path("items").get(0).path("state").asString());
    }
    @Test void authorHidingTargetDuringAiCallDiscardsResult()throws Exception {
        int id=report("INAPPROPRIATE");
        when(scanner.assessCommentReport(anyString())).thenAnswer(call->{
            var target=comments.findById(comment).orElseThrow();target.setHiddenByPostAuthorAt(LocalDateTime.now());comments.saveAndFlush(target);
            return result("NO_VISIBLE_VIOLATION","NO_VISIBLE_VIOLATION","");
        });
        assistant.runNext();assertEquals("SKIPPED",jobs.findById(id).orElseThrow().getState());
        assertEquals("UNAVAILABLE",ai(id).path("items").get(0).path("state").asString());
    }
    @Test void disabledOrUnconfiguredWorkerMakesNoProviderCalls()throws Exception {
        report("INAPPROPRIATE");
        var disabled=new CommunityCommentReportAssistant(reports,jobs,comments,posts,scanner,auth,json,events,transactions,false,3600000);
        disabled.runNext();verify(scanner,never()).assessCommentReport(anyString());assertEquals(0,jobs.count());
        when(scanner.configured()).thenReturn(false);run();assertEquals(0,jobs.count());verify(scanner,never()).assessCommentReport(anyString());
    }

    String login(String email,String password)throws Exception{return api("POST","/api/auth/login",null,Map.of("email",email,"password",password),200).path("accessToken").asString();}
    String register()throws Exception{String email="comment-ai-"+UUID.randomUUID()+"@test.local";return api("POST","/api/auth/register",null,Map.of("email",email,"fullName","Thành viên","password","Password123","verificationToken",verifyContact(email)),201).path("accessToken").asString();}
    JsonNode api(String method,String path,String token,Object body,int expected)throws Exception {
        var req=MockMvcRequestBuilders.request(org.springframework.http.HttpMethod.valueOf(method),path);
        if(token!=null)req.header("Authorization","Bearer "+token);if(body!=null)req.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        var response=mvc.perform(req).andReturn().getResponse();assertEquals(expected,response.getStatus(),response.getContentAsString(java.nio.charset.StandardCharsets.UTF_8));
        return json.readTree(response.getContentAsString(java.nio.charset.StandardCharsets.UTF_8)).path("data");
    }
}
