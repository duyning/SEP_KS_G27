/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · ngân hàng · tài khoản rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «MediaType.java», «BankAccountService.java», «PaymentQrAssetService.java».
 * Điểm đọc đầu tiên gồm «HostBankAccountController», «list», «create», «detail», «update», «setDefault», «deactivate».
 * HostBankAccountController.java · F01362 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00106 đến A00125 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.BankAccountService;
import org.hlrcs.service.PaymentQrAssetService;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/* Tiếp nhận HTTP cho chủ trọ · ngân hàng · tài khoản và chuyển dữ liệu sang lớp nghiệp vụ. */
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

    /*
     * Xử lý GET /api/host/bank-accounts, GET /api/host/payment-accounts.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.ListResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.listMyAccounts».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · list».
     * H06188 · A00106, A00107.
     */
    @GetMapping
    public ApiResponse<BankAccountService.ListResponse> list() {
        return ApiResponse.success(bankAccounts.listMyAccounts());
    }

    /*
     * Xử lý POST /api/host/bank-accounts, POST /api/host/payment-accounts.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (BankAccountService.CreateRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.BankAccountDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.createAccount».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · create».
     * H06189 · A00108, A00109.
     */
    @PostMapping
    public ApiResponse<BankAccountService.BankAccountDetail> create(
            @RequestBody BankAccountService.CreateRequest request) {
        return ApiResponse.success("Đã thêm tài khoản nhận tiền.", bankAccounts.createAccount(request));
    }

    /*
     * Xử lý GET /api/host/bank-accounts/{id}, GET /api/host/payment-accounts/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.BankAccountDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.getMyAccountDetail».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · detail».
     * H06190 · A00110, A00111.
     */
    @GetMapping("/{id}")
    public ApiResponse<BankAccountService.BankAccountDetail> detail(@PathVariable Long id) {
        return ApiResponse.success(bankAccounts.getMyAccountDetail(id));
    }

    /*
     * Xử lý PUT /api/host/bank-accounts/{id}, PUT /api/host/payment-accounts/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (BankAccountService.UpdateRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.BankAccountDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.updateAccount».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · update».
     * H06191 · A00112, A00113.
     */
    @PutMapping("/{id}")
    public ApiResponse<BankAccountService.BankAccountDetail> update(
            @PathVariable Long id,
            @RequestBody BankAccountService.UpdateRequest request) {
        return ApiResponse.success("Đã cập nhật tài khoản nhận tiền.", bankAccounts.updateAccount(id, request));
    }

    /*
     * Xử lý PATCH /api/host/bank-accounts/{id}/default, PATCH /api/host/payment-accounts/{id}/default.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.BankAccountSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.setDefaultAccount».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · setDefault».
     * H06192 · A00114, A00115.
     */
    @PatchMapping("/{id}/default")
    public ApiResponse<BankAccountService.BankAccountSummary> setDefault(@PathVariable Long id) {
        return ApiResponse.success("Đã đặt làm tài khoản nhận tiền mặc định.", bankAccounts.setDefaultAccount(id));
    }

    /*
     * Xử lý PATCH /api/host/bank-accounts/{id}/deactivate, PATCH /api/host/payment-accounts/{id}/deactivate.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (BankAccountService.DeactivateRequest @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.DeactivateResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.deactivateAccount».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · deactivate».
     * H06193 · A00116, A00117.
     */
    @PatchMapping("/{id}/deactivate")
    public ApiResponse<BankAccountService.DeactivateResponse> deactivate(
            @PathVariable Long id,
            @RequestBody(required = false) BankAccountService.DeactivateRequest request) {
        return ApiResponse.success("Đã ngừng sử dụng tài khoản nhận tiền.", bankAccounts.deactivateAccount(id, request));
    }

    /*
     * Xử lý DELETE /api/host/bank-accounts/{id}, DELETE /api/host/payment-accounts/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (BankAccountService.DeactivateRequest @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.DeactivateResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.deactivateAccount».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · remove».
     * H06194 · A00118, A00119.
     */
    @DeleteMapping("/{id}")
    public ApiResponse<BankAccountService.DeactivateResponse> softDelete(
            @PathVariable Long id,
            @RequestBody(required = false) BankAccountService.DeactivateRequest request) {
        return ApiResponse.success("Đã ngừng sử dụng tài khoản nhận tiền.", bankAccounts.deactivateAccount(id, request));
    }

    /*
     * Xử lý GET /api/host/bank-accounts/{id}/qr-preview, GET /api/host/payment-accounts/{id}/qr-preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.StaticQrPreview>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.generateStaticQrPreview».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · qrPreview».
     * H06195 · A00120, A00121.
     */
    @GetMapping("/{id}/qr-preview")
    public ApiResponse<BankAccountService.StaticQrPreview> qrPreview(@PathVariable Long id) {
        return ApiResponse.success(bankAccounts.generateStaticQrPreview(id));
    }

    /*
     * Xử lý POST /api/host/bank-accounts/qr-preview, POST /api/host/payment-accounts/qr-preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (BankAccountService.StaticQrPreviewRequest @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankAccountService.StaticQrPreview>».
     * Thao tác chính đi qua «ApiResponse.success», «bankAccounts.generateDraftStaticQrPreview».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · draftQrPreview».
     * H06196 · A00122, A00123.
     */
    @PostMapping("/qr-preview")
    public ApiResponse<BankAccountService.StaticQrPreview> draftQrPreview(
            @RequestBody BankAccountService.StaticQrPreviewRequest request) {
        return ApiResponse.success(bankAccounts.generateDraftStaticQrPreview(request));
    }

    /*
     * Xử lý POST /api/host/bank-accounts/qr-upload, POST /api/host/payment-accounts/qr-upload.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «file» · tệp (MultipartFile @RequestPart(…)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PaymentQrAssetService.UploadResult>».
     * Thao tác chính đi qua «ApiResponse.success», «qrAssets.uploadQrImage».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · uploadQr».
     * H06197 · A00124, A00125.
     */
    @PostMapping(value = "/qr-upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PaymentQrAssetService.UploadResult> uploadQr(@RequestPart("file") MultipartFile file) {
        return ApiResponse.success("Đã tải lên ảnh mã QR nhận tiền.", qrAssets.uploadQrImage(file));
    }
}
