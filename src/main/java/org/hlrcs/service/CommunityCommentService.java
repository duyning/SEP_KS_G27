/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · bình luận · dịch vụ.
 * Phụ thuộc nội bộ gồm «CommunityCommentRequest.java», «CommunityCommentResponse.java», «Comment.java», «Post.java», «Service.java», «PostStatus.java», «UserRole.java».
 * Được tham chiếu từ «CommunityCommentController.java», «CommunityCommentReportController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityCommentService», «notificationPublisher», «commentReportLookup», «reviewList», «list», «replies», «reply».
 * CommunityCommentService.java · F01740 · docs/modules/M08.md. Bảng liên quan gồm posts, comments, community_comment_reports.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityCommentRequest;
import org.hlrcs.dto.response.CommunityCommentResponse;
import org.hlrcs.dto.response.CommunityCommentResponse.CommentPage;
import org.hlrcs.entity.Comment;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.CommentRepository;
import org.hlrcs.repository.PostRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/* Cung cấp «CommunityCommentService» trong phạm vi cộng đồng · bình luận · dịch vụ. */
@Service
@RequiredArgsConstructor
public class CommunityCommentService {
    private java.util.function.Consumer<CommunityNotificationEvent> notificationEvents = event -> {};
    private java.util.function.Consumer<CommunityRealtimeEvent> liveEvents = event -> {};
    private java.util.function.Consumer<CommunityCommentHistoryService.Edited> historyEvents = event -> {};
    private org.hlrcs.repository.CommunityCommentReportRepository commentReports;
    /*
     * Xử lý «notificationPublisher» trong phạm vi thông báo.
     * Đầu vào gồm «publisher» (org.springframework.context.ApplicationEventPublisher).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void notificationPublisher(org.springframework.context.ApplicationEventPublisher publisher) {
        notificationEvents = publisher::publishEvent;
        liveEvents = publisher::publishEvent;
        historyEvents = publisher::publishEvent;
    }
    /*
     * Xử lý «commentReportLookup» trong phạm vi bình luận · báo cáo.
     * Đầu vào gồm «commentReports» (org.hlrcs.repository.CommunityCommentReportRepository).
     */
    @org.springframework.beans.factory.annotation.Autowired
    void commentReportLookup(org.hlrcs.repository.CommunityCommentReportRepository commentReports) {
        this.commentReports = commentReports;
    }

