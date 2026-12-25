/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · kiểm duyệt.
 * Phụ thuộc nội bộ gồm «CommunityPostResponse.java», «CommunityScan.java», «Post.java», «PostMedia.java», «Service.java», «PostStatus.java», «BadRequestException.java».
 * Được tham chiếu từ «CommunityModerationController.java», «CommunityService.java», «CommunityAutoBacklogTests.java», «CommunityTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityAutoModeration», «notificationPublisher», «Mode», «Settings», «settings», «changeMode», «enqueue».
 * CommunityAutoModeration.java · F01735 · docs/modules/M08.md. Bảng liên quan gồm community_scans, posts, post_media. Điểm kích hoạt ngoài HTTP gồm CommunityAutoModeration.processNext.
 */
package org.hlrcs.service;

import org.hlrcs.dto.response.CommunityPostResponse.Scan;
import org.hlrcs.dto.response.CommunityPostResponse.ScanFinding;
import org.hlrcs.entity.CommunityScan;
import org.hlrcs.entity.CommunityScan.State;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.PostMedia;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.CommunityScanRepository;
import org.hlrcs.repository.PostMediaRepository;
import org.hlrcs.repository.PostRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/* Cung cấp «CommunityAutoModeration» trong phạm vi cộng đồng · kiểm duyệt. */
@Service
public class CommunityAutoModeration {
    private java.util.function.Consumer<CommunityNotificationEvent> notificationEvents = event -> {};
    private java.util.function.Consumer<CommunityRealtimeEvent> liveEvents = event -> {};
    /*
     * Xử lý «notificationPublisher» trong phạm vi thông báo.
     * Đầu vào gồm «publisher» (org.springframework.context.ApplicationEventPublisher).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void notificationPublisher(org.springframework.context.ApplicationEventPublisher publisher) {
        notificationEvents = publisher::publishEvent;
        liveEvents = publisher::publishEvent;
    }

    /* Tập giá trị được dùng cho «Mode» trong các phép so sánh hoặc chuyển trạng thái. */
    /* Mode · OFF — tắt · ASSIST — chế độ hỗ trợ · AUTO — chế độ tự động. */
    public enum Mode { OFF, ASSIST, AUTO }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cấu hình. */
    public record Settings(Mode mode, boolean configured) {}

    private static final Logger LOG = LoggerFactory.getLogger(CommunityAutoModeration.class);
    private final CommunityScanRepository jobs;
    private final PostRepository posts;
    private final PostMediaRepository media;
    private final GeminiCommunityScanner scanner;
    private final ObjectMapper json;
    private final TransactionTemplate tx;
    private final Object decisionLock = new Object();
    private volatile Mode mode;
    private long modeGeneration;
    // One bounded pass per AUTO activation (including application startup).
    private boolean backlogRequested;
    private int backlogCursor;
    private int backlogThrough;

    /*
     * Khởi tạo «CommunityAutoModeration» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «jobs» (CommunityScanRepository), «posts» (PostRepository), «media» (PostMediaRepository), «scanner» (GeminiCommunityScanner), «json» (ObjectMapper), «txManager» (PlatformTransactionManager), «mode» (Mode @Value(…)).
     */
    public CommunityAutoModeration(CommunityScanRepository jobs, PostRepository posts, PostMediaRepository media,
                                   GeminiCommunityScanner scanner, ObjectMapper json, PlatformTransactionManager txManager,
                                   @Value("${community.ai.mode:OFF}") Mode mode) {
        this.jobs = jobs;
        this.posts = posts;
        this.media = media;
        this.scanner = scanner;
        this.json = json;
        this.tx = new TransactionTemplate(txManager);
        this.mode = mode;
        this.backlogRequested = mode == Mode.AUTO;
    }

    /*
     * Thao tác chính đi qua «scanner.configured».
     * Trả về «Settings».
     * Điểm gọi trong mã gồm «CommunityModerationController.autoModerationSettings», «CommunityAutoModeration.changeMode», «CommunityService.detail».
     */
    public Settings settings() {
        return new Settings(mode, scanner.configured());
    }

