package org.hlrcs.configuration;
import org.hlrcs.controller.HostPlanController;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
@RestControllerAdvice(assignableTypes=HostPlanController.class)
public class HostPlanConflictAdvice {
 @ExceptionHandler(org.springframework.orm.ObjectOptimisticLockingFailureException.class)
 public ResponseEntity<?> conflict(){return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiResponse.error("Gói đã được thay đổi ở phiên khác. Vui lòng tải lại trước khi lưu."));}
}