    private final CommentRepository comments;
    private final PostRepository posts;
    private final AuthService auth;

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «user.getRole», «user.getStatus», «posts.findById», «pageable».
     * Đầu vào gồm «postId» (Integer), «parentId» (Integer), «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «CommentPage».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «org.hlrcs.exception.AppException».
     * Điểm dừng trong thân hàm gồm «(user.getRole() != UserRole.ADMIN || user.getStatus() != org.hlrcs.entity.enums.UserStatus.ACTIVE) → dừng bằng ngoại lệ», «(parentId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentReportController.context».
     * H07757 · posts, comments.
     */
    @Transactional(readOnly = true)
    public CommentPage reviewList(Integer postId, Integer parentId, int page, int size) {
        var user = auth.getCurrentUser();
        if (user.getRole() != UserRole.ADMIN || user.getStatus() != org.hlrcs.entity.enums.UserStatus.ACTIVE)
            throw new org.hlrcs.exception.AppException("Chỉ Admin được xem ngữ cảnh kiểm duyệt.", org.springframework.http.HttpStatus.FORBIDDEN);
        posts.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Bài viết đã bị xóa."));
        var pageable = pageable(page, size);
        if (parentId == null) return page(postId, comments.findByPost_PostIdAndParentCommentIdIsNull(postId, pageable), true);
        var target = comment(postId, parentId);
        int root = target.getParentCommentId() == null ? target.getCommentId() : target.getParentCommentId();
        return page(postId, comments.findByPost_PostIdAndParentCommentId(postId, root, pageable), true);
    }

    /*
     * Thao tác chính đi qua «pageable», «approvedPost», «canSeePostAuthorHidden», «comments.findByPost_PostIdAndParentCommentIdIsNull», «comments.findByPost_PostIdAndParentCommentIdIsNullAndHiddenByPostAuthorAtIsNull».
     * Đầu vào gồm «postId» (Integer), «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «CommentPage».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityCommentController.list».
     * H07758 · comments.
     */
    @Transactional(readOnly = true)
    public CommentPage list(Integer postId, int page, int size) {
        var pageable = pageable(page, size);
        Post post = approvedPost(postId, false);
        boolean includeAuthorHidden = canSeePostAuthorHidden(post);
        Page<Comment> rows = includeAuthorHidden
                ? comments.findByPost_PostIdAndParentCommentIdIsNull(postId, pageable)
                : comments.findByPost_PostIdAndParentCommentIdIsNullAndHiddenByPostAuthorAtIsNull(postId, pageable);
        return page(postId, rows, includeAuthorHidden);
    }

    /*
     * Thao tác chính đi qua «pageable», «approvedPost», «canSeePostAuthorHidden», «comment», «hiddenByPostAuthor».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer), «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «CommentPage».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(!includeAuthorHidden && hiddenByPostAuthor(postId, target)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentController.replies».
     * H07759 · comments.
     */
    @Transactional(readOnly = true)
    public CommentPage replies(Integer postId, Integer commentId, int page, int size) {
        var pageable = pageable(page, size);
        Post post = approvedPost(postId, false);
        boolean includeAuthorHidden = canSeePostAuthorHidden(post);
        Comment target = comment(postId, commentId);
        if (!includeAuthorHidden && hiddenByPostAuthor(postId, target)) {
            throw new ResourceNotFoundException("Không tìm thấy bình luận.");
        }
        Integer rootId = target.getParentCommentId() == null ? target.getCommentId() : target.getParentCommentId();
        Page<Comment> rows = includeAuthorHidden
                ? comments.findByPost_PostIdAndParentCommentId(postId, rootId, pageable)
                : comments.findByPost_PostIdAndParentCommentIdAndHiddenByPostAuthorAtIsNull(postId, rootId, pageable);
        return page(postId, rows, includeAuthorHidden);
    }

    /*
     * Thao tác chính đi qua «approvedPost», «comment», «writable», «hiddenByPostAuthor», «canSeePostAuthorHidden».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer), «request» · yêu cầu (CommunityCommentRequest).
     * Trả về «CommunityCommentResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException», «org.hlrcs.exception.AppException».
     * Điểm dừng trong thân hàm gồm «(!canSeePostAuthorHidden(post)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentController.reply».
     * H07760 · comments.
     */
    @Transactional
    public CommunityCommentResponse reply(Integer postId, Integer commentId, CommunityCommentRequest request) {
        Post post = approvedPost(postId, true);
        Comment target = comment(postId, commentId);
        writable(target);
        if (hiddenByPostAuthor(postId, target)) {
            if (!canSeePostAuthorHidden(post)) throw new ResourceNotFoundException("Không tìm thấy bình luận.");
            throw new org.hlrcs.exception.AppException("Bình luận đang bị ẩn, không thể trả lời.", org.springframework.http.HttpStatus.CONFLICT);
        }
        Integer rootId = target.getParentCommentId() == null ? target.getCommentId() : target.getParentCommentId();
        comment(postId, rootId);
        var saved = comments.saveAndFlush(Comment.builder().post(post).author(auth.getCurrentUser())
                .content(request.content()).parentCommentId(rootId).replyToCommentId(commentId).build());
        var actorId = saved.getAuthor().getUserId();
        liveEvents.accept(CommunityRealtimeEvent.comments(postId));
        var targetAuthor = target.getAuthor();
        if (!targetAuthor.getUserId().equals(actorId))
            notificationEvents.accept(CommunityNotificationEvent.commented(saved, targetAuthor, true));
        if (!post.getAuthor().getUserId().equals(actorId) && !post.getAuthor().getUserId().equals(targetAuthor.getUserId()))
            notificationEvents.accept(CommunityNotificationEvent.commented(saved, post.getAuthor(), false));
        return response(saved);
    }

    /*
     * Thao tác chính đi qua «approvedPost», «comments.saveAndFlush», «Comment.builder», «auth.getCurrentUser», «request.content».
     * Đầu vào gồm «postId» (Integer), «request» · yêu cầu (CommunityCommentRequest).
     * Trả về «CommunityCommentResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityCommentController.create».
     * H07761 · comments.
     */
    @Transactional
    public CommunityCommentResponse create(Integer postId, CommunityCommentRequest request) {
        Post post = approvedPost(postId, true);
        var saved = comments.saveAndFlush(Comment.builder().post(post).author(auth.getCurrentUser())
                .content(request.content()).build());
        if (!post.getAuthor().getUserId().equals(saved.getAuthor().getUserId()))
            notificationEvents.accept(CommunityNotificationEvent.commented(saved, post.getAuthor(), false));
        liveEvents.accept(CommunityRealtimeEvent.comments(postId));
        return response(saved);
    }

    /*
     * Thao tác chính đi qua «approvedPost», «comment», «writable», «hiddenByPostAuthor», «canSeePostAuthorHidden».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer), «request» · yêu cầu (CommunityCommentRequest).
     * Trả về «CommunityCommentResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(hiddenByPostAuthor(postId, comment) && !canSeePostAuthorHidden(post)) → dừng bằng ngoại lệ», «(!comment.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentController.update».
     * H07762 · comments.
     */
    @Transactional
    public CommunityCommentResponse update(Integer postId, Integer commentId, CommunityCommentRequest request) {
        Post post = approvedPost(postId, true);
        Comment comment = comment(postId, commentId);
        writable(comment);
        if (hiddenByPostAuthor(postId, comment) && !canSeePostAuthorHidden(post)) {
            throw new ResourceNotFoundException("Không tìm thấy bình luận của bạn.");
        }
        if (!comment.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())) {
            throw new ResourceNotFoundException("Không tìm thấy bình luận của bạn.");
        }
        if (!Objects.equals(comment.getContent(), request.content())) {
            String before = comment.getContent();
            var previousTime = comment.getUpdatedAt();
            comment.setContent(request.content());
            comment.setUpdatedAt(LocalDateTime.now().withNano(0));
            historyEvents.accept(new CommunityCommentHistoryService.Edited(comment, before, previousTime));
        }
        var updated = comments.saveAndFlush(comment);
        liveEvents.accept(CommunityRealtimeEvent.comments(postId));
        return response(updated);
    }

