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

@RestController
@RequestMapping("/api/rental-contract-signing")
@RequiredArgsConstructor
public class RentalContractSigningController {
    private final RentalContractService contracts;
    private static final String SIGNING_TOKEN_PATTERN = "(?:local\\.)?[A-Za-z0-9_-]{43}";

    public record LinkRequest(@NotNull @Pattern(regexp=SIGNING_TOKEN_PATTERN) String token) {}
    public record SignRequest(@NotNull @Pattern(regexp=SIGNING_TOKEN_PATTERN) String token,
                              @NotNull @Valid RentalContractSignatureRequest signature) {}
    public record OtpRequest(@NotNull @Pattern(regexp=SIGNING_TOKEN_PATTERN) String token,
                             @NotNull @Pattern(regexp="[a-f0-9]{64}") String documentHash) {}

    @PostMapping("/open")
    public ResponseEntity<?> open(@Valid @RequestBody LinkRequest request, HttpServletRequest http) {
        return privateResponse(contracts.openAsTenant(request.token(), http.getHeader(HttpHeaders.ORIGIN), http.getRemoteAddr()));
    }

    @PostMapping("/signature/otp")
    public ResponseEntity<?> sendOtp(@Valid @RequestBody OtpRequest request, HttpServletRequest http) {
        return privateResponse(contracts.sendTenantSigningOtp(request.token(), request.documentHash(),
                http.getHeader(HttpHeaders.ORIGIN), http.getRemoteAddr()));
    }

    @PostMapping("/signature")
    public ResponseEntity<?> sign(@Valid @RequestBody SignRequest request, HttpServletRequest http) {
        return privateResponse(contracts.signAsTenant(request.token(), request.signature(),
                http.getHeader(HttpHeaders.ORIGIN), http.getRemoteAddr()));
    }

    private ResponseEntity<?> privateResponse(Object value) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("Referrer-Policy", "no-referrer")
                .body(ApiResponse.success(value));
    }
}
