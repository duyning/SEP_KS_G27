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

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")
public class DocumentIntelligenceController {
    private final DocumentProcessingOrchestrator orchestrator;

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

    @PostMapping("/{documentId}/process")
    public ResponseEntity<ApiResponse<DocumentJobStatusResponse>> process(
            @PathVariable String documentId,
            @RequestParam(defaultValue = "false") boolean consent,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        return ResponseEntity.accepted()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.startAsyncProcessing(documentId, idempotencyKey, consent)));
    }

    @GetMapping("/{documentId}/status")
    public ResponseEntity<ApiResponse<DocumentJobStatusResponse>> status(@PathVariable String documentId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.getJobStatus(documentId)));
    }

    @GetMapping("/{documentId}/extraction")
    public ResponseEntity<ApiResponse<JsonNode>> extraction(@PathVariable String documentId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.getExtractionResult(documentId)));
    }

    @GetMapping("/{documentId}/validation")
    public ResponseEntity<ApiResponse<ValidationReport>> validation(@PathVariable String documentId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.getValidationResult(documentId)));
    }

    @PostMapping("/{documentId}/reprocess")
    public ResponseEntity<ApiResponse<DocumentJobStatusResponse>> reprocess(
            @PathVariable String documentId,
            @RequestParam(defaultValue = "false") boolean consent) {
        return ResponseEntity.accepted()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.reprocessDocument(documentId, consent)));
    }

    @PostMapping("/{documentId}/confirm")
    public ResponseEntity<ApiResponse<Map<String, Object>>> confirm(
            @PathVariable String documentId,
            @RequestBody Map<String, Object> confirmedFields) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.confirmExtraction(documentId, confirmedFields)));
    }
}
