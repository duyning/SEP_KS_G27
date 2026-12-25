/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho tài liệu rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «DocumentProcessingOrchestrator.java», «ApiResponse.java», «MediaType.java».
 * Điểm đọc đầu tiên gồm «DocumentIntelligenceController», «upload», «process», «status», «extraction», «validation», «reprocess».
 * DocumentIntelligenceController.java · F01412 · docs/modules/M03.md. Tra chính sách và kiểu dữ liệu từ A00427 đến A00433 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.document.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.dto.DocumentDtos.*;
import org.hlrcs.document.orchestration.DocumentProcessingOrchestrator;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;

import java.util.Map;

/* Tiếp nhận HTTP cho tài liệu và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")
public class DocumentIntelligenceController {
    private final DocumentProcessingOrchestrator orchestrator;

    /*
     * Xử lý POST /api/documents/upload.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «file» · tệp (MultipartFile @RequestPart(…)), «category» (DocumentCategory @RequestParam(defaultValue = …)), «roomId» · phòng cần xử lý (Integer @RequestParam(required = false)), «contractId» · hợp đồng (Long @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<DocumentUploadResponse>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.uploadDocument».
     * H06525 · A00427.
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<DocumentUploadResponse>> upload(
            @RequestPart("file") MultipartFile file,
            @RequestParam(defaultValue = "RENTAL_CONTRACT") DocumentCategory category,
            @RequestParam(required = false) Integer roomId,
            @RequestParam(required = false) Long contractId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.uploadDocument(file, category, roomId, contractId)));
    }

    /*
     * Xử lý POST /api/documents/{documentId}/process.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «documentId» (String @PathVariable), «consent» (boolean @RequestParam(defaultValue = …)), «idempotencyKey» (String @RequestHeader(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<DocumentJobStatusResponse>>».
     * Thao tác chính đi qua «ResponseEntity.accepted», «CacheControl.noStore», «ApiResponse.success», «orchestrator.startAsyncProcessing».
     * H06526 · A00428.
     */
    @PostMapping("/{documentId}/process")
    public ResponseEntity<ApiResponse<DocumentJobStatusResponse>> process(
            @PathVariable String documentId,
            @RequestParam(defaultValue = "false") boolean consent,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        return ResponseEntity.accepted()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.startAsyncProcessing(documentId, idempotencyKey, consent)));
    }

    /*
     * Xử lý GET /api/documents/{documentId}/status.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «documentId» (String @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<DocumentJobStatusResponse>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.getJobStatus».
     * H06527 · A00429.
     */
    @GetMapping("/{documentId}/status")
    public ResponseEntity<ApiResponse<DocumentJobStatusResponse>> status(@PathVariable String documentId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.getJobStatus(documentId)));
    }

    /*
     * Xử lý GET /api/documents/{documentId}/extraction.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «documentId» (String @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<JsonNode>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.getExtractionResult».
     * H06528 · A00430.
     */
    @GetMapping("/{documentId}/extraction")
    public ResponseEntity<ApiResponse<JsonNode>> extraction(@PathVariable String documentId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.getExtractionResult(documentId)));
    }

    /*
     * Xử lý GET /api/documents/{documentId}/validation.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «documentId» (String @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<ValidationReport>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.getValidationResult».
     * H06529 · A00431.
     */
    @GetMapping("/{documentId}/validation")
    public ResponseEntity<ApiResponse<ValidationReport>> validation(@PathVariable String documentId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.getValidationResult(documentId)));
    }

    /*
     * Xử lý POST /api/documents/{documentId}/reprocess.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «documentId» (String @PathVariable), «consent» (boolean @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<DocumentJobStatusResponse>>».
     * Thao tác chính đi qua «ResponseEntity.accepted», «CacheControl.noStore», «ApiResponse.success», «orchestrator.reprocessDocument».
     * H06530 · A00432.
     */
    @PostMapping("/{documentId}/reprocess")
    public ResponseEntity<ApiResponse<DocumentJobStatusResponse>> reprocess(
            @PathVariable String documentId,
            @RequestParam(defaultValue = "false") boolean consent) {
        return ResponseEntity.accepted()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.reprocessDocument(documentId, consent)));
    }

    /*
     * Xử lý POST /api/documents/{documentId}/confirm.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «documentId» (String @PathVariable), «confirmedFields» (Map<String, Object> @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<Map<String, Object>>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.confirmExtraction».
     * H06531 · A00433.
     */
    @PostMapping("/{documentId}/confirm")
    public ResponseEntity<ApiResponse<Map<String, Object>>> confirm(
            @PathVariable String documentId,
            @RequestBody Map<String, Object> confirmedFields) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.confirmExtraction(documentId, confirmedFields)));
    }
}
