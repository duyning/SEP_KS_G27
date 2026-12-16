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

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
public class IncidentReportController {

    private final IncidentReportService incidents;

    public record CreateIncidentRequest(
            Integer propertyId,
            Integer roomId,
            String category,
            String title,
            String description,
            String priority,
            String visibility
    ) {}

    public record LandlordUpdateRequest(
            String status,
            String note,
            Instant estimatedCompletionAt
    ) {}

    public record TenantActionRequest(
            String action,
            String note
    ) {}

    @GetMapping("/eligible-rooms")
    public ApiResponse<List<IncidentReportService.EligibleRoomView>> eligibleRooms() {
        return ApiResponse.success(incidents.getEligibleRoomsForTenant());
    }

    @GetMapping("/my")
    public ApiResponse<List<IncidentReportService.ReportSummaryView>> myReports() {
        return ApiResponse.success(incidents.listMyTenantReports());
    }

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

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> createJson(@RequestBody CreateIncidentRequest body) {
        return ApiResponse.success("Đã gửi báo cáo sự cố thành công.", incidents.createReport(
                body.propertyId(), body.roomId(), body.category(), body.title(),
                body.description(), body.priority(), body.visibility(), List.of()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> createMultipart(
            @RequestPart("details") CreateIncidentRequest details,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return ApiResponse.success("Đã gửi báo cáo sự cố thành công.", incidents.createReport(
                details.propertyId(), details.roomId(), details.category(), details.title(),
                details.description(), details.priority(), details.visibility(),
                photos == null ? List.of() : photos));
    }

    @GetMapping("/{id}")
    public ApiResponse<IncidentReportService.ReportDetailView> detail(@PathVariable Long id) {
        return ApiResponse.success(incidents.getDetail(id));
    }

    @PatchMapping(value = "/{id}/host-update", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<IncidentReportService.ReportDetailView> hostUpdateJson(
            @PathVariable Long id,
            @RequestBody LandlordUpdateRequest body) {
        return ApiResponse.success("Đã cập nhật tiến độ xử lý sự cố.", incidents.updateByLandlord(
                id, body.status(), body.note(), body.estimatedCompletionAt(), List.of()));
    }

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

    @PostMapping(value = "/{id}/tenant-action", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> tenantActionJson(
            @PathVariable Long id,
            @RequestBody TenantActionRequest body) {
        return ApiResponse.success("Đã cập nhật báo cáo sự cố.", incidents.tenantAction(
                id, body.action(), body.note(), List.of()));
    }

    @PostMapping(value = "/{id}/tenant-action", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<IncidentReportService.ReportDetailView> tenantActionMultipart(
            @PathVariable Long id,
            @RequestPart("details") TenantActionRequest details,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return ApiResponse.success("Đã cập nhật báo cáo sự cố.", incidents.tenantAction(
                id, details.action(), details.note(), photos == null ? List.of() : photos));
    }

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
