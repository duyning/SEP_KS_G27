/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «Post.java», «PostStatus.java», «UserRole.java».
 * Được tham chiếu từ «CommunityRealtimeTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityRealtimeEvent», «post», «comments», «notifications», «reports», «visibleTo».
 * CommunityRealtimeEvent.java · F01747 · docs/modules/M10.md.
 */
package org.hlrcs.service;

import org.hlrcs.entity.Post;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.entity.enums.UserRole;

// Invalidation only: never carry content, contact details, reports or evidence.
/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · cập nhật thời gian thực. */
public record CommunityRealtimeEvent(String type, Integer postId, Integer recipientId,
                                     boolean publicAudience, boolean staff, boolean admin) {
    /*
     * Thao tác chính đi qua «post.getPostId», «post.getAuthor», «post.getStatus».
     * Đầu vào gồm «post» (Post), «previouslyPublic» (boolean).
     * Trả về «CommunityRealtimeEvent».
     */
    public static CommunityRealtimeEvent post(Post post, boolean previouslyPublic) {
        return new CommunityRealtimeEvent("posts", post.getPostId(), post.getAuthor().getUserId(),
                previouslyPublic || post.getStatus() == PostStatus.APPROVED, true, true);
    }
    /*
     * Xử lý «comments» trong phạm vi cộng đồng · cập nhật thời gian thực.
     * Đầu vào gồm «postId» (Integer).
     * Trả về «CommunityRealtimeEvent».
     */
    public static CommunityRealtimeEvent comments(Integer postId) {
        return new CommunityRealtimeEvent("comments", postId, null, true, true, true);
    }
    /*
     * Xử lý «notifications» trong phạm vi thông báo.
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «CommunityRealtimeEvent».
     * Điểm gọi trong mã gồm «CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs», «CommunityRealtimeTests.privateAudienceDoesNotIncludeUnrelatedMembersOrStaff».
     */
    public static CommunityRealtimeEvent notifications(Integer userId) {
        return new CommunityRealtimeEvent("notifications", null, userId, false, false, false);
    }
    /*
     * Xử lý «reports» trong phạm vi báo cáo.
     * Đầu vào gồm «postId» (Integer).
     * Trả về «CommunityRealtimeEvent».
     * Điểm gọi trong mã gồm «CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs», «CommunityRealtimeTests.privateAudienceDoesNotIncludeUnrelatedMembersOrStaff».
     */
    public static CommunityRealtimeEvent reports(Integer postId) {
        return new CommunityRealtimeEvent("reports", postId, null, false, false, true);
    }
    /*
     * Thao tác chính đi qua «recipientId.equals».
     * Đầu vào gồm «userId» · tài khoản (Integer), «role» (UserRole).
     * Trả về «boolean».
     */
    public boolean visibleTo(Integer userId, UserRole role) {
        return publicAudience || recipientId != null && recipientId.equals(userId)
                || staff && role == UserRole.STAFF || admin && role == UserRole.ADMIN;
    }
}
