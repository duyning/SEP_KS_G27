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

@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
public class ContractIntelligenceController {
    private final DocumentProcessingOrchestrator orchestrator;

    public record PreviewRequest(String templateCode, Integer roomId, Map<String, Object> variables) {}

    public record GenerateRequest(Long contractId, String templateCode, Map<String, Object> variables) {}

    @PostMapping(value = "/extract", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ContractExtractResponse>> extract(
            @RequestParam(required = false) Integer roomId,
            @RequestParam(defaultValue = "false") boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.extractContract(roomId, consent, files)));
    }

    @GetMapping("/templates")
    public ApiResponse<List<Map<String, Object>>> listTemplates() {
        return ApiResponse.success(orchestrator.listTemplates());
    }

    @PostMapping(value = "/templates", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, Object>> uploadTemplate(
            @RequestParam(required = false) String templateCode,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String description,
            @RequestPart("file") MultipartFile file) {
        return ApiResponse.success(orchestrator.uploadContractTemplate(templateCode, name, description, file));
    }

    @PostMapping("/preview")
    public ResponseEntity<ApiResponse<TemplatePreviewResponse>> preview(@RequestBody PreviewRequest request) {
        String code = request == null ? null : request.templateCode();
        Integer roomId = request == null ? null : request.roomId();
        Map<String, Object> vars = request == null ? Map.of() : request.variables();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.previewContractTemplate(code, roomId, vars)));
    }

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

    @GetMapping("/{contractId}/versions")
    public ApiResponse<List<GeneratedContractResponse>> versions(@PathVariable Long contractId) {
        return ApiResponse.success(orchestrator.listContractVersions(contractId));
    }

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
