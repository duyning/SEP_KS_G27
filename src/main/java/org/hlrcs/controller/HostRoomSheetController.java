package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RoomSheetData.Mapping;
import org.hlrcs.service.RoomSheetSyncService;
import org.hlrcs.service.RoomSheetSyncService.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
@RequestMapping("/api/host/room-sheet/{propertyId}")
public class HostRoomSheetController {
    private final RoomSheetSyncService service;

    public record Source(@NotBlank @Size(max = 300) String spreadsheetUrl) {}
    public record SyncRequest(@Size(max = 40) Map<@Positive Integer,
            @NotBlank @Pattern(regexp = "[a-f0-9]{64}:[0-9-]{10}:[0-9-]{10}") String> confirmedLeases) {}

    @GetMapping
    public ApiResponse<State> state(@PathVariable Integer propertyId) {
        return ApiResponse.success(service.state(propertyId));
    }

    @PostMapping("/prepare")
    public ApiResponse<State> prepare(@PathVariable Integer propertyId, @Valid @RequestBody Source request) {
        return ApiResponse.success(service.prepare(propertyId, request.spreadsheetUrl()));
    }

    @GetMapping("/columns")
    public ApiResponse<Inspection> inspect(@PathVariable Integer propertyId,
            @RequestParam(required = false) Integer tabId, @RequestParam(defaultValue = "1") int headerRow) {
        return ApiResponse.success(service.inspect(propertyId, tabId, headerRow));
    }

    @PostMapping("/preview")
    public ApiResponse<Summary> preview(@PathVariable Integer propertyId, @Valid @RequestBody Mapping mapping) {
        return ApiResponse.success(service.preview(propertyId, mapping));
    }

    @PutMapping
    public ApiResponse<State> activate(@PathVariable Integer propertyId, @Valid @RequestBody Mapping mapping) {
        return ApiResponse.success(service.activate(propertyId, mapping));
    }

    @PostMapping("/sync")
    public ApiResponse<State> sync(@PathVariable Integer propertyId, @Valid @RequestBody(required = false) SyncRequest request) {
        var confirmed = request == null || request.confirmedLeases() == null ? Map.<Integer, String>of() : request.confirmedLeases();
        return ApiResponse.success(service.syncNow(propertyId, confirmed));
    }

    @DeleteMapping
    public ApiResponse<Void> disconnect(@PathVariable Integer propertyId) {
        service.disconnect(propertyId);
        return ApiResponse.success(null);
    }
}
