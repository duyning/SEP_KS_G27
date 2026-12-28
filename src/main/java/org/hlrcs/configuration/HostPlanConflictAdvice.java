/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho chủ trọ · gói sử dụng.
 * Phụ thuộc nội bộ gồm «HostPlanController.java», «ApiResponse.java».
 * Điểm đọc đầu tiên gồm «HostPlanConflictAdvice», «conflict».
 * HostPlanConflictAdvice.java · F01333 · docs/modules/M07.md.
 */
package org.hlrcs.configuration;
import org.hlrcs.controller.HostPlanController;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
/* Tiếp nhận HTTP cho chủ trọ · gói sử dụng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestControllerAdvice(assignableTypes=HostPlanController.class)
public class HostPlanConflictAdvice {
 /*
  * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.error».
  * Trả về «ResponseEntity<?>».
  */
 @ExceptionHandler(org.springframework.orm.ObjectOptimisticLockingFailureException.class)
 public ResponseEntity<?> conflict(){return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiResponse.error("Gói đã được thay đổi ở phiên khác. Vui lòng tải lại trước khi lưu."));}
}