    /*
     * Thao tác chính đi qua «approvedPost», «auth.getCurrentUser», «user.getStatus», «post.getAuthor», «user.getUserId».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer), «hidden» (boolean).
     * Trả về «CommunityCommentResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «org.hlrcs.exception.AppException».
     * Điểm dừng trong thân hàm gồm «(user.getStatus() != org.hlrcs.entity.enums.UserStatus.ACTIVE) → dừng bằng ngoại lệ», «(!post.getAuthor().getUserId().equals(user.getUserId())) → dừng bằng ngoại lệ», «(comment.getAuthor().getUserId().equals(user.getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentController.setHidden».
     * H07763 · comments.
     */
    @Transactional
    public CommunityCommentResponse setHiddenByPostAuthor(Integer postId, Integer commentId, boolean hidden) {
        Post post = approvedPost(postId, true);
        var user = auth.getCurrentUser();
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước comment.setHiddenByPostAuthorAt phía dưới. */
        if (user.getStatus() != org.hlrcs.entity.enums.UserStatus.ACTIVE) {
            throw new org.hlrcs.exception.AppException("Tài khoản không hoạt động.", org.springframework.http.HttpStatus.FORBIDDEN);
        }
        if (!post.getAuthor().getUserId().equals(user.getUserId())) {
            throw new org.hlrcs.exception.AppException("Chỉ chủ bài viết mới có thể ẩn hoặc hiện bình luận.", org.springframework.http.HttpStatus.FORBIDDEN);
        }
        Comment comment = comment(postId, commentId);
        if (comment.getAuthor().getUserId().equals(user.getUserId())) {
            throw new org.hlrcs.exception.AppException("Bạn không thể ẩn bình luận của chính mình.", org.springframework.http.HttpStatus.FORBIDDEN);
        }
        if (comment.getHiddenAt() != null) {
            throw new org.hlrcs.exception.AppException("Bình luận đã bị quản trị viên gỡ, không thể thay đổi trạng thái ẩn.", org.springframework.http.HttpStatus.CONFLICT);
        }
        comment.setHiddenByPostAuthorAt(hidden ? LocalDateTime.now().withNano(0) : null);
        var updated = comments.saveAndFlush(comment);
        liveEvents.accept(CommunityRealtimeEvent.comments(postId));
        return response(updated);
    }

