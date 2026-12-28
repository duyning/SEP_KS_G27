/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · thông báo · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «CommentRepository.java», «CommunityNotificationRepository.java», «AuthService.java».
 * Được tham chiếu từ «CommunityNotificationController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityNotificationService», «Item», «Inbox», «record», «inbox», «unread», «read».
 * CommunityNotificationService.java · F01745 · docs/modules/M10.md. Bảng liên quan gồm community_notifications, posts, comments. Điểm kích hoạt ngoài HTTP gồm CommunityNotificationService.record.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

/* Cung cấp «CommunityNotificationService» trong phạm vi cộng đồng · thông báo · dịch vụ. */
@Service @RequiredArgsConstructor
public class CommunityNotificationService {
    private final CommunityNotificationRepository notifications;
    private final PostRepository posts;
    private final CommentRepository comments;
    private final AuthService auth;
    private final org.springframework.context.ApplicationEventPublisher events;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Item». */
    public record Item(Integer notificationId, String kind, Integer postId, Integer commentId, String postTitle,
                       String actor, String reason, boolean read, LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Inbox». */
    public record Inbox(List<Item> items, boolean hasNext, long unreadCount) {}

    /*
     * Thao tác chính đi qua «event.recipient», «recipient.getRole», «notifications.existsByRecipient_UserIdAndEventKey», «recipient.getUserId», «event.key».
     * Đầu vào gồm «event» · sự kiện (CommunityNotificationEvent).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(recipient.getRole() != UserRole.USER && recipient.getRole() != UserRole.ROOM_HOST) → trả về sớm», «(notifications.existsByRecipient_UserIdAndEventKey(recipient.getUserId(), event.key())) → trả về sớm».
     * H07800 · community_notifications.
     */
    @EventListener
    @Transactional(propagation = Propagation.MANDATORY)
    public void record(CommunityNotificationEvent event) {
        var recipient = event.recipient();
        if (recipient.getRole() != UserRole.USER && recipient.getRole() != UserRole.ROOM_HOST) return;
        if (notifications.existsByRecipient_UserIdAndEventKey(recipient.getUserId(), event.key())) return;
        notifications.save(CommunityNotification.builder().recipient(recipient).eventKey(event.key())
                .postId(event.post().getPostId()).commentId(event.commentId()).kind(event.kind())
                .postTitle(event.post().getTitle()).actor(event.actor()).reason(event.reason())
                .createdAt(LocalDateTime.now()).build());
        events.publishEvent(CommunityRealtimeEvent.notifications(recipient.getUserId()));
        events.publishEvent(new CommunityRealtimeEvent(event.commentId()==null?"posts":"comments",event.post().getPostId(),recipient.getUserId(),false,false,false));
    }

    /*
     * Thao tác chính đi qua «user», «PageRequest.of», «Sort.by», «notifications.findByRecipient_UserIdAndReadFalse», «notifications.findByRecipient_UserId».
     * Đầu vào gồm «page» · trang kết quả (int), «unread» (boolean).
     * Trả về «Inbox».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || page > 1000000) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityNotificationController.inbox».
     * H07801 · community_notifications.
     */
    @Transactional(readOnly = true)
    public Inbox inbox(int page, boolean unread) {
        if (page < 0 || page > 1000000) throw new BadRequestException("Số trang không hợp lệ.");
        var userId = user().getUserId();
        var pageable = PageRequest.of(page, 20, Sort.by("notificationId").descending());
        var rows = unread ? notifications.findByRecipient_UserIdAndReadFalse(userId, pageable)
                : notifications.findByRecipient_UserId(userId, pageable);
        return new Inbox(rows.stream().map(n -> new Item(n.getNotificationId(), n.getKind(), n.getPostId(),
                n.getCommentId(), n.getPostTitle(), n.getActor(), n.getReason(), n.isRead(), n.getCreatedAt())).toList(),
                rows.hasNext(), notifications.countByRecipient_UserIdAndReadFalse(userId));
    }

    /*
     * Thao tác chính đi qua «notifications.countByRecipient_UserIdAndReadFalse», «user».
     * Trả về «long».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityNotificationController.unread».
     * H07802 · community_notifications.
     */
    @Transactional(readOnly = true)
    public long unread() { return notifications.countByRecipient_UserIdAndReadFalse(user().getUserId()); }

    /*
     * Thao tác chính đi qua «owned», «notice.setRead», «events.publishEvent», «CommunityRealtimeEvent.notifications», «notice.getRecipient».
     * Đầu vào gồm «id» · định danh (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityNotificationController.read».
     */
    @Transactional
    public void read(Integer id) { var notice = owned(id); notice.setRead(true); events.publishEvent(CommunityRealtimeEvent.notifications(notice.getRecipient().getUserId())); }

    /*
     * Thao tác chính đi qua «user», «notifications.readAll», «events.publishEvent», «CommunityRealtimeEvent.notifications».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityNotificationController.readAll».
     * H07804 · community_notifications.
     */
    @Transactional
    public void readAll() { var id = user().getUserId(); notifications.readAll(id); events.publishEvent(CommunityRealtimeEvent.notifications(id)); }

    /*
     * Thao tác chính đi qua «user», «notifications.deleteRead», «events.publishEvent», «CommunityRealtimeEvent.notifications».
     * Trả về «int» với các giá trị trực tiếp như «count».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «CommunityNotificationController.deleteRead».
     * H07805 · community_notifications.
     */
    @Transactional
    public int deleteRead() { var id = user().getUserId(); var count = notifications.deleteRead(id); events.publishEvent(CommunityRealtimeEvent.notifications(id)); return count; }

    /*
     * Thao tác chính đi qua «owned», «user», «posts.findById», «notification.getPostId», «notification.getKind».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «String».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(reportOutcome) → trả về sớm», «(post.getStatus() != PostStatus.APPROVED) → dừng bằng ngoại lệ», «(!privileged && (target.getHiddenByPostAuthorAt() != null || rootComment.getHiddenByPostAuthorAt() != null)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityNotificationController.destination».
     * H07806 · posts, comments.
     */
    @Transactional(readOnly = true)
    public String destination(Integer id) {
        var notification = owned(id);
        var viewer = user();
        var post = posts.findById(notification.getPostId()).orElse(null);
        boolean reportOutcome = notification.getKind().startsWith("POST_REPORT_") || notification.getKind().startsWith("COMMENT_REPORT_");
        if (post == null) {
            if (reportOutcome) return "/community";
            throw new ResourceNotFoundException("Bài viết đã bị xóa.");
        }
        boolean owner = post.getAuthor().getUserId().equals(viewer.getUserId());
        if (!owner && post.getStatus() != PostStatus.APPROVED) {
            if (reportOutcome) return "/community";
            throw new ResourceNotFoundException("Bài viết hiện không còn công khai.");
        }
        String url = "/community?" + (owner ? "view=mine&" : "") + "notification=" + id;
        if (notification.getCommentId() != null) {
            var target = comments.findByCommentIdAndPost_PostId(notification.getCommentId(), post.getPostId())
                    .orElseThrow(() -> new ResourceNotFoundException("Bình luận này đã bị xóa."));
            if (post.getStatus() != PostStatus.APPROVED)
                throw new ResourceNotFoundException("Bình luận hiện không còn khả dụng.");
            int root = target.getParentCommentId() == null ? target.getCommentId() : target.getParentCommentId();
            var rootComment = comments.findByCommentIdAndPost_PostId(root, post.getPostId())
                    .orElseThrow(() -> new ResourceNotFoundException("Bình luận này đã bị xóa."));
            boolean privileged = owner || viewer.getRole() == UserRole.ADMIN;
            if (!privileged && (target.getHiddenByPostAuthorAt() != null || rootComment.getHiddenByPostAuthorAt() != null))
                throw new ResourceNotFoundException("Bình luận này hiện không khả dụng.");
            long before = privileged
                    ? comments.countRootsBefore(post.getPostId(), rootComment.getCreatedAt(), root)
                    : comments.countVisibleRootsBefore(post.getPostId(), rootComment.getCreatedAt(), root);
            url += "&comment=" + target.getCommentId() + "&root=" + root + "&commentPage=" + before / 20;
        }
        return url + "#post-" + post.getPostId();
    }

    /*
     * Thao tác chính đi qua «notifications.findByNotificationIdAndRecipient_UserId», «user».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «CommunityNotification».
     * Điểm gọi trong mã gồm «CommunityNotificationService.read», «CommunityNotificationService.destination».
     * H07807 · community_notifications.
     */
    private CommunityNotification owned(Integer id) {
        return notifications.findByNotificationIdAndRecipient_UserId(id, user().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông báo."));
    }
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «user.getStatus».
     * Trả về «User» với các giá trị trực tiếp như «user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityNotificationService.inbox», «CommunityNotificationService.unread», «CommunityNotificationService.readAll».
     */
    private User user() {
        var user = auth.getCurrentUser();
        if (user.getStatus() != UserStatus.ACTIVE)
            throw new AppException("Tài khoản không hoạt động.", HttpStatus.FORBIDDEN);
        return user;
    }
}
