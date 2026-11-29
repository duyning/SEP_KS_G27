package org.hlrcs.service;

import org.hlrcs.dto.response.CommunityPostResponse;
import java.util.List;

/** Private textual evidence; never keep dead public media links in archived cards. */
final class CommunityReportSnapshot {
    private static final tools.jackson.databind.ObjectMapper JSON = new tools.jackson.databind.ObjectMapper();
    static String capture(CommunityPostResponse post) {
        if (post == null) return null;
        return JSON.writeValueAsString(new CommunityPostResponse(post.id(), post.authorId(), post.type(), post.typeLabel(),
            post.title(), post.content(), post.price(), post.location(), post.authorName(), post.authorPhone(), post.facebookUrl(), post.zaloUrl(),
            post.status(), post.createdAt(), post.updatedAt(), post.decisionNote(), post.reviewedBy(), post.reviewedAt(), List.of(), List.of(),
            post.commentCount(), post.contentFormat()));
    }
    static CommunityPostResponse read(String value) {
        if (value == null || value.isBlank()) return null;
        try {return JSON.readValue(value, CommunityPostResponse.class);}
        catch (RuntimeException invalid) {return null;}
    }
}
