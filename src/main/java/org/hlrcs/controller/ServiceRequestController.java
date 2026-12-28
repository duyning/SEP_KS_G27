/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho dịch vụ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ServiceRequestInput.java», «ApiResponse.java», «ServiceRequestService.java».
 * Điểm đọc đầu tiên gồm «ServiceRequestController», «Response», «mine», «incoming», «detail», «submit», «respond».
 * ServiceRequestController.java · F01400 · docs/modules/M12.md. Tra chính sách và kiểu dữ liệu từ A00374 đến A00378 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ServiceRequestInput;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.ServiceRequestService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/* Tiếp nhận HTTP cho dịch vụ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
@RequestMapping("/api/service-requests")
public class ServiceRequestController {
    private final ServiceRequestService service;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Response». */
    public record Response(@NotNull @Pattern(regexp = "ACCEPTED|REJECTED") String decision,
                           /* Trường «reason» · lý do có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
                           @Size(max = 2000) String reason, @NotNull @Min(0) Integer revision) {}
    /*
     * Xử lý GET /api/service-requests/mine.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<ServiceRequestService.Result>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.mine».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-requests.js · mine», «services-api.ts · myRequests».
     * H06457 · A00374.
     */
    @GetMapping("/mine") public ApiResponse<List<ServiceRequestService.Result>> mine() { return ApiResponse.success(service.mine()); }
    /*
     * Xử lý GET /api/service-requests/incoming.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<ServiceRequestService.Result>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.incoming».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-requests.js · incoming».
     * H06458 · A00375.
     */
    @GetMapping("/incoming") public ApiResponse<List<ServiceRequestService.Result>> incoming() { return ApiResponse.success(service.incoming()); }
    /*
     * Xử lý GET /api/service-requests/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ApiResponse<ServiceRequestService.Result>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «services-api.ts · requestDetail».
     * H06459 · A00376.
     */
    @GetMapping("/{id}") public ApiResponse<ServiceRequestService.Result> detail(@PathVariable Integer id) { return ApiResponse.success(service.detail(id)); }
    /*
     * Xử lý POST /api/service-requests.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (ServiceRequestInput @Valid @RequestBody).
     * Trả về «ResponseEntity<ApiResponse<ServiceRequestService.Result>>».
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.success», «service.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-requests.js · submit», «services-api.ts · submitRequest».
     * H06460 · A00377.
     */
    @PostMapping public ResponseEntity<ApiResponse<ServiceRequestService.Result>> submit(@Valid @RequestBody ServiceRequestInput input) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(service.submit(input)));
    }
    /*
     * Xử lý POST /api/service-requests/{id}/response.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «input» (Response @Valid @RequestBody).
     * Trả về «ApiResponse<ServiceRequestService.Result>».
     * Thao tác chính đi qua «ApiResponse.success», «service.respond», «input.decision», «input.reason», «input.revision».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-requests.js · respond».
     * H06461 · A00378.
     */
    @PostMapping("/{id}/response") public ApiResponse<ServiceRequestService.Result> respond(@PathVariable Integer id, @Valid @RequestBody Response input) {
        return ApiResponse.success(service.respond(id, input.decision(), input.reason(), input.revision()));
    }
}
