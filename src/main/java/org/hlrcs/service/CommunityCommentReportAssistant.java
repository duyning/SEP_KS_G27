package org.hlrcs.service;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.AppException;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;

/** Background advisory work; never writes comments, reports, users, or moderation decisions. */
@Service
public class CommunityCommentReportAssistant {
    private final CommunityCommentReportRepository reports;
    private final CommunityCommentReportAnalysisRepository jobs;
    private final CommentRepository comments;
    private final PostRepository posts;
    private final GeminiCommunityScanner scanner;
    private final AuthService auth;
    private final ObjectMapper json;
    private final ApplicationEventPublisher events;
    private final TransactionTemplate tx;
    private final boolean enabled;
    private final long pollMs;
    private int cursor;
    public static final String VERSION="COMMENT_REPORT_ASSIST_V1";
    private final ScheduledExecutorService worker=Executors.newSingleThreadScheduledExecutor(task->{
        var thread=new Thread(task,"community-comment-report-ai");thread.setDaemon(true);return thread;
    });

    public CommunityCommentReportAssistant(CommunityCommentReportRepository reports,CommunityCommentReportAnalysisRepository jobs,
            CommentRepository comments,PostRepository posts,GeminiCommunityScanner scanner,AuthService auth,ObjectMapper json,
            ApplicationEventPublisher events,PlatformTransactionManager manager,
            @Value("${community.comment-report-ai.enabled:${COMMUNITY_COMMENT_REPORT_AI_ENABLED:false}}") boolean enabled,
            @Value("${community.comment-report-ai.poll-ms:3000}") long pollMs) {
        this.reports=reports;this.jobs=jobs;this.comments=comments;this.posts=posts;this.scanner=scanner;this.auth=auth;
        this.json=json;this.events=events;this.tx=new TransactionTemplate(manager);this.enabled=enabled;this.pollMs=Math.max(1000,pollMs);
    }
    @PostConstruct void start(){worker.scheduleWithFixedDelay(()->{
        try{runNext();}catch(RuntimeException failure){org.slf4j.LoggerFactory.getLogger(getClass()).warn("Comment report AI worker failed ({})",failure.getClass().getSimpleName());}
    },pollMs,pollMs,TimeUnit.MILLISECONDS);}
    @PreDestroy void stop(){worker.shutdownNow();}
    private boolean available(){return enabled&&scanner.configured();}
    public record Item(Integer reportId,String state,String recommendation,CommunityCommentReportAiPolicy.Finding finding,LocalDateTime finishedAt){}
    public record View(boolean enabled,boolean configured,String rulesVersion,List<CommunityCommentReportAiPolicy.Rule> rules,
            String recommendation,int totalOpen,int readyOpen,List<Item> items){}
    private record Input(Integer reportId,Integer postId,Integer commentId,String fingerprint,String context,
            String current,String snapshot,String allegation,String reason){}
    private record Work(Input input,int generation){}

    @Transactional(readOnly=true)
    public View view(Integer id){
        admin();var selected=reports.findById(id).orElseThrow(this::missing);
        var post=posts.findById(selected.getPostId()).orElse(null);
        var comment=comments.findByCommentIdAndPost_PostId(selected.getCommentId(),selected.getPostId()).orElse(null);
        var result=new ArrayList<Item>();int open=0,ready=0;boolean hide=false,review=false;
        for(var report:reports.findByCommentIdOrderByIdDesc(selected.getCommentId())){
            var job=jobs.findById(report.getId()).orElse(null);String state;String recommendation=null;
            CommunityCommentReportAiPolicy.Finding finding=null;
            if(report.getStatus()!=ReportStatus.OPEN)state="CLOSED";
            else{
                open++;
                if(!eligible(post,comment))state="UNAVAILABLE";
                else if(job==null)state=available()?"QUEUED":"DISABLED";
                else if("QUEUED".equals(job.getState()))state="QUEUED";
                else if(!Objects.equals(job.getFingerprint(),input(report,post,comment).fingerprint())||!VERSION.equals(job.getRulesVersion()))state="STALE";
                else state=job.getState();
                if("READY".equals(state)){
                    finding=json.readValue(job.getFinding(),CommunityCommentReportAiPolicy.Finding.class);
                    recommendation=job.getRecommendation();ready++;hide|="SUGGEST_HIDE".equals(recommendation);review|="ADMIN_REVIEW".equals(recommendation);
                }
            }
            result.add(new Item(report.getId(),state,recommendation,finding,job==null?null:job.getFinishedAt()));
        }
        String recommendation=open==0?"CLOSED":ready<open?"INCOMPLETE":hide?"SUGGEST_HIDE":review?"ADMIN_REVIEW":"SUGGEST_KEEP";
        return new View(enabled,scanner.configured(),VERSION,CommunityCommentReportAiPolicy.RULES,recommendation,open,ready,result);
    }

