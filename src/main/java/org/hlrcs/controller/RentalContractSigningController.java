/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho thuê phòng · hợp đồng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RentalContractSignatureRequest.java», «ApiResponse.java», «RentalContractService.java».
 * Điểm đọc đầu tiên gồm «RentalContractSigningController», «LinkRequest», «SignRequest», «OtpRequest», «open», «sendOtp», «sign».
 * RentalContractSigningController.java · F01392 · docs/modules/M03.md. Tra chính sách và kiểu dữ liệu từ A00307 đến A00309 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RentalContractSignatureRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RentalContractService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho thuê phòng · hợp đồng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/rental-contract-signing")
@RequiredArgsConstructor
public class RentalContractSigningController {
    private final RentalContractService contracts;
    private static final String SIGNING_TOKEN_PATTERN = "(?:local\\.)?[A-Za-z0-9_-]{43}";

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «LinkRequest». */
    public record LinkRequest(@NotNull @Pattern(regexp=SIGNING_TOKEN_PATTERN) String token) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SignRequest». */
    public record SignRequest(@NotNull @Pattern(regexp=SIGNING_TOKEN_PATTERN) String token,
                              /* Trường «signature» có ràng buộc «@NotNull», «@Valid» khi được kiểm tra bằng Bean Validation. */
                              @NotNull @Valid RentalContractSignatureRequest signature) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý OTP. */
    public record OtpRequest(@NotNull @Pattern(regexp=SIGNING_TOKEN_PATTERN) String token,
                             /* Trường «documentHash» có ràng buộc «@NotNull», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                             @NotNull @Pattern(regexp="[a-f0-9]{64}") String documentHash) {}

    /*
     * Xử lý POST /api/rental-contract-signing/open.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (LinkRequest @Valid @RequestBody), «http» (HttpServletRequest).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «privateResponse», «contracts.openAsTenant», «request.token», «http.getHeader», «http.getRemoteAddr».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · openSigningLink».
     * H06386 · A00307.
     */
    @PostMapping("/open")
    public ResponseEntity<?> open(@Valid @RequestBody LinkRequest request, HttpServletRequest http) {
        return privateResponse(contracts.openAsTenant(request.token(), http.getHeader(HttpHeaders.ORIGIN), http.getRemoteAddr()));
    }

    /*
     * Xử lý POST /api/rental-contract-signing/signature/otp.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (OtpRequest @Valid @RequestBody), «http» (HttpServletRequest).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «privateResponse», «contracts.sendTenantSigningOtp», «request.token», «request.documentHash», «http.getHeader».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · requestTenantOtp».
     * H06387 · A00308.
     */
    @PostMapping("/signature/otp")
    public ResponseEntity<?> sendOtp(@Valid @RequestBody OtpRequest request, HttpServletRequest http) {
        return privateResponse(contracts.sendTenantSigningOtp(request.token(), request.documentHash(),
                http.getHeader(HttpHeaders.ORIGIN), http.getRemoteAddr()));
    }

    /*
     * Xử lý POST /api/rental-contract-signing/signature.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (SignRequest @Valid @RequestBody), «http» (HttpServletRequest).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «privateResponse», «contracts.signAsTenant», «request.token», «request.signature», «http.getHeader».
     * Lời gọi cùng phương thức và đường dẫn gồm «rental-contracts.js · signTenant».
     * H06388 · A00309.
     */
    @PostMapping("/signature")
    public ResponseEntity<?> sign(@Valid @RequestBody SignRequest request, HttpServletRequest http) {
        return privateResponse(contracts.signAsTenant(request.token(), request.signature(),
                http.getHeader(HttpHeaders.ORIGIN), http.getRemoteAddr()));
    }

    /*
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «ApiResponse.success».
     * Đầu vào gồm «value» (Object).
     * Trả về «ResponseEntity<?>».
     * Điểm gọi trong mã gồm «RentalContractSigningController.open», «RentalContractSigningController.sendOtp», «RentalContractSigningController.sign».
     */
    private ResponseEntity<?> privateResponse(Object value) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("Referrer-Policy", "no-referrer")
                .body(ApiResponse.success(value));
    }
}
