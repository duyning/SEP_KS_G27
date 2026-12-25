/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · dịch vụ.
 * Phụ thuộc nội bộ gồm «CommunityPostRequest.java», «CommunityReviewRequest.java», «CommunityPostResponse.java», «Service.java», «CommentRepository.java», «CommunityScanRepository.java», «ModerationLogRepository.java».
 * Được tham chiếu từ «CommunityController.java», «CommunityModerationController.java», «CommunityCommentReportService.java», «CommunityFeedService.java», «CommunityReportService.java», «CommunityAutoBacklogTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityService», «notificationPublisher», «reportLookup», «published», «mine», «submit», «resubmit».
 * CommunityService.java · F01755 · docs/modules/M08.md. Bảng liên quan gồm posts, community_scans, moderation_logs, comments.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityPostRequest;
import org.hlrcs.dto.request.CommunityReviewRequest;
import org.hlrcs.dto.response.CommunityPostResponse;
import org.hlrcs.dto.response.CommunityPostResponse.*;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.HashSet;
import java.util.ArrayList;
import java.util.Comparator;

/* Cung cấp «CommunityService» trong phạm vi cộng đồng · dịch vụ. */
@Service
@RequiredArgsConstructor
public class CommunityService {
    private java.util.function.Consumer<CommunityNotificationEvent> notificationEvents = event -> {};
    private java.util.function.Consumer<CommunityRealtimeEvent> liveEvents = event -> {};
    private java.util.function.Consumer<CommunityReportArchive.Deleting> archiveEvents = event -> {};
    private org.hlrcs.repository.ReportRepository reportRepository;
    /*
     * Xử lý «notificationPublisher» trong phạm vi thông báo.
     * Đầu vào gồm «publisher» (org.springframework.context.ApplicationEventPublisher).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void notificationPublisher(org.springframework.context.ApplicationEventPublisher publisher) {
        notificationEvents = publisher::publishEvent;
        liveEvents = publisher::publishEvent;
        archiveEvents = publisher::publishEvent;
    }
    /*
     * Xử lý «reportLookup» trong phạm vi báo cáo.
     * Đầu vào gồm «reportRepository» (org.hlrcs.repository.ReportRepository).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void reportLookup(org.hlrcs.repository.ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    private final PostRepository posts;
    private final ModerationLogRepository logs;
    private final AuthService auth;
    private final CommunityImageService images;
    private final CommunityVideoService videos;
    private final CommentRepository comments;
    private final ObjectMapper json;
    private final CommunityScanRepository scans;
    private final CommunityAutoModeration autoModeration;

    /*
     * Thao tác chính đi qua «responses», «posts.findByStatusOrderByCreatedAtDescPostIdDesc».
     * Trả về «List<CommunityPostResponse>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityController.published».
     * H07881 · posts.
     */
    @Transactional(readOnly = true)
    public List<CommunityPostResponse> published() {
        // No client-supplied status can broaden the public feed.
        return responses(posts.findByStatusOrderByCreatedAtDescPostIdDesc(PostStatus.APPROVED), false);
    }

    /*
     * Thao tác chính đi qua «responses», «posts.findByAuthor_UserIdOrderByCreatedAtDescPostIdDesc», «auth.getCurrentUser».
     * Trả về «List<CommunityPostResponse>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityController.mine».
     * H07882 · posts.
     */
    @Transactional(readOnly = true)
    public List<CommunityPostResponse> mine() {
        return responses(posts.findByAuthor_UserIdOrderByCreatedAtDescPostIdDesc(auth.getCurrentUser().getUserId()), true);
    }

    /*
     * Thao tác chính đi qua «submit».
     * Đầu vào gồm «request» · yêu cầu (CommunityPostRequest).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityController.submit», «CommunityController.submitWithImages», «CommunityService.submit».
     */
    @Transactional
    public CommunityPostResponse submit(CommunityPostRequest request) {
        return submit(request, List.of());
    }

