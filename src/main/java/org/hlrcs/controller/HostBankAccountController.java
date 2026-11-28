package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.BankAccountService;
import org.hlrcs.service.PaymentQrAssetService;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Multi-tenant landlord payment account APIs supporting both /api/host/payment-accounts
 * and backward-compatible /api/host/bank-accounts routes.
 */
@RestController
@RequestMapping({"/api/host/bank-accounts", "/api/host/payment-accounts"})
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class HostBankAccountController {

    private final BankAccountService bankAccounts;
    private final PaymentQrAssetService qrAssets;

    @GetMapping
    public ApiResponse<BankAccountService.ListResponse> list() {
        return ApiResponse.success(bankAccounts.listMyAccounts());
    }

    @PostMapping
    public ApiResponse<BankAccountService.BankAccountDetail> create(
            @RequestBody BankAccountService.CreateRequest request) {
        return ApiResponse.success("Đã thêm tài khoản nhận tiền.", bankAccounts.createAccount(request));
    }

    @GetMapping("/{id}")
    public ApiResponse<BankAccountService.BankAccountDetail> detail(@PathVariable Long id) {
        return ApiResponse.success(bankAccounts.getMyAccountDetail(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<BankAccountService.BankAccountDetail> update(
            @PathVariable Long id,
            @RequestBody BankAccountService.UpdateRequest request) {
        return ApiResponse.success("Đã cập nhật tài khoản nhận tiền.", bankAccounts.updateAccount(id, request));
    }

    @PatchMapping("/{id}/default")
    public ApiResponse<BankAccountService.BankAccountSummary> setDefault(@PathVariable Long id) {
        return ApiResponse.success("Đã đặt làm tài khoản nhận tiền mặc định.", bankAccounts.setDefaultAccount(id));
    }

    @PatchMapping("/{id}/deactivate")
    public ApiResponse<BankAccountService.DeactivateResponse> deactivate(
            @PathVariable Long id,
            @RequestBody(required = false) BankAccountService.DeactivateRequest request) {
        return ApiResponse.success("Đã ngừng sử dụng tài khoản nhận tiền.", bankAccounts.deactivateAccount(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<BankAccountService.DeactivateResponse> softDelete(
            @PathVariable Long id,
            @RequestBody(required = false) BankAccountService.DeactivateRequest request) {
        return ApiResponse.success("Đã ngừng sử dụng tài khoản nhận tiền.", bankAccounts.deactivateAccount(id, request));
    }

    @GetMapping("/{id}/qr-preview")
    public ApiResponse<BankAccountService.StaticQrPreview> qrPreview(@PathVariable Long id) {
        return ApiResponse.success(bankAccounts.generateStaticQrPreview(id));
    }

    @PostMapping("/qr-preview")
    public ApiResponse<BankAccountService.StaticQrPreview> draftQrPreview(
            @RequestBody BankAccountService.StaticQrPreviewRequest request) {
        return ApiResponse.success(bankAccounts.generateDraftStaticQrPreview(request));
    }

    @PostMapping(value = "/qr-upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PaymentQrAssetService.UploadResult> uploadQr(@RequestPart("file") MultipartFile file) {
        return ApiResponse.success("Đã tải lên ảnh mã QR nhận tiền.", qrAssets.uploadQrImage(file));
    }
}
