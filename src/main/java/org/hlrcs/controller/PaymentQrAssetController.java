/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho thanh toán · mã QR · tệp rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «MediaType.java», «PaymentQrAssetService.java».
 * Điểm đọc đầu tiên gồm «PaymentQrAssetController», «download».
 * PaymentQrAssetController.java · F01382 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00259 đến A00259 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.service.PaymentQrAssetService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

/* Tiếp nhận HTTP cho thanh toán · mã QR · tệp và chuyển dữ liệu sang lớp nghiệp vụ. */
/**
 * Authenticated, IDOR-protected serving endpoint for landlord-uploaded QR images.
 */
@RestController
@RequestMapping("/api/payment-qr-assets")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class PaymentQrAssetController {

    private final PaymentQrAssetService qrAssets;

    /*
     * Xử lý GET /api/payment-qr-assets/{assetId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «assetId» (String @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «qrAssets.downloadAuthorized», «ResponseEntity.ok», «CacheControl.maxAge», «Duration.ofMinutes», «MediaType.parseMediaType».
     * H06333 · A00259.
     */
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
