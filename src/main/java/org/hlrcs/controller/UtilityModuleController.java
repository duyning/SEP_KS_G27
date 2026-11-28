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

@RestController
@RequestMapping("/api/host/utilities")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class UtilityModuleController {
    private final PropertyUtilityConfigService configService;
    private final UtilityModuleService utilityService;
    private final BillingNotificationService notificationService;

    @GetMapping("/config")
    public ApiResponse<PropertyUtilityConfigService.ConfigView> getConfig(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) String month) {
        return ApiResponse.success(configService.getConfig(propertyId, month));
    }

    @PutMapping("/config")
    public ApiResponse<PropertyUtilityConfigService.ConfigView> saveConfig(
            @Valid @RequestBody UtilityModuleRequest.ConfigSave request) {
        return ApiResponse.success(configService.saveConfig(request));
    }

    @GetMapping("/electricity")
    public ApiResponse<UtilityModuleService.ElectricityLedger> electricityLedger(
            @RequestParam Integer propertyId,
            @RequestParam String month) {
        return ApiResponse.success(utilityService.electricityLedger(propertyId, month));
    }

    @PostMapping("/electricity/save")
    public ApiResponse<UtilityModuleService.ElectricityLedger> saveElectricity(
            @Valid @RequestBody UtilityModuleRequest.ElectricitySave request) {
        return ApiResponse.success(utilityService.saveElectricity(request));
    }

    @PostMapping("/electricity/baseline")
    public ApiResponse<UtilityModuleService.BaselineLogItem> recordElectricityBaseline(
            @Valid @RequestBody UtilityModuleRequest.MeterBaselineSave request) {
        return ApiResponse.success(utilityService.recordMeterBaseline(UtilityType.ELECTRICITY, request));
    }

    @GetMapping("/electricity/history")
    public ApiResponse<UtilityModuleService.UtilityHistory> electricityHistory(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) Integer roomId) {
        return ApiResponse.success(utilityService.history(propertyId, roomId, UtilityType.ELECTRICITY));
    }

    @GetMapping("/water")
    public ApiResponse<UtilityModuleService.WaterLedger> waterLedger(
            @RequestParam Integer propertyId,
            @RequestParam String month) {
        return ApiResponse.success(utilityService.waterLedger(propertyId, month));
    }

    @PostMapping("/water/save")
    public ApiResponse<UtilityModuleService.WaterLedger> saveWater(
            @Valid @RequestBody UtilityModuleRequest.WaterSave request) {
        return ApiResponse.success(utilityService.saveWater(request));
    }

    @PostMapping("/water/baseline")
    public ApiResponse<UtilityModuleService.BaselineLogItem> recordWaterBaseline(
            @Valid @RequestBody UtilityModuleRequest.MeterBaselineSave request) {
        return ApiResponse.success(utilityService.recordMeterBaseline(UtilityType.WATER, request));
    }

    @GetMapping("/water/history")
    public ApiResponse<UtilityModuleService.UtilityHistory> waterHistory(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) Integer roomId) {
        return ApiResponse.success(utilityService.history(propertyId, roomId, UtilityType.WATER));
    }

    @PostMapping("/notify-readings")
    public ApiResponse<BillingNotificationService.UtilityNotifyResult> notifyReadings(
            @Valid @RequestBody UtilityModuleRequest.NotifyReadings request) {
        return ApiResponse.success(notificationService.notifyUtilityReadings(
                request.propertyId(), request.month(), request.utilityType(), request.tenancyKeys()));
    }
}
