/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · báo cáo · dịch vụ.
 * Phụ thuộc nội bộ gồm «CommunityReportDecision.java», «CommunityReportRequest.java», «CommunityPostResponse.java», «Service.java», «AppException.java», «BadRequestException.java», «FieldValidationException.java».
 * Được tham chiếu từ «CommunityReportController.java», «CommentRepository.java», «IncidentReportRepository.java», «ReportRepository.java», «RoomTypeRepository.java», «CommunityCommentService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportService», «notificationPublisher», «adminNotifier», «Receipt», «Summary», «PostGroup», «Detail».
 * CommunityReportService.java · F01752 · docs/modules/M08.md. Bảng liên quan gồm community_report_evidence, users, moderation_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityReportDecision;
import org.hlrcs.dto.request.CommunityReportRequest;
import org.hlrcs.dto.response.CommunityPostResponse;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.FieldValidationException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/* Cung cấp «CommunityReportService» trong phạm vi cộng đồng · báo cáo · dịch vụ. */
@Service
@RequiredArgsConstructor
public class CommunityReportService {
    private java.util.function.Consumer<CommunityNotificationEvent> notificationEvents = event -> {};
    private java.util.function.Consumer<CommunityRealtimeEvent> liveEvents = event -> {};
    private java.util.function.Consumer<CommunityReportSubmitted> reportSubmitted = event -> {};
    private NoticeService adminNotices;
    private UserRepository adminUsers;
    /*
     * Xử lý «notificationPublisher» trong phạm vi thông báo.
     * Đầu vào gồm «publisher» (org.springframework.context.ApplicationEventPublisher).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void notificationPublisher(org.springframework.context.ApplicationEventPublisher publisher) {
        notificationEvents = publisher::publishEvent;
        liveEvents = publisher::publishEvent;
        reportSubmitted = publisher::publishEvent;
    }
    /*
     * Xử lý «adminNotifier» trong phạm vi quản trị.
     * Đầu vào gồm «notices» (NoticeService), «users» (UserRepository).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void adminNotifier(NoticeService notices, UserRepository users) {
        this.adminNotices = notices;
        this.adminUsers = users;
    }

    private static final ReportTargetType TARGET = ReportTargetType.POST;
    private static final Set<ReportStatus> OPEN = Set.of(ReportStatus.OPEN, ReportStatus.PENDING);
    private final ReportRepository reports;
    private final CommunityReportEvidenceRepository evidence;
    private final PostRepository posts;
    private final ModerationLogRepository logs;
    private final CommunityService community;
    private final AuthService auth;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Receipt». */
    public record Receipt(Integer id, String postTitle, LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Summary». */
    public record Summary(Integer id, Integer postId, String postTitle, String reasonCode, ReportStatus status,
                          String reporter, LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bài đăng · nhóm. */
    public record PostGroup(Integer postId, Integer selectedReportId, String postTitle, long reportCount,
                            long openCount, LocalDateTime latestAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(Summary report, String details, CommunityPostResponse post, boolean hasEvidence,
                         String handler, String resolutionNote, LocalDateTime resolvedAt, List<Summary> relatedReports, boolean postDeleted) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Page». */
    public record Page<T>(List<T> content, int number, int totalPages, long totalElements) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «FilterCount». */
    public record FilterCount(long posts, long reports) {}

    /*
     * Thao tác chính đi qua «admin», «EnumSet.allOf», «reports.communityTotals», «counts.put», «total.getPosts».
     * Trả về «java.util.Map<String, FilterCount>» với các giá trị trực tiếp như «counts».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityReportController.stats».
     */
    @Transactional(readOnly = true)
    public java.util.Map<String, FilterCount> stats() {
        admin();
        var counts = new java.util.LinkedHashMap<String, FilterCount>();
        for (String key : List.of("OPEN", "ALL", "RESOLVED", "DISMISSED")) {
            var statuses = switch (key) {
                case "ALL" -> EnumSet.allOf(ReportStatus.class);
                case "OPEN" -> OPEN;
                case "RESOLVED" -> Set.of(ReportStatus.RESOLVED);
                default -> Set.of(ReportStatus.DISMISSED);
            };
            var total = reports.communityTotals(TARGET, statuses);
            counts.put(key, new FilterCount(total.getPosts(), total.getReports()));
        }
        return counts;
    }

    /*
     * Thao tác chính đi qua «activeUser», «posts.findForReview», «item.getStatus», «post.getAuthor», «reporter.getUserId».
     * Đầu vào gồm «postId» (Integer), «request» · yêu cầu (CommunityReportRequest), «attachments» (List<MultipartFile>).
     * Trả về «Receipt».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(post.getAuthor().getUserId().equals(reporter.getUserId())) → dừng bằng ngoại lệ», «(!reports.lockByReporter(TARGET, postId, reporter.getUserId()).isEmpty()) → dừng bằng ngoại lệ», «(request.reason() == CommunityReportReason.OTHER && details.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityReportController.submit».
     * H07861 · community_report_evidence.
     */
    @Transactional
    public Receipt submit(Integer postId, CommunityReportRequest request, List<MultipartFile> attachments) {
        var reporter = activeUser();
        var post = posts.findForReview(postId).filter(item -> item.getStatus() == PostStatus.APPROVED)
                .orElseThrow(() -> new ResourceNotFoundException("Bài viết không còn khả dụng để báo cáo."));
        if (post.getAuthor().getUserId().equals(reporter.getUserId())) {
            throw new AppException("Bạn không thể báo cáo bài viết của chính mình.", HttpStatus.FORBIDDEN);
        }
        // Use a current read under the post lock so simultaneous submissions cannot pass the same check.
        if (!reports.lockByReporter(TARGET, postId, reporter.getUserId()).isEmpty()) {
            throw new AppException("Bạn đã báo cáo bài viết này.", HttpStatus.CONFLICT);
        }
        String details = request.details() == null ? "" : request.details().strip();
        if (request.reason() == CommunityReportReason.OTHER && details.isBlank()) {
            throw new FieldValidationException("details", "Vui lòng mô tả lý do khác.");
        }
        if (attachments.size() > 1) throw new FieldValidationException("evidence", "Chỉ được đính kèm một ảnh.");
        var image = attachments.isEmpty() ? null : CommunityImageService.validate(attachments.get(0), "evidence");
        var report = reports.saveAndFlush(Report.builder().targetType(TARGET).targetId(postId)
                .reporter(reporter).postTitle(post.getTitle()).postSnapshot(CommunityReportSnapshot.capture(community.response(post, false))).reasonCode(request.reason().name())
                .reason(details).status(ReportStatus.OPEN).build());
        if (image != null) {
            evidence.save(CommunityReportEvidence.builder().report(report).fileName(image.fileName())
                    .contentType(image.contentType()).fileContent(image.bytes()).build());
        }
        liveEvents.accept(CommunityRealtimeEvent.reports(postId));
        reportSubmitted.accept(new CommunityReportSubmitted(report.getReportId(), postId));
        liveEvents.accept(new CommunityRealtimeEvent("my-reports", null, reporter.getUserId(), false, false, false));
        notifyAdmins(report, post, reporter, request.reason(), details);
        return receipt(report);
    }

    /*
     * Thao tác chính đi qua «reporter.getFullName», «reasonLabel», «details.isBlank», «report.getReportId», «adminUsers.findByRoleAndStatusOrderByUserIdAsc».
     * Đầu vào gồm «report» (Report), «post» (Post), «reporter» (User), «reason» · lý do (CommunityReportReason), «details» (String).
     * Điểm dừng trong thân hàm gồm «(adminNotices == null || adminUsers == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityReportService.submit».
     * H07862 · users.
     */
    private void notifyAdmins(Report report, Post post, User reporter, CommunityReportReason reason, String details) {
        if (adminNotices == null || adminUsers == null) return;
        String summary = reporter.getFullName() + " đã báo cáo bài viết (" + reasonLabel(reason) + ")."
                + (details.isBlank() ? "" : " " + details);
        String target = "/admin/community/reports?id=" + report.getReportId();
        for (User admin : adminUsers.findByRoleAndStatusOrderByUserIdAsc(UserRole.ADMIN, UserStatus.ACTIVE)) {
            adminNotices.send(admin, "COMMUNITY", "POST_REPORT", "Báo cáo bài viết: " + post.getTitle(),
                    summary, details.isBlank() ? null : details, target, report.getReportId(), post.getPostId(), null);
        }
    }

    /*
     * Xử lý «reasonLabel» trong phạm vi cộng đồng · báo cáo · dịch vụ.
     * Đầu vào gồm «reason» · lý do (CommunityReportReason).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityReportService.notifyAdmins».
     */
    static String reasonLabel(CommunityReportReason reason) {
        return switch (reason) {
            case FRAUD -> "Lừa đảo";
            case SPAM -> "Spam / đăng trùng";
            case INAPPROPRIATE -> "Nội dung không phù hợp";
            case MISLEADING -> "Thông tin sai lệch";
            case OTHER -> "Lý do khác";
        };
    }

    /*
     * Thao tác chính đi qua «reports.findByTargetTypeAndReporter_UserId», «activeUser», «pageRequest», «rows.map», «rows.getNumber».
     * Đầu vào gồm «page» · trang kết quả (int).
     * Trả về «Page<Receipt>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityReportController.mine».
     */
    @Transactional(readOnly = true)
    public Page<Receipt> mine(int page) {
        var rows = reports.findByTargetTypeAndReporter_UserId(TARGET, activeUser().getUserId(), pageRequest(page));
        return new Page<>(rows.map(this::receipt).getContent(), rows.getNumber(), rows.getTotalPages(), rows.getTotalElements());
    }

    /*
     * Thao tác chính đi qua «admin», «EnumSet.allOf», «reports.groupByPost», «PageRequest.of», «rows.stream».
     * Đầu vào gồm «status» · trạng thái (String), «page» · trang kết quả (int).
     * Trả về «Page<PostGroup>».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityReportController.queue».
     */
    @Transactional(readOnly = true)
    public Page<PostGroup> queue(String status, int page) {
        admin();
        Set<ReportStatus> statuses = switch (status) {
            case "ALL" -> EnumSet.allOf(ReportStatus.class);
            case "OPEN" -> OPEN;
            case "RESOLVED" -> Set.of(ReportStatus.RESOLVED);
            case "DISMISSED" -> Set.of(ReportStatus.DISMISSED);
            default -> throw new BadRequestException("Trạng thái báo cáo không hợp lệ.");
        };
        if (page < 0) throw new BadRequestException("Số trang không hợp lệ.");
        var rows = reports.groupByPost(TARGET, statuses, OPEN, PageRequest.of(page, 15));
        var reportIds = rows.stream().map(ReportRepository.PostReportGroup::getSelectedReportId).toList();
        var selectedReports = reports.findAllById(reportIds).stream()
                .collect(Collectors.toMap(Report::getReportId, report -> report));
        var groups = rows.stream().map(row -> {
            var selected = selectedReports.get(row.getSelectedReportId());
            return new PostGroup(row.getPostId(), row.getSelectedReportId(), selected.getPostTitle(),
                    row.getReportCount(), row.getOpenCount(), row.getLatestAt());
        }).toList();
        return new Page<>(groups, rows.getNumber(), rows.getTotalPages(), rows.getTotalElements());
    }

    /*
     * Thao tác chính đi qua «admin», «reports.findByReportIdAndTargetType», «reports.findByTargetTypeAndTargetId», «report.getTargetId», «detail».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Detail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityReportController.detail», «CommunityReportService.detail», «CommunityReportService.resolve».
     */
    @Transactional(readOnly = true)
    public Detail detail(Integer id) {
        admin();
        var report = reports.findByReportIdAndTargetType(id, TARGET).orElseThrow(this::missing);
        var related = reports.findByTargetTypeAndTargetId(TARGET, report.getTargetId());
        return detail(report, posts.findById(report.getTargetId()).orElse(null), related);
    }

    /*
     * Thao tác chính đi qua «admin», «reports.findByReportIdAndTargetType», «evidence.findById».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «CommunityReportEvidence».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityReportController.evidence».
     * H07867 · community_report_evidence.
     */
    @Transactional(readOnly = true)
    public CommunityReportEvidence evidence(Integer id) {
        admin();
        reports.findByReportIdAndTargetType(id, TARGET).orElseThrow(this::missing);
        return evidence.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh bằng chứng."));
    }

    /*
     * Thao tác chính đi qua «admin», «reports.findTargetId», «posts.findForReview», «reports.lockForTarget», «related.stream».
     * Đầu vào gồm «id» · định danh (Integer), «decision» (CommunityReportDecision).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!OPEN.contains(report.getStatus())) → dừng bằng ngoại lệ», «(post == null || post.getStatus() != PostStatus.APPROVED) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityReportController.resolve».
     * H07868 · moderation_logs.
     */
    @Transactional
    public Detail resolve(Integer id, CommunityReportDecision decision) {
        var handler = admin();
        Integer postId = reports.findTargetId(id, TARGET).orElseThrow(this::missing);
        // Match submission and deletion lock order. Report rows also serialize decisions for deleted posts.
        Post post = posts.findForReview(postId).orElse(null);
        var related = reports.lockForTarget(TARGET, postId);
        var report = related.stream().filter(row -> row.getReportId().equals(id)).findFirst().orElseThrow(this::missing);
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước post.setStatus phía dưới. */
        if (!OPEN.contains(report.getStatus())) {
            throw new AppException("Danh sách báo cáo chờ xử lý đã thay đổi. Vui lòng tải lại.", HttpStatus.CONFLICT);
        }
        String note = decision.reason().strip();
        var resolvedAt = LocalDateTime.now();
        boolean hide = decision.action() == CommunityReportDecision.Action.HIDE_POST;
        if (hide) {
            /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước post.setStatus phía dưới. */
            if (post == null || post.getStatus() != PostStatus.APPROVED) {
                throw new AppException("Bài viết không còn công khai để ẩn.", HttpStatus.CONFLICT);
            }
            post.setStatus(PostStatus.HIDDEN);
            liveEvents.accept(CommunityRealtimeEvent.post(post, true));
            notificationEvents.accept(CommunityNotificationEvent.hidden(post, note));
            logs.save(ModerationLog.builder().staff(handler).targetType("COMMUNITY_POST")
                    .targetId(postId).action("HIDDEN").note(note).build());
        }
        var outcome = hide ? ReportStatus.RESOLVED : ReportStatus.DISMISSED;
        for (Report row : related) {
            if (OPEN.contains(row.getStatus())) close(row, outcome, handler, note, resolvedAt);
        }
        liveEvents.accept(CommunityRealtimeEvent.reports(postId));
        return detail(report, post, related);
    }

    /*
     * Thao tác chính đi qua «report.setStatus», «report.setHandler», «report.setResolutionNote», «report.setResolvedAt», «logs.save».
     * Đầu vào gồm «report» (Report), «status» · trạng thái (ReportStatus), «handler» (User), «note» (String), «time» (LocalDateTime).
     * Điểm gọi trong mã gồm «CommunityReportService.resolve».
     * H07869 · moderation_logs.
     */
    private void close(Report report, ReportStatus status, User handler, String note, LocalDateTime time) {
        report.setStatus(status);
        report.setHandler(handler);
        report.setResolutionNote(note);
        report.setResolvedAt(time);
        logs.save(ModerationLog.builder().staff(handler).targetType("COMMUNITY_POST_REPORT")
                .targetId(report.getReportId()).action(status.name()).note(note).build());
    }

    /*
     * Thao tác chính đi qua «related.stream», «Comparator.comparing», «summary», «report.getReason», «CommunityReportSnapshot.read».
     * Đầu vào gồm «report» (Report), «post» (Post), «related» (List<Report>).
     * Trả về «Detail».
     * Điểm gọi trong mã gồm «CommunityReportController.detail», «CommunityReportService.detail», «CommunityReportService.resolve».
     * H07870 · community_report_evidence.
     */
    private Detail detail(Report report, Post post, List<Report> related) {
        var relatedReports = related.stream()
                .sorted(Comparator.comparing(Report::getReportId).reversed())
                .map(this::summary).toList();
        return new Detail(summary(report), report.getReason(), post == null ? CommunityReportSnapshot.read(report.getPostSnapshot()) : community.response(post, false),
                evidence.existsById(report.getReportId()),
                report.getHandler() == null ? null : report.getHandler().getFullName(),
                report.getResolutionNote(), report.getResolvedAt(), relatedReports, post == null);
    }

    /*
     * Thao tác chính đi qua «report.getReportId», «report.getPostTitle», «report.getCreatedAt».
     * Đầu vào gồm «report» (Report).
     * Trả về «Receipt».
     * Điểm gọi trong mã gồm «CommunityReportService.submit».
     */
    private Receipt receipt(Report report) {
        return new Receipt(report.getReportId(), report.getPostTitle(), report.getCreatedAt());
    }

    /*
     * Thao tác chính đi qua «report.getReportId», «report.getTargetId», «report.getPostTitle», «report.getReasonCode», «OPEN.contains».
     * Đầu vào gồm «report» (Report).
     * Trả về «Summary».
     * Điểm gọi trong mã gồm «CommunityReportService.detail».
     */
    private Summary summary(Report report) {
        return new Summary(report.getReportId(), report.getTargetId(), report.getPostTitle(), report.getReasonCode(),
                OPEN.contains(report.getStatus()) ? ReportStatus.OPEN : report.getStatus(),
                report.getReporter().getFullName(), report.getCreatedAt());
    }

    /*
     * Thao tác chính đi qua «activeUser», «user.getRole».
     * Trả về «User» với các giá trị trực tiếp như «user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getRole() != UserRole.ADMIN) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityReportService.stats», «CommunityReportService.queue», «CommunityReportService.detail».
     */
    private User admin() {
        User user = activeUser();
        if (user.getRole() != UserRole.ADMIN) throw new AppException("Chỉ quản trị viên được xử lý báo cáo.", HttpStatus.FORBIDDEN);
        return user;
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «user.getStatus».
     * Trả về «User» với các giá trị trực tiếp như «user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityReportService.submit», «CommunityReportService.mine», «CommunityReportService.admin».
     */
    private User activeUser() {
        User user = auth.getCurrentUser();
        if (user.getStatus() != UserStatus.ACTIVE) throw new AppException("Tài khoản không hoạt động.", HttpStatus.FORBIDDEN);
        return user;
    }

    /*
     * Thao tác chính đi qua «PageRequest.of», «Sort.by».
     * Đầu vào gồm «page» · trang kết quả (int).
     * Trả về «PageRequest».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityReportService.mine».
     */
    private PageRequest pageRequest(int page) {
        if (page < 0) throw new BadRequestException("Số trang không hợp lệ.");
        return PageRequest.of(page, 15, Sort.by(Sort.Direction.DESC, "createdAt", "reportId"));
    }

    /*
     * Xử lý «missing» trong phạm vi cộng đồng · báo cáo · dịch vụ.
     * Trả về «ResourceNotFoundException».
     */
    private ResourceNotFoundException missing() {
        return new ResourceNotFoundException("Không tìm thấy báo cáo.");
    }
}
