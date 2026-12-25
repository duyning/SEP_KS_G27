/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «CommunityPostRequest.java», «ApiResponse.java», «CommunityPostResponse.java», «CommunityFeedService.java», «CommunityImageService.java», «CommunityService.java».
 * Điểm đọc đầu tiên gồm «CommunityController», «feed», «myFeed», «myCount», «feedPost», «myFeedPost», «published».
 * CommunityController.java · F01353 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00054 đến A00067 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityPostRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.CommunityPostResponse;
import org.hlrcs.service.CommunityService;
import org.hlrcs.service.CommunityFeedService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho cộng đồng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/community/posts")
@RequiredArgsConstructor
public class CommunityController {
    private final CommunityService service;
    private final org.hlrcs.service.CommunityImageService images;
    private final CommunityFeedService feed;

    /*
     * Xử lý GET /api/community/posts/feed.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «category» (String @RequestParam(defaultValue = …)), «q» (String @RequestParam(defaultValue = …)), «location» (String @RequestParam(defaultValue = …)), «sort» (String @RequestParam(defaultValue = …)), «cursor» (String @RequestParam(required = false)).
     * Trả về «ApiResponse<CommunityFeedService.Page>».
     * Thao tác chính đi qua «ApiResponse.success», «feed.page».
     * H06133 · A00054.
     */
    @GetMapping("/feed")
    public ApiResponse<CommunityFeedService.Page> feed(
            @RequestParam(defaultValue = "ALL") String category, @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "all") String location, @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(required = false) String cursor) {
        return ApiResponse.success(feed.page(false, category, q, location, sort, cursor));
    }

    /*
     * Xử lý GET /api/community/posts/mine/feed.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «category» (String @RequestParam(defaultValue = …)), «q» (String @RequestParam(defaultValue = …)), «location» (String @RequestParam(defaultValue = …)), «sort» (String @RequestParam(defaultValue = …)), «cursor» (String @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityFeedService.Page>».
     * Thao tác chính đi qua «ApiResponse.success», «feed.page».
     * H06134 · A00055.
     */
    @GetMapping("/mine/feed")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityFeedService.Page> myFeed(
            @RequestParam(defaultValue = "ALL") String category, @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "all") String location, @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(required = false) String cursor) {
        return ApiResponse.success(feed.page(true, category, q, location, sort, cursor));
    }

    /*
     * Xử lý GET /api/community/posts/mine/count.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<Long>».
     * Thao tác chính đi qua «ApiResponse.success», «feed.mineCount».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · mineCount».
     * H06135 · A00056.
     */
    @GetMapping("/mine/count")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Long> myCount() { return ApiResponse.success(feed.mineCount()); }

    /*
     * Xử lý GET /api/community/posts/feed/{id}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<CommunityPostResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «feed.one».
     * H06136 · A00057.
     */
    @GetMapping("/feed/{id}")
    public ApiResponse<CommunityPostResponse> feedPost(@PathVariable Integer id) {
        return ApiResponse.success(feed.one(id, false));
    }

    /*
     * Xử lý GET /api/community/posts/mine/feed/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityPostResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «feed.one».
     * H06137 · A00058.
     */
    @GetMapping("/mine/feed/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityPostResponse> myFeedPost(@PathVariable Integer id) {
        return ApiResponse.success(feed.one(id, true));
    }

    /*
     * Xử lý GET /api/community/posts.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<CommunityPostResponse>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.published».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-community.cjs · main», «community.js · published».
     * H06138 · A00059.
     */
    @GetMapping
    public ApiResponse<List<CommunityPostResponse>> published() { return ApiResponse.success(service.published()); }

    /*
     * Xử lý GET /api/community/posts/mine.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<List<CommunityPostResponse>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.mine».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · mine».
     * H06139 · A00060.
     */
    @GetMapping("/mine")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<CommunityPostResponse>> mine() { return ApiResponse.success(service.mine()); }

    /*
     * Xử lý POST /api/community/posts.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (CommunityPostRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityPostResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.submit».
     * H06140 · A00061.
     */
    @PostMapping(consumes = "application/json")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityPostResponse> submit(@Valid @RequestBody CommunityPostRequest request) {
        return ApiResponse.success("Bài viết đã gửi và đang chờ kiểm duyệt.", service.submit(request));
    }

    /*
     * Xử lý PUT /api/community/posts/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (CommunityPostRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityPostResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.resubmit».
     * H06141 · A00062.
     */
    @PutMapping(value = "/{id}", consumes = "application/json")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityPostResponse> resubmit(@PathVariable Integer id, @Valid @RequestBody CommunityPostRequest request) {
        return ApiResponse.success("Đã gửi lại bài viết để kiểm duyệt.", service.resubmit(id, request));
    }

    /*
     * Xử lý POST /api/community/posts.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «details» (CommunityPostRequest @Valid @RequestPart), «photos» (List<org.springframework.web.multipart.MultipartFile> @RequestPart(required = false)), «videos» (List<org.springframework.web.multipart.MultipartFile> @RequestPart(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityPostResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.submit».
     * H06142 · A00063.
     */
    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityPostResponse> submitWithImages(@Valid @RequestPart CommunityPostRequest details,
            @RequestPart(required = false) List<org.springframework.web.multipart.MultipartFile> photos,
            @RequestPart(required = false) List<org.springframework.web.multipart.MultipartFile> videos) {
        return ApiResponse.success("Bài viết đã gửi và đang chờ kiểm duyệt.", service.submit(details, photos, videos));
    }

    /*
     * Xử lý PUT /api/community/posts/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «details» (CommunityPostRequest @Valid @RequestPart), «photos» (List<org.springframework.web.multipart.MultipartFile> @RequestPart(required = false)), «videos» (List<org.springframework.web.multipart.MultipartFile> @RequestPart(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<CommunityPostResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.resubmit».
     * H06143 · A00064.
     */
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommunityPostResponse> resubmitWithImages(@PathVariable Integer id, @Valid @RequestPart CommunityPostRequest details,
            @RequestPart(required = false) List<org.springframework.web.multipart.MultipartFile> photos,
            @RequestPart(required = false) List<org.springframework.web.multipart.MultipartFile> videos) {
        return ApiResponse.success("Đã gửi lại bài viết để kiểm duyệt.", service.resubmit(id, details, photos, videos));
    }

    /*
     * Xử lý GET /api/community/posts/{id}/images/{imageId}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «imageId» (Integer @PathVariable).
     * Trả về «org.springframework.http.ResponseEntity<byte[]>».
     * Thao tác chính đi qua «images.image», «org.springframework.http.ResponseEntity.ok», «org.springframework.http.MediaType.parseMediaType», «file.contentType», «file.bytes».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · image».
     * H06144 · A00065.
     */
    @GetMapping("/{id}/images/{imageId}")
    public org.springframework.http.ResponseEntity<byte[]> image(@PathVariable Integer id, @PathVariable Integer imageId) {
        var file = images.image(id, imageId);
        return org.springframework.http.ResponseEntity.ok().contentType(org.springframework.http.MediaType.parseMediaType(file.contentType()))
                .header("Cache-Control", "private, no-store").header("X-Content-Type-Options", "nosniff").body(file.bytes());
    }

    /*
     * Xử lý GET /api/community/posts/{id}/videos/{videoId}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «videoId» (Integer @PathVariable).
     * Trả về «org.springframework.http.ResponseEntity<org.springframework.core.io.Resource>».
     * Thao tác chính đi qua «images.content», «org.springframework.http.ResponseEntity.ok», «org.springframework.http.MediaType.parseMediaType», «file.contentType», «file.bytes».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · video».
     * H06145 · A00066.
     */
    @GetMapping("/{id}/videos/{videoId}")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.Resource> video(@PathVariable Integer id, @PathVariable Integer videoId) {
        var file = images.content(id, videoId, org.hlrcs.entity.enums.MediaType.VIDEO);
        return org.springframework.http.ResponseEntity.ok().contentType(org.springframework.http.MediaType.parseMediaType(file.contentType()))
                .header("Cache-Control", "private, no-store").header("X-Content-Type-Options", "nosniff")
                .body(new org.springframework.core.io.ByteArrayResource(file.bytes()));
    }

    /*
     * Xử lý DELETE /api/community/posts/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.delete», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · remove».
     * H06146 · A00067.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        service.delete(id);
        return ApiResponse.success("Đã xóa bài viết.", null);
    }

    /*
     * Thao tác chính đi qua «org.springframework.http.ResponseEntity.status», «ApiResponse.builder», «java.util.Map.of».
     * Trả về «org.springframework.http.ResponseEntity<ApiResponse<java.util.Map<String, String>>>».
     */
    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public org.springframework.http.ResponseEntity<ApiResponse<java.util.Map<String, String>>> oversizedImages() {
        String message = "Tối đa 6 ảnh (5 MB/ảnh) và 1 video MP4 (50 MB), tổng tệp không quá 80 MB/bài.";
        return org.springframework.http.ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(ApiResponse.<java.util.Map<String, String>>builder().success(false).message(message)
                        .data(java.util.Map.of("images", message, "videos", message)).build());
    }
}
