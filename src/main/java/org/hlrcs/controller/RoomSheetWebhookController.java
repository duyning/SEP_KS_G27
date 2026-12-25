/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho phòng · bảng tính · webhook rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomSheetSyncService.java».
 * Điểm đọc đầu tiên gồm «RoomSheetWebhookController», «notify».
 * RoomSheetWebhookController.java · F01395 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00347 đến A00347 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.service.RoomSheetSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

/* Tiếp nhận HTTP cho phòng · bảng tính · webhook và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
public class RoomSheetWebhookController {
    private final RoomSheetSyncService service;

    /*
     * Xử lý POST /api/integrations/google-drive/room-sheets.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «channelId» (String @RequestHeader(value = …, defaultValue = …)), «token» (String @RequestHeader(value = …, defaultValue = …)), «resourceId» (String @RequestHeader(value = …, defaultValue = …)), «state» (String @RequestHeader(value = …, defaultValue = …)), «message» (String @RequestHeader(value = …, defaultValue = …)).
     * Trả về «ResponseEntity<Void>».
     * Thao tác chính đi qua «service.wake», «ResponseEntity.noContent».
     * H06429 · A00347.
     */
    @PostMapping(RoomSheetSyncService.WEBHOOK_PATH)
    public ResponseEntity<Void> notify(@RequestHeader(value = "X-Goog-Channel-ID", defaultValue = "") String channelId,
                                       @RequestHeader(value = "X-Goog-Channel-Token", defaultValue = "") String token,
                                       @RequestHeader(value = "X-Goog-Resource-ID", defaultValue = "") String resourceId,
                                       @RequestHeader(value = "X-Goog-Resource-State", defaultValue = "") String state,
                                       @RequestHeader(value = "X-Goog-Message-Number", defaultValue = "") String message) {
        service.wake(channelId, token, resourceId, state,message);
        return ResponseEntity.noContent().build();
    }
}
