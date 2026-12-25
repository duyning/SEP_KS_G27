/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «HostApplicationService.java».
 * Điểm đọc đầu tiên gồm «HostApplicationController», «current», «identity», «submit», «queue», «detail», «review».
 * HostApplicationController.java · F01361 · docs/modules/M04.md. Tra chính sách và kiểu dữ liệu từ A00100 đến A00105 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.service.HostApplicationService;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
/* Tiếp nhận HTTP cho chủ trọ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor @RequestMapping("/api/host-applications")
@PreAuthorize("isAuthenticated()")
public class HostApplicationController {
 private final HostApplicationService service;
 /*
  * Xử lý GET /api/host-applications/current.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
  * Trả về «ApiResponse<HostApplicationService.View>».
  * Thao tác chính đi qua «ApiResponse.success», «service.current».
  * Lời gọi cùng phương thức và đường dẫn gồm «host-applications.js · current».
  * H06182 · A00100.
  */
 @GetMapping("/current") public ApiResponse<HostApplicationService.View> current(){return ApiResponse.success(service.current());}
 /*
  * Xử lý GET /api/host-applications/{id}/identity-image.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (Integer @PathVariable), «side» (String @RequestParam(defaultValue = …)).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
  * Trả về «org.springframework.http.ResponseEntity<byte[]>».
  * Thao tác chính đi qua «service.identity», «org.springframework.http.ResponseEntity.ok», «org.springframework.http.CacheControl.noStore», «org.springframework.http.MediaType.parseMediaType», «image.contentType».
  * H06183 · A00101.
  */
 @GetMapping("/{id}/identity-image") public org.springframework.http.ResponseEntity<byte[]> identity(@PathVariable Integer id,@RequestParam(defaultValue="front") String side){
  var image=service.identity(id,side);
  return org.springframework.http.ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
   .header("X-Content-Type-Options","nosniff").header("Content-Disposition","inline; filename=identity-front")
   .contentType(org.springframework.http.MediaType.parseMediaType(image.contentType())).body(image.content());
 }
 /*
  * Xử lý POST /api/host-applications.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «request» · yêu cầu (HostApplicationService.Submission @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()") + @PreAuthorize("hasRole('USER')").
  * Trả về «ApiResponse<HostApplicationService.View>».
  * Thao tác chính đi qua «ApiResponse.success», «service.submit».
  * Lời gọi cùng phương thức và đường dẫn gồm «host-applications.js · submit».
  * H06184 · A00102.
  */
 @PostMapping @PreAuthorize("hasRole('USER')") public ApiResponse<HostApplicationService.View> submit(@Valid @RequestBody HostApplicationService.Submission request){return ApiResponse.success("Đã gửi hồ sơ. Vui lòng chờ xét duyệt.",service.submit(request));}
 /*
  * Xử lý GET /api/host-applications.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «status» · trạng thái (String @RequestParam(required = false)), «search» (String @RequestParam(required = false)), «sort» (String @RequestParam(defaultValue = …)), «page» · trang kết quả (int @RequestParam(defaultValue = …)), «size» · kích thước (int @RequestParam(defaultValue = …)).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
  * Trả về «ApiResponse<HostApplicationService.Queue>».
  * Thao tác chính đi qua «ApiResponse.success», «service.queue».
  * H06185 · A00103.
  */
 @GetMapping @PreAuthorize("hasAnyRole('STAFF','ADMIN')") public ApiResponse<HostApplicationService.Queue> queue(@RequestParam(required=false) String status,@RequestParam(required=false) String search,@RequestParam(defaultValue="NEWEST") String sort,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="8") int size){return ApiResponse.success(service.queue(status,search,sort,page,size));}
 /*
  * Xử lý GET /api/host-applications/{id}.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (Integer @PathVariable).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
  * Trả về «ApiResponse<HostApplicationService.Detail>».
  * Thao tác chính đi qua «ApiResponse.success», «service.detail».
  * H06186 · A00104.
  */
 @GetMapping("/{id}") @PreAuthorize("hasAnyRole('STAFF','ADMIN')") public ApiResponse<HostApplicationService.Detail> detail(@PathVariable Integer id){return ApiResponse.success(service.detail(id));}
 /*
  * Xử lý POST /api/host-applications/{id}/review.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (HostApplicationService.Decision @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')").
  * Trả về «ApiResponse<HostApplicationService.View>».
  * Thao tác chính đi qua «ApiResponse.success», «service.review».
  * H06187 · A00105.
  */
 @PostMapping("/{id}/review") @PreAuthorize("hasAnyRole('STAFF','ADMIN')") public ApiResponse<HostApplicationService.View> review(@PathVariable Integer id,@Valid @RequestBody HostApplicationService.Decision request){return ApiResponse.success(service.review(id,request));}
}