    @Transactional
    public View retry(Integer id){
        admin();if(!available())throw new AppException("AI hỗ trợ báo cáo bình luận chưa bật hoặc chưa cấu hình.",HttpStatus.CONFLICT);
        var location=reports.locate(id).orElseThrow(this::missing);
        var post=posts.findForReview(location.getPostId()).orElse(null);
        var report=reports.lockForComment(location.getCommentId()).stream().filter(r->r.getId().equals(id)).findFirst().orElseThrow(this::missing);
        var comment=comments.findForModeration(location.getPostId(),location.getCommentId()).orElse(null);
        if(report.getStatus()!=ReportStatus.OPEN||!eligible(post,comment))throw new AppException("Báo cáo đã đóng hoặc bình luận không còn công khai.",HttpStatus.CONFLICT);
        var job=jobs.findById(id).orElse(null);var now=LocalDateTime.now();
        if(job!=null&&("RUNNING".equals(job.getState())||"QUEUED".equals(job.getState())||job.getRequestedAt()!=null&&job.getRequestedAt().isAfter(now.minusSeconds(60))))
            throw new AppException("Đang phân tích hoặc chưa đủ 60 giây để thử lại.",HttpStatus.CONFLICT);
        if(job==null){job=new CommunityCommentReportAnalysis();job.setReportId(id);job.setPostId(location.getPostId());job.setCommentId(location.getCommentId());}
        job.setState("QUEUED");job.setFingerprint(null);job.setFinding(null);job.setRecommendation(null);job.setRequestedAt(now);job.setFinishedAt(null);
        jobs.saveAndFlush(job);changed(location.getPostId());return view(id);
    }

