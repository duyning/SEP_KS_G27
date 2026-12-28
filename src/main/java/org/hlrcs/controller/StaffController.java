/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho vận hành rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «StaffService.java».
 * Điểm đọc đầu tiên gồm «StaffController», «dashboard», «verifications», «detail», «file», «Review», «review».
 * StaffController.java · F01402 · docs/modules/M04.md. Tra chính sách và kiểu dữ liệu từ A00384 đến A00388 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.StaffResponse.*;
import org.hlrcs.service.PropertyReportService;
import org.hlrcs.service.StaffService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/* Tiếp nhận HTTP cho vận hành và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
public class StaffController {
    private final StaffService service;
    private final PropertyReportService propertyReports;
    /*
     * Xử lý GET /api/staff/dashboard.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<Dashboard>».
     * Thao tác chính đi qua «ApiResponse.success», «service.dashboard».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-global-loading.cjs · stubCommonApis», «check-onboarding-and-rebrand.cjs · stubCommonApis», «staff.js · dashboard».
     * H06467 · A00384.
     */
    @GetMapping("/dashboard") public ApiResponse<Dashboard> dashboard() { return ApiResponse.success(service.dashboard()); }
    /*
     * Xử lý GET /api/staff/verifications.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<List<Verification>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.verifications».
     * Lời gọi cùng phương thức và đường dẫn gồm «staff.js · verifications».
     * H06468 · A00385.
     */
    @GetMapping("/verifications") public ApiResponse<List<Verification>> verifications() { return ApiResponse.success(service.verifications()); }
    /*
     * Xử lý GET /api/staff/verifications/{id}.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «staff.js · detail».
     * H06469 · A00386.
     */
    @GetMapping("/verifications/{id}") public ApiResponse<Detail> detail(@PathVariable Integer id) { return ApiResponse.success(service.detail(id)); }
    /*
     * Xử lý GET /api/staff/verifications/{id}/files/{fileId}.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «fileId» (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.file», «ResponseEntity.ok», «MediaType.parseMediaType», «file.contentType», «file.bytes».
     * Lời gọi cùng phương thức và đường dẫn gồm «staff.js · file».
     * H06470 · A00387.
     */
    @GetMapping("/verifications/{id}/files/{fileId}")
    public ResponseEntity<byte[]> file(@PathVariable Integer id, @PathVariable Integer fileId) {
        var file = service.file(id, fileId);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store").header("X-Content-Type-Options", "nosniff").body(file.bytes());
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Review». */
    public record Review(@NotBlank String decision, @Size(max = 2000) String note, @Size(max=18) List<String> requestedFields, @Size(max=18) Map<String, @Size(max = 500) String> fieldNotes, @NotNull @PositiveOrZero Long assignmentVersion) {}
    /*
     * Xử lý POST /api/staff/verifications/{id}/review.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «review» (Review @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')") + @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')").
     * Trả về «ApiResponse<Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.review», «review.decision», «review.note», «review.requestedFields».
     * Lời gọi cùng phương thức và đường dẫn gồm «staff.js · review».
     * H06471 · A00388.
     */
    @PostMapping("/verifications/{id}/review")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ApiResponse<Detail> review(@PathVariable Integer id, @Valid @RequestBody Review review) { return ApiResponse.success(service.review(id, review.decision(), review.note(),review.requestedFields(),review.fieldNotes(),review.assignmentVersion())); }

    /* Payload xử lý và phản hồi báo cáo thông tin nhà trọ từ Staff/Admin. */
    public record ResolvePropertyReportRequest(
            @NotBlank String decision,
            @NotBlank @Size(max = 1000) String resolutionNote,
            boolean notifyHost
    ) {}

    /*
     * Xử lý GET /api/staff/property-reports/{reportId}.
     * Quyền: STAFF hoặc ADMIN. Trả về chi tiết báo cáo thông tin nhà trọ để kiểm duyệt.
     */
    @GetMapping("/property-reports/{reportId}")
    public ApiResponse<PropertyReportService.PropertyReportDetail> propertyReportDetail(@PathVariable Integer reportId) {
        return ApiResponse.success(propertyReports.detail(reportId));
    }

    /*
     * Xử lý POST /api/staff/property-reports/{reportId}/resolve.
     * Quyền: STAFF hoặc ADMIN. Cập nhật kết quả xử lý (RESOLVED / DISMISSED), ghi nhật ký
     * và gửi thông báo phản hồi về cho người gửi báo cáo (cùng tùy chọn nhắc Chủ trọ).
     */
    @PostMapping("/property-reports/{reportId}/resolve")
    public ApiResponse<PropertyReportService.PropertyReportDetail> resolvePropertyReport(
            @PathVariable Integer reportId,
            @Valid @RequestBody ResolvePropertyReportRequest request) {
        return ApiResponse.success(
                "Đã cập nhật kết quả xử lý báo cáo nhà trọ.",
                propertyReports.resolve(reportId, request.decision(), request.resolutionNote(), request.notifyHost())
        );
    }
}