    /*
     * Thao tác chính đi qua «submit».
     * Đầu vào gồm «request» · yêu cầu (CommunityPostRequest), «photos» (List<org.springframework.web.multipart.MultipartFile>).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityController.submit», «CommunityController.submitWithImages», «CommunityService.submit».
     */
    @Transactional
    public CommunityPostResponse submit(CommunityPostRequest request, List<org.springframework.web.multipart.MultipartFile> photos) {
        return submit(request, photos, List.of());
    }

    /*
     * Thao tác chính đi qua «Post.builder», «auth.getCurrentUser», «apply», «posts.saveAndFlush», «images.replace».
     * Đầu vào gồm «request» · yêu cầu (CommunityPostRequest), «photos» (List<org.springframework.web.multipart.MultipartFile>), «clips» (List<org.springframework.web.multipart.MultipartFile>).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityController.submit», «CommunityController.submitWithImages», «CommunityService.submit».
     * H07885 · posts.
     */
    @Transactional
    public CommunityPostResponse submit(CommunityPostRequest request, List<org.springframework.web.multipart.MultipartFile> photos,
                                        List<org.springframework.web.multipart.MultipartFile> clips) {
        Post post = Post.builder().author(auth.getCurrentUser()).status(PostStatus.PENDING).build();
        apply(post, request);
        posts.saveAndFlush(post);
        images.replace(post, request.retainedImageIds(), photos);
        videos.replace(post, request.retainedVideoIds(), clips);
        autoModeration.enqueue(post);
        liveEvents.accept(CommunityRealtimeEvent.post(post, false));
        return response(post, true);
    }

    /*
     * Thao tác chính đi qua «resubmit».
     * Đầu vào gồm «id» · định danh (Integer), «request» · yêu cầu (CommunityPostRequest).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityController.resubmit», «CommunityController.resubmitWithImages», «CommunityService.resubmit».
     */
    @Transactional
    public CommunityPostResponse resubmit(Integer id, CommunityPostRequest request) {
        return resubmit(id, request, List.of());
    }

    /*
     * Thao tác chính đi qua «resubmit».
     * Đầu vào gồm «id» · định danh (Integer), «request» · yêu cầu (CommunityPostRequest), «photos» (List<org.springframework.web.multipart.MultipartFile>).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityController.resubmit», «CommunityController.resubmitWithImages», «CommunityService.resubmit».
     */
    @Transactional
    public CommunityPostResponse resubmit(Integer id, CommunityPostRequest request, List<org.springframework.web.multipart.MultipartFile> photos) {
        return resubmit(id, request, photos, List.of());
    }

    /*
     * Thao tác chính đi qua «locked», «post.getAuthor», «auth.getCurrentUser», «post.getStatus», «hasRevisionChanges».
     * Đầu vào gồm «id» · định danh (Integer), «request» · yêu cầu (CommunityPostRequest), «photos» (List<org.springframework.web.multipart.MultipartFile>), «clips» (List<org.springframework.web.multipart.MultipartFile>).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException», «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!post.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())) → dừng bằng ngoại lệ», «(post.getStatus() != PostStatus.NEED_CHANGES) → dừng bằng ngoại lệ», «(!hasRevisionChanges(post, request, photos, clips)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityController.resubmit», «CommunityController.resubmitWithImages», «CommunityService.resubmit».
     * H07888 · posts.
     */
    @Transactional
    public CommunityPostResponse resubmit(Integer id, CommunityPostRequest request, List<org.springframework.web.multipart.MultipartFile> photos,
                                          List<org.springframework.web.multipart.MultipartFile> clips) {
        Post post = locked(id);
        if (!post.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết của bạn.");
        }
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước post.setStatus phía dưới. */
        if (post.getStatus() != PostStatus.NEED_CHANGES) {
            throw new AppException("Chỉ được sửa và gửi lại bài đang được yêu cầu chỉnh sửa.", HttpStatus.CONFLICT);
        }
        if (!hasRevisionChanges(post, request, photos, clips)) {
            throw new BadRequestException("Bạn cần chỉnh sửa nội dung hoặc tệp đính kèm theo yêu cầu của nhân viên trước khi gửi lại.");
        }
        apply(post, request);
        images.replace(post, request.retainedImageIds(), photos);
        videos.replace(post, request.retainedVideoIds(), clips);
        post.setStatus(PostStatus.PENDING);
        post.setReviewer(null);
        post.setReviewedAt(null);
        post.setReviewNote(null);
        post.setSubmissionRevision(post.revision() + 1);
        autoModeration.enqueue(post);
        liveEvents.accept(CommunityRealtimeEvent.post(post, false));
        return response(posts.saveAndFlush(post), true);
    }