    // Cursor-based round robin also picks up reports submitted before this feature was enabled.
    // Network calls are outside the transaction, so Admin decisions never wait on Gemini.
    public synchronized void runNext(){
        if(!available())return;
        Work claimed=tx.execute(status->claim());if(claimed==null)return;Input work=claimed.input();
        CommunityCommentReportAiPolicy.Finding finding=null;boolean failed=false;
        try{finding=CommunityCommentReportAiPolicy.validate(scanner.assessCommentReport(work.context()),work.current(),work.snapshot(),work.allegation(),work.reason());}
        catch(InterruptedException interrupted){Thread.currentThread().interrupt();failed=true;}
        catch(Exception failure){failed=true;}
        final var completed=finding;final boolean failure=failed;
        tx.executeWithoutResult(status->finish(claimed,completed,failure));
    }
    private Work claim(){
        var ids=reports.aiCandidates(cursor,PageRequest.of(0,50));
        if(ids.isEmpty()){cursor=0;ids=reports.aiCandidates(0,PageRequest.of(0,50));}
        for(int id:ids){
            cursor=id;var location=reports.locate(id).orElse(null);if(location==null)continue;
            var post=posts.findForReview(location.getPostId()).orElse(null);
            var report=reports.lockForComment(location.getCommentId()).stream().filter(r->r.getId().equals(id)).findFirst().orElse(null);
            var comment=comments.findForModeration(location.getPostId(),location.getCommentId()).orElse(null);
            if(report==null||report.getStatus()!=ReportStatus.OPEN||!eligible(post,comment))continue;
            var input=input(report,post,comment);var job=jobs.findById(id).orElse(null);
            if(job!=null&&"RUNNING".equals(job.getState())){
                if(job.getRequestedAt().isBefore(LocalDateTime.now().minusMinutes(10))){job.setState("FAILED");job.setFinishedAt(LocalDateTime.now());changed(input.postId());}
                continue;
            }
            if(job!=null&&!"QUEUED".equals(job.getState())&&job.getRequestedAt()!=null&&job.getRequestedAt().isAfter(LocalDateTime.now().minusSeconds(60)))continue;
            if(job!=null&&input.fingerprint().equals(job.getFingerprint())&&VERSION.equals(job.getRulesVersion())){
                continue;
            }
            if(job==null){job=new CommunityCommentReportAnalysis();job.setReportId(id);job.setPostId(input.postId());job.setCommentId(input.commentId());}
            job.setFingerprint(input.fingerprint());job.setRulesVersion(VERSION);job.setModel(scanner.modelName());job.setState("RUNNING");
            job.setFinding(null);job.setRecommendation(null);job.setRequestedAt(LocalDateTime.now());job.setFinishedAt(null);
            job.setGeneration(job.getGeneration()+1);
            jobs.saveAndFlush(job);changed(input.postId());return new Work(input,job.getGeneration());
        }
        return null;
    }
    private void finish(Work claimed,CommunityCommentReportAiPolicy.Finding finding,boolean failed){
        Input work=claimed.input();
        var post=posts.findForReview(work.postId()).orElse(null);
        var report=reports.lockForComment(work.commentId()).stream().filter(r->r.getId().equals(work.reportId())).findFirst().orElse(null);
        var comment=comments.findForModeration(work.postId(),work.commentId()).orElse(null);
        var job=jobs.findById(work.reportId()).orElse(null);
        if(job==null||!"RUNNING".equals(job.getState())||job.getGeneration()!=claimed.generation()||!work.fingerprint().equals(job.getFingerprint()))return;
        boolean current=available()&&report!=null&&report.getStatus()==ReportStatus.OPEN&&eligible(post,comment)
                &&work.fingerprint().equals(input(report,post,comment).fingerprint());
        job.setFinishedAt(LocalDateTime.now());
        if(!current){job.setState("SKIPPED");job.setFinding(null);job.setRecommendation(null);}
        else if(failed){job.setState("FAILED");job.setFinding(null);job.setRecommendation(null);}
        else{job.setState("READY");job.setFinding(json.writeValueAsString(finding));job.setRecommendation(finding.recommendation());}
        changed(work.postId());
    }
    private Input input(CommunityCommentReport report,Post post,Comment comment){
        // Include only relevant text. No names, account IDs, phone fields or private post snapshots.
        Map<String,Object> context=new LinkedHashMap<>();
        context.put("POST_CONTEXT",new TreeMap<>(Map.of("title",post.getTitle(),"content",Objects.toString(post.getDescription(),""),"category",post.getPostType().name())));
        context.put("CURRENT_COMMENT",comment.getContent());context.put("COMMENT_UPDATED_AT",Objects.toString(comment.getUpdatedAt(),""));
        context.put("REPORTED_SNAPSHOT",report.getContentSnapshot());
        context.put("REPORT",new TreeMap<>(Map.of("reason",report.getReason().name(),"details",Objects.toString(report.getDetails(),""))));
        context.put("REPLY_CONTEXT",replyContext(comment,post.getPostId()));
        String content=json.writeValueAsString(context);
        return new Input(report.getId(),post.getPostId(),comment.getCommentId(),sha(content),content,
                comment.getContent(),report.getContentSnapshot(),Objects.toString(report.getDetails(),""),report.getReason().name());
    }
    private Map<String,String> replyContext(Comment comment,Integer postId){
        var context=new TreeMap<String,String>();
        for(var entry:Map.of("root",Objects.requireNonNullElse(comment.getParentCommentId(),0),"replyTo",Objects.requireNonNullElse(comment.getReplyToCommentId(),0)).entrySet()){
            if(entry.getValue()>0)comments.findByCommentIdAndPost_PostId(entry.getValue(),postId)
                .filter(this::publicComment).ifPresent(c->context.put(entry.getKey(),c.getContent()));
        }
        return context;
    }
    private boolean publicComment(Comment comment){return comment!=null&&comment.getHiddenAt()==null&&comment.getHiddenByPostAuthorAt()==null;}
    private boolean eligible(Post post,Comment comment){
        if(post==null||post.getStatus()!=PostStatus.APPROVED||!publicComment(comment))return false;
        if(comment.getParentCommentId()==null)return true;
        return comments.findByCommentIdAndPost_PostId(comment.getParentCommentId(),post.getPostId())
                .filter(root->root.getHiddenByPostAuthorAt()==null).isPresent();
    }
    private String sha(String value){try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));}catch(Exception impossible){throw new IllegalStateException(impossible);}}
    private void admin(){var user=auth.getCurrentUser();if(user.getRole()!=UserRole.ADMIN||user.getStatus()!=UserStatus.ACTIVE)throw new AppException("Không có quyền xem AI hỗ trợ.",HttpStatus.FORBIDDEN);}
    private AppException missing(){return new AppException("Không tìm thấy báo cáo.",HttpStatus.NOT_FOUND);}
    private void changed(Integer postId){events.publishEvent(new CommunityRealtimeEvent("comment-reports",postId,null,false,false,true));}
}
