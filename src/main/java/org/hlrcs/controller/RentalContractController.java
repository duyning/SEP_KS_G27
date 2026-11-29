package org.hlrcs.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ExternalContractRequest;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RentalContractSignatureRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/host/rental-contracts")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
public class RentalContractController {
    private final RentalContractService service;
    private final RentalContractScanService scanner;

    public record ExtractRequest(Integer roomId, String transcript, boolean consent) { }
    public record SigningInvitationRequest(@jakarta.validation.constraints.Size(max = 255) String email) { }

    @GetMapping("/templates")
    public ApiResponse<?> templates() {
        return ApiResponse.success(Map.of("templates", RentalContractService.templates(), "scanAvailable", scanner.available(),
                "scanProvider", scanner.scanProvider(), "tenantIdentityScanAvailable", scanner.tenantIdentityAvailable(),
                "tenantIdentityScanProvider", scanner.tenantIdentityProvider()));
    }

    @GetMapping("/rooms/{roomId}/landlord-identity")
    public ResponseEntity<ApiResponse<LandlordIdentityReader.Details>> landlordIdentity(@PathVariable Integer roomId) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(service.landlordIdentity(roomId)));
    }

    @PostMapping("/rooms/{roomId}/landlord-identity")
    public ResponseEntity<ApiResponse<LandlordIdentityReader.Details>> scanLandlordIdentity(
            @PathVariable Integer roomId, @RequestParam(defaultValue = "false") boolean consent) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(scanner.scanLandlordIdentity(roomId, consent)));
    }

    @GetMapping("/rooms/{roomId}/electricity-handover-hint")
    public ResponseEntity<ApiResponse<RentalContractService.ElectricityHandoverHint>> electricityHandoverHint(@PathVariable Integer roomId) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(service.electricityHandoverHint(roomId)));
    }

    @PostMapping(value = "/rooms/{roomId}/tenant-identity", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> tenantIdentity(
            @PathVariable Integer roomId, @RequestParam(defaultValue = "false") boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(scanner.scanTenantIdentity(roomId, consent, files)));
    }

    @GetMapping("/rooms/{roomId}")
    public ApiResponse<?> list(@PathVariable Integer roomId) {
        return ApiResponse.success(service.list(roomId));
    }

    @PostMapping("/rooms/{roomId}")
    public ApiResponse<?> create(@PathVariable Integer roomId, @Valid @RequestBody RentalContractRequest request) {
        return ApiResponse.success(service.create(roomId, request));
    }

    @PostMapping(value = "/rooms/{roomId}/external", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<RentalContractService.ExternalUploadResult> createExternal(
            @PathVariable Integer roomId,
            @Valid @RequestPart("details") ExternalContractRequest details,
            @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        return ApiResponse.success(service.createExternal(roomId, details, files == null ? List.of() : files));
    }

    @GetMapping("/{contractId}/documents/{documentId}")
    public ResponseEntity<byte[]> downloadDocument(@PathVariable Long contractId, @PathVariable Long documentId) {
        var doc = service.downloadDocument(contractId, documentId);
        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(doc.contentType());
        } catch (Exception ex) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }
        ContentDisposition disposition = ContentDisposition.inline()
                .filename(doc.fileName(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore().mustRevalidate())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(mediaType)
                .body(doc.content());
    }

    @PostMapping("/{id}/signature")
    public ResponseEntity<?> sign(@PathVariable Long id, @Valid @RequestBody RentalContractSignatureRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(service.signAsOwner(id, request)));
    }

    @PostMapping("/{id}/signature/otp")
    public ResponseEntity<?> sendOtp(@PathVariable Long id, @Valid @RequestBody RentalContractSignatureRequest.OtpRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(service.sendOwnerSigningOtp(id, request.documentHash())));
    }

    @PostMapping("/{id}/signing-link")
    public ResponseEntity<?> signingLink(@PathVariable Long id,
            @Valid @RequestBody(required = false) SigningInvitationRequest request, HttpServletRequest httpRequest) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(
                service.createSigningLink(id, request == null ? null : request.email(),
                        httpRequest.getHeader(HttpHeaders.ORIGIN), httpRequest.getRemoteAddr())));
    }

    @PostMapping("/{id}/signing-link/local")
    public ResponseEntity<?> localSigningLink(@PathVariable Long id, HttpServletRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(
                service.createLocalSigningLink(id, request.getHeader(HttpHeaders.ORIGIN), request.getRemoteAddr())));
    }

    @PostMapping(value = "/scan", consumes = "multipart/form-data")
    public ApiResponse<?> scan(@RequestParam Integer roomId, @RequestParam boolean consent, @RequestPart("files") List<MultipartFile> files) {
        return ApiResponse.success(scanner.scan(roomId, consent, files));
    }

    @PostMapping(value = "/scan/inspect", consumes = "multipart/form-data")
    public ApiResponse<?> inspectScan(@RequestParam Integer roomId, @RequestParam boolean consent, @RequestPart("files") List<MultipartFile> files) {
        return ApiResponse.success(scanner.inspect(roomId, consent, files));
    }

    @PostMapping(value = "/scan/page", consumes = "multipart/form-data")
    public ApiResponse<?> scanPage(
            @RequestParam Integer roomId,
            @RequestParam boolean consent,
            @RequestParam String pageId,
            @RequestParam int pageNumber,
            @RequestParam int totalPages,
            @RequestParam(defaultValue = "0") int fileIndex,
            @RequestParam(defaultValue = "1") int sourcePageIndex,
            @RequestPart("file") MultipartFile file) {
        return ApiResponse.success(scanner.scanPage(roomId, consent, pageId, pageNumber, totalPages, fileIndex, sourcePageIndex, file));
    }

    @PostMapping("/scan/extract")
    public ApiResponse<ExternalContractOcrParser.ExtractedResult> extractFields(@RequestBody ExtractRequest request) {
        if (request == null || request.roomId() == null || request.roomId() < 1) {
            throw new org.hlrcs.exception.BadRequestException("Thiếu mã phòng để trích xuất thông tin hợp đồng.");
        }
        return ApiResponse.success(scanner.extractExternalFields(request.roomId(), request.transcript(), request.consent()));
    }

    @PostMapping(value = "/scan/vlm", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<RentalContractScanService.VlmScanResult> scanWithVlm(
            @RequestParam Integer roomId,
            @RequestParam boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ApiResponse.success(scanner.scanWithVlm(roomId, consent, files));
    }

    @PostMapping(value = "/scan/compile-pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<byte[]> compilePdf(
            @RequestParam Integer roomId,
            @RequestPart("files") List<MultipartFile> files) {
        var compiled = scanner.compilePdf(roomId, files);
        ContentDisposition disposition = ContentDisposition.inline()
                .filename(compiled.fileName(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore().mustRevalidate())
                .header("X-Content-Type-Options", "nosniff")
                .header("X-Compiled-Pages", String.valueOf(compiled.totalPages()))
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(compiled.bytes());
    }
}
