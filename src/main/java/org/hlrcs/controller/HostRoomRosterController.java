package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.RoomRosterService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController @RequestMapping("/api/host/room-roster/{propertyId}")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')") @RequiredArgsConstructor
public class HostRoomRosterController {
    private final RoomRosterService service;
    @GetMapping("/template") public ResponseEntity<byte[]> template(@PathVariable Integer propertyId){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=nguoi-thue.xlsx").body(service.template(propertyId));}
    @PostMapping(value="/preview",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public ApiResponse<?> preview(@PathVariable Integer propertyId,@RequestPart("file") MultipartFile file){return ApiResponse.success(service.preview(propertyId,file));}
    @PostMapping(value="/import",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public ApiResponse<?> importFile(@PathVariable Integer propertyId,@RequestPart("file") MultipartFile file,@Valid @RequestPart("options") RoomRosterService.Options options){return ApiResponse.success(service.importFile(propertyId,file,options));}
}
