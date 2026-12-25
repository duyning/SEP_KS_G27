/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho hợp đồng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «DocumentProcessingOrchestrator.java», «ApiResponse.java».
 * Điểm đọc đầu tiên gồm «ContractIntelligenceController», «PreviewRequest», «GenerateRequest», «extract», «listTemplates», «uploadTemplate», «preview».
 * ContractIntelligenceController.java · F01411 · docs/modules/M03.md. Tra chính sách và kiểu dữ liệu từ A00420 đến A00426 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.document.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.dto.DocumentDtos.*;
import org.hlrcs.document.orchestration.DocumentProcessingOrchestrator;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

/* Tiếp nhận HTTP cho hợp đồng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
public class ContractIntelligenceController {
    private final DocumentProcessingOrchestrator orchestrator;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «PreviewRequest». */
    public record PreviewRequest(String templateCode, Integer roomId, Map<String, Object> variables) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «GenerateRequest». */
    public record GenerateRequest(Long contractId, String templateCode, Map<String, Object> variables) {}

    /*
     * Xử lý POST /api/contracts/extract.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam(required = false)), «consent» (boolean @RequestParam(defaultValue = …)), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<ContractExtractResponse>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.extractContract».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · extractContract».
     * H06518 · A00420.
     */
    @PostMapping(value = "/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ContractExtractResponse>> extract(
            @RequestParam(required = false) Integer roomId,
            @RequestParam(defaultValue = "false") boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.extractContract(roomId, consent, files)));
    }

    /*
     * Xử lý GET /api/contracts/templates.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<List<Map<String, Object>>>».
     * Thao tác chính đi qua «ApiResponse.success», «orchestrator.listTemplates».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · listTemplates».
     * H06519 · A00421.
     */
    @GetMapping("/templates")
    public ApiResponse<List<Map<String, Object>>> listTemplates() {
        return ApiResponse.success(orchestrator.listTemplates());
    }

    /*
     * Xử lý POST /api/contracts/templates.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «templateCode» (String @RequestParam(required = false)), «name» · tên (String @RequestParam(required = false)), «description» · mô tả (String @RequestParam(required = false)), «file» · tệp (MultipartFile @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<Map<String, Object>>».
     * Thao tác chính đi qua «ApiResponse.success», «orchestrator.uploadContractTemplate».
     * H06520 · A00422.
     */
    @PostMapping(value = "/templates", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, Object>> uploadTemplate(
            @RequestParam(required = false) String templateCode,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String description,
            @RequestPart("file") MultipartFile file) {
        return ApiResponse.success(orchestrator.uploadContractTemplate(templateCode, name, description, file));
    }

    /*
     * Xử lý POST /api/contracts/preview.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (PreviewRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<TemplatePreviewResponse>>».
     * Thao tác chính đi qua «request.templateCode», «request.roomId», «request.variables», «ResponseEntity.ok», «CacheControl.noStore».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · previewTemplate».
     * H06521 · A00423.
     */
    @PostMapping("/preview")
    public ResponseEntity<ApiResponse<TemplatePreviewResponse>> preview(@RequestBody PreviewRequest request) {
        String code = request == null ? null : request.templateCode();
        Integer roomId = request == null ? null : request.roomId();
        Map<String, Object> vars = request == null ? Map.of() : request.variables();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.previewContractTemplate(code, roomId, vars)));
    }

    /*
     * Xử lý POST /api/contracts/generate.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (GenerateRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<GeneratedContractResponse>>».
     * Thao tác chính đi qua «request.contractId», «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «orchestrator.generateContractDocument».
     * Có nhánh phát sinh «org.hlrcs.exception.BadRequestException».
     * Điểm dừng trong thân hàm gồm «(request == null || request.contractId() == null) → dừng bằng ngoại lệ».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · generateContract».
     * H06522 · A00424.
     */
    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<GeneratedContractResponse>> generate(@RequestBody GenerateRequest request) {
        if (request == null || request.contractId() == null) {
            throw new org.hlrcs.exception.BadRequestException("Thiếu mã hợp đồng (contractId).");
        }
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.generateContractDocument(
                        request.contractId(), request.templateCode(), request.variables())));
    }

    /*
     * Xử lý GET /api/contracts/{contractId}/versions.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «contractId» · hợp đồng (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<List<GeneratedContractResponse>>».
     * Thao tác chính đi qua «ApiResponse.success», «orchestrator.listContractVersions».
     * H06523 · A00425.
     */
    @GetMapping("/{contractId}/versions")
    public ApiResponse<List<GeneratedContractResponse>> versions(@PathVariable Long contractId) {
        return ApiResponse.success(orchestrator.listContractVersions(contractId));
    }

    /*
     * Xử lý GET /api/contracts/{contractId}/download.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «contractId» · hợp đồng (Long @PathVariable), «format» (String @RequestParam(defaultValue = …)), «version» (Integer @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «orchestrator.downloadContractVersion», «ContentDisposition.attachment», «file.filename», «ResponseEntity.ok», «CacheControl.noStore».
     * Lời gọi cùng phương thức và đường dẫn gồm «document-intelligence.js · downloadGeneratedContract».
     * H06524 · A00426.
     */
    @GetMapping("/{contractId}/download")
    public ResponseEntity<byte[]> download(
            @PathVariable Long contractId,
            @RequestParam(defaultValue = "pdf") String format,
            @RequestParam(required = false) Integer version) {
        var file = orchestrator.downloadContractVersion(contractId, format, version);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(file.filename(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore().mustRevalidate())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.parseMediaType(file.contentType()))
                .body(file.bytes());
    }
}
