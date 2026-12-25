/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho chủ trọ · gói sử dụng.
 * Phụ thuộc nội bộ gồm «HostPlanService.java».
 * Điểm đọc đầu tiên gồm «HostPlanDefaults», «run».
 * HostPlanDefaults.java · F01334 · docs/modules/M07.md.
 */
package org.hlrcs.configuration;
/* Cung cấp «HostPlanDefaults» trong phạm vi chủ trọ · gói sử dụng. */
@org.springframework.stereotype.Component @lombok.RequiredArgsConstructor
public class HostPlanDefaults implements org.springframework.boot.ApplicationRunner {
 private final org.hlrcs.service.HostPlanService plans;
 /*
  * Thao tác chính đi qua «plans.ensureFree».
  * Đầu vào gồm «args» (org.springframework.boot.ApplicationArguments).
  */
 public void run(org.springframework.boot.ApplicationArguments args){plans.ensureFree();}
}
