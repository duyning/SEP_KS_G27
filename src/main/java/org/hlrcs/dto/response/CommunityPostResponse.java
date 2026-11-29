package org.hlrcs.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record CommunityPostResponse(
        Integer id, Integer authorId, String type, String typeLabel, String title, String content,
        BigDecimal price, String location, String authorName, String authorPhone,
        String facebookUrl, String zaloUrl,
        String status, LocalDateTime createdAt, LocalDateTime updatedAt,
        String decisionNote, String reviewedBy, LocalDateTime reviewedAt, List<Image> images, List<Image> videos, long commentCount,
        String contentFormat, boolean reportedByMe
) {
    public CommunityPostResponse(
            Integer id, Integer authorId, String type, String typeLabel, String title, String content,
            BigDecimal price, String location, String authorName, String authorPhone,
            String facebookUrl, String zaloUrl,
            String status, LocalDateTime createdAt, LocalDateTime updatedAt,
            String decisionNote, String reviewedBy, LocalDateTime reviewedAt, List<Image> images, List<Image> videos, long commentCount,
            String contentFormat) {
        this(id, authorId, type, typeLabel, title, content, price, location, authorName, authorPhone,
                facebookUrl, zaloUrl, status, createdAt, updatedAt, decisionNote, reviewedBy, reviewedAt,
                images, videos, commentCount, contentFormat, false);
    }
    public record Image(Integer id, String fileName) {}
    public record Activity(Integer id, String action, String note, String staffName, LocalDateTime createdAt) {}
    public record ScanFinding(String code, Integer mediaId, String fileName, Integer timestampSeconds) {}
    public record Scan(String state, List<ScanFinding> findings, LocalDateTime finishedAt) {}
    public record Detail(CommunityPostResponse post, String accountName, List<Activity> history, int revision, Scan scan) {}
}
