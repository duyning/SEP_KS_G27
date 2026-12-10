package org.hlrcs.controller;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.service.*;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
@RestController @RequiredArgsConstructor
public class HostPlanController {
 private final HostPlanService plans;private final AuthService auth;private final org.hlrcs.repository.UserRepository users;
 private final HostPlanDescriptionService descriptions;
 @GetMapping("/api/admin/host-plan-hosts") @PreAuthorize("hasRole('ADMIN')") public Object hosts(@RequestParam(defaultValue="") String q){String search=q.strip().toLowerCase(java.util.Locale.ROOT);if(search.length()>100)throw new org.hlrcs.exception.AppException("Từ khóa quá dài.",org.springframework.http.HttpStatus.BAD_REQUEST);return ApiResponse.success(users.findByRoleAndStatusOrderByUserIdAsc(org.hlrcs.entity.enums.UserRole.ROOM_HOST,org.hlrcs.entity.enums.UserStatus.ACTIVE).stream().filter(u->(u.getUserId()+" "+u.getFullName()+" "+u.getEmail()).toLowerCase(java.util.Locale.ROOT).contains(search)).limit(50).map(u->java.util.Map.of("id",u.getUserId(),"name",java.util.Objects.toString(u.getFullName(),""),"email",java.util.Objects.toString(u.getEmail(),""))).toList());}
 @GetMapping("/api/host/plans") @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')") public Object catalog(){return ApiResponse.success(plans.allPlans());}
 public record Grant(long planId,Integer durationDays,String note,java.time.LocalDate startsOn){}
 @GetMapping("/api/host/plan") @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')") public Object mine(){return ApiResponse.success(plans.accessStatus(auth.getCurrentUser().getUserId()));}
 @GetMapping("/api/admin/host-plans/overview") @PreAuthorize("hasRole('ADMIN')") public Object overview(){return ApiResponse.success(plans.overview());}
 @GetMapping("/api/admin/host-plans") @PreAuthorize("hasRole('ADMIN')") public Object list(){return ApiResponse.success(plans.allPlans());}
 @PostMapping("/api/admin/host-plans") @PreAuthorize("hasRole('ADMIN')") public Object create(@RequestBody HostPlanService.PlanInput input){return ApiResponse.success(plans.save(null,input));}
 @PostMapping("/api/admin/host-plans/description")
 @PreAuthorize("hasRole('ADMIN')")
 public ApiResponse<HostPlanDescriptionService.Suggestion> describe(@Valid @RequestBody HostPlanDescriptionService.Facts facts) {
  return ApiResponse.success(descriptions.generate(facts));
 }
 @PutMapping("/api/admin/host-plans/{id}") @PreAuthorize("hasRole('ADMIN')") public Object update(@PathVariable long id,@RequestBody HostPlanService.PlanInput input){return ApiResponse.success(plans.save(id,input));}
 @GetMapping("/api/admin/hosts/{id}/plan") @PreAuthorize("hasRole('ADMIN')") public Object status(@PathVariable int id){return ApiResponse.success(java.util.Map.of("current",plans.access(id),"history",plans.history(id)));}
 @PostMapping("/api/admin/hosts/{id}/plan") @PreAuthorize("hasRole('ADMIN')") public Object grant(@PathVariable int id,@RequestBody Grant input){return ApiResponse.success(plans.grant(id,input.planId(),input.durationDays(),input.note(),input.startsOn()));}
 @DeleteMapping("/api/admin/hosts/{id}/plan") @PreAuthorize("hasRole('ADMIN')") public Object revoke(@PathVariable int id){return ApiResponse.success(plans.revoke(id));}
}
