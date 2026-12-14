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

@RestController @RequestMapping("/api/live") @RequiredArgsConstructor
public class RealtimeController {
    private static final String COOKIE="NESTHUB_LIVE";
    private final AuthService auth;
    private final RealtimeGateway gateway;
    private final RealtimeFlags flags;
    public record Session(@Size(max=8) List<Integer> houses,@Size(max=8) List<RealtimeGateway.DepositProof> deposits) {}
    @PostMapping("/session")
    public ResponseEntity<?> session(@Valid @RequestBody Session request,HttpServletRequest servlet,@CookieValue(name=COOKIE,required=false) String previous){
        var user=auth.getCurrentUserOrNull();
        if(user==null&&servlet.getHeader("Authorization")!=null)throw new org.hlrcs.exception.AppException("Phiên đăng nhập đã hết hạn.",HttpStatus.UNAUTHORIZED);
        String key=gateway.session(user,request.houses()==null?List.of():request.houses(),request.deposits()==null?List.of():request.deposits());
        gateway.revoke(previous);
        var cookie=ResponseCookie.from(COOKIE,key).httpOnly(true).secure(servlet.isSecure()).sameSite("Strict").path("/api/live").maxAge(java.time.Duration.ofMinutes(30)).build();
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie.toString()).cacheControl(CacheControl.noStore()).body(ApiResponse.success(Map.of("enabled",flags.enabled())));
    }
    @GetMapping(value="/stream",produces=MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> stream(@CookieValue(name=COOKIE,required=false) String session,
            @RequestHeader(name="Last-Event-ID",required=false) String last,@RequestParam(required=false) String cursor){
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).header("X-Accel-Buffering","no")
                .body(gateway.connect(session,last==null||last.isBlank()?cursor:last));
    }
    @DeleteMapping("/session") public ResponseEntity<?> disconnect(@CookieValue(name=COOKIE,required=false) String session){gateway.revoke(session);return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,ResponseCookie.from(COOKIE,"").httpOnly(true).sameSite("Strict").path("/api/live").maxAge(0).build().toString()).body(ApiResponse.success(null));}
}
