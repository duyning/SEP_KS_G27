/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · phòng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomRequest.java», «RoomSetupRequest.java», «RoomTenancyRequest.java», «RoomVisibilityRequest.java», «BadRequestException.java», «ConditionalRead.java», «HostRoomsService.java».
 * Điểm đọc đầu tiên gồm «HostRoomsController», «id», «list», «create», «update», «tenancyProfile», «startTenancy».
 * HostRoomsController.java · F01374 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00185 đến A00198 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomRequest;
import org.hlrcs.dto.request.RoomSetupRequest;
import org.hlrcs.dto.request.RoomTenancyRequest;
import org.hlrcs.dto.request.RoomVisibilityRequest;
import org.hlrcs.dto.response.*;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.service.HostRoomsService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

/* Tiếp nhận HTTP cho chủ trọ · phòng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequestMapping("/api/host/rooms") @RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
public class HostRoomsController {
    private final HostRoomsService service;
    private final org.hlrcs.service.ConditionalRead conditional;
    /*
     * Thao tác chính đi qua «Integer.parseInt».
     * Đầu vào gồm «value» (String).
     * Trả về «Integer» với các giá trị trực tiếp như «null», «id».
     * Có nhánh phát sinh «NumberFormatException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm», «(id < 1) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.list».
     */
    private Integer id(String value) {if(value==null)return null;try{int id=Integer.parseInt(value);if(id<1)throw new NumberFormatException();return id;}catch(NumberFormatException error){throw new BadRequestException("Mã nhà trọ hoặc loại phòng không hợp lệ.");}}
    /*
     * Xử lý GET /api/host/rooms.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (String @RequestParam(required = false)), «roomTypeId» (String @RequestParam(required = false)), «compact» (boolean @RequestParam(defaultValue = …)), «request» · yêu cầu (org.springframework.web.context.request.WebRequest).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «org.springframework.http.ResponseEntity<?>».
     * Thao tác chính đi qua «conditional.respond», «service.list», «id».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · rooms».
     * H06258 · A00185.
     */
    @GetMapping public org.springframework.http.ResponseEntity<?> list(@RequestParam(required=false) String propertyId,@RequestParam(required=false) String roomTypeId,@RequestParam(defaultValue="false") boolean compact,org.springframework.web.context.request.WebRequest request){return conditional.respond(service.list(id(propertyId),id(roomTypeId),compact),request);}
    /*
     * Xử lý POST /api/host/rooms.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<HostRoomsResponse.RoomSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.save».
     * H06259 · A00186.
     */
    @PostMapping public ApiResponse<HostRoomsResponse.RoomSummary> create(@Valid @RequestBody RoomRequest request){return ApiResponse.success(service.save(null,request));}
    /*
     * Xử lý PUT /api/host/rooms/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (RoomRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<HostRoomsResponse.RoomSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.save».
     * H06260 · A00187.
     */
    @PutMapping("/{id}") public ApiResponse<HostRoomsResponse.RoomSummary> update(@PathVariable Integer id,@Valid @RequestBody RoomRequest request){return ApiResponse.success(service.save(id,request));}
    @GetMapping("/checkout-readings")
    public ApiResponse<?> checkoutReadings(@RequestParam Integer propertyId, @RequestParam(required=false) java.time.LocalDate date) {
        return ApiResponse.success(service.checkoutReadings(propertyId, date));
    }

    @GetMapping("/{id}/tenancies")
    public ApiResponse<?> tenancyProfile(@PathVariable Integer id) {
        return ApiResponse.success(service.tenancyProfile(id));
    }

    /*
     * Xử lý POST /api/host/rooms/{id}/tenancies.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (RoomTenancyRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.startTenancy».
     * H06262 · A00189.
     */
    @PostMapping("/{id}/tenancies")
    public ApiResponse<?> startTenancy(@PathVariable Integer id, @Valid @RequestBody RoomTenancyRequest request) {
        return ApiResponse.success(service.startTenancy(id, request));
    }

    /*
     * Xử lý POST /api/host/rooms/{id}/tenancies/{key}/occupants.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «key» (String @PathVariable), «request» · yêu cầu (RoomTenancyRequest.Occupant @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.addOccupant».
     * H06263 · A00190.
     */
    @PostMapping("/{id}/tenancies/{key}/occupants")
    public ApiResponse<?> addOccupant(@PathVariable Integer id, @PathVariable String key,
                                     @Valid @RequestBody RoomTenancyRequest.Occupant request) {
        return ApiResponse.success(service.addOccupant(id, key, request));
    }

    /*
     * Xử lý POST /api/host/rooms/{id}/tenancies/{key}/occupants/{occupantId}/leave.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «key» (String @PathVariable), «occupantId» (Long @PathVariable), «request» · yêu cầu (RoomTenancyRequest.Dated @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.markOccupantLeft».
     * H06264 · A00191.
     */
    @PostMapping("/{id}/tenancies/{key}/occupants/{occupantId}/leave")
    public ApiResponse<?> markOccupantLeft(@PathVariable Integer id, @PathVariable String key, @PathVariable Long occupantId,
                                          @Valid @RequestBody RoomTenancyRequest.Dated request) {
        return ApiResponse.success(service.markOccupantLeft(id, key, occupantId, request));
    }

    /*
     * Xử lý POST /api/host/rooms/{id}/tenancies/{key}/close.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «key» (String @PathVariable), «request» · yêu cầu (RoomTenancyRequest.Dated @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<?>».
     * Thao tác chính đi qua «ApiResponse.success», «service.closeTenancy».
     * H06265 · A00192.
     */
    @PostMapping("/{id}/tenancies/{key}/close")
    public ApiResponse<?> closeTenancy(@PathVariable Integer id, @PathVariable String key,
                                      @Valid @RequestBody RoomTenancyRequest.Dated request) {
        return ApiResponse.success(service.closeTenancy(id, key, request));
    }
    /*
     * Xử lý PATCH /api/host/rooms/status.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.RoomStatusRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<java.util.List<HostRoomsResponse.RoomSummary>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.updateStatuses».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · updateRoomStatuses».
     * H06266 · A00193.
     */
    @PatchMapping("/status") public ApiResponse<java.util.List<HostRoomsResponse.RoomSummary>> updateStatuses(@Valid @RequestBody org.hlrcs.dto.request.RoomStatusRequest request){return ApiResponse.success(service.updateStatuses(request));}
    /*
     * Xử lý POST /api/host/rooms/layout.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.RoomLayoutRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<java.util.List<HostRoomsResponse.RoomSummary>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.layout».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · createRoomLayout».
     * H06267 · A00194.
     */
    @PostMapping("/layout") public ApiResponse<java.util.List<HostRoomsResponse.RoomSummary>> layout(@Valid @RequestBody org.hlrcs.dto.request.RoomLayoutRequest request){return ApiResponse.success(service.layout(request));}
    /*
     * Xử lý POST /api/host/rooms/setup.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «setup» (RoomSetupRequest @Valid @RequestPart(…)), «photos» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<HostRoomsService.SetupResult>».
     * Thao tác chính đi qua «ApiResponse.success», «service.createSetup».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · createRoomSetup».
     * H06268 · A00195.
     */
    @PostMapping(value = "/setup", consumes = "multipart/form-data")
    public ApiResponse<HostRoomsService.SetupResult> setup(@Valid @RequestPart("setup") RoomSetupRequest setup,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos) {
        return ApiResponse.success(service.createSetup(setup, photos == null ? List.of() : photos));
    }
    /*
     * Xử lý PUT /api/host/rooms/publication.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.RoomPublicationRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<java.util.List<HostRoomsResponse.RoomSummary>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.publish».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · publishRooms».
     * H06269 · A00196.
     */
    @PutMapping("/publication") public ApiResponse<java.util.List<HostRoomsResponse.RoomSummary>> publish(@Valid @RequestBody org.hlrcs.dto.request.RoomPublicationRequest request){return ApiResponse.success(service.publish(request));}
    /*
     * Xử lý PATCH /api/host/rooms/publication.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomVisibilityRequest @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<List<HostRoomsResponse.RoomSummary>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.updateVisibility».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · updateRoomVisibility».
     * H06270 · A00197.
     */
    @PatchMapping("/publication")
    public ApiResponse<List<HostRoomsResponse.RoomSummary>> updateVisibility(@Valid @RequestBody RoomVisibilityRequest request) {
        return ApiResponse.success(service.updateVisibility(request));
    }
    /*
     * Xử lý DELETE /api/host/rooms/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «service.delete», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · deleteRoom».
     * H06271 · A00198.
     */
    @DeleteMapping("/{id}") public ApiResponse<Void> delete(@PathVariable Integer id){service.delete(id);return ApiResponse.success(null);}
    @DeleteMapping("/property/{propertyId}/all") public ApiResponse<?> resetInventory(@PathVariable Integer propertyId,@Valid @RequestBody HostRoomsService.ResetInventory confirmation){return ApiResponse.success(java.util.Map.of("deleted",service.resetInventory(propertyId,confirmation)));}
}
