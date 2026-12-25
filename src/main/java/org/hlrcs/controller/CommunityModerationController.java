/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cộng đồng · kiểm duyệt rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «CommunityReviewRequest.java», «ApiResponse.java», «CommunityPostResponse.java», «CommunityAutoModeration.java», «CommunityService.java», «ServiceReviewService.java».
 * Điểm đọc đầu tiên gồm «CommunityModerationController», «autoModerationSettings», «changeAutoModeration», «ModeRequest», «list», «detail», «review».
 * CommunityModerationController.java · F01354 · docs/modules/M08.md. Tra chính sách và kiểu dữ liệu từ A00068 đến A00072 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.CommunityReviewRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.CommunityPostResponse;
import org.hlrcs.dto.response.CommunityPostResponse.Detail;
import org.hlrcs.service.CommunityService;
import org.hlrcs.service.CommunityAutoModeration;
import org.hlrcs.service.CommunityAutoModeration.Mode;
import org.hlrcs.service.CommunityAutoModeration.Settings;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho cộng đồng · kiểm duyệt và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/staff/community/posts")
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
@RequiredArgsConstructor
public class CommunityModerationController {
    private final CommunityService service;
    private final CommunityAutoModeration autoModeration;

    /*
     * Xử lý GET /api/staff/community/posts/auto-moderation.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')") + @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<Settings>».
     * Thao tác chính đi qua «ApiResponse.success», «autoModeration.settings».
     * H06148 · A00068.
     */
    @GetMapping("/auto-moderation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Settings> autoModerationSettings() {
        return ApiResponse.success(autoModeration.settings());
    }

    /*
     * Xử lý PUT /api/staff/community/posts/auto-moderation.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (ModeRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')") + @PreAuthorize("hasRole('ADMIN')").
     * Trả về «ApiResponse<Settings>».
     * Thao tác chính đi qua «ApiResponse.success», «autoModeration.changeMode», «request.mode».
     * H06149 · A00069.
     */
    @PutMapping("/auto-moderation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Settings> changeAutoModeration(@Valid @RequestBody ModeRequest request) {
        return ApiResponse.success(autoModeration.changeMode(request.mode()));
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ModeRequest». */
    public record ModeRequest(@NotNull Mode mode) {}

    /*
     * Xử lý GET /api/staff/community/posts.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<List<CommunityPostResponse>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.moderationList».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · moderation».
     * H06150 · A00070.
     */
    @GetMapping
    public ApiResponse<List<CommunityPostResponse>> list() { return ApiResponse.success(service.moderationList()); }

    /*
     * Xử lý GET /api/staff/community/posts/{id}.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · detail».
     * H06151 · A00071.
     */
    @GetMapping("/{id}")
    public ApiResponse<Detail> detail(@PathVariable Integer id) { return ApiResponse.success(service.detail(id)); }

    /*
     * Xử lý POST /api/staff/community/posts/{id}/review.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (CommunityReviewRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.review».
     * Lời gọi cùng phương thức và đường dẫn gồm «community.js · review».
     * H06152 · A00072.
     */
    @PostMapping("/{id}/review")
    public ApiResponse<Detail> review(@PathVariable Integer id, @Valid @RequestBody CommunityReviewRequest request) {
        return ApiResponse.success(service.review(id, request));
    }
}
