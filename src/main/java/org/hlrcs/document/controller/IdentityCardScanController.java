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

@RestController
@RequestMapping("/api/identity-cards")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")
public class IdentityCardScanController {
    private final DocumentProcessingOrchestrator orchestrator;

    @PostMapping(value = "/scan", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<IdentityScanResponse>> scan(
            @RequestParam(required = false) Integer roomId,
            @RequestParam(defaultValue = "false") boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.scanIdentityCards(roomId, consent, files)));
    }

    @PostMapping("/verify-fields")
    public ResponseEntity<ApiResponse<ValidationReport>> verifyFields(@RequestBody Map<String, String> fields) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(orchestrator.verifyIdentityFields(fields)));
    }
}
