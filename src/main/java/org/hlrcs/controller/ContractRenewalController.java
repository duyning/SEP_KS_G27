package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.ContractRenewals;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController @RequiredArgsConstructor
public class ContractRenewalController {
    private final ContractRenewals renewals;
    public record Open(@NotNull @Pattern(regexp="[A-Za-z0-9_-]{43}") String token) {}
    public record Reply(@NotNull @Pattern(regexp="[A-Za-z0-9_-]{43}") String token,
                        @NotNull @Pattern(regexp="RENEW|DECLINE") String decision) {}
    @PostMapping("/api/contract-renewals/open") public ResponseEntity<?> open(@Valid @RequestBody Open request){return response(renewals.open(request.token()));}
    @PostMapping("/api/contract-renewals/respond") public ResponseEntity<?> respond(@Valid @RequestBody Reply request){return response(renewals.respond(request.token(),request.decision()));}
    @GetMapping("/api/host/rooms/{roomId}/renewal") public ResponseEntity<?> host(@PathVariable Integer roomId){return response(renewals.hostView(roomId));}
    private ResponseEntity<?> response(Object value){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("Referrer-Policy","no-referrer").body(ApiResponse.success(value));}
}
