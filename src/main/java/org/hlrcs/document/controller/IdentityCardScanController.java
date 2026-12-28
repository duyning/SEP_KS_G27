/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho định danh · quét tài liệu rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «DocumentDtos.java», «DocumentProcessingOrchestrator.java», «ApiResponse.java», «MediaType.java».
 * Điểm đọc đầu tiên gồm «IdentityCardScanController», «scan», «verifyFields».
 * IdentityCardScanController.java · F01413 · docs/modules/M03.md. Tra chính sách và kiểu dữ liệu từ A00434 đến A00435 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.document.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.dto.DocumentDtos.IdentityScanResponse;
import org.hlrcs.document.dto.DocumentDtos.ValidationReport;
import org.hlrcs.document.orchestration.DocumentProcessingOrchestrator;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/* Tiếp nhận HTTP cho định danh · quét tài liệu và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/identity-cards")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")
public class IdentityCardScanController {
    private final DocumentProcessingOrchestrator orchestrator;

    /*
     * Xử lý POST /api/identity-cards/scan.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam(required = false)), «consent» (boolean @RequestParam(defaultValue = …)), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<IdentityScanResponse>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.scanIdentityCards».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · scanIdentityCards».
     * H06532 · A00434.
     */
    @PostMapping(value = "/scan", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<IdentityScanResponse>> scan(
            @RequestParam(required = false) Integer roomId,
            @RequestParam(defaultValue = "false") boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.scanIdentityCards(roomId, consent, files)));
    }

    /*
     * Xử lý POST /api/identity-cards/verify-fields.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «fields» (Map<String, String> @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')").
     * Trả về «ResponseEntity<ApiResponse<ValidationReport>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.verifyIdentityFields».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · verifyIdentityFields».
     * H06533 · A00435.
     */
    @PostMapping("/verify-fields")
    public ResponseEntity<ApiResponse<ValidationReport>> verifyFields(@RequestBody Map<String, String> fields) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.verifyIdentityFields(fields)));
    }
}
