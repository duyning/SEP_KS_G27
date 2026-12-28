/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho cập nhật thời gian thực rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «AuthService.java», «RealtimeFlags.java», «RealtimeGateway.java».
 * Được tham chiếu từ «BillingSeedAndEmailAllowlistTests.java», «DynamicVietQrAndEmailRedesignTests.java», «InvoiceAndDebtRedesignE2ETests.java», «MultiMonthPrepaidBillingE2ETests.java», «SeparatedInvoicesE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeController», «Session», «session», «stream», «disconnect».
 * RealtimeController.java · F01390 · docs/modules/M10.md. Tra chính sách và kiểu dữ liệu từ A00285 đến A00287 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.util.*;

/* Tiếp nhận HTTP cho cập nhật thời gian thực và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequestMapping("/api/live") @RequiredArgsConstructor
public class RealtimeController {
    private static final String COOKIE="NESTHUB_LIVE";
    private final AuthService auth;
    private final RealtimeGateway gateway;
    private final RealtimeFlags flags;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phiên. */
    public record Session(@Size(max=8) List<Integer> houses,@Size(max=8) List<RealtimeGateway.DepositProof> deposits) {}
    /*
     * Giới hạn luồng sự kiện theo người dùng và phạm vi mà gateway chấp nhận. Dùng cookie phiên để kết nối SSE sau đó. Xử lý POST /api/live/session.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (Session @Valid @RequestBody), «servlet» (HttpServletRequest), «previous» (String @CookieValue(name = COOKIE, required = false)).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «auth.getCurrentUserOrNull», «servlet.getHeader», «gateway.session», «request.houses», «request.deposits».
     * Có nhánh phát sinh «org.hlrcs.exception.AppException».
     * Điểm dừng trong thân hàm gồm «(user == null && servlet.getHeader(…) != null) → dừng bằng ngoại lệ».
     * Lời gọi cùng phương thức và đường dẫn gồm «realtime-client.js · open».
     * H06364 · A00285.
     */
    @PostMapping("/session")
    public ResponseEntity<?> session(@Valid @RequestBody Session request,HttpServletRequest servlet,@CookieValue(name=COOKIE,required=false) String previous){
        var user=auth.getCurrentUserOrNull();
        if(user==null&&servlet.getHeader("Authorization")!=null)throw new org.hlrcs.exception.AppException("Phiên đăng nhập đã hết hạn.",HttpStatus.UNAUTHORIZED);
        String key=gateway.session(user,request.houses()==null?List.of():request.houses(),request.deposits()==null?List.of():request.deposits());
        gateway.revoke(previous);
        var cookie=ResponseCookie.from(COOKIE,key).httpOnly(true).secure(servlet.isSecure()).sameSite("Strict").path("/api/live").maxAge(java.time.Duration.ofMinutes(30)).build();
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie.toString()).cacheControl(CacheControl.noStore()).body(ApiResponse.success(Map.of("enabled",flags.enabled())));
    }
    /*
     * Xử lý GET /api/live/stream.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «session» (String @CookieValue(name = COOKIE, required = false)), «last» (String @RequestHeader(name = …, required = false)), «cursor» (String @RequestParam(required = false)).
     * Trả về «ResponseEntity<SseEmitter>».
     * Thao tác chính đi qua «ResponseEntity.ok», «CacheControl.noStore», «gateway.connect», «last.isBlank».
     * H06365 · A00286.
     */
    @GetMapping(value="/stream",produces=MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> stream(@CookieValue(name=COOKIE,required=false) String session,
            @RequestHeader(name="Last-Event-ID",required=false) String last,@RequestParam(required=false) String cursor){
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("X-Accel-Buffering","no")
                .body(gateway.connect(session,last==null||last.isBlank()?cursor:last));
    }
    /*
     * Xử lý DELETE /api/live/session.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «session» (String @CookieValue(name = COOKIE, required = false)).
     * Trả về «ResponseEntity<?>».
     * Thao tác chính đi qua «gateway.revoke», «ResponseEntity.ok», «ResponseCookie.from», «ApiResponse.success».
     * H06366 · A00287.
     */
    @DeleteMapping("/session") public ResponseEntity<?> disconnect(@CookieValue(name=COOKIE,required=false) String session){gateway.revoke(session);return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,ResponseCookie.from(COOKIE,"").httpOnly(true).sameSite("Strict").path("/api/live").maxAge(0).build().toString()).body(ApiResponse.success(null));}
}
