/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho chủ trọ · gói sử dụng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «UserRepository.java», «AuthService.java», «HostPlanDescriptionService.java», «HostPlanService.java».
 * Được tham chiếu từ «HostPlanConflictAdvice.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanController», «hosts», «catalog», «Grant», «mine», «overview», «list».
 * HostPlanController.java · F01368 · docs/modules/M07.md. Bảng liên quan gồm users. Tra chính sách và kiểu dữ liệu từ A00147 đến A00157 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.service.*;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
/* Tiếp nhận HTTP cho chủ trọ · gói sử dụng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
public class HostPlanController {
 private final HostPlanService plans;private final AuthService auth;private final org.hlrcs.repository.UserRepository users;
 private final HostPlanDescriptionService descriptions;
 /*
  * Xử lý GET /api/admin/host-plan-hosts.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «q» (String @RequestParam(defaultValue = …)).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «q.strip», «search.length», «ApiResponse.success», «users.findByRoleAndStatusOrderByUserIdAsc», «u.getUserId».
  * Có nhánh phát sinh «org.hlrcs.exception.AppException».
  * Điểm dừng trong thân hàm gồm «(search.length() > 100) → dừng bằng ngoại lệ».
  * H06219 · A00147 · users.
  */
 @GetMapping("/api/admin/host-plan-hosts") @PreAuthorize("hasRole('ADMIN')") public Object hosts(@RequestParam(defaultValue="") String q){String search=q.strip().toLowerCase(java.util.Locale.ROOT);if(search.length()>100)throw new org.hlrcs.exception.AppException("Từ khóa quá dài.",org.springframework.http.HttpStatus.BAD_REQUEST);return ApiResponse.success(users.findByRoleAndStatusOrderByUserIdAsc(org.hlrcs.entity.enums.UserRole.ROOM_HOST,org.hlrcs.entity.enums.UserStatus.ACTIVE).stream().filter(u->(u.getUserId()+" "+u.getFullName()+" "+u.getEmail()).toLowerCase(java.util.Locale.ROOT).contains(search)).limit(50).map(u->java.util.Map.of("id",u.getUserId(),"name",java.util.Objects.toString(u.getFullName(),""),"email",java.util.Objects.toString(u.getEmail(),""))).toList());}
 /*
  * Xử lý GET /api/host/plans.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.allPlans».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · catalog».
  * H06220 · A00148.
  */
 @GetMapping("/api/host/plans") @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')") public Object catalog(){return ApiResponse.success(plans.allPlans());}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Grant». */
 public record Grant(long planId,Integer durationDays,String note,java.time.LocalDate startsOn){}
 /*
  * Xử lý GET /api/host/plan.
  * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.accessStatus», «auth.getCurrentUser».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · mine».
  * H06221 · A00149.
  */
 @GetMapping("/api/host/plan") @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')") public Object mine(){return ApiResponse.success(plans.accessStatus(auth.getCurrentUser().getUserId()));}
 /*
  * Xử lý GET /api/admin/host-plans/overview.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.overview».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · overview».
  * H06222 · A00150.
  */
 @GetMapping("/api/admin/host-plans/overview") @PreAuthorize("hasRole('ADMIN')") public Object overview(){return ApiResponse.success(plans.overview());}
 /*
  * Xử lý GET /api/admin/host-plans.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.allPlans».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · list».
  * H06223 · A00151.
  */
 @GetMapping("/api/admin/host-plans") @PreAuthorize("hasRole('ADMIN')") public Object list(){return ApiResponse.success(plans.allPlans());}
 /*
  * Xử lý POST /api/admin/host-plans.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «input» (HostPlanService.PlanInput @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.save».
  * H06224 · A00152.
  */
 @PostMapping("/api/admin/host-plans") @PreAuthorize("hasRole('ADMIN')") public Object create(@RequestBody HostPlanService.PlanInput input){return ApiResponse.success(plans.save(null,input));}
 /*
  * Xử lý POST /api/admin/host-plans/description.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «facts» (HostPlanDescriptionService.Facts @Valid @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «ApiResponse<HostPlanDescriptionService.Suggestion>».
  * Thao tác chính đi qua «ApiResponse.success», «descriptions.generate».
  * Lời gọi cùng phương thức và đường dẫn gồm «PlanDescriptionAssist.jsx · generate».
  * H06225 · A00153.
  */
 @PostMapping("/api/admin/host-plans/description")
 @PreAuthorize("hasRole('ADMIN')")
 public ApiResponse<HostPlanDescriptionService.Suggestion> describe(@Valid @RequestBody HostPlanDescriptionService.Facts facts) {
  return ApiResponse.success(descriptions.generate(facts));
 }
 /*
  * Xử lý PUT /api/admin/host-plans/{id}.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (long @PathVariable), «input» (HostPlanService.PlanInput @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.save».
  * H06226 · A00154.
  */
 @PutMapping("/api/admin/host-plans/{id}") @PreAuthorize("hasRole('ADMIN')") public Object update(@PathVariable long id,@RequestBody HostPlanService.PlanInput input){return ApiResponse.success(plans.save(id,input));}
 /*
  * Xử lý GET /api/admin/hosts/{id}/plan.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «java.util.Map.of», «plans.access», «plans.history».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · status».
  * H06227 · A00155.
  */
 @GetMapping("/api/admin/hosts/{id}/plan") @PreAuthorize("hasRole('ADMIN')") public Object status(@PathVariable int id){return ApiResponse.success(java.util.Map.of("current",plans.access(id),"history",plans.history(id)));}
 /*
  * Xử lý POST /api/admin/hosts/{id}/plan.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable), «input» (Grant @RequestBody).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.grant», «input.planId», «input.durationDays», «input.note».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · grant».
  * H06228 · A00156.
  */
 @PostMapping("/api/admin/hosts/{id}/plan") @PreAuthorize("hasRole('ADMIN')") public Object grant(@PathVariable int id,@RequestBody Grant input){return ApiResponse.success(plans.grant(id,input.planId(),input.durationDays(),input.note(),input.startsOn()));}
 /*
  * Xử lý DELETE /api/admin/hosts/{id}/plan.
  * Quy tắc HTTP theo SecurityConfig — ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
  * Đầu vào gồm «id» · định danh (int @PathVariable).
  * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasRole('ADMIN')").
  * Trả về «Object».
  * Thao tác chính đi qua «ApiResponse.success», «plans.revoke».
  * Lời gọi cùng phương thức và đường dẫn gồm «HostPlans.jsx · revoke».
  * H06229 · A00157.
  */
 @DeleteMapping("/api/admin/hosts/{id}/plan") @PreAuthorize("hasRole('ADMIN')") public Object revoke(@PathVariable int id){return ApiResponse.success(plans.revoke(id));}
}
