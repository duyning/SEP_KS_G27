/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho điện nước rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «UtilityModuleRequest.java», «ApiResponse.java», «RoomUtilityMeterBaseline.java», «BillingNotificationService.java», «PropertyUtilityConfigService.java», «UtilityModuleService.java».
 * Điểm đọc đầu tiên gồm «UtilityModuleController», «getConfig», «saveConfig», «electricityLedger», «saveElectricity», «recordElectricityBaseline», «electricityHistory».
 * UtilityModuleController.java · F01405 · docs/modules/M01.md. Tra chính sách và kiểu dữ liệu từ A00399 đến A00409 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.UtilityModuleRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.entity.RoomUtilityMeterBaseline.UtilityType;
import org.hlrcs.service.BillingNotificationService;
import org.hlrcs.service.PropertyUtilityConfigService;
import org.hlrcs.service.UtilityModuleService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho điện nước và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/utilities")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class UtilityModuleController {
    private final PropertyUtilityConfigService configService;
    private final UtilityModuleService utilityService;
    private final BillingNotificationService notificationService;

    /*
     * Xử lý GET /api/host/utilities/config.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «month» · kỳ tháng (String @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyUtilityConfigService.ConfigView>».
     * Thao tác chính đi qua «ApiResponse.success», «configService.getConfig».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · getConfig».
     * H06482 · A00399.
     */
    @GetMapping("/config")
    public ApiResponse<PropertyUtilityConfigService.ConfigView> getConfig(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) String month) {
        return ApiResponse.success(configService.getConfig(propertyId, month));
    }

    /*
     * Xử lý PUT /api/host/utilities/config.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.ConfigSave @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyUtilityConfigService.ConfigView>».
     * Thao tác chính đi qua «ApiResponse.success», «configService.saveConfig».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · saveConfig».
     * H06483 · A00400.
     */
    @PutMapping("/config")
    public ApiResponse<PropertyUtilityConfigService.ConfigView> saveConfig(
            @Valid @RequestBody UtilityModuleRequest.ConfigSave request) {
        return ApiResponse.success(configService.saveConfig(request));
    }

    /*
     * Xử lý GET /api/host/utilities/electricity.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «month» · kỳ tháng (String @RequestParam).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.ElectricityLedger>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.electricityLedger».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · electricityLedger».
     * H06484 · A00401.
     */
    @GetMapping("/electricity")
    public ApiResponse<UtilityModuleService.ElectricityLedger> electricityLedger(
            @RequestParam Integer propertyId,
            @RequestParam String month) {
        return ApiResponse.success(utilityService.electricityLedger(propertyId, month));
    }

    /*
     * Xử lý POST /api/host/utilities/electricity/save.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.ElectricitySave @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.ElectricityLedger>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.saveElectricity».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · saveElectricity».
     * H06485 · A00402.
     */
    @PostMapping("/electricity/save")
    public ApiResponse<UtilityModuleService.ElectricityLedger> saveElectricity(
            @Valid @RequestBody UtilityModuleRequest.ElectricitySave request) {
        return ApiResponse.success(utilityService.saveElectricity(request));
    }

    /*
     * Xử lý POST /api/host/utilities/electricity/baseline.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.MeterBaselineSave @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.BaselineLogItem>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.recordMeterBaseline».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · recordElectricityBaseline».
     * H06486 · A00403.
     */
    @PostMapping("/electricity/baseline")
    public ApiResponse<UtilityModuleService.BaselineLogItem> recordElectricityBaseline(
            @Valid @RequestBody UtilityModuleRequest.MeterBaselineSave request) {
        return ApiResponse.success(utilityService.recordMeterBaseline(UtilityType.ELECTRICITY, request));
    }

    /*
     * Xử lý GET /api/host/utilities/electricity/history.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «roomId» · phòng cần xử lý (Integer @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.UtilityHistory>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.history».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · electricityHistory».
     * H06487 · A00404.
     */
    @GetMapping("/electricity/history")
    public ApiResponse<UtilityModuleService.UtilityHistory> electricityHistory(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) Integer roomId) {
        return ApiResponse.success(utilityService.history(propertyId, roomId, UtilityType.ELECTRICITY));
    }

    /*
     * Xử lý GET /api/host/utilities/water.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «month» · kỳ tháng (String @RequestParam).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.WaterLedger>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.waterLedger».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · waterLedger».
     * H06488 · A00405.
     */
    @GetMapping("/water")
    public ApiResponse<UtilityModuleService.WaterLedger> waterLedger(
            @RequestParam Integer propertyId,
            @RequestParam String month) {
        return ApiResponse.success(utilityService.waterLedger(propertyId, month));
    }

    /*
     * Xử lý POST /api/host/utilities/water/save.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.WaterSave @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.WaterLedger>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.saveWater».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · saveWater».
     * H06489 · A00406.
     */
    @PostMapping("/water/save")
    public ApiResponse<UtilityModuleService.WaterLedger> saveWater(
            @Valid @RequestBody UtilityModuleRequest.WaterSave request) {
        return ApiResponse.success(utilityService.saveWater(request));
    }

    /*
     * Xử lý POST /api/host/utilities/water/baseline.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.MeterBaselineSave @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.BaselineLogItem>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.recordMeterBaseline».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · recordWaterBaseline».
     * H06490 · A00407.
     */
    @PostMapping("/water/baseline")
    public ApiResponse<UtilityModuleService.BaselineLogItem> recordWaterBaseline(
            @Valid @RequestBody UtilityModuleRequest.MeterBaselineSave request) {
        return ApiResponse.success(utilityService.recordMeterBaseline(UtilityType.WATER, request));
    }

    /*
     * Xử lý GET /api/host/utilities/water/history.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «roomId» · phòng cần xử lý (Integer @RequestParam(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<UtilityModuleService.UtilityHistory>».
     * Thao tác chính đi qua «ApiResponse.success», «utilityService.history».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · waterHistory».
     * H06491 · A00408.
     */
    @GetMapping("/water/history")
    public ApiResponse<UtilityModuleService.UtilityHistory> waterHistory(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) Integer roomId) {
        return ApiResponse.success(utilityService.history(propertyId, roomId, UtilityType.WATER));
    }

    /*
     * Xử lý POST /api/host/utilities/notify-readings.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.NotifyReadings @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.UtilityNotifyResult>».
     * Thao tác chính đi qua «ApiResponse.success», «notificationService.notifyUtilityReadings», «request.propertyId», «request.month», «request.utilityType».
     * Lời gọi cùng phương thức và đường dẫn gồm «utilities-v2.js · notifyReadings».
     * H06492 · A00409.
     */
    @PostMapping("/notify-readings")
    public ApiResponse<BillingNotificationService.UtilityNotifyResult> notifyReadings(
            @Valid @RequestBody UtilityModuleRequest.NotifyReadings request) {
        return ApiResponse.success(notificationService.notifyUtilityReadings(
                request.propertyId(), request.month(), request.utilityType(), request.tenancyKeys()));
    }
}