    /*
     * Thao tác chính đi qua «locked», «post.getAuthor», «auth.getCurrentUser», «archiveEvents.accept», «response».
     * Đầu vào gồm «id» · định danh (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(!post.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityController.delete».
     * H07889 · posts, community_scans.
     */
    @Transactional
    public void delete(Integer id) {
        Post post = locked(id);
        if (!post.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết của bạn.");
        }
        // Use the same lock as moderation; authors may delete in every status.
        archiveEvents.accept(new CommunityReportArchive.Deleting(response(post, false)));
        liveEvents.accept(CommunityRealtimeEvent.post(post, post.getStatus() == PostStatus.APPROVED));
        liveEvents.accept(CommunityRealtimeEvent.reports(id));
        liveEvents.accept(new CommunityRealtimeEvent("comment-reports", id, null, false, false, true));
        // Remove dependent rows even in databases created by Hibernate without ON DELETE CASCADE.
        posts.deleteCommentsForPost(id);
        posts.deleteMediaForPost(id);
        posts.deleteRoommateDetailForPost(id);
        posts.deleteRoomTransferDetailForPost(id);
        posts.deleteItemDetailForPost(id);
        scans.deleteForPost(id);
        posts.delete(post);
        posts.flush();
    }

    /*
     * Thao tác chính đi qua «responses», «posts.findAllByOrderByCreatedAtDescPostIdDesc».
     * Trả về «List<CommunityPostResponse>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityModerationController.list».
     * H07890 · posts.
     */
    @Transactional(readOnly = true)
    public List<CommunityPostResponse> moderationList() {
        return responses(posts.findAllByOrderByCreatedAtDescPostIdDesc(), true);
    }

    /*
     * Thao tác chính đi qua «posts.findById», «logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc», «autoModeration.settings», «aiSettings.mode», «aiSettings.configured».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Detail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityModerationController.detail», «CommunityService.review», «CommunityAutoBacklogTests.disabledOrUnconfiguredAiDoesNotExposeExistingScanInReviewDetail».
     * H07891 · posts, moderation_logs, community_scans.
     */
    @Transactional(readOnly = true)
    public Detail detail(Integer id) {
        Post post = posts.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài viết."));
        var history = new ArrayList<>(logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("COMMUNITY_POST", id).stream()
                        .map(log -> new Activity(log.getLogId(), log.getAction(), log.getNote(),
                                log.getStaff().getFullName(), log.getCreatedAt())).toList());
        Scan current = null;
        var aiSettings = autoModeration.settings();
        boolean showAi = aiSettings != null && aiSettings.mode() != CommunityAutoModeration.Mode.OFF && aiSettings.configured();
        for (CommunityScan scan : scans.findByPostIdOrderByRevisionDesc(id)) {
            if (showAi && scan.getRevision() == post.revision()) current = autoModeration.view(scan);
            if (scan.getDecision() != null) {
                history.add(new Activity(-scan.getId(), scan.getDecision().name(), scan.getDecisionNote(),
                        "Hệ thống tự duyệt", scan.getFinishedAt()));
            }
        }
        history.sort(Comparator.comparing(Activity::createdAt, Comparator.nullsLast(Comparator.reverseOrder())));
        return new Detail(response(post, true), post.getAuthor().getFullName(), history, post.revision(), current);
    }

