package org.hlrcs.service;

import org.hlrcs.entity.Comment;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.User;

public record CommunityNotificationEvent(User recipient, Post post, Integer commentId,
                                         String actor, String kind, String reason, String key) {
    static CommunityNotificationEvent reviewed(Post post) {
        return new CommunityNotificationEvent(post.getAuthor(), post, null, null, post.getStatus().name(),
                post.getReviewNote(), "review:" + post.getPostId() + ":" + post.revision() + ":" + post.getStatus());
    }
    static CommunityNotificationEvent hidden(Post post, String reason) {
        return new CommunityNotificationEvent(post.getAuthor(), post, null, null, "HIDDEN", reason,
                "hidden:" + post.getPostId() + ":" + post.revision());
    }
    static CommunityNotificationEvent commented(Comment comment, User recipient, boolean reply) {
        return new CommunityNotificationEvent(recipient, comment.getPost(), comment.getCommentId(),
                comment.getAuthor().getFullName(), reply ? "REPLY" : "COMMENT", null, "comment:" + comment.getCommentId());
    }
    static CommunityNotificationEvent commentHidden(Comment comment, String reason) {
        return new CommunityNotificationEvent(comment.getAuthor(), comment.getPost(), comment.getCommentId(),
                null, "COMMENT_HIDDEN", reason, "comment-hidden:" + comment.getCommentId());
    }
    static CommunityNotificationEvent postReportResolved(Post post, User reporter, Integer reportId, boolean hidden, String reason) {
        return new CommunityNotificationEvent(reporter, post, null, null,
                hidden ? "POST_REPORT_RESOLVED" : "POST_REPORT_DISMISSED", reason, "post-report:" + reportId);
    }
    static CommunityNotificationEvent commentReportResolved(Post post, Integer commentId, User reporter, Integer reportId, boolean hidden, String reason) {
        return new CommunityNotificationEvent(reporter, post, commentId, null,
                hidden ? "COMMENT_REPORT_RESOLVED" : "COMMENT_REPORT_DISMISSED", reason, "comment-report:" + reportId);
    }
}