    /*
     * Thao tác chính đi qua «approvedPost», «comment», «auth.getCurrentUser», «user.getRole», «post.getAuthor».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(hiddenByPostAuthor(postId, comment) && !moderator && !postOwner) → dừng bằng ngoại lệ», «(!comment.getAuthor().getUserId().equals(user.getUserId()) && !moderator) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentController.delete».
     * H07764 · comments.
     */
    @Transactional
    public void delete(Integer postId, Integer commentId) {
        Post post = approvedPost(postId, true);
        Comment comment = comment(postId, commentId);
        var user = auth.getCurrentUser();
        boolean moderator = user.getRole() == UserRole.STAFF || user.getRole() == UserRole.ADMIN;
        boolean postOwner = post.getAuthor().getUserId().equals(user.getUserId());
        if (hiddenByPostAuthor(postId, comment) && !moderator && !postOwner) {
            throw new ResourceNotFoundException("Không tìm thấy bình luận của bạn.");
        }
        if (!comment.getAuthor().getUserId().equals(user.getUserId()) && !moderator) {
            throw new ResourceNotFoundException("Không tìm thấy bình luận của bạn.");
        }
        if (comment.getParentCommentId() == null) comments.deleteReplies(postId, commentId);
        else comments.clearReplyTargets(postId, commentId);
        comments.delete(comment);
        comments.flush();
        liveEvents.accept(CommunityRealtimeEvent.comments(postId));
        liveEvents.accept(new CommunityRealtimeEvent("comment-reports", postId, null, false, false, true));
    }

