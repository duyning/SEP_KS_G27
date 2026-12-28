/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho thuê phòng · hợp đồng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ExternalContractRequest.java», «RentalContractRequest.java», «RentalContractSignatureRequest.java», «ApiResponse.java», «RentalContractScanService.java», «RentalContractService.java».
 * Điểm đọc đầu tiên gồm «RentalContractController», «ExtractRequest», «SigningInvitationRequest», «templates», «landlordIdentity», «scanLandlordIdentity», «electricityHandoverHint».
 * RentalContractController.java · F01391 · docs/modules/M03.md. Tra chính sách và kiểu dữ liệu từ A00288 đến A00306 trong API_DOCUMENTATION.md.
 */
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

/* Tiếp nhận HTTP cho thuê phòng · hợp đồng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/rental-contracts")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
public class RentalContractController {
    private final RentalContractService service;
    private final RentalContractScanService scanner;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExtractRequest». */
    public record ExtractRequest(Integer roomId, String transcript, boolean consent) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lời mời. */
    public record SigningInvitationRequest(@jakarta.validation.constraints.Size(max = 255) String email) { }

    /*
     * Xử lý GET /api/host/rental-contracts/templates.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «RentalContractService.templates», «scanner.available», «scanner.scanProvider», «scanner.tenantIdentityAvailable».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · templates».
     * H06367 · A00288.
     */
    @GetMapping("/templates")
    public ApiResponse<?> templates() {
        return ApiResponse.success(Map.of("templates", RentalContractService.templates(), "scanAvailable", scanner.available(),
                "scanProvider", scanner.scanProvider(), "tenantIdentityScanAvailable", scanner.tenantIdentityAvailable(),
                "tenantIdentityScanProvider", scanner.tenantIdentityProvider()));
    }

    /*
     * Xử lý GET /api/host/rental-contracts/rooms/{roomId}/landlord-identity.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<LandlordIdentityReader.Details>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «service.landlordIdentity».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · landlordIdentity».
     * H06368 · A00289.
     */
    @GetMapping("/rooms/{roomId}/landlord-identity")
    public ResponseEntity<ApiResponse<LandlordIdentityReader.Details>> landlordIdentity(@PathVariable Integer roomId) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(service.landlordIdentity(roomId)));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/rooms/{roomId}/landlord-identity.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable), «consent» (boolean @RequestParam(defaultValue = …)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<LandlordIdentityReader.Details>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «scanner.scanLandlordIdentity».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · scanLandlordIdentity».
     * H06369 · A00290.
     */
    @PostMapping("/rooms/{roomId}/landlord-identity")
    public ResponseEntity<ApiResponse<LandlordIdentityReader.Details>> scanLandlordIdentity(
            @PathVariable Integer roomId, @RequestParam(defaultValue = "false") boolean consent) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(scanner.scanLandlordIdentity(roomId, consent)));
    }

    /*
     * Xử lý GET /api/host/rental-contracts/rooms/{roomId}/electricity-handover-hint.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<RentalContractService.ElectricityHandoverHint>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «service.electricityHandoverHint».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · electricityHandoverHint».
     * H06370 · A00291.
     */
    @GetMapping("/rooms/{roomId}/electricity-handover-hint")
    public ResponseEntity<ApiResponse<RentalContractService.ElectricityHandoverHint>> electricityHandoverHint(@PathVariable Integer roomId) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(service.electricityHandoverHint(roomId)));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/rooms/{roomId}/tenant-identity.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable), «consent» (boolean @RequestParam(defaultValue = …)), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<ApiResponse<Map<String, String>>>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «scanner.scanTenantIdentity».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · scanTenantIdentity».
     * H06371 · A00292.
     */
    @PostMapping(value = "/rooms/{roomId}/tenant-identity", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> tenantIdentity(
            @PathVariable Integer roomId, @RequestParam(defaultValue = "false") boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(scanner.scanTenantIdentity(roomId, consent, files)));
    }

    /*
     * Xử lý GET /api/host/rental-contracts/rooms/{roomId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · list».
     * H06372 · A00293.
     */
    @GetMapping("/rooms/{roomId}")
    public ApiResponse<?> list(@PathVariable Integer roomId) {
        return ApiResponse.success(service.list(roomId));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/rooms/{roomId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable), «request» · yêu cầu (RentalContractRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.create».
     * H06373 · A00294.
     */
    @PostMapping("/rooms/{roomId}")
    public ApiResponse<?> create(@PathVariable Integer roomId, @Valid @RequestBody RentalContractRequest request) {
        return ApiResponse.success(service.create(roomId, request));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/rooms/{roomId}/external.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @PathVariable), «details» (ExternalContractRequest @Valid @RequestPart(…)), «files» · các tệp (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RentalContractService.ExternalUploadResult>».
     * Thao tác chính đi qua «ApiResponse.success», «service.createExternal».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · uploadExternalContract».
     * H06374 · A00295.
     */
    @PostMapping(value = "/rooms/{roomId}/external", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<RentalContractService.ExternalUploadResult> createExternal(
            @PathVariable Integer roomId,
            @Valid @RequestPart("details") ExternalContractRequest details,
            @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        return ApiResponse.success(service.createExternal(roomId, details, files == null ? List.of() : files));
    }

    /*
     * Xử lý GET /api/host/rental-contracts/{contractId}/documents/{documentId}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «contractId» · hợp đồng (Long @PathVariable), «documentId» (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.downloadDocument», «MediaType.parseMediaType», «doc.contentType», «ContentDisposition.inline», «doc.fileName».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · downloadDocument».
     * H06375 · A00296.
     */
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

    /*
     * Xử lý POST /api/host/rental-contracts/{id}/signature.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RentalContractSignatureRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «service.signAsOwner».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · signOwner».
     * H06376 · A00297.
     */
    @PostMapping("/{id}/signature")
    public ResponseEntity<?> sign(@PathVariable Long id, @Valid @RequestBody RentalContractSignatureRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(service.signAsOwner(id, request)));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/{id}/signature/otp.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RentalContractSignatureRequest.OtpRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «service.sendOwnerSigningOtp», «request.documentHash».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · requestOwnerOtp».
     * H06377 · A00298.
     */
    @PostMapping("/{id}/signature/otp")
    public ResponseEntity<?> sendOtp(@PathVariable Long id, @Valid @RequestBody RentalContractSignatureRequest.OtpRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(service.sendOwnerSigningOtp(id, request.documentHash())));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/{id}/signing-link.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (SigningInvitationRequest @Valid @RequestBody(required = false)), «httpRequest» (HttpServletRequest).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «service.createSigningLink», «request.email».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · sendSigningLink».
     * H06378 · A00299.
     */
    @PostMapping("/{id}/signing-link")
    public ResponseEntity<?> signingLink(@PathVariable Long id,
            @Valid @RequestBody(required = false) SigningInvitationRequest request, HttpServletRequest httpRequest) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(
                service.createSigningLink(id, request == null ? null : request.email(),
                        httpRequest.getHeader(HttpHeaders.ORIGIN), httpRequest.getRemoteAddr())));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/{id}/signing-link/local.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (HttpServletRequest).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success», «service.createLocalSigningLink», «request.getHeader».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · createLocalSigningLink».
     * H06379 · A00300.
     */
    @PostMapping("/{id}/signing-link/local")
    public ResponseEntity<?> localSigningLink(@PathVariable Long id, HttpServletRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(ApiResponse.success(
                service.createLocalSigningLink(id, request.getHeader(HttpHeaders.ORIGIN), request.getRemoteAddr())));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/scan.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam), «consent» (boolean @RequestParam), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «scanner.scan».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · scan».
     * H06380 · A00301.
     */
    @PostMapping(value = "/scan", consumes = "multipart/form-data")
    public ApiResponse<?> scan(@RequestParam Integer roomId, @RequestParam boolean consent, @RequestPart("files") List<MultipartFile> files) {
        return ApiResponse.success(scanner.scan(roomId, consent, files));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/scan/inspect.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam), «consent» (boolean @RequestParam), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «scanner.inspect».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · inspectScan».
     * H06381 · A00302.
     */
    @PostMapping(value = "/scan/inspect", consumes = "multipart/form-data")
    public ApiResponse<?> inspectScan(@RequestParam Integer roomId, @RequestParam boolean consent, @RequestPart("files") List<MultipartFile> files) {
        return ApiResponse.success(scanner.inspect(roomId, consent, files));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/scan/page.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam), «consent» (boolean @RequestParam), «pageId» (String @RequestParam), «pageNumber» (int @RequestParam), «totalPages» (int @RequestParam), «fileIndex» (int @RequestParam(defaultValue = …)), «sourcePageIndex» (int @RequestParam(defaultValue = …)), «file» · tệp (MultipartFile @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «scanner.scanPage».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · scanPage».
     * H06382 · A00303.
     */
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

    /*
     * Xử lý POST /api/host/rental-contracts/scan/extract.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (ExtractRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<ExternalContractOcrParser.ExtractedResult>».
     * Thao tác chính đi qua «request.roomId», «ApiResponse.success», «scanner.extractExternalFields», «request.transcript», «request.consent».
     * Có nhánh phát sinh «org.hlrcs.exception.BadRequestException».
     * Điểm dừng trong thân hàm gồm «(request == null || request.roomId() == null || request.roomId() < 1) → dừng bằng ngoại lệ».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · extractExternalFields».
     * H06383 · A00304.
     */
    @PostMapping("/scan/extract")
    public ApiResponse<ExternalContractOcrParser.ExtractedResult> extractFields(@RequestBody ExtractRequest request) {
        if (request == null || request.roomId() == null || request.roomId() < 1) {
            throw new org.hlrcs.exception.BadRequestException("Thiếu mã phòng để trích xuất thông tin hợp đồng.");
        }
        return ApiResponse.success(scanner.extractExternalFields(request.roomId(), request.transcript(), request.consent()));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/scan/vlm.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam), «consent» (boolean @RequestParam), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RentalContractScanService.VlmScanResult>».
     * Thao tác chính đi qua «ApiResponse.success», «scanner.scanWithVlm».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · scanVlm».
     * H06384 · A00305.
     */
    @PostMapping(value = "/scan/vlm", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<RentalContractScanService.VlmScanResult> scanWithVlm(
            @RequestParam Integer roomId,
            @RequestParam boolean consent,
            @RequestPart("files") List<MultipartFile> files) {
        return ApiResponse.success(scanner.scanWithVlm(roomId, consent, files));
    }

    /*
     * Xử lý POST /api/host/rental-contracts/scan/compile-pdf.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer @RequestParam), «files» · các tệp (List<MultipartFile> @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «scanner.compilePdf», «ContentDisposition.inline», «compiled.fileName», «ResponseEntity.ok», «CacheControl.noStore».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · compilePdf».
     * H06385 · A00306.
     */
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
