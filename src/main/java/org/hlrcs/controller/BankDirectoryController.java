/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho ngân hàng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «BankDirectoryService.java».
 * Điểm đọc đầu tiên gồm «BankDirectoryController», «list», «sync».
 * BankDirectoryController.java · F01347 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00025 đến A00026 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.BankDirectoryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/* Tiếp nhận HTTP cho ngân hàng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/banks")
@RequiredArgsConstructor
public class BankDirectoryController {

    private final BankDirectoryService bankDirectory;

    /*
     * Xử lý GET /api/banks.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «q» (String @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<List<BankDirectoryService.BankView>>».
     * Thao tác chính đi qua «ApiResponse.success», «bankDirectory.listBanks».
     * H06101 · A00025.
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<BankDirectoryService.BankView>> list(
            @RequestParam(required = false) String q) {
        return ApiResponse.success(bankDirectory.listBanks(q));
    }

    /*
     * Xử lý POST /api/banks/sync.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BankDirectoryService.SyncOutcome>».
     * Thao tác chính đi qua «ApiResponse.success», «bankDirectory.syncFromExternalApi».
     * Lời gọi cùng phương thức và đường dẫn gồm «payment-settings.js · sync».
     * H06102 · A00026.
     */
    @PostMapping("/sync")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<BankDirectoryService.SyncOutcome> sync() {
        return ApiResponse.success(bankDirectory.syncFromExternalApi());
    }
}