    /*
     * Thao tác chính đi qua «posts.findForReview», «posts.findById», «post.getStatus».
     * Đầu vào gồm «postId» (Integer), «lock» (boolean).
     * Trả về «Post» với các giá trị trực tiếp như «post».
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(post.getStatus() != PostStatus.APPROVED) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentService.list», «CommunityCommentService.replies», «CommunityCommentService.reply».
     * H07765 · posts.
     */
    private Post approvedPost(Integer postId, boolean lock) {
        // Serialize comment writes with post deletion, resubmission and moderation.
        Post post = (lock ? posts.findForReview(postId) : posts.findById(postId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài viết."));
        if (post.getStatus() != PostStatus.APPROVED) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết công khai.");
        }
        return post;
    }

    /*
     * Thao tác chính đi qua «comments.findByCommentIdAndPost_PostId».
     * Đầu vào gồm «postId» (Integer), «commentId» (Integer).
     * Trả về «Comment».
     * Điểm gọi trong mã gồm «CommunityCommentService.reviewList», «CommunityCommentService.replies», «CommunityCommentService.reply».
     * H07766 · comments.
     */
    private Comment comment(Integer postId, Integer commentId) {
        return comments.findByCommentIdAndPost_PostId(commentId, postId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bình luận."));
    }

    /*
     * Thao tác chính đi qua «comment.getReplyToCommentId», «comments.findByCommentIdAndPost_PostId», «comment.getPost», «target.getAuthor», «reportedCommentIds».
     * Đầu vào gồm «comment» (Comment).
     * Trả về «CommunityCommentResponse».
     * Điểm gọi trong mã gồm «CommunityCommentService.reply», «CommunityCommentService.create», «CommunityCommentService.update».
     * H07767 · comments.
     */
    private CommunityCommentResponse response(Comment comment) {
        String targetName = comment.getReplyToCommentId() == null ? null
                : comments.findByCommentIdAndPost_PostId(comment.getReplyToCommentId(), comment.getPost().getPostId())
                        .map(target -> target.getAuthor().getFullName()).orElse(null);
        boolean reportedByMe = reportedCommentIds(List.of(comment)).contains(comment.getCommentId());
        return response(comment, targetName, comments.countByPost_PostIdAndParentCommentId(comment.getPost().getPostId(), comment.getCommentId()), reportedByMe);
    }

    /*
     * Thao tác chính đi qua «comment.getHiddenAt», «comment.getHiddenByPostAuthorAt», «comment.getCommentId», «comment.getPost», «comment.getAuthor».
     * Đầu vào gồm «comment» (Comment), «targetName» (String), «replyCount» (long), «reportedByMe» (boolean).
     * Trả về «CommunityCommentResponse».
     * Điểm gọi trong mã gồm «CommunityCommentService.reply», «CommunityCommentService.create», «CommunityCommentService.update».
     */
    private CommunityCommentResponse response(Comment comment, String targetName, long replyCount, boolean reportedByMe) {
        boolean hidden = comment.getHiddenAt() != null;
        boolean hiddenByPostAuthor = comment.getHiddenByPostAuthorAt() != null;
        return new CommunityCommentResponse(comment.getCommentId(), comment.getPost().getPostId(),
                comment.getAuthor().getUserId(), comment.getAuthor().getFullName(),
                hidden ? "Bình luận đã bị gỡ do vi phạm quy định cộng đồng." : comment.getContent(), comment.getCreatedAt(), comment.getUpdatedAt(),
                comment.getParentCommentId(), comment.getReplyToCommentId(), hidden ? null : targetName, replyCount, hidden, hiddenByPostAuthor, reportedByMe);
    }

    /*
     * Thao tác chính đi qua «values.isEmpty», «java.util.Set.of», «optionalCurrentUser», «java.util.Set.copyOf», «commentReports.findReportedCommentIds».
     * Đầu vào gồm «values» (List<Comment>).
     * Trả về «java.util.Set<Integer>».
     * Điểm dừng trong thân hàm gồm «(commentReports == null || values.isEmpty()) → trả về sớm», «(viewer == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentService.response», «CommunityCommentService.page».
     * H07769 · community_comment_reports.
     */
    private java.util.Set<Integer> reportedCommentIds(List<Comment> values) {
        if (commentReports == null || values.isEmpty()) return java.util.Set.of();
        var viewer = optionalCurrentUser();
        if (viewer == null) return java.util.Set.of();
        return java.util.Set.copyOf(commentReports.findReportedCommentIds(
                viewer.getUserId(), values.stream().map(Comment::getCommentId).toList()));
    }

    /*
     * Thao tác chính đi qua «comment.getHiddenAt».
     * Đầu vào gồm «comment» (Comment).
     * Có nhánh phát sinh «org.hlrcs.exception.AppException».
     * Điểm dừng trong thân hàm gồm «(comment.getHiddenAt() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentService.reply», «CommunityCommentService.update».
     */
    private void writable(Comment comment) {
        if (comment.getHiddenAt() != null)
            throw new org.hlrcs.exception.AppException("Bình luận đã bị gỡ, không thể sửa hoặc trả lời trực tiếp.", org.springframework.http.HttpStatus.CONFLICT);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUserOrNull», «org.springframework.aop.support.AopUtils.isAopProxy», «auth.getCurrentUser».
     * Trả về «org.hlrcs.entity.User» với các giá trị trực tiếp như «user», «null».
     * Điểm dừng trong thân hàm gồm «(user != null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentService.reportedCommentIds», «CommunityCommentService.canSeePostAuthorHidden».
     */
    private org.hlrcs.entity.User optionalCurrentUser() {
        var user = auth.getCurrentUserOrNull();
        if (user != null) return user;
        if (!org.springframework.aop.support.AopUtils.isAopProxy(auth)
                && !(auth instanceof org.hlrcs.service.impl.AuthServiceImpl)) {
            try {
                return auth.getCurrentUser();
            } catch (RuntimeException ignored) {
                return null;
            }
        }
        return null;
    }

    /*
     * Thao tác chính đi qua «optionalCurrentUser», «user.getStatus», «user.getRole», «post.getAuthor», «user.getUserId».
     * Đầu vào gồm «post» (Post).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm dừng trong thân hàm gồm «(user == null || user.getStatus() != org.hlrcs.entity.enums.UserStatus.ACTIVE) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentService.list», «CommunityCommentService.replies», «CommunityCommentService.reply».
     */
    private boolean canSeePostAuthorHidden(Post post) {
        var user = optionalCurrentUser();
        if (user == null || user.getStatus() != org.hlrcs.entity.enums.UserStatus.ACTIVE) return false;
        return user.getRole() == UserRole.ADMIN || post.getAuthor().getUserId().equals(user.getUserId());
    }

    /*
     * Thao tác chính đi qua «comment.getHiddenByPostAuthorAt», «comment.getParentCommentId», «comments.findByCommentIdAndPost_PostId», «parent.getHiddenByPostAuthorAt».
     * Đầu vào gồm «postId» (Integer), «comment» (Comment).
     * Trả về «boolean» với các giá trị trực tiếp như «true», «false».
     * Điểm dừng trong thân hàm gồm «(comment.getHiddenByPostAuthorAt() != null) → trả về sớm», «(comment.getParentCommentId() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityCommentService.replies», «CommunityCommentService.reply», «CommunityCommentService.update».
     * H07773 · comments.
     */
    private boolean hiddenByPostAuthor(Integer postId, Comment comment) {
        if (comment.getHiddenByPostAuthorAt() != null) return true;
        if (comment.getParentCommentId() == null) return false;
        return comments.findByCommentIdAndPost_PostId(comment.getParentCommentId(), postId)
                .map(parent -> parent.getHiddenByPostAuthorAt() != null)
                .orElse(false);
    }

    /*
     * Thao tác chính đi qua «result.getContent», «values.stream», «targetIds.isEmpty», «comments.findByCommentIdIn», «value.getAuthor».
     * Đầu vào gồm «postId» (Integer), «result» (Page<Comment>), «includeAuthorHidden» (boolean).
     * Trả về «CommentPage».
     * Điểm gọi trong mã gồm «CommunityCommentService.reviewList», «CommunityCommentService.list», «CommunityCommentService.replies».
     * H07774 · comments.
     */
    private CommentPage page(Integer postId, Page<Comment> result, boolean includeAuthorHidden) {
        List<Comment> values = result.getContent();
        var targetIds = values.stream().map(Comment::getReplyToCommentId).filter(Objects::nonNull).distinct().toList();
        Map<Integer, String> names = targetIds.isEmpty() ? Map.of() : comments.findByCommentIdIn(targetIds).stream()
                .filter(value -> value.getAuthor().getFullName() != null)
                .collect(Collectors.toMap(Comment::getCommentId, value -> value.getAuthor().getFullName()));
        var replyCounts = values.isEmpty() ? List.<CommentRepository.ReplyCount>of()
                : (includeAuthorHidden ? comments.countForParents(values.stream().map(Comment::getCommentId).toList())
                        : comments.countVisibleForParents(values.stream().map(Comment::getCommentId).toList()));
        Map<Integer, Long> counts = replyCounts.stream()
                .collect(Collectors.toMap(CommentRepository.ReplyCount::getParentId, CommentRepository.ReplyCount::getTotal));
        long totalCount = includeAuthorHidden ? comments.countByPost_PostId(postId) : comments.countVisibleByPost(postId);
        var reportedIds = reportedCommentIds(values);
        return new CommentPage(values.stream().map(value -> response(value, value.getReplyToCommentId() == null ? null : names.get(value.getReplyToCommentId()), counts.getOrDefault(value.getCommentId(), 0L), reportedIds.contains(value.getCommentId()))).toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages(), totalCount);
    }

    /*
     * Thao tác chính đi qua «PageRequest.of», «Sort.by».
     * Đầu vào gồm «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «Pageable».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || size < 1 || size > 100 || (long)page * size > Integer.MAX_VALUE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityCommentService.reviewList», «CommunityCommentService.list», «CommunityCommentService.replies».
     */
    private Pageable pageable(int page, int size) {
        if (page < 0 || size < 1 || size > 100 || (long) page * size > Integer.MAX_VALUE) {
            throw new BadRequestException("Trang phải từ 0; số bình luận mỗi trang từ 1 đến 100.");
        }
        return PageRequest.of(page, size, Sort.by("createdAt").ascending().and(Sort.by("commentId").ascending()));
    }
}
