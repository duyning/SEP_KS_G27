/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tổng hợp · bài đăng.
 * Điểm đọc đầu tiên gồm «CollectedPostDtos», «ScrapeInput», «Selection», «Post», «Feed», «ImportResult», «AuthStatus».
 * CollectedPostDtos.java · F01440 · docs/modules/M08.md.
 */
package org.hlrcs.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

/* Cung cấp «CollectedPostDtos» trong phạm vi tổng hợp · bài đăng. */
public final class CollectedPostDtos {
    /* Khởi tạo «CollectedPostDtos» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private CollectedPostDtos() {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ScrapeInput». */
    public record ScrapeInput(@NotBlank @Size(max = 512)
        @Pattern(regexp = "https://(www\\.|m\\.)?facebook\\.com/groups/[A-Za-z0-9._-]+/?(?:\\?[^#]*)?") String groupUrl) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Selection». */
    public record Selection(@NotEmpty @Size(max = 100) List<@NotNull @Positive Long> postIds) {}
    /* Biểu diễn bản ghi bài đăng được JPA ánh xạ tới bảng «posts». */
    public record Post(Long id, String author, String caption, String sourceUrl, String groupUrl,
                       List<String> images, Instant sourcePublishedAt, Instant collectedAt,
                       boolean published, Instant publishedAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Feed». */
    public record Feed(List<Post> posts, Long nextCursor) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ImportResult». */
    public record ImportResult(int imported, int skipped, List<String> warnings, boolean sessionReused) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài khoản và xác thực. */
    public record AuthStatus(String status, String message) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bài đăng. */
    public record RawPost(String id, String author, String text, String url, Instant publishedAt,
                          String caption, List<String> images) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ScrapeResult». */
    public record ScrapeResult(List<RawPost> posts, List<String> warnings, boolean sessionReused) {}
}
