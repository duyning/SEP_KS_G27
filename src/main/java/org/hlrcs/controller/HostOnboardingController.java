/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · đăng ký mới rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «HostOnboardingService.java», «HostPropertyService.java», «PropertyEditService.java», «PropertyLocationService.java».
 * Điểm đọc đầu tiên gồm «HostOnboardingController», «current», «submit», «location», «resolveMobileLocation», «edit», «resubmit».
 * HostOnboardingController.java · F01366 · docs/modules/M04.md. Tra chính sách và kiểu dữ liệu từ A00134 đến A00140 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.*;
import org.hlrcs.dto.response.*;
import org.hlrcs.service.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

/* Tiếp nhận HTTP cho chủ trọ · đăng ký mới và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
@RequestMapping("/api/host-onboarding")
@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")
public class HostOnboardingController {
    private final HostOnboardingService onboarding;
    private final PropertyEditService edits;
    private final HostPropertyService properties;
    private final PropertyLocationService locations;
    /*
     * Xử lý GET /api/host-onboarding/current.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ApiResponse<HostOnboardingService.Current>».
     * Thao tác chính đi qua «ApiResponse.success», «onboarding.current».
     * Lời gọi cùng phương thức và đường dẫn gồm «check-onboarding-and-rebrand.cjs · stubCommonApis», «check-property-registration-wizard.cjs · run», «host-onboarding.js · current».
     * H06206 · A00134.
     */
    @GetMapping("/current") public ApiResponse<HostOnboardingService.Current> current(){return ApiResponse.success(onboarding.current());}
    /*
     * Xử lý POST /api/host-onboarding.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «account» (HostApplicationService.Submission @Valid @RequestPart), «details» (PropertyRegistrationRequest @Valid @RequestPart), «photos» (List<MultipartFile> @RequestPart), «ownership» (MultipartFile @RequestPart), «fireSafety» (MultipartFile @RequestPart).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ApiResponse<PropertyRegistrationResponse>».
     * Thao tác chính đi qua «ApiResponse.success», «onboarding.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «host-onboarding.js · submit».
     * H06207 · A00135.
     */
    @PostMapping(consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PropertyRegistrationResponse> submit(@Valid @RequestPart HostApplicationService.Submission account,
            @Valid @RequestPart PropertyRegistrationRequest details,@RequestPart List<MultipartFile> photos,
            @RequestPart MultipartFile ownership,@RequestPart MultipartFile fireSafety) throws IOException {
        return ApiResponse.success(onboarding.submit(account,details,photos,ownership,fireSafety));
    }
    /*
     * Xử lý POST /api/host-onboarding/location/resolve.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (PropertyRegistrationController.LocationInput @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ApiResponse<PropertyLocationService.Location>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.lookup», «input.input».
     * Lời gọi cùng phương thức và đường dẫn gồm «host-onboarding.js · lookup».
     * H06208 · A00136.
     */
    @PostMapping("/location/resolve")
    public ApiResponse<PropertyLocationService.Location> location(@Valid @RequestBody PropertyRegistrationController.LocationInput input){return ApiResponse.success(locations.lookup(input.input()));}
    /*
     * Xử lý POST /api/host-onboarding/location/resolve-mobile.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «input» (PropertyRegistrationController.LocationInput @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ApiResponse<PropertyLocationService.MobileLookup>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.lookupMobile», «input.input».
     * H06209 · A00137.
     */
    @PostMapping("/location/resolve-mobile")
    public ApiResponse<PropertyLocationService.MobileLookup> resolveMobileLocation(
            @Valid @RequestBody PropertyRegistrationController.LocationInput input) {
        return ApiResponse.success(locations.lookupMobile(input.input()));
    }
    /*
     * Xử lý GET /api/host-onboarding/{id}/edit.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ApiResponse<PropertyEditService.Edit>».
     * Thao tác chính đi qua «onboarding.requireOwned», «ApiResponse.success», «edits.edit».
     * Lời gọi cùng phương thức và đường dẫn gồm «host-onboarding.js · propertyEdit».
     * H06210 · A00138.
     */
    @GetMapping("/{id}/edit") public ApiResponse<PropertyEditService.Edit> edit(@PathVariable Integer id){onboarding.requireOwned(id);return ApiResponse.success(edits.edit(id));}
    /*
     * Xử lý POST /api/host-onboarding/{id}/resubmit.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «edit» (PropertyResubmissionRequest @Valid @RequestPart), «photos» (List<MultipartFile> @RequestPart(required = false)), «ownership» (MultipartFile @RequestPart(required = false)), «idCard» (MultipartFile @RequestPart(required = false)), «idCardBack» (MultipartFile @RequestPart(required = false)), «fireSafety» (MultipartFile @RequestPart(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ApiResponse<PropertyRegistrationResponse>».
     * Thao tác chính đi qua «onboarding.requireOwned», «ApiResponse.success», «edits.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «host-onboarding.js · resubmitProperty».
     * H06211 · A00139.
     */
    @PostMapping(value="/{id}/resubmit",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PropertyRegistrationResponse> resubmit(@PathVariable Integer id,@Valid @RequestPart PropertyResubmissionRequest edit,
            @RequestPart(required=false) List<MultipartFile> photos,@RequestPart(required=false) MultipartFile ownership,
            @RequestPart(required=false) MultipartFile idCard,@RequestPart(required=false) MultipartFile idCardBack,
            @RequestPart(required=false) MultipartFile fireSafety) throws IOException {
        onboarding.requireOwned(id);return ApiResponse.success(edits.submit(id,edit,photos,ownership,idCard,fireSafety,idCardBack));
    }
    /*
     * Xử lý GET /api/host-onboarding/photos/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('USER','ROOM_HOST')").
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «onboarding.requirePhoto», «properties.getPhoto», «ResponseEntity.ok», «CacheControl.noStore», «MediaType.parseMediaType».
     * Lời gọi cùng phương thức và đường dẫn gồm «host-onboarding.js · propertyPhoto».
     * H06212 · A00140.
     */
    @GetMapping("/photos/{id}") public ResponseEntity<byte[]> photo(@PathVariable Integer id){
        onboarding.requirePhoto(id);var photo=properties.getPhoto(id);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("X-Content-Type-Options","nosniff").contentType(MediaType.parseMediaType(photo.contentType())).body(photo.content());
    }
}
