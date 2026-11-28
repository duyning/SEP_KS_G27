package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.BankDirectoryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/banks")
@RequiredArgsConstructor
public class BankDirectoryController {

    private final BankDirectoryService bankDirectory;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<BankDirectoryService.BankView>> list(
            @RequestParam(required = false) String q) {
        return ApiResponse.success(bankDirectory.listBanks(q));
    }

    @PostMapping("/sync")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<BankDirectoryService.SyncOutcome> sync() {
        return ApiResponse.success(bankDirectory.syncFromExternalApi());
    }
}