    /*
     * Thao tác chính đi qua «request.decision», «request.note», «locked», «request.revision», «post.getStatus».
     * Đầu vào gồm «id» · định danh (Integer), «request» · yêu cầu (CommunityReviewRequest).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «FieldValidationException», «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!request.decision().equals(…) && request.note().length() < 10) → dừng bằng ngoại lệ», «(post.getStatus() != PostStatus.PENDING || post.revision() != expectedRevision) → dừng bằng ngoại lệ», «(post.getAuthor().getUserId().equals(reviewer.getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityModerationController.review».
     * H07892 · posts, moderation_logs.
     */
    @Transactional
    public Detail review(Integer id, CommunityReviewRequest request) {
        if (!request.decision().equals("APPROVE") && request.note().length() < 10) {
            throw new FieldValidationException("note", "Lý do / hướng dẫn chỉnh sửa cần từ 10 đến 2000 ký tự.");
        }
        Post post = locked(id);
        int expectedRevision = request.revision() == null ? 0 : request.revision();
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước post.setStatus phía dưới. */
        if (post.getStatus() != PostStatus.PENDING || post.revision() != expectedRevision) {
            throw new AppException("Bài viết không còn chờ duyệt. Vui lòng tải lại trạng thái mới nhất.", HttpStatus.CONFLICT);
        }
        User reviewer = auth.getCurrentUser();
        if (post.getAuthor().getUserId().equals(reviewer.getUserId())) {
            throw new AppException("Bạn không thể tự kiểm duyệt bài viết của mình.", HttpStatus.FORBIDDEN);
        }
        PostStatus status = switch (request.decision()) {
            case "APPROVE" -> PostStatus.APPROVED;
            case "REJECT" -> PostStatus.REJECTED;
            case "REQUEST_CHANGES" -> PostStatus.NEED_CHANGES;
            default -> throw new BadRequestException("Quyết định kiểm duyệt không hợp lệ.");
        };
        post.setStatus(status);
        post.setReviewer(reviewer);
        post.setReviewedAt(LocalDateTime.now());
        post.setReviewNote(request.note().isBlank() ? "Nội dung phù hợp quy chuẩn cộng đồng." : request.note());
        posts.saveAndFlush(post);
        logs.saveAndFlush(ModerationLog.builder().staff(reviewer).targetType("COMMUNITY_POST")
                .targetId(id).action(status.name()).note(post.getReviewNote()).build());
        notificationEvents.accept(CommunityNotificationEvent.reviewed(post));
        liveEvents.accept(CommunityRealtimeEvent.post(post, false));
        return detail(id);
    }

