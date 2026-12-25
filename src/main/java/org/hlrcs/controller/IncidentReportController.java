/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho sự cố · báo cáo rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «MediaType.java», «IncidentReportService.java».
 * Điểm đọc đầu tiên gồm «IncidentReportController», «CreateIncidentRequest», «LandlordUpdateRequest», «TenantActionRequest», «eligibleRooms», «myReports», «hostDashboard».
 * IncidentReportController.java · F01376 · docs/modules/M13.md. Tra chính sách và kiểu dữ liệu từ A00205 đến A00215 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.IncidentReportService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;

/* Tiếp nhận HTTP cho sự cố · báo cáo và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
public class IncidentReportController {

    private final IncidentReportService incidents;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý sự cố. */
    public record CreateIncidentRequest(
            Integer propertyId,
            Integer roomId,
            String category,
            String title,
            String description,
            String priority,
            String visibility
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ. */
    public record LandlordUpdateRequest(
            String status,
            String note,
            Instant estimatedCompletionAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người thuê. */
    public record TenantActionRequest(
            String action,
            String note
    ) {}

    /*
     * Xử lý GET /api/incidents/eligible-rooms.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<IncidentReportService.EligibleRoomView>>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.getEligibleRoomsForTenant».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · eligibleRooms».
     * H06278 · A00205.
     */
    @GetMapping("/eligible-rooms")
    public ApiResponse<List<IncidentReportService.EligibleRoomView>> eligibleRooms() {
        return ApiResponse.success(incidents.getEligibleRoomsForTenant());
    }

    /*
     * Xử lý GET /api/incidents/my.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<IncidentReportService.ReportSummaryView>>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.listMyTenantReports».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · myReports».
     * H06279 · A00206.
     */
    @GetMapping("/my")
    public ApiResponse<List<IncidentReportService.ReportSummaryView>> myReports() {
        return ApiResponse.success(incidents.listMyTenantReports());
    }

    /*
     * Xử lý GET /api/incidents/host.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam(required = false)), «status» · trạng thái (String @RequestParam(required = false)), «category» (String @RequestParam(required = false)), «priority» (String @RequestParam(required = false)), «q» (String @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<IncidentReportService.LandlordDashboardView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.getLandlordDashboard».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · hostDashboard».
     * H06280 · A00207.
     */
    @GetMapping("/host")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<IncidentReportService.LandlordDashboardView> hostDashboard(
            @RequestParam(required = false) Integer propertyId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.success(incidents.getLandlordDashboard(propertyId, status, category, priority, q, page, size));
    }

    /*
     * Xử lý POST /api/incidents.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (CreateIncidentRequest @RequestBody).
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.createReport», «body.propertyId», «body.roomId», «body.category».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · create».
     * H06281 · A00208.
     */
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> createJson(@RequestBody CreateIncidentRequest body) {
        return ApiResponse.success("Đã gửi báo cáo sự cố thành công.", incidents.createReport(
                body.propertyId(), body.roomId(), body.category(), body.title(),
                body.description(), body.priority(), body.visibility(), List.of()));
    }

    /*
     * Xử lý POST /api/incidents.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «details» (CreateIncidentRequest @RequestPart(…)), «photos» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.createReport», «details.propertyId», «details.roomId», «details.category».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · create».
     * H06282 · A00209.
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> createMultipart(
            @RequestPart("details") CreateIncidentRequest details,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return ApiResponse.success("Đã gửi báo cáo sự cố thành công.", incidents.createReport(
                details.propertyId(), details.roomId(), details.category(), details.title(),
                details.description(), details.priority(), details.visibility(),
                photos == null ? List.of() : photos));
    }

    /*
     * Xử lý GET /api/incidents/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.getDetail».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · detail».
     * H06283 · A00210.
     */
    @GetMapping("/{id}")
    public ApiResponse<IncidentReportService.ReportDetailView> detail(@PathVariable Long id) {
        return ApiResponse.success(incidents.getDetail(id));
    }

    /*
     * Xử lý PATCH /api/incidents/{id}/host-update.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «body» · nội dung gửi (LandlordUpdateRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.updateByLandlord», «body.status», «body.note», «body.estimatedCompletionAt».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · hostUpdate».
     * H06284 · A00211.
     */
    @PatchMapping(value = "/{id}/host-update", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<IncidentReportService.ReportDetailView> hostUpdateJson(
            @PathVariable Long id,
            @RequestBody LandlordUpdateRequest body) {
        return ApiResponse.success("Đã cập nhật tiến độ xử lý sự cố.", incidents.updateByLandlord(
                id, body.status(), body.note(), body.estimatedCompletionAt(), List.of()));
    }

    /*
     * Xử lý PATCH /api/incidents/{id}/host-update.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «details» (LandlordUpdateRequest @RequestPart(…)), «photos» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.updateByLandlord», «details.status», «details.note», «details.estimatedCompletionAt».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · hostUpdate».
     * H06285 · A00212.
     */
    @PatchMapping(value = "/{id}/host-update", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<IncidentReportService.ReportDetailView> hostUpdateMultipart(
            @PathVariable Long id,
            @RequestPart("details") LandlordUpdateRequest details,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return ApiResponse.success("Đã cập nhật tiến độ xử lý sự cố.", incidents.updateByLandlord(
                id, details.status(), details.note(), details.estimatedCompletionAt(),
                photos == null ? List.of() : photos));
    }

    /*
     * Xử lý POST /api/incidents/{id}/tenant-action.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «body» · nội dung gửi (TenantActionRequest @RequestBody).
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.tenantAction», «body.action», «body.note».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · tenantAction».
     * H06286 · A00213.
     */
    @PostMapping(value = "/{id}/tenant-action", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> tenantActionJson(
            @PathVariable Long id,
            @RequestBody TenantActionRequest body) {
        return ApiResponse.success("Đã cập nhật báo cáo sự cố.", incidents.tenantAction(
                id, body.action(), body.note(), List.of()));
    }

    /*
     * Xử lý POST /api/incidents/{id}/tenant-action.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «details» (TenantActionRequest @RequestPart(…)), «photos» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Trả về «ApiResponse<IncidentReportService.ReportDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «incidents.tenantAction», «details.action», «details.note».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · tenantAction».
     * H06287 · A00214.
     */
    @PostMapping(value = "/{id}/tenant-action", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> tenantActionMultipart(
            @PathVariable Long id,
            @RequestPart("details") TenantActionRequest details,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return ApiResponse.success("Đã cập nhật báo cáo sự cố.", incidents.tenantAction(
                id, details.action(), details.note(), photos == null ? List.of() : photos));
    }

    /*
     * Xử lý GET /api/incidents/{id}/attachments/{attachmentId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «attachmentId» (Long @PathVariable).
     * Trả về «ResponseEntity<Resource>».
     * Thao tác chính đi qua «incidents.downloadAttachment», «ResponseEntity.ok», «MediaType.parseMediaType», «file.contentType», «ContentDisposition.inline».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · attachment».
     * H06288 · A00215.
     */
    @GetMapping("/{id}/attachments/{attachmentId}")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long id,
            @PathVariable Long attachmentId) {
        var file = incidents.downloadAttachment(id, attachmentId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header("Cache-Control", "private, no-store")
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Disposition", ContentDisposition.inline()
                        .filename(file.fileName(), StandardCharsets.UTF_8).build().toString())
                .body(new ByteArrayResource(file.bytes()));
    }
}
