package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.service.PaymentQrAssetService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

/**
 * Authenticated, IDOR-protected serving endpoint for landlord-uploaded QR images.
 */
@RestController
@RequestMapping("/api/payment-qr-assets")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class PaymentQrAssetController {

    private final PaymentQrAssetService qrAssets;

    @GetMapping("/{assetId}")
    public ResponseEntity<byte[]> download(@PathVariable String assetId) {
        var asset = qrAssets.downloadAuthorized(assetId);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(Duration.ofMinutes(15)).cachePrivate())
                .contentType(MediaType.parseMediaType(asset.contentType()))
                .header("Content-Disposition", "inline; filename=\"" + asset.filename() + "\"")
                .body(asset.bytes());
    }
}
