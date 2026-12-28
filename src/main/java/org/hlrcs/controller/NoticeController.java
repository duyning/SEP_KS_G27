/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho thông báo rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «NoticeService.java».
 * Điểm đọc đầu tiên gồm «NoticeController», «AdminInput», «admin», «viewing», «feed», «counts», «read».
 * NoticeController.java · F01380 · docs/modules/M10.md. Bảng liên quan gồm users. Tra chính sách và kiểu dữ liệu từ A00247 đến A00252 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import lombok.RequiredArgsConstructor;
import org.hlrcs.service.NoticeService;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
/* Tiếp nhận HTTP cho thông báo và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor @RequestMapping("/api/notifications")
public class NoticeController {
 private final NoticeService service;
 private final org.hlrcs.repository.UserRepository users;
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý quản trị. */
 public record AdminInput(@jakarta.validation.constraints.NotNull Integer recipientId,@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=255)String title,@jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=3500)String content,@jakarta.validation.constraints.Size(max=200)String effectivePeriod){}
 /*
  * Xử lý POST /api/notifications/admin.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «input» (AdminInput @jakarta.validation.Valid @RequestBody).
  * Trả về «ApiResponse<Void>».
  * Thao tác chính đi qua «users.findById», «input.recipientId», «service.send», «input.title», «input.content».
  * H06321 · A00247 · users.
  */
 @PostMapping("/admin") @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
 public ApiResponse<Void> admin(@jakarta.validation.Valid @RequestBody AdminInput input){var recipient=users.findById(input.recipientId()).orElseThrow(()->new org.hlrcs.exception.ResourceNotFoundException("Không tìm thấy tài khoản."));service.send(recipient,"ADMIN","ANNOUNCEMENT",input.title(),input.content(),input.effectivePeriod(),null,null,null,null);return ApiResponse.success(null);}
 /*
  * Xử lý GET /api/notifications/{id}/viewing.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (String @PathVariable).
  * Trả về «ApiResponse<org.hlrcs.dto.response.ViewingResponses.Viewing>».
  * Thao tác chính đi qua «ApiResponse.success», «service.viewing».
  * Lời gọi cùng phương thức và đường dẫn gồm «notices.js · viewing».
  * H06322 · A00248.
  */
 @GetMapping("/{id}/viewing") public ApiResponse<org.hlrcs.dto.response.ViewingResponses.Viewing> viewing(@PathVariable String id){return ApiResponse.success(service.viewing(id));}
 /*
  * Xử lý GET /api/notifications.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «category» (String @RequestParam(defaultValue = …)), «kind» (String @RequestParam(defaultValue = …)), «q» (String @RequestParam(defaultValue = …)), «before» (String @RequestParam(defaultValue = …)).
  * Trả về «ApiResponse<NoticeService.Feed>».
  * Thao tác chính đi qua «ApiResponse.success», «service.feed».
  * H06323 · A00249.
  */
 @GetMapping public ApiResponse<NoticeService.Feed> feed(@RequestParam(defaultValue="ALL")String category,@RequestParam(defaultValue="")String kind,@RequestParam(defaultValue="")String q,@RequestParam(defaultValue="")String before){return ApiResponse.success(service.feed(category,kind,q,before));}
 /*
  * Xử lý GET /api/notifications/counts.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Trả về «ApiResponse<java.util.Map<String, Long>>».
  * Thao tác chính đi qua «ApiResponse.success», «service.counts».
  * Lời gọi cùng phương thức và đường dẫn gồm «notices.js · counts».
  * H06324 · A00250.
  */
 @GetMapping("/counts") public ApiResponse<java.util.Map<String,Long>> counts(){return ApiResponse.success(service.counts());}
 /*
  * Xử lý PUT /api/notifications/{id}/read.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (String @PathVariable).
  * Trả về «ApiResponse<NoticeService.Item>».
  * Thao tác chính đi qua «ApiResponse.success», «service.read».
  * Lời gọi cùng phương thức và đường dẫn gồm «notices.js · read».
  * H06325 · A00251.
  */
 @PutMapping("/{id}/read") public ApiResponse<NoticeService.Item> read(@PathVariable String id){return ApiResponse.success(service.read(id));}
 /*
  * Xử lý PUT /api/notifications/read-all.
  * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Trả về «ApiResponse<Void>».
  * Thao tác chính đi qua «service.readAll», «ApiResponse.success».
  * Lời gọi cùng phương thức và đường dẫn gồm «notices.js · readAll».
  * H06326 · A00252.
  */
 @PutMapping("/read-all") public ApiResponse<Void> all(){service.readAll();return ApiResponse.success(null);}
}
