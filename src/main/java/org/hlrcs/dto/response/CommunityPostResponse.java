/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng · bài đăng.
 * Bổ sung thông tin phân cấp quảng cáo công khai (isSponsored + advertisement: priority, displayStyle, badgeLabel)
 * đồng bộ hoàn toàn với API Dịch vụ (tuyệt đối không lộ thông tin thanh toán hay giao dịch riêng tư).
 * CommunityPostResponse.java · F01483 · docs/modules/M08.md.
 */
package org.hlrcs.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.hlrcs.service.ServiceAdTierPolicy;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · bài đăng. */
public record CommunityPostResponse(
        Integer id, Integer authorId, String type, String typeLabel, String title, String content,
        BigDecimal price, String location, String authorName, String authorPhone,
        String facebookUrl, String zaloUrl,
        String status, LocalDateTime createdAt, LocalDateTime updatedAt,
        String decisionNote, String reviewedBy, LocalDateTime reviewedAt, List<Image> images, List<Image> videos, long commentCount,
        String contentFormat, boolean reportedByMe,
        boolean sponsored,
        @JsonProperty("isSponsored") boolean isSponsored,
        Long adCampaignId,
        String adLabel,
        AdvertisementBadgeView advertisement
) {
    /** Metadata quảng cáo công khai gắn trên thẻ bài viết cộng đồng (đồng bộ với Dịch vụ). */
    public record AdvertisementBadgeView(
            Long campaignId,
            String packageName,
            String tier,
            int priority,
            String displayStyle,
            String badgeLabel,
            boolean isHero
    ) {
        public AdvertisementBadgeView(Long campaignId, String packageName, int priority,
                                      String displayStyle, String badgeLabel) {
            this(campaignId, packageName,
                    "GOLD".equalsIgnoreCase(displayStyle) ? "PREMIUM"
                            : "PURPLE".equalsIgnoreCase(displayStyle) ? "FEATURED"
                            : "TEAL".equalsIgnoreCase(displayStyle) ? "BASIC" : "NORMAL",
                    priority, displayStyle, badgeLabel, false);
        }
    }

    public CommunityPostResponse(
            Integer id, Integer authorId, String type, String typeLabel, String title, String content,
            BigDecimal price, String location, String authorName, String authorPhone,
            String facebookUrl, String zaloUrl,
            String status, LocalDateTime createdAt, LocalDateTime updatedAt,
            String decisionNote, String reviewedBy, LocalDateTime reviewedAt, List<Image> images, List<Image> videos, long commentCount,
            String contentFormat, boolean reportedByMe) {
        this(id, authorId, type, typeLabel, title, content, price, location, authorName, authorPhone,
                facebookUrl, zaloUrl, status, createdAt, updatedAt, decisionNote, reviewedBy, reviewedAt,
                images, videos, commentCount, contentFormat, reportedByMe, false, false, null, null, null);
    }

    public CommunityPostResponse(
            Integer id, Integer authorId, String type, String typeLabel, String title, String content,
            BigDecimal price, String location, String authorName, String authorPhone,
            String facebookUrl, String zaloUrl,
            String status, LocalDateTime createdAt, LocalDateTime updatedAt,
            String decisionNote, String reviewedBy, LocalDateTime reviewedAt, List<Image> images, List<Image> videos, long commentCount,
            String contentFormat) {
        this(id, authorId, type, typeLabel, title, content, price, location, authorName, authorPhone,
                facebookUrl, zaloUrl, status, createdAt, updatedAt, decisionNote, reviewedBy, reviewedAt,
                images, videos, commentCount, contentFormat, false, false, false, null, null, null);
    }

    public CommunityPostResponse withSponsored(Long campaignId, String label) {
        return new CommunityPostResponse(id, authorId, type, typeLabel, title, content, price, location,
                authorName, authorPhone, facebookUrl, zaloUrl, status, createdAt, updatedAt, decisionNote,
                reviewedBy, reviewedAt, images, videos, commentCount, contentFormat, reportedByMe,
                true, true, campaignId, label, null);
    }

    /** Gắn đầy đủ metadata cấp độ gói quảng cáo (GOLD / PURPLE / TEAL) cho bài viết cộng đồng. */
    public CommunityPostResponse withAdvertisement(ServiceAdTierPolicy.ResolvedTier tier) {
        return withAdvertisement(tier, false);
    }

    /** Gắn metadata cấp độ gói quảng cáo kèm cờ isHero (chỉ true cho tối đa 1 bài Cao cấp ở trang 1). */
    public CommunityPostResponse withAdvertisement(ServiceAdTierPolicy.ResolvedTier tier, boolean isHero) {
        if (tier == null || tier.priority() <= 0) return this;
        boolean effectiveHero = isHero && tier.isPremium();
        var badge = new AdvertisementBadgeView(
                tier.campaignId(),
                tier.packageName(),
                tier.tier(),
                tier.priority(),
                tier.displayStyle().name(),
                tier.badgeLabel(),
                effectiveHero
        );
        return new CommunityPostResponse(id, authorId, type, typeLabel, title, content, price, location,
                authorName, authorPhone, facebookUrl, zaloUrl, status, createdAt, updatedAt, decisionNote,
                reviewedBy, reviewedAt, images, videos, commentCount, contentFormat, reportedByMe,
                true, true, tier.campaignId(), tier.badgeLabel(), badge);
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Image». */
    public record Image(Integer id, String fileName) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Activity». */
    public record Activity(Integer id, String action, String note, String staffName, LocalDateTime createdAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý quét tài liệu. */
    public record ScanFinding(String code, Integer mediaId, String fileName, Integer timestampSeconds) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý quét tài liệu. */
    public record Scan(String state, List<ScanFinding> findings, LocalDateTime finishedAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(CommunityPostResponse post, String accountName, List<Activity> history, int revision, Scan scan) {}
}
