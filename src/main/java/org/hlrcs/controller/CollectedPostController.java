/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho tổng hợp · bài đăng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «CollectedPostService.java», «FacebookScraperClient.java».
 * Điểm đọc đầu tiên gồm «CollectedPostController», «publicFeed», «drafts», «scrape», «publish», «unpublish», «delete».
 * CollectedPostController.java · F01349 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00028 đến A00036 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.CollectedPostDtos.*;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CollectedPostService;
import org.hlrcs.service.FacebookScraperClient;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;

/* Tiếp nhận HTTP cho tổng hợp · bài đăng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
public class CollectedPostController {
    private final CollectedPostService posts;
    private final FacebookScraperClient scraper;

    /*
     * Xử lý GET /api/public/collected-posts.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «before» (Long @RequestParam(required = false)).
     * Trả về «ApiResponse<Feed>».
     * Thao tác chính đi qua «ApiResponse.success», «posts.feed».
     * H06104 · A00028.
     */
    @GetMapping("/api/public/collected-posts")
    public ApiResponse<Feed> publicFeed(@RequestParam(required = false) Long before) {
        return ApiResponse.success(posts.feed(true, before));
    }
    /*
     * Xử lý GET /api/staff/collected-posts.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «published» (boolean @RequestParam(defaultValue = …)), «before» (Long @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<Feed>».
     * Thao tác chính đi qua «ApiResponse.success», «posts.feed».
     * H06105 · A00029.
     */
    @GetMapping("/api/staff/collected-posts") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<Feed> drafts(@RequestParam(defaultValue = "false") boolean published,
                                   @RequestParam(required = false) Long before) {
        return ApiResponse.success(posts.feed(published, before));
    }
    /*
     * Xử lý POST /api/staff/collected-posts/scrape.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (ScrapeInput @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<ImportResult>».
     * Thao tác chính đi qua «input.groupUrl», «ApiResponse.success», «posts.store», «scraper.scrape».
     * Lời gọi cùng phương thức và đường dẫn gồm «collected-posts.js · scrape».
     * H06106 · A00030.
     */
    @PostMapping("/api/staff/collected-posts/scrape") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<ImportResult> scrape(@Valid @RequestBody ScrapeInput input) {
        String url = input.groupUrl().split("\\?", 2)[0].replaceAll("/+$", "")
                .replace("https://facebook.com/", "https://www.facebook.com/")
                .replace("https://m.facebook.com/", "https://www.facebook.com/");
        return ApiResponse.success(posts.store(url, scraper.scrape(url)));
    }
    /*
     * Xử lý POST /api/staff/collected-posts/publish.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Selection @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<Integer>».
     * Thao tác chính đi qua «ApiResponse.success», «posts.publish».
     * H06107 · A00031.
     */
    @PostMapping("/api/staff/collected-posts/publish") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<Integer> publish(@Valid @RequestBody Selection input) { return ApiResponse.success(posts.publish(input, true)); }
    /*
     * Xử lý POST /api/staff/collected-posts/unpublish.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Selection @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<Integer>».
     * Thao tác chính đi qua «ApiResponse.success», «posts.publish».
     * H06108 · A00032.
     */
    @PostMapping("/api/staff/collected-posts/unpublish") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<Integer> unpublish(@Valid @RequestBody Selection input) { return ApiResponse.success(posts.publish(input, false)); }
    /*
     * Xử lý DELETE /api/staff/collected-posts/{id}.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «posts.delete», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «collected-posts.js · remove».
     * H06109 · A00033.
     */
    @DeleteMapping("/api/staff/collected-posts/{id}") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<Void> delete(@PathVariable long id) { posts.delete(id); return ApiResponse.success(null); }
    /*
     * Xử lý GET /api/staff/collected-posts/auth/status.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<AuthStatus>».
     * Thao tác chính đi qua «ApiResponse.success», «scraper.auth».
     * H06110 · A00034.
     */
    @GetMapping("/api/staff/collected-posts/auth/status") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<AuthStatus> authStatus() { return ApiResponse.success(scraper.auth("status")); }
    /*
     * Xử lý POST /api/staff/collected-posts/auth/login.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<AuthStatus>».
     * Thao tác chính đi qua «ApiResponse.success», «scraper.auth».
     * H06111 · A00035.
     */
    @PostMapping("/api/staff/collected-posts/auth/login") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<AuthStatus> login() { return ApiResponse.success(scraper.auth("login")); }
    /*
     * Xử lý POST /api/staff/collected-posts/auth/cancel.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<AuthStatus>».
     * Thao tác chính đi qua «ApiResponse.success», «scraper.auth».
     * H06112 · A00036.
     */
    @PostMapping("/api/staff/collected-posts/auth/cancel") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<AuthStatus> cancel() { return ApiResponse.success(scraper.auth("cancel")); }

    /*
     * Thao tác chính đi qua «ApiResponse.error».
     * Trả về «ApiResponse<Void>».
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiResponse<Void> concurrentImport() {
        return ApiResponse.error("Bài viết vừa được nhập bởi lượt thu thập khác. Hãy tải lại hoặc thu thập lại.");
    }

    /*
     * Thao tác chính đi qua «ApiResponse.error».
     * Trả về «ApiResponse<Void>».
     */
    @ExceptionHandler(org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiResponse<Void> invalidCursor() {
        return ApiResponse.error("Bộ lọc hoặc con trỏ tải bài không hợp lệ.");
    }
}