    /*
     * Thao tác chính đi qua «scanner.configured», «tx.executeWithoutResult», «liveEvents.accept», «settings».
     * Đầu vào gồm «next» (Mode).
     * Trả về «Settings».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(next == null) → dừng bằng ngoại lệ», «(next != Mode.OFF && !scanner.configured()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityModerationController.changeAutoModeration», «CommunityAutoBacklogTests.isolateQueue», «CommunityAutoBacklogTests.stop».
     */
    public Settings changeMode(Mode next) {
        if (next == null) throw new BadRequestException("Vui lòng chọn chế độ kiểm duyệt AI.");
        if (next != Mode.OFF && !scanner.configured()) throw new BadRequestException("Máy chủ chưa cấu hình khóa Gemini.");
        synchronized (decisionLock) {
            if (mode != next) {
                modeGeneration++;
                if (next == Mode.AUTO) backlogRequested = true;
            }
            mode = next;
            tx.executeWithoutResult(status -> liveEvents.accept(new CommunityRealtimeEvent("posts", null, null, false, true, true)));
            return settings();
        }
    }

    // Runs inside the submission transaction so the worker only sees committed posts and attachments.
    /*
     * Thao tác chính đi qua «jobs.save», «CommunityScan.builder», «post.getPostId», «post.revision», «scanner.configured».
     * Đầu vào gồm «post» (Post).
     * Điểm gọi trong mã gồm «CommunityAutoModeration.queueBacklogBatch», «CommunityService.submit», «CommunityService.resubmit».
     * H07702 · community_scans.
     */
    public void enqueue(Post post) {
        Mode selected = mode;
        if (selected != Mode.OFF) {
            jobs.save(CommunityScan.builder().postId(post.getPostId()).revision(post.revision())
                    .autoEligible(selected == Mode.AUTO).state(scanner.configured() ? State.QUEUED : State.FAILED)
                    .finishedAt(scanner.configured() ? null : LocalDateTime.now()).build());
        }
    }

    /*
     * Thao tác chính đi qua «job.getFindings», «json.readValue», «job.getState», «job.getFinishedAt».
     * Đầu vào gồm «job» (CommunityScan).
     * Trả về «Scan».
     * Điểm gọi trong mã gồm «CommunityService.detail».
     */
    public Scan view(CommunityScan job) {
        List<ScanFinding> findings = job.getFindings() == null ? List.of()
                : json.readValue(job.getFindings(), new TypeReference<List<ScanFinding>>() {});
        String state = mode == Mode.OFF && job.getState() == State.QUEUED ? "PAUSED" : job.getState().name();
        return new Scan(state, findings, job.getFinishedAt());
    }

    /*
     * Thao tác chính đi qua «scanner.configured», «LocalDateTime.now», «tx.executeWithoutResult», «jobs.expire», «now.minusMinutes».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm dừng trong thân hàm gồm «(mode == Mode.OFF || !scanner.configured()) → trả về sớm», «(mode == Mode.OFF) → trả về sớm», «(work == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityAutoBacklogTests.autoProcessesPostsSubmittedWhileOffWithoutDuplicateJobs», «CommunityAutoBacklogTests.assistClearIsRescannedAndOnlyFreshResultCanDecide», «CommunityAutoBacklogTests.backlogSkipsOtherStatusesAndUsesOnlyCurrentRevision».
     * H07704 · community_scans.
     */
    @Scheduled(fixedDelayString = "${community.ai.poll-ms:2500}")
    public void processNext() {
        if (mode == Mode.OFF || !scanner.configured()) return;
        final Work work;
        synchronized (decisionLock) {
            if (mode == Mode.OFF) return;
            LocalDateTime now = LocalDateTime.now();
            tx.executeWithoutResult(status -> jobs.expire(State.RUNNING, State.FAILED, now, now.minusMinutes(15)));
            if (mode == Mode.AUTO) prepareBacklog();
            work = tx.execute(status -> claim());
        }
        if (work == null) return;

        var findings = new ArrayList<ScanFinding>();
        boolean failed = false;
        try {
            addFinding(findings, scanner.scan(work.context(), null));
            for (PostMedia attachment : work.attachments()) {
                if (mode == Mode.OFF) {
                    failed = true;
                    break;
                }
                addFinding(findings, scanner.scan(work.context(), attachment));
            }
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            failed = true;
        } catch (Exception error) {
            // Do not log user media, provider response bodies or credentials.
            LOG.warn("Community scan {} failed ({})", work.id(), error.getClass().getSimpleName());
            failed = true;
        }
        State result = findings.stream().anyMatch(finding -> !finding.code().equals("OFF_TOPIC")) ? State.FLAGGED
                : failed ? State.FAILED : findings.isEmpty() ? State.CLEAR : State.OFF_TOPIC;
        synchronized (decisionLock) {
            tx.executeWithoutResult(status -> finish(work, findings, result));
        }
    }

