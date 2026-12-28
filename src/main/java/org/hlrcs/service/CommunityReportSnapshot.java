/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · báo cáo.
 * Phụ thuộc nội bộ gồm «CommunityPostResponse.java».
 * Điểm đọc đầu tiên gồm «CommunityReportSnapshot», «capture», «read».
 * CommunityReportSnapshot.java · F01753 · docs/modules/M08.md.
 */
package org.hlrcs.service;

import org.hlrcs.dto.response.CommunityPostResponse;
import java.util.List;

/* Cung cấp «CommunityReportSnapshot» trong phạm vi cộng đồng · báo cáo. */
/** Private textual evidence; never keep dead public media links in archived cards. */
final class CommunityReportSnapshot {
    private static final tools.jackson.databind.ObjectMapper JSON = new tools.jackson.databind.ObjectMapper();
    /*
     * Thao tác chính đi qua «JSON.writeValueAsString», «post.id», «post.authorId», «post.type», «post.typeLabel».
     * Đầu vào gồm «post» (CommunityPostResponse).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(post == null) → trả về sớm».
     */
    static String capture(CommunityPostResponse post) {
        if (post == null) return null;
        return JSON.writeValueAsString(new CommunityPostResponse(post.id(), post.authorId(), post.type(), post.typeLabel(),
            post.title(), post.content(), post.price(), post.location(), post.authorName(), post.authorPhone(), post.facebookUrl(), post.zaloUrl(),
            post.status(), post.createdAt(), post.updatedAt(), post.decisionNote(), post.reviewedBy(), post.reviewedAt(), List.of(), List.of(),
            post.commentCount(), post.contentFormat()));
    }
    /*
     * Thao tác chính đi qua «value.isBlank», «JSON.readValue».
     * Đầu vào gồm «value» (String).
     * Trả về «CommunityPostResponse» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank()) → trả về sớm».
     */
    static CommunityPostResponse read(String value) {
        if (value == null || value.isBlank()) return null;
        try {return JSON.readValue(value, CommunityPostResponse.class);}
        catch (RuntimeException invalid) {return null;}
    }
}
