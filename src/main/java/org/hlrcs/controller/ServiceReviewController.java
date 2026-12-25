/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho dịch vụ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «ServiceRegistrationService.java», «ServiceReviewService.java».
 * Điểm đọc đầu tiên gồm «ServiceReviewController», «Review», «Supplement», «supplement», «list», «detail», «review».
 * ServiceReviewController.java · F01401 · docs/modules/M12.md. Tra chính sách và kiểu dữ liệu từ A00379 đến A00383 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.ServiceReviewService;
import org.hlrcs.service.ServiceRegistrationService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho dịch vụ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/staff/service-applications")
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
public class ServiceReviewController {
    private final ServiceReviewService service;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Review». */
    public record Review(@NotBlank String capabilityDecision, @NotBlank String listingDecision, @Size(max = 2000) String reason, @NotNull @PositiveOrZero Integer revision) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Supplement». */
    public record Supplement(@NotBlank @Size(min = 10, max = 2000) String reason, @NotNull @PositiveOrZero Integer revision) {}
    /*
     * Xử lý POST /api/staff/service-applications/{id}/supplement-request.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «value» (Supplement @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<ServiceReviewService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.requestSupplement», «value.reason», «value.revision».
     * H06462 · A00379.
     */
    @PostMapping("/{id}/supplement-request")
    public ApiResponse<ServiceReviewService.Detail> supplement(@PathVariable Integer id, @Valid @RequestBody Supplement value) {
        return ApiResponse.success(service.requestSupplement(id, value.reason(), value.revision()));
    }
    /*
     * Xử lý GET /api/staff/service-applications.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<List<ServiceRegistrationService.RegistrationInfo>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-review.js · list».
     * H06463 · A00380.
     */
    @GetMapping public ApiResponse<List<ServiceRegistrationService.RegistrationInfo>> list() { return ApiResponse.success(service.list()); }
    /*
     * Xử lý GET /api/staff/service-applications/{id}.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<ServiceReviewService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-review.js · detail».
     * H06464 · A00381.
     */
    @GetMapping("/{id}") public ApiResponse<ServiceReviewService.Detail> detail(@PathVariable Integer id) { return ApiResponse.success(service.detail(id)); }
    /*
     * Xử lý POST /api/staff/service-applications/{id}/review.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «value» (Review @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<ServiceReviewService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.review», «value.capabilityDecision», «value.listingDecision», «value.reason».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-review.js · review».
     * H06465 · A00382.
     */
    @PostMapping("/{id}/review")
    public ApiResponse<ServiceReviewService.Detail> review(@PathVariable Integer id, @Valid @RequestBody Review value) {
        return ApiResponse.success(service.review(id, value.capabilityDecision(), value.listingDecision(), value.reason(), value.revision()));
    }
    /*
     * Xử lý GET /api/staff/service-applications/{id}/files/{fileId}.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «fileId» (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.file», «ResponseEntity.ok», «MediaType.parseMediaType», «file.contentType», «file.bytes».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-review.js · file».
     * H06466 · A00383.
     */
    @GetMapping("/{id}/files/{fileId}")
    public ResponseEntity<byte[]> file(@PathVariable Integer id, @PathVariable Integer fileId) {
        var file = service.file(id, fileId);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store").header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment").body(file.bytes());
    }
}