    /*
     * Thao tác chính đi qua «tx.execute», «posts.latestPostId», «queueBacklogBatch».
     * Điểm dừng trong thân hàm gồm «(backlogCursor >= backlogThrough) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.processNext».
     * H07705 · posts.
     */
    private void prepareBacklog() {
        if (backlogRequested) {
            Integer latest = tx.execute(status -> posts.latestPostId());
            backlogThrough = latest == null ? 0 : latest;
            backlogCursor = 0;
            backlogRequested = false;
        }
        if (backlogCursor >= backlogThrough) return;
        // Advance only after commit so a failed batch cannot silently lose posts.
        Integer next = tx.execute(status -> queueBacklogBatch());
        if (next != null) backlogCursor = next;
    }

    /*
     * Thao tác chính đi qua «posts.pendingBacklogIds», «org.springframework.data.domain.PageRequest.of», «ids.isEmpty», «posts.findForReview», «post.getStatus».
     * Trả về «int» với các giá trị trực tiếp như «backlogThrough», «cursor».
     * Điểm dừng trong thân hàm gồm «(ids.isEmpty()) → trả về sớm», «(existing != null && existing.getState() == State.RUNNING) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.prepareBacklog».
     * H07706 · posts, community_scans.
     */
    private int queueBacklogBatch() {
        var ids = posts.pendingBacklogIds(PostStatus.PENDING, backlogCursor, backlogThrough,
                org.springframework.data.domain.PageRequest.of(0, 25));
        if (ids.isEmpty()) return backlogThrough;
        int cursor = backlogCursor;
        for (Integer id : ids) {
            Post post = posts.findForReview(id).orElse(null);
            if (post != null && post.getStatus() == PostStatus.PENDING) {
                var existing = jobs.findByPostIdAndRevision(id, post.revision())
                        .flatMap(job -> jobs.lockById(job.getId())).orElse(null);
                // Do not reset a job while another worker is still finishing it.
                // Revisit it next poll; expired jobs are handled before this batch.
                if (existing != null && existing.getState() == State.RUNNING) return cursor;
                if (existing == null) {
                    enqueue(post);
                } else if (!existing.isAutoEligible() || existing.getState() != State.QUEUED) {
                    existing.setAutoEligible(true);
                    existing.setState(State.QUEUED);
                    existing.setFindings(null);
                    existing.setStartedAt(null);
                    existing.setFinishedAt(null);
                    existing.setDecision(null);
                    existing.setDecisionNote(null);
                }
                liveEvents.accept(CommunityRealtimeEvent.post(post, false));
            }
            cursor = id;
        }
        return cursor;
    }

    /*
     * Thao tác chính đi qua «LocalDateTime.now», «jobs.findFirstByStateOrderByIdAsc», «posts.findForReview», «queued.getPostId», «jobs.lockById».
     * Trả về «Work» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(queued == null) → trả về sớm», «(job == null || job.getState() != State.QUEUED) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.processNext».
     * H07707 · community_scans, posts, post_media.
     */
    private Work claim() {
        LocalDateTime now = LocalDateTime.now();
        var queued = jobs.findFirstByStateOrderByIdAsc(State.QUEUED).orElse(null);
        if (queued == null) return null;
        Post post = posts.findForReview(queued.getPostId()).orElse(null);
        // The queue query only reads IDs; load the current state after locking the post.
        var job = jobs.lockById(queued.getId()).orElse(null);
        if (job == null || job.getState() != State.QUEUED) return null;
        if (!pendingRevision(post, job.getRevision())) {
            job.setState(State.SKIPPED);
            job.setFinishedAt(now);
            return null;
        }
        job.setState(State.RUNNING);
        job.setStartedAt(now);
        liveEvents.accept(CommunityRealtimeEvent.post(post, false));
        String context = json.writeValueAsString(new PostContext(post.getPostType().name(), post.getTitle(), post.getDescription()));
        return new Work(job.getId(), post.getPostId(), job.getRevision(), modeGeneration,
                mode == Mode.AUTO && job.isAutoEligible(), context, media.findByPost_PostIdOrderByMediaIdAsc(post.getPostId()));
    }

