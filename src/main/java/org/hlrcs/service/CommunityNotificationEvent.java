/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · thông báo.
 * Phụ thuộc nội bộ gồm «Comment.java», «Post.java», «User.java».
 * Được tham chiếu từ «CommunityNotificationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityNotificationEvent», «reviewed», «hidden», «commented», «commentHidden», «postReportResolved», «commentReportResolved».
 * CommunityNotificationEvent.java · F01744 · docs/modules/M10.md.
 */
package org.hlrcs.service;

import org.hlrcs.entity.Comment;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.User;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · thông báo. */
public record CommunityNotificationEvent(User recipient, Post post, Integer commentId,
                                         String actor, String kind, String reason, String key) {
    /*
     * Thao tác chính đi qua «post.getAuthor», «post.getStatus», «post.getReviewNote», «post.getPostId», «post.revision».
     * Đầu vào gồm «post» (Post).
     * Trả về «CommunityNotificationEvent».
     */
    static CommunityNotificationEvent reviewed(Post post) {
        return new CommunityNotificationEvent(post.getAuthor(), post, null, null, post.getStatus().name(),
                post.getReviewNote(), "review:" + post.getPostId() + ":" + post.revision() + ":" + post.getStatus());
    }
    /*
     * Thao tác chính đi qua «post.getAuthor», «post.getPostId», «post.revision».
     * Đầu vào gồm «post» (Post), «reason» · lý do (String).
     * Trả về «CommunityNotificationEvent».
     */
    static CommunityNotificationEvent hidden(Post post, String reason) {
        return new CommunityNotificationEvent(post.getAuthor(), post, null, null, "HIDDEN", reason,
                "hidden:" + post.getPostId() + ":" + post.revision());
    }
    /*
     * Thao tác chính đi qua «comment.getPost», «comment.getCommentId», «comment.getAuthor».
     * Đầu vào gồm «comment» (Comment), «recipient» (User), «reply» (boolean).
     * Trả về «CommunityNotificationEvent».
     */
    static CommunityNotificationEvent commented(Comment comment, User recipient, boolean reply) {
        return new CommunityNotificationEvent(recipient, comment.getPost(), comment.getCommentId(),
                comment.getAuthor().getFullName(), reply ? "REPLY" : "COMMENT", null, "comment:" + comment.getCommentId());
    }
    /*
     * Thao tác chính đi qua «comment.getAuthor», «comment.getPost», «comment.getCommentId».
     * Đầu vào gồm «comment» (Comment), «reason» · lý do (String).
     * Trả về «CommunityNotificationEvent».
     */
    static CommunityNotificationEvent commentHidden(Comment comment, String reason) {
        return new CommunityNotificationEvent(comment.getAuthor(), comment.getPost(), comment.getCommentId(),
                null, "COMMENT_HIDDEN", reason, "comment-hidden:" + comment.getCommentId());
    }
    /*
     * Xử lý «postReportResolved» trong phạm vi bài đăng · báo cáo.
     * Đầu vào gồm «post» (Post), «reporter» (User), «reportId» (Integer), «hidden» (boolean), «reason» · lý do (String).
     * Trả về «CommunityNotificationEvent».
     */
    static CommunityNotificationEvent postReportResolved(Post post, User reporter, Integer reportId, boolean hidden, String reason) {
        return new CommunityNotificationEvent(reporter, post, null, null,
                hidden ? "POST_REPORT_RESOLVED" : "POST_REPORT_DISMISSED", reason, "post-report:" + reportId);
    }
    /*
     * Xử lý «commentReportResolved» trong phạm vi bình luận · báo cáo.
     * Đầu vào gồm «post» (Post), «commentId» (Integer), «reporter» (User), «reportId» (Integer), «hidden» (boolean), «reason» · lý do (String).
     * Trả về «CommunityNotificationEvent».
     */
    static CommunityNotificationEvent commentReportResolved(Post post, Integer commentId, User reporter, Integer reportId, boolean hidden, String reason) {
        return new CommunityNotificationEvent(reporter, post, commentId, null,
                hidden ? "COMMENT_REPORT_RESOLVED" : "COMMENT_REPORT_DISMISSED", reason, "comment-report:" + reportId);
    }
}
