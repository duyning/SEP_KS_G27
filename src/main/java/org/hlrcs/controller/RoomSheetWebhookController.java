package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.service.RoomSheetSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class RoomSheetWebhookController {
    private final RoomSheetSyncService service;

    @PostMapping(RoomSheetSyncService.WEBHOOK_PATH)
    public ResponseEntity<Void> notify(@RequestHeader(value = "X-Goog-Channel-ID", defaultValue = "") String channelId,
                                       @RequestHeader(value = "X-Goog-Channel-Token", defaultValue = "") String token,
                                       @RequestHeader(value = "X-Goog-Resource-ID", defaultValue = "") String resourceId,
                                       @RequestHeader(value = "X-Goog-Resource-State", defaultValue = "") String state) {
        service.wake(channelId, token, resourceId, state);
        return ResponseEntity.noContent().build();
    }
}