    /*
     * Thao tác chính đi qua «posts.findForReview», «work.postId», «jobs.lockById», «work.id», «job.getState».
     * Đầu vào gồm «work» (Work), «findings» (List<ScanFinding>), «result» (State).
     * Điểm dừng trong thân hàm gồm «(job == null || job.getState() != State.RUNNING) → trả về sớm», «(!work.auto() || mode != Mode.AUTO || work.generation() != modeGeneration || !pendingRevision(post, work.revision())) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.processNext».
     * H07708 · posts, community_scans.
     */
    private void finish(Work work, List<ScanFinding> findings, State result) {
        Post post = posts.findForReview(work.postId()).orElse(null);
        CommunityScan job = jobs.lockById(work.id()).orElse(null);
        if (job == null || job.getState() != State.RUNNING) return;
        job.setState(result);
        job.setFindings(json.writeValueAsString(findings));
        job.setFinishedAt(LocalDateTime.now());
        if (post != null) liveEvents.accept(CommunityRealtimeEvent.post(post, false));
        if (!work.auto() || mode != Mode.AUTO || work.generation() != modeGeneration
                || !pendingRevision(post, work.revision())) return;

        if (result == State.CLEAR) {
            decide(post, job, PostStatus.APPROVED, "Bài viết đã vượt qua các bước kiểm tra tự động.");
        } else if (result == State.OFF_TOPIC) {
            String names = findings.stream().map(finding -> finding.fileName() == null
                    ? "Ảnh #" + finding.mediaId() : "“" + finding.fileName() + "”").collect(Collectors.joining(", "));
            decide(post, job, PostStatus.NEED_CHANGES,
                    "Ảnh chưa phù hợp với nội dung bài viết. Vui lòng gỡ hoặc thay các ảnh sau rồi gửi lại: " + names);
        }
    }

    /*
     * Thao tác chính đi qua «post.setStatus», «post.setReviewer», «post.setReviewedAt», «job.getFinishedAt», «post.setReviewNote».
     * Đầu vào gồm «post» (Post), «job» (CommunityScan), «decision» (PostStatus), «note» (String).
     * Điểm gọi trong mã gồm «CommunityAutoModeration.finish».
     */
    private void decide(Post post, CommunityScan job, PostStatus decision, String note) {
        post.setStatus(decision);
        post.setReviewer(null);
        post.setReviewedAt(job.getFinishedAt());
        post.setReviewNote(note);
        job.setDecision(decision);
        job.setDecisionNote(note);
        notificationEvents.accept(CommunityNotificationEvent.reviewed(post));
        liveEvents.accept(CommunityRealtimeEvent.post(post, false));
    }

    /*
     * Thao tác chính đi qua «post.getStatus», «post.revision».
     * Đầu vào gồm «post» (Post), «revision» (int).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.claim», «CommunityAutoModeration.finish».
     */
    private static boolean pendingRevision(Post post, int revision) {
        return post != null && post.getStatus() == PostStatus.PENDING && post.revision() == revision;
    }

    /*
     * Thao tác chính đi qua «findings.add».
     * Đầu vào gồm «findings» (List<ScanFinding>), «finding» (ScanFinding).
     * Điểm gọi trong mã gồm «CommunityAutoModeration.processNext».
     */
    private static void addFinding(List<ScanFinding> findings, ScanFinding finding) {
        if (finding != null) findings.add(finding);
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Work». */
    private record Work(Integer id, Integer postId, int revision, long generation, boolean auto, String context,
                        List<PostMedia> attachments) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bài đăng. */
    private record PostContext(String category, String title, String description) {}
}
