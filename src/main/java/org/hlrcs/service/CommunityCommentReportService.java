/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · bình luận · báo cáo · dịch vụ.
 * Phụ thuộc nội bộ gồm «CommunityReportRequest.java», «Service.java», «UserRepository.java», «AuthService.java», «CommunityService.java», «NoticeService.java».
 * Được tham chiếu từ «CommunityCommentReportController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentReportService», «adminNotifier», «Receipt», «ReportItem», «CommentView», «Focus», «Detail».
 * CommunityCommentReportService.java · F01739 · docs/modules/M08.md. Bảng liên quan gồm users, moderation_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.dto.request.CommunityReportRequest;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/* Cung cấp «CommunityCommentReportService» trong phạm vi cộng đồng · bình luận · báo cáo · dịch vụ. */
@Service @RequiredArgsConstructor
public class CommunityCommentReportService {
    private final CommunityCommentReportRepository reports;
    private final CommentRepository comments;
    private final PostRepository posts;
    private final ModerationLogRepository logs;
    private final AuthService auth;
    private final CommunityService community;
    private final org.springframework.context.ApplicationEventPublisher events;
    private NoticeService adminNotices;
    private UserRepository adminUsers;
    /*
     * Xử lý «adminNotifier» trong phạm vi quản trị.
     * Đầu vào gồm «notices» (NoticeService), «users» (UserRepository).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void adminNotifier(NoticeService notices, UserRepository users) {
        this.adminNotices = notices;
        this.adminUsers = users;
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Receipt». */
    public record Receipt(Integer id, LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý báo cáo. */
    public record ReportItem(Integer id, String reporter, CommunityReportReason reason, String details, String contentSnapshot,
        LocalDateTime commentUpdatedAt, ReportStatus status, LocalDateTime createdAt, String handler, String resolutionNote, LocalDateTime resolvedAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bình luận. */
    public record CommentView(Integer id, Integer postId, String postTitle, String authorName, String content,
        boolean hidden, boolean available, String version, LocalDateTime updatedAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Focus». */
    public record Focus(Integer commentId, Integer rootId, long page) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(CommentView comment, List<ReportItem> reports, org.hlrcs.dto.response.CommunityPostResponse post, Focus focus, boolean postDeleted) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Row». */
    public record Row(Integer commentId, Integer selectedId, String postTitle, String authorName, String excerpt,
        long reportCount, long openCount, LocalDateTime latestAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Queue». */
    public record Queue(List<Row> content, int number, int totalPages, long totalElements) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bài đăng. */
    public record PostRow(Integer postId, Integer selectedReportId, String postTitle, long commentCount, long reportCount, long openCount, LocalDateTime latestAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bài đăng. */
    public record PostQueue(List<PostRow> content, int number, int totalPages, long totalElements) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Count». */
    public record Count(long posts, long comments, long reports) {}

    /*
     * Thao tác chính đi qua «active», «posts.findForReview», «p.getStatus», «comments.findForModeration», «c.getHiddenAt».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer), «request» · yêu cầu (CommunityReportRequest).
     * Trả về «Receipt».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(authorHidden && !canSeeAuthorHidden) → dừng bằng ngoại lệ», «(Objects.equals(comment.getAuthor().getUserId(), user.getUserId())) → dừng bằng ngoại lệ», «(reports.lockForComment(commentId).stream().anyMatch((r)->r.getReporter().getUserId().equals(user.getUserId()))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentReportController.submit».
     */
    @Transactional
    public Receipt submit(Integer postId, Integer commentId, CommunityReportRequest request) {
        var user = active();
        // Same first lock as comment writes and post deletion: duplicate/decision/edit races serialize.
        var post = posts.findForReview(postId).filter(p -> p.getStatus() == PostStatus.APPROVED).orElseThrow(this::missing);
        var comment = comments.findForModeration(postId, commentId).filter(c -> c.getHiddenAt() == null).orElseThrow(this::missing);
        boolean canSeeAuthorHidden = user.getRole() == UserRole.ADMIN || Objects.equals(post.getAuthor().getUserId(), user.getUserId());
        boolean authorHidden = comment.getHiddenByPostAuthorAt() != null || (comment.getParentCommentId() != null
                && comments.findByCommentIdAndPost_PostId(comment.getParentCommentId(), postId)
                        .map(parent -> parent.getHiddenByPostAuthorAt() != null).orElse(false));
        if (authorHidden && !canSeeAuthorHidden) throw missing();
        if (Objects.equals(comment.getAuthor().getUserId(), user.getUserId()))
            throw new AppException("Bạn không thể báo cáo bình luận của chính mình.", HttpStatus.FORBIDDEN);
        if (reports.lockForComment(commentId).stream().anyMatch(r -> r.getReporter().getUserId().equals(user.getUserId())))
            throw new AppException("Bạn đã báo cáo bình luận này.", HttpStatus.CONFLICT);
        String details = request.details() == null ? "" : request.details().strip();
        if (request.reason() == CommunityReportReason.OTHER && details.isBlank())
            throw new FieldValidationException("details", "Vui lòng mô tả lý do khác.");
        var row = reports.saveAndFlush(CommunityCommentReport.builder().commentId(commentId).postId(postId)
            .postTitle(post.getTitle()).postSnapshot(CommunityReportSnapshot.capture(community.response(post, false))).authorName(comment.getAuthor().getFullName()).contentSnapshot(comment.getContent())
            .commentUpdatedAt(comment.getUpdatedAt()).reporter(user).reason(request.reason()).details(details).status(ReportStatus.OPEN).build());
        changed(postId);
        notifyAdmins(row, post, comment, user, request.reason(), details);
        return new Receipt(row.getId(), row.getCreatedAt());
    }

    /*
     * Thao tác chính đi qua «reporter.getFullName», «comment.getAuthor», «CommunityReportService.reasonLabel», «details.isBlank», «row.getId».
     * Đầu vào gồm «row» (CommunityCommentReport), «post» (Post), «comment» (Comment), «reporter» (User), «reason» · lý do (CommunityReportReason), «details» (String).
     * Điểm dừng trong thân hàm gồm «(adminNotices == null || adminUsers == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.submit».
     * H07740 · users.
     */
    private void notifyAdmins(CommunityCommentReport row, Post post, Comment comment, User reporter, CommunityReportReason reason, String details) {
        if (adminNotices == null || adminUsers == null) return;
        String summary = reporter.getFullName() + " đã báo cáo bình luận của " + comment.getAuthor().getFullName()
                + " (" + CommunityReportService.reasonLabel(reason) + ")." + (details.isBlank() ? "" : " " + details);
        String target = "/admin/community/comment-reports?id=" + row.getId() + "&review=1";
        for (User admin : adminUsers.findByRoleAndStatusOrderByUserIdAsc(UserRole.ADMIN, UserStatus.ACTIVE)) {
            adminNotices.send(admin, "COMMUNITY", "COMMENT_REPORT", "Báo cáo bình luận: " + post.getTitle(),
                    summary, comment.getContent(), target, row.getId(), post.getPostId(), comment.getCommentId());
        }
    }

    /*
     * Thao tác chính đi qua «queue».
     * Đầu vào gồm «status» · trạng thái (String), «page» · trang kết quả (int).
     * Trả về «Queue».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityCommentReportController.queue», «CommunityCommentReportService.queue».
     */
    @Transactional(readOnly = true)
    public Queue queue(String status, int page) {
        return queue(status, page, null);
    }

    /*
     * Thao tác chính đi qua «admin», «reports.grouped», «statuses», «PageRequest.of», «reports.findAllById».
     * Đầu vào gồm «status» · trạng thái (String), «page» · trang kết quả (int), «postId» (Integer).
     * Trả về «Queue».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || page > 1000000) → dừng bằng ngoại lệ», «(postId != null && postId < 1) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentReportController.queue», «CommunityCommentReportService.queue».
     */
    @Transactional(readOnly = true)
    public Queue queue(String status, int page, Integer postId) {
        admin();
        if (page < 0 || page > 1000000) throw new BadRequestException("Số trang không hợp lệ.");
        if (postId != null && postId < 1) throw new BadRequestException("Mã bài viết không hợp lệ.");
        var result = reports.grouped(statuses(status), postId, PageRequest.of(page, 15));
        var selected = reports.findAllById(result.stream().map(CommunityCommentReportRepository.Group::getSelectedId).toList())
            .stream().collect(java.util.stream.Collectors.toMap(CommunityCommentReport::getId, r -> r));
        return new Queue(result.stream().map(g -> {
            var r = selected.get(g.getSelectedId());
            String text = r.getContentSnapshot();
            return new Row(g.getCommentId(), r.getId(), r.getPostTitle(), r.getAuthorName(), text.substring(0, Math.min(180, text.length())),
                g.getReportCount(), g.getOpenCount(), g.getLatestAt());
        }).toList(), result.getNumber(), result.getTotalPages(), result.getTotalElements());
    }

    /*
     * Thao tác chính đi qua «admin», «reports.groupedPosts», «statuses», «PageRequest.of», «reports.findAllById».
     * Đầu vào gồm «status» · trạng thái (String), «page» · trang kết quả (int).
     * Trả về «PostQueue».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || page > 1000000) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentReportController.posts».
     */
    @Transactional(readOnly = true)
    public PostQueue postQueue(String status, int page) {
        admin();
        if (page < 0 || page > 1000000) throw new BadRequestException("Số trang không hợp lệ.");
        var result = reports.groupedPosts(statuses(status), PageRequest.of(page, 15));
        var titles = reports.findAllById(result.stream().map(CommunityCommentReportRepository.PostGroup::getSelectedId).toList())
            .stream().collect(java.util.stream.Collectors.toMap(CommunityCommentReport::getId, CommunityCommentReport::getPostTitle));
        return new PostQueue(result.stream().map(row -> new PostRow(row.getPostId(), row.getSelectedId(), titles.get(row.getSelectedId()),
            row.getCommentCount(), row.getReportCount(), row.getOpenCount(), row.getLatestAt())).toList(), result.getNumber(), result.getTotalPages(), result.getTotalElements());
    }

    /*
     * Thao tác chính đi qua «admin», «reports.totals», «statuses», «counts.put», «total.getPosts».
     * Trả về «Map<String, Count>» với các giá trị trực tiếp như «counts».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityCommentReportController.stats».
     */
    @Transactional(readOnly = true)
    public Map<String, Count> stats() {
        admin(); var counts = new LinkedHashMap<String, Count>();
        for (String status : List.of("OPEN", "RESOLVED", "DISMISSED", "ALL")) {
            var total = reports.totals(statuses(status)); counts.put(status, new Count(total.getPosts(), total.getComments(), total.getReports()));
        }
        return counts;
    }

    /*
     * Thao tác chính đi qua «admin», «reports.findById», «detail», «comments.findByCommentIdAndPost_PostId», «report.getCommentId».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Detail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityCommentReportController.detail», «CommunityCommentReportService.detail», «CommunityCommentReportService.resolve».
     */
    @Transactional(readOnly = true)
    public Detail detail(Integer id) {
        admin();
        var report = reports.findById(id).orElseThrow(this::missing);
        return detail(report, comments.findByCommentIdAndPost_PostId(report.getCommentId(), report.getPostId()).orElse(null));
    }

    /*
     * Thao tác chính đi qua «admin», «reason.strip», «reports.locate», «posts.findForReview», «report.getPostId».
     * Đầu vào gồm «id» · định danh (Integer), «action» (String), «reason» · lý do (String), «expectedVersion» (String).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «FieldValidationException», «AppException».
     * Điểm dừng trong thân hàm gồm «(!Set.of(…, …).contains(action)) → dừng bằng ngoại lệ», «(reason == null || reason.strip().length() < 10 || reason.strip().length() > 1000) → dừng bằng ngoại lệ», «(selected.getStatus() != ReportStatus.OPEN) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentReportController.resolve».
     * H07746 · moderation_logs.
     */
    @Transactional
    public Detail resolve(Integer id, String action, String reason, String expectedVersion) {
        var handler = admin();
        if (!Set.of("HIDE_COMMENT", "DISMISS").contains(action)) throw new BadRequestException("Hành động không hợp lệ.");
        if (reason == null || reason.strip().length() < 10 || reason.strip().length() > 1000)
            throw new FieldValidationException("reason", "Lý do xử lý cần từ 10 đến 1.000 ký tự.");
        var report = reports.locate(id).orElseThrow(this::missing);
        posts.findForReview(report.getPostId()); // Also serialize a concurrent physical deletion.
        var related = reports.lockForComment(report.getCommentId());
        var selected = related.stream().filter(r -> r.getId().equals(id)).findFirst().orElseThrow(this::missing);
        if (selected.getStatus() != ReportStatus.OPEN) throw conflict();
        var comment = comments.findForModeration(report.getPostId(), report.getCommentId()).orElse(null);
        if (!Objects.equals(version(comment), expectedVersion))
            throw new AppException("Bình luận đã thay đổi. Vui lòng xem nội dung mới trước khi quyết định.", HttpStatus.CONFLICT);
        boolean hide = action.equals("HIDE_COMMENT");
        if (hide && (comment == null || comment.getHiddenAt() != null)) throw conflict();
        var now = LocalDateTime.now();
        String trimmedReason = reason.strip();
        if (hide) {
            comment.setHiddenAt(now); comment.setHiddenBy(handler.getUserId()); comment.setHiddenReason(trimmedReason);
            events.publishEvent(CommunityRealtimeEvent.comments(report.getPostId()));
            events.publishEvent(CommunityNotificationEvent.commentHidden(comment, trimmedReason));
        }
        for (var row : related) if (row.getStatus() == ReportStatus.OPEN) {
            row.setStatus(hide ? ReportStatus.RESOLVED : ReportStatus.DISMISSED);
            row.setHandler(handler); row.setResolutionNote(trimmedReason); row.setResolvedAt(now);
        }
        logs.save(ModerationLog.builder().staff(handler).targetType("COMMUNITY_COMMENT").targetId(report.getCommentId())
            .action(hide ? "HIDDEN" : "REPORTS_DISMISSED").note(trimmedReason).build());
        reports.flush(); changed(report.getPostId());
        return detail(selected, comment);
    }

    /*
     * Thao tác chính đi qua «report.getCommentId», «report.getPostId», «report.getPostTitle», «report.getAuthorName», «comment.getContent».
     * Đầu vào gồm «report» (CommunityCommentReport), «comment» (Comment).
     * Trả về «Detail».
     * Điểm gọi trong mã gồm «CommunityCommentReportController.detail», «CommunityCommentReportService.detail», «CommunityCommentReportService.resolve».
     */
    private Detail detail(CommunityCommentReport report, Comment comment) {
        var view = new CommentView(report.getCommentId(), report.getPostId(), report.getPostTitle(), report.getAuthorName(),
            comment == null ? null : comment.getContent(), comment != null && comment.getHiddenAt() != null,
            comment != null, version(comment), comment == null ? null : comment.getUpdatedAt());
        var post = posts.findById(report.getPostId()).orElse(null);
        Focus focus = null;
        if (comment != null) {
            int rootId = comment.getParentCommentId() == null ? comment.getCommentId() : comment.getParentCommentId();
            var root = comments.findByCommentIdAndPost_PostId(rootId, report.getPostId()).orElse(null);
            if (root != null) focus = new Focus(comment.getCommentId(), rootId,
                comments.countRootsBefore(report.getPostId(), root.getCreatedAt(), rootId) / 20);
        }
        return new Detail(view, reports.findByCommentIdOrderByIdDesc(report.getCommentId()).stream().map(r -> new ReportItem(
            r.getId(), r.getReporter().getFullName(), r.getReason(), r.getDetails(), r.getContentSnapshot(), r.getCommentUpdatedAt(),
            r.getStatus(), r.getCreatedAt(), r.getHandler() == null ? null : r.getHandler().getFullName(), r.getResolutionNote(), r.getResolvedAt())).toList(),
            post == null ? CommunityReportSnapshot.read(report.getPostSnapshot()) : community.response(post, true), focus, post == null);
    }
    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance», «comment.getContent», «comment.getUpdatedAt», «comment.getHiddenAt».
     * Đầu vào gồm «comment» (Comment).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(comment == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.resolve», «CommunityCommentReportService.detail».
     */
    private String version(Comment comment) {
        if (comment == null) return "deleted";
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(
                (comment.getContent()+"|"+comment.getUpdatedAt()+"|"+comment.getHiddenAt()).getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException e) {throw new IllegalStateException(e);}
    }
    /*
     * Xử lý «statuses» trong phạm vi cộng đồng · bình luận · báo cáo · dịch vụ.
     * Đầu vào gồm «status» · trạng thái (String).
     * Trả về «Set<ReportStatus>».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.queue», «CommunityCommentReportService.postQueue», «CommunityCommentReportService.stats».
     */
    private Set<ReportStatus> statuses(String status) {
        return switch(status) {
            case "OPEN" -> Set.of(ReportStatus.OPEN); case "RESOLVED" -> Set.of(ReportStatus.RESOLVED);
            case "DISMISSED" -> Set.of(ReportStatus.DISMISSED); case "ALL" -> Set.of(ReportStatus.OPEN, ReportStatus.RESOLVED, ReportStatus.DISMISSED);
            default -> throw new BadRequestException("Trạng thái báo cáo không hợp lệ.");
        };
    }
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «user.getStatus».
     * Trả về «User» với các giá trị trực tiếp như «user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.submit», «CommunityCommentReportService.admin».
     */
    private User active() {
        var user = auth.getCurrentUser();
        if (user.getStatus() != UserStatus.ACTIVE) throw new AppException("Tài khoản không hoạt động.", HttpStatus.FORBIDDEN);
        return user;
    }
    /*
     * Thao tác chính đi qua «active», «user.getRole».
     * Trả về «User» với các giá trị trực tiếp như «user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getRole() != UserRole.ADMIN) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.queue», «CommunityCommentReportService.postQueue», «CommunityCommentReportService.stats».
     */
    private User admin() {
        var user = active();
        if (user.getRole() != UserRole.ADMIN) throw new AppException("Chỉ Admin được xử lý báo cáo.", HttpStatus.FORBIDDEN);
        return user;
    }
    /*
     * Xử lý «missing» trong phạm vi cộng đồng · bình luận · báo cáo · dịch vụ.
     * Trả về «ResourceNotFoundException».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.submit».
     */
    private ResourceNotFoundException missing() {return new ResourceNotFoundException("Không tìm thấy bình luận hoặc báo cáo khả dụng.");}
    /*
     * Xử lý «conflict» trong phạm vi cộng đồng · bình luận · báo cáo · dịch vụ.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.resolve».
     */
    private AppException conflict() {return new AppException("Báo cáo hoặc bình luận đã được xử lý. Vui lòng tải lại.", HttpStatus.CONFLICT);}
    /*
     * Thao tác chính đi qua «events.publishEvent».
     * Đầu vào gồm «postId» (Integer).
     * Điểm gọi trong mã gồm «CommunityCommentReportService.submit», «CommunityCommentReportService.resolve».
     */
    private void changed(Integer postId) {events.publishEvent(new CommunityRealtimeEvent("comment-reports", postId, null, false, false, true));}
}
