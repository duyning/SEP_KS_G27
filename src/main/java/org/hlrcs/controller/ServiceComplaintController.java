/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho dịch vụ · khiếu nại rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «ServiceComplaintService.java».
 * Điểm đọc đầu tiên gồm «ServiceComplaintController», «Input», «Explanation», «Decision», «mine», «incoming», «list».
 * ServiceComplaintController.java · F01397 · docs/modules/M12.md. Tra chính sách và kiểu dữ liệu từ A00350 đến A00358 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.ServiceComplaintService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

/* Tiếp nhận HTTP cho dịch vụ · khiếu nại và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor @PreAuthorize("isAuthenticated()")
public class ServiceComplaintController {
    private final ServiceComplaintService service;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Input». */
    public record Input(@NotNull @Min(1) Integer serviceId, @NotBlank @Size(min = 10, max = 3000) String content) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Explanation». */
    public record Explanation(@NotNull @Min(0) Integer revision, @NotBlank @Size(min = 10, max = 3000) String content) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Decision». */
    public record Decision(@NotNull @Min(0) Integer revision, @NotNull @Pattern(regexp = "REQUEST_EXPLANATION|DISMISS|REMOVE") String action,
                           /* Trường «content» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                           @NotBlank @Size(min = 10, max = 3000) String content) {}
    /*
     * Xử lý GET /api/service-complaints/mine.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «services-api.ts · myComplaints».
     * H06432 · A00350.
     */
    @GetMapping("/api/service-complaints/mine") public ApiResponse<?> mine() { return ApiResponse.success(service.list("mine")); }
    /*
     * Xử lý GET /api/service-complaints/incoming.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * H06433 · A00351.
     */
    @GetMapping("/api/service-complaints/incoming") public ApiResponse<?> incoming() { return ApiResponse.success(service.list("incoming")); }
    /*
     * Xử lý GET /api/staff/service-complaints.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * H06434 · A00352.
     */
    @GetMapping("/api/staff/service-complaints") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<?> list() { return ApiResponse.success(service.list("staff")); }
    /*
     * Xử lý GET /api/service-complaints/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «services-api.ts · complaintDetail».
     * H06435 · A00353.
     */
    @GetMapping("/api/service-complaints/{id}") public ApiResponse<?> detail(@PathVariable Integer id) { return ApiResponse.success(service.detail(id)); }
    /*
     * Xử lý POST /api/service-complaints.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (Input @Valid @RequestPart(…)), «images» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.success», «service.submit», «input.serviceId», «input.content».
     * H06436 · A00354.
     */
    @PostMapping(value = "/api/service-complaints", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> submit(@Valid @RequestPart("details") Input input, @RequestPart(value = "image", required = false) List<MultipartFile> images) throws IOException {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(service.submit(input.serviceId(), input.content(), images)));
    }
    /*
     * Xử lý POST /api/service-complaints/{id}/explanation.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «input» (Explanation @Valid @RequestPart(…)), «images» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.explain», «input.revision», «input.content».
     * H06437 · A00355.
     */
    @PostMapping(value = "/api/service-complaints/{id}/explanation", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<?> explain(@PathVariable Integer id, @Valid @RequestPart("details") Explanation input,
            @RequestPart(value = "image", required = false) List<MultipartFile> images) throws IOException {
        return ApiResponse.success(service.explain(id, input.revision(), input.content(), images));
    }
    /*
     * Xử lý POST /api/staff/service-complaints/{id}/review.
     * Quy tắc HTTP theo SecurityConfig — STAFF, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «input» (Decision @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.review», «input.revision», «input.action», «input.content».
     * H06438 · A00356.
     */
    @PostMapping("/api/staff/service-complaints/{id}/review") @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ApiResponse<?> review(@PathVariable Integer id, @Valid @RequestBody Decision input) {
        return ApiResponse.success(service.review(id, input.revision(), input.action(), input.content()));
    }
    /*
     * Xử lý GET /api/service-complaints/{id}/images/{index}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «index» (int @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «ServiceRatingController.imageResponse», «service.image».
     * H06439 · A00357.
     */
    @GetMapping("/api/service-complaints/{id}/images/{index}") public ResponseEntity<byte[]> image(@PathVariable Integer id, @PathVariable int index) {
        return ServiceRatingController.imageResponse(service.image(id, null, index));
    }
    /*
     * Xử lý GET /api/service-complaints/{id}/events/{eventId}/images/{index}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «eventId» (Integer @PathVariable), «index» (int @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «ServiceRatingController.imageResponse», «service.image».
     * H06440 · A00358.
     */
    @GetMapping("/api/service-complaints/{id}/events/{eventId}/images/{index}")
    public ResponseEntity<byte[]> eventImage(@PathVariable Integer id, @PathVariable Integer eventId, @PathVariable int index) {
        return ServiceRatingController.imageResponse(service.image(id, eventId, index));
    }
}
