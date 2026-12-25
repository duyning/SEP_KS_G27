/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho phòng · đặt cọc rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «AuthService.java», «ConditionalRead.java», «DepositStreams.java», «RoomDepositService.java», «SepayDepositSyncService.java», «SepayLinkService.java».
 * Điểm đọc đầu tiên gồm «RoomDepositController», «Create», «Token», «toString», «Select», «Cash», «Contact».
 * RoomDepositController.java · F01394 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00329 đến A00346 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import org.hlrcs.service.*;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
/* Tiếp nhận HTTP cho phòng · đặt cọc và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @lombok.RequiredArgsConstructor
public class RoomDepositController {
 private final RoomDepositService service;private final SepayLinkService sepay;private final AuthService auth;private final DepositStreams streams;private final SepayDepositSyncService sync;
 private final ConditionalRead conditional;
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Create». */
 public record Create(@Positive int roomId,@NotBlank @Size(max=120) String name,@NotBlank @Size(max=30) String phone,@NotBlank @Email @Size(max=254) String email,@NotBlank String method){}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý token. */
 public record Token(@NotBlank @Size(max=2000) String apiToken){ /* Chuẩn hóa hoặc chuyển đổi «toString» trong phạm vi token. Trả về «String». */ @Override public String toString(){return "SePay API Token [redacted]";} }
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Select». */
 public record Select(@NotBlank @Size(max=36) String id,@Size(max=2000) String apiToken){ /* Chuẩn hóa hoặc chuyển đổi «toString» trong phạm vi «Select». Trả về «String». */ @Override public String toString(){return "SePay account selection [redacted]";} }
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Cash». */
 public record Cash(@NotNull Boolean confirm){}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Contact». */
 public record Contact(@NotBlank @Size(min=2,max=120) String name,@NotBlank @Size(max=30) String phone,@NotBlank @Email @Size(max=254) String email){}
 /*
  * Xử lý GET /api/public/houses/{id}/viewing-rooms.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable), «request» · yêu cầu (org.springframework.web.context.request.WebRequest).
  * Trả về «Object».
  * Thao tác chính đi qua «conditional.respond», «service.list».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · list».
  * H06411 · A00329.
  */
 @GetMapping("/api/public/houses/{id}/viewing-rooms") public Object list(@PathVariable int id,org.springframework.web.context.request.WebRequest request){return conditional.respond(service.list(id),request);}
 /*
  * Xử lý GET /api/public/houses/{id}/viewing-rooms/{roomId}.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable), «roomId» · phòng cần xử lý (int @PathVariable).
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.detail».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · detail».
  * H06412 · A00330.
  */
 @GetMapping("/api/public/houses/{id}/viewing-rooms/{roomId}") public Object detail(@PathVariable int id,@PathVariable int roomId){return ApiResponse.success(service.detail(id,roomId));}
 /*
  * Xử lý POST /api/public/houses/{id}/deposits.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable), «r» (Create @Valid @RequestBody).
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.create», «r.roomId», «r.name», «r.phone».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · create».
  * H06413 · A00331.
  */
 @PostMapping("/api/public/houses/{id}/deposits") public Object create(@PathVariable int id,@Valid @RequestBody Create r){return ApiResponse.success(service.create(id,r.roomId(),r.name(),r.phone(),r.email(),r.method()));}
 /*
  * Xử lý GET /api/public/deposits/{code}.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «code» · mã (String @PathVariable), «token» (String @RequestHeader(…)).
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.receipt».
  * H06414 · A00332.
  */
 @GetMapping("/api/public/deposits/{code}") public Object receipt(@PathVariable String code,@RequestHeader("X-Receipt-Token") String token){return ApiResponse.success(service.receipt(code,token));}
 /*
  * Xử lý PATCH /api/public/deposits/{code}/contact.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «code» · mã (String @PathVariable), «token» (String @RequestHeader(…)), «r» (Contact @Valid @RequestBody).
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.updateContact», «r.name», «r.phone», «r.email».
  * H06415 · A00333.
  */
 @PatchMapping("/api/public/deposits/{code}/contact") public Object contact(@PathVariable String code,@RequestHeader("X-Receipt-Token") String token,@Valid @RequestBody Contact r){return ApiResponse.success(service.updateContact(code,token,r.name(),r.phone(),r.email()));}
 /*
  * Xử lý POST /api/webhook/sepay/{id}.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable), «header» (String @RequestHeader(value = …, required = false)), «body» · nội dung gửi (tools.jackson.databind.JsonNode @RequestBody).
  * Trả về «org.springframework.http.ResponseEntity<?>».
  * Thao tác chính đi qua «service.webhook», «org.springframework.http.ResponseEntity.status», «java.util.Map.of».
  * H06416 · A00334.
  */
 @PostMapping("/api/webhook/sepay/{id}") public org.springframework.http.ResponseEntity<?> hook(@PathVariable int id,@RequestHeader(value="Authorization",required=false) String header,@RequestBody tools.jackson.databind.JsonNode body){service.webhook(id,header,body);return org.springframework.http.ResponseEntity.status(201).body(java.util.Map.of("success",true));}
 /*
  * Xử lý GET /api/rooms/stream.
  * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «houseId» (int @RequestParam).
  * Trả về «Object».
  * Thao tác chính đi qua «service.list», «streams.subscribe».
  * H06417 · A00335.
  */
 @GetMapping(value="/api/rooms/stream",produces="text/event-stream") public Object stream(@RequestParam int houseId){service.list(houseId);return streams.subscribe(houseId);}
 /*
  * Xử lý GET /api/host/deposits.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.pending».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · pending».
  * H06418 · A00336.
  */
 @GetMapping("/api/host/deposits") @PreAuthorize("hasRole('ROOM_HOST')") public Object pending(){return ApiResponse.success(service.pending());}
 /*
  * Xử lý POST /api/host/deposits/{id}/handover.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (long @PathVariable).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.handover».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · handover».
  * H06419 · A00337.
  */
 @PostMapping("/api/host/deposits/{id}/handover") @PreAuthorize("hasRole('ROOM_HOST')") public Object handover(@PathVariable long id){return ApiResponse.success(service.handover(id));}
 /*
  * Xử lý POST /api/host/deposits/{id}/cash.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (long @PathVariable), «r» (Cash @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «service.cash», «r.confirm».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · cash».
  * H06420 · A00338.
  */
 @PostMapping("/api/host/deposits/{id}/cash") @PreAuthorize("hasRole('ROOM_HOST')") public Object cash(@PathVariable long id,@Valid @RequestBody Cash r){return ApiResponse.success(service.cash(id,r.confirm()));}
 /*
  * Xử lý GET /api/host/sepay.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.summary», «auth.getCurrentUser».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · link».
  * H06421 · A00339.
  */
 @GetMapping("/api/host/sepay") @PreAuthorize("hasRole('ROOM_HOST')") public Object summary(){return ApiResponse.success(sepay.summary(auth.getCurrentUser().getUserId()));}
 /*
  * Xử lý GET /api/host/sepay/accounts.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.accounts», «auth.getCurrentUser».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · accounts».
  * H06422 · A00340.
  */
 @GetMapping("/api/host/sepay/accounts") @PreAuthorize("hasRole('ROOM_HOST')") public Object accounts(){return ApiResponse.success(sepay.accounts(auth.getCurrentUser().getUserId()));}
 /*
  * Xử lý POST /api/host/sepay/connect.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «r» (Token @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.connectToken», «auth.getCurrentUser», «r.apiToken».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · connect».
  * H06423 · A00341.
  */
 @PostMapping("/api/host/sepay/connect") @PreAuthorize("hasRole('ROOM_HOST')") public Object connect(@Valid @RequestBody Token r){return ApiResponse.success(sepay.connectToken(auth.getCurrentUser().getUserId(),r.apiToken()));}
 /*
  * Xử lý POST /api/host/sepay/account.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «r» (Select @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.select», «auth.getCurrentUser», «r.apiToken», «r.id».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · select».
  * H06424 · A00342.
  */
 @PostMapping("/api/host/sepay/account") @PreAuthorize("hasRole('ROOM_HOST')") public Object select(@Valid @RequestBody Select r){return ApiResponse.success(sepay.select(auth.getCurrentUser().getUserId(),r.apiToken(),r.id()));}
 /*
  * Xử lý POST /api/host/sepay/accounts.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «r» (Token @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.inspect», «r.apiToken».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · inspect».
  * H06425 · A00343.
  */
 @PostMapping("/api/host/sepay/accounts") @PreAuthorize("hasRole('ROOM_HOST')") public Object inspect(@Valid @RequestBody Token r){return ApiResponse.success(sepay.inspect(r.apiToken()));}
 /*
  * Xử lý GET /api/host/sepay/setup.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.setup», «auth.getCurrentUser».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · setup».
  * H06426 · A00344.
  */
 @GetMapping("/api/host/sepay/setup") @PreAuthorize("hasRole('ROOM_HOST')") public Object setup(){return ApiResponse.success(sepay.setup(auth.getCurrentUser().getUserId()));}
 /*
  * Xử lý POST /api/host/sepay/sync.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sync.sync», «auth.getCurrentUser».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · sync».
  * H06427 · A00345.
  */
 @PostMapping("/api/host/sepay/sync") @PreAuthorize("hasRole('ROOM_HOST')") public Object sync(){return ApiResponse.success(sync.sync(auth.getCurrentUser().getUserId()));}
 /*
  * Xử lý DELETE /api/host/sepay.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ROOM_HOST')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «sepay.disconnect», «auth.getCurrentUser».
  * Lời gọi cùng phương thức và đường dẫn gồm «room-deposits.js · disconnect».
  * H06428 · A00346.
  */
 @DeleteMapping("/api/host/sepay") @PreAuthorize("hasRole('ROOM_HOST')") public Object disconnect(){return ApiResponse.success(sepay.disconnect(auth.getCurrentUser().getUserId()));}
}
