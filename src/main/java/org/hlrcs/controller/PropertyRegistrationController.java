/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho nhà trọ · đăng ký rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java», «PropertyResubmissionRequest.java», «ApiResponse.java», «PropertyRegistrationResponse.java», «MediaType.java», «PropertyEditService.java», «PropertyLocationService.java».
 * Điểm đọc đầu tiên gồm «PropertyRegistrationController», «LocationInput», «resolveLocation», «resolveMobileLocation», «edit», «resubmit», «eligibility».
 * PropertyRegistrationController.java · F01385 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00267 đến A00273 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.dto.response.PropertyRegistrationResponse;
import org.hlrcs.service.PropertyRegistrationService;
import org.hlrcs.service.PropertyEditService;
import org.hlrcs.dto.request.PropertyResubmissionRequest;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

/* Tiếp nhận HTTP cho nhà trọ · đăng ký và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/property-registrations")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")
public class PropertyRegistrationController {
    private final PropertyRegistrationService service;
    private final PropertyEditService edits;
    private final org.hlrcs.service.PropertyLocationService locations;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý vị trí. */
    public record LocationInput(@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=1500) String input) {}

    /*
     * Xử lý POST /api/host/property-registrations/location/resolve.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (LocationInput @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<org.hlrcs.service.PropertyLocationService.Location>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.lookup», «input.input».
     * Lời gọi cùng phương thức và đường dẫn gồm «property-location.js · lookupPropertyLocation».
     * H06342 · A00267.
     */
    @PostMapping("/location/resolve")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.Location> resolveLocation(@Valid @RequestBody LocationInput input) {
        return ApiResponse.success(locations.lookup(input.input()));
    }

    /*
     * Xử lý POST /api/host/property-registrations/location/resolve-mobile.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (LocationInput @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<org.hlrcs.service.PropertyLocationService.MobileLookup>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.lookupMobile», «input.input».
     * H06343 · A00268.
     */
    @PostMapping("/location/resolve-mobile")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.MobileLookup> resolveMobileLocation(@Valid @RequestBody LocationInput input) {
        return ApiResponse.success(locations.lookupMobile(input.input()));
    }

    /*
     * Xử lý GET /api/host/property-registrations/{id}/edit.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<PropertyEditService.Edit>».
     * Thao tác chính đi qua «ApiResponse.success», «edits.edit».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · propertyEdit».
     * H06344 · A00269.
     */
    @GetMapping("/{id}/edit")
    public ApiResponse<PropertyEditService.Edit> edit(@PathVariable Integer id) { return ApiResponse.success(edits.edit(id)); }

    /*
     * Xử lý POST /api/host/property-registrations/{id}/resubmit.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «edit» (PropertyResubmissionRequest @Valid @RequestPart), «photos» (List<MultipartFile> @RequestPart(required = false)), «ownership» (MultipartFile @RequestPart(required = false)), «idCard» (MultipartFile @RequestPart(required = false)), «fireSafety» (MultipartFile @RequestPart(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<PropertyRegistrationResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «edits.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · resubmitProperty».
     * H06345 · A00270.
     */
    @PostMapping(value="/{id}/resubmit",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PropertyRegistrationResponse> resubmit(@PathVariable Integer id,@Valid @RequestPart PropertyResubmissionRequest edit,
        @RequestPart(required=false) List<MultipartFile> photos,@RequestPart(required=false) MultipartFile ownership,
        @RequestPart(required=false) MultipartFile idCard,@RequestPart(required=false) MultipartFile fireSafety) throws IOException {
        return ApiResponse.success(edits.submit(id,edit,photos,ownership,idCard,fireSafety));
    }

    /*
     * Xử lý GET /api/host/property-registrations/eligibility.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<PropertyRegistrationService.Eligibility>».
     * Thao tác chính đi qua «ApiResponse.success», «service.eligibility».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · registrationEligibility».
     * H06346 · A00271.
     */
    @GetMapping("/eligibility")
    public ApiResponse<PropertyRegistrationService.Eligibility> eligibility() { return ApiResponse.success(service.eligibility()); }

    /*
     * Xử lý GET /api/host/property-registrations/current.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<PropertyRegistrationResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.current».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · currentRegistration».
     * H06347 · A00272.
     */
    @GetMapping("/current")
    public ApiResponse<PropertyRegistrationResponse> current() { return ApiResponse.success(service.current()); }

    /*
     * Xử lý POST /api/host/property-registrations.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «details» (PropertyRegistrationRequest @Valid @RequestPart), «photos» (List<MultipartFile> @RequestPart), «ownership» (MultipartFile @RequestPart), «idCard» (MultipartFile @RequestPart(required = false)), «fireSafety» (MultipartFile @RequestPart(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')").
     * Trả về «ApiResponse<PropertyRegistrationResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «service.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «host.js · submitRegistration».
     * H06348 · A00273.
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PropertyRegistrationResponse> submit(@Valid @RequestPart PropertyRegistrationRequest details,
            @RequestPart List<MultipartFile> photos, @RequestPart MultipartFile ownership,
            @RequestPart(required = false) MultipartFile idCard, @RequestPart(required = false) MultipartFile fireSafety) throws IOException {
        return ApiResponse.success(service.submit(details, photos, ownership, idCard, fireSafety));
    }
}