    /*
     * Thao tác chính đi qua «posts.findForReview».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Post».
     * Điểm gọi trong mã gồm «CommunityService.resubmit», «CommunityService.delete», «CommunityService.review».
     * H07893 · posts.
     */
    private Post locked(Integer id) {
        return posts.findForReview(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài viết."));
    }

    /*
     * Thao tác chính đi qua «photos.isEmpty», «clips.isEmpty», «post.getPostType», «post.getPrice», «request.price».
     * Đầu vào gồm «post» (Post), «request» · yêu cầu (CommunityPostRequest), «photos» (List<org.springframework.web.multipart.MultipartFile>), «clips» (List<org.springframework.web.multipart.MultipartFile>).
     * Trả về «boolean» với các giá trị trực tiếp như «true».
     * Điểm dừng trong thân hàm gồm «(photos != null && !photos.isEmpty() || clips != null && !clips.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityService.resubmit».
     */
    private boolean hasRevisionChanges(Post post, CommunityPostRequest request,
                                       List<org.springframework.web.multipart.MultipartFile> photos,
                                       List<org.springframework.web.multipart.MultipartFile> clips) {
        if (photos != null && !photos.isEmpty() || clips != null && !clips.isEmpty()) return true;
        String type = switch (post.getPostType()) { case PASS_ROOM -> "ROOM_TRANSFER"; case ROOMMATE -> "ROOMMATE"; case PASS_ITEM -> "SECOND_HAND"; };
        boolean samePrice = post.getPrice() == null ? request.price() == null
                : request.price() != null && post.getPrice().compareTo(request.price()) == 0;
        if (!type.equals(request.type()) || !Objects.equals(post.getTitle(), request.title())
                || !Objects.equals(post.getDescription(), request.content()) || !samePrice
                || (request.contentFormat() != null && !Objects.equals(post.getContentFormat(),
                        CommunityPostFormatting.validate(json, request.contentFormat(), request.content())))
                || !Objects.equals(post.getLocation(), request.location()) || !Objects.equals(post.getContactName(), request.authorName())
                || !Objects.equals(post.getContactPhone(), request.authorPhone())
                || !Objects.equals(Objects.toString(post.getFacebookUrl(), ""), Objects.toString(request.facebookUrl(), ""))
                || !Objects.equals(Objects.toString(post.getZaloUrl(), ""), Objects.toString(request.zaloUrl(), ""))) return true;
        var imageIds = images.metadata(post.getPostId()).stream().map(CommunityPostResponse.Image::id).toList();
        var videoIds = videos.metadata(post.getPostId()).stream().map(CommunityPostResponse.Image::id).toList();
        return retainedChanged(request.retainedImageIds(), imageIds) || retainedChanged(request.retainedVideoIds(), videoIds);
    }

    /*
     * Thao tác chính đi qua «requested.size», «existing.size».
     * Đầu vào gồm «requested» (List<Integer>), «existing» (List<Integer>).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «CommunityService.hasRevisionChanges».
     */
    private boolean retainedChanged(List<Integer> requested, List<Integer> existing) {
        return requested != null && (requested.size() != existing.size() || !new HashSet<>(requested).equals(new HashSet<>(existing)));
    }

    /*
     * Thao tác chính đi qua «request.price», «request.type», «post.setPostType», «post.setTitle», «request.title».
     * Đầu vào gồm «post» (Post), «request» · yêu cầu (CommunityPostRequest).
     * Có nhánh phát sinh «FieldValidationException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(request.price() != null && request.price().signum() == 0 && !….equals(request.type())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityService.submit», «CommunityService.resubmit».
     */
    private void apply(Post post, CommunityPostRequest request) {
        if (request.price() != null && request.price().signum() == 0 && !"SECOND_HAND".equals(request.type())) {
            throw new FieldValidationException("price", "Giá thuê phải lớn hơn 0; để trống nếu thỏa thuận.");
        }
        post.setPostType(switch (request.type()) {
            case "ROOM_TRANSFER" -> PostType.PASS_ROOM;
            case "ROOMMATE" -> PostType.ROOMMATE;
            case "SECOND_HAND" -> PostType.PASS_ITEM;
            default -> throw new BadRequestException("Chuyên mục bài viết không hợp lệ.");
        });
        post.setTitle(request.title());
        post.setDescription(request.content());
        if (request.contentFormat() != null) {
            post.setContentFormat(CommunityPostFormatting.validate(json, request.contentFormat(), request.content()));
        }
        post.setPrice(request.price());
        post.setLocation(request.location());
        post.setContactName(request.authorName());
        post.setContactPhone(request.authorPhone());
        post.setFacebookUrl(request.facebookUrl());
        post.setZaloUrl(request.zaloUrl());
    }

    /*
     * Thao tác chính đi qua «reportedPostIds», «post.getPostId», «response», «comments.countVisibleByPost».
     * Đầu vào gồm «post» (Post), «privateView» (boolean).
     * Trả về «CommunityPostResponse».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.submit», «CommunityCommentReportService.detail», «CommunityReportService.submit».
     * H07897 · comments.
     */
    CommunityPostResponse response(Post post, boolean privateView) {
        boolean reported = reportedPostIds(List.of(post)).contains(post.getPostId());
        return response(post, privateView, comments.countVisibleByPost(post.getPostId()), reported);
    }

    /*
     * Thao tác chính đi qua «values.isEmpty», «comments.countForPosts», «values.stream», «java.util.stream.Collectors.toMap», «reportedPostIds».
     * Đầu vào gồm «values» (List<Post>), «privateView» (boolean).
     * Trả về «List<CommunityPostResponse>».
     * Điểm dừng trong thân hàm gồm «(values.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityFeedService.one», «CommunityFeedService.page», «CommunityService.published».
     * H07898 · comments.
     */
    List<CommunityPostResponse> responses(List<Post> values, boolean privateView) {
        if (values.isEmpty()) return List.of();
        var counts = comments.countForPosts(values.stream().map(Post::getPostId).toList()).stream()
                .collect(java.util.stream.Collectors.toMap(CommentRepository.PostCount::getPostId, CommentRepository.PostCount::getTotal));
        var reportedIds = reportedPostIds(values);
        return values.stream().map(post -> response(post, privateView, counts.getOrDefault(post.getPostId(), 0L), reportedIds.contains(post.getPostId()))).toList();
    }

    /*
     * Thao tác chính đi qua «values.isEmpty», «java.util.Set.of», «auth.getCurrentUserOrNull», «java.util.Set.copyOf», «reportRepository.findReportedTargetIds».
     * Đầu vào gồm «values» (List<Post>).
     * Trả về «java.util.Set<Integer>».
     * Điểm dừng trong thân hàm gồm «(reportRepository == null || values.isEmpty()) → trả về sớm», «(viewer == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityService.response», «CommunityService.responses».
     * H07899 · reports.
     */
    private java.util.Set<Integer> reportedPostIds(List<Post> values) {
        if (reportRepository == null || values.isEmpty()) return java.util.Set.of();
        var viewer = auth.getCurrentUserOrNull();
        if (viewer == null) return java.util.Set.of();
        return java.util.Set.copyOf(reportRepository.findReportedTargetIds(
                org.hlrcs.entity.enums.ReportTargetType.POST, viewer.getUserId(), values.stream().map(Post::getPostId).toList()));
    }

    /*
     * Thao tác chính đi qua «post.getPostType», «post.getPostId», «post.getAuthor», «post.getTitle», «post.getDescription».
     * Đầu vào gồm «post» (Post), «privateView» (boolean), «commentCount» (long), «reportedByMe» (boolean).
     * Trả về «CommunityPostResponse».
     * Điểm gọi trong mã gồm «CommunityCommentReportService.submit», «CommunityCommentReportService.detail», «CommunityReportService.submit».
     */
    private CommunityPostResponse response(Post post, boolean privateView, long commentCount, boolean reportedByMe) {
        String type = switch (post.getPostType()) {
            case PASS_ROOM -> "ROOM_TRANSFER";
            case ROOMMATE -> "ROOMMATE";
            case PASS_ITEM -> "SECOND_HAND";
        };
        String label = switch (post.getPostType()) {
            case PASS_ROOM -> "Nhượng phòng";
            case ROOMMATE -> "Tìm người ở ghép";
            case PASS_ITEM -> "Đồ cũ sinh viên";
        };
        return new CommunityPostResponse(post.getPostId(), post.getAuthor().getUserId(), type, label, post.getTitle(), post.getDescription(),
                post.getPrice(), post.getLocation(), post.getContactName() == null ? post.getAuthor().getFullName() : post.getContactName(),
                post.getContactPhone(), post.getFacebookUrl(), post.getZaloUrl(), post.getStatus().name(), post.getCreatedAt(), post.getUpdatedAt(),
                privateView ? post.getReviewNote() : null,
                privateView && post.getReviewer() != null ? post.getReviewer().getFullName() : null,
                privateView ? post.getReviewedAt() : null, images.metadata(post.getPostId()), videos.metadata(post.getPostId()),
                commentCount, post.getContentFormat(), reportedByMe);
    }
}
