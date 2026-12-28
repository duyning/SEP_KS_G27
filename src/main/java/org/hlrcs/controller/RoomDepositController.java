package org.hlrcs.controller;
import org.hlrcs.service.*;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
@RestController @lombok.RequiredArgsConstructor
public class RoomDepositController {
 private final RoomDepositService service;private final SepayLinkService sepay;private final AuthService auth;private final DepositStreams streams;private final SepayDepositSyncService sync;
 private final ConditionalRead conditional;
 public record Create(@Positive int roomId,@NotBlank @Size(max=120) String name,@NotBlank @Size(max=30) String phone,@NotBlank @Email @Size(max=254) String email,@NotBlank String method){}
 public record Token(@NotBlank @Size(max=2000) String apiToken){ @Override public String toString(){return "SePay API Token [redacted]";} }
 public record Select(@NotBlank @Size(max=36) String id,@Size(max=2000) String apiToken){ @Override public String toString(){return "SePay account selection [redacted]";} }
 public record Cash(@NotNull Boolean confirm, @Positive @Digits(integer=14,fraction=0) java.math.BigDecimal cashAmount){}
 public record Contact(@NotBlank @Size(min=2,max=120) String name,@NotBlank @Size(max=30) String phone,@NotBlank @Email @Size(max=254) String email){}
 @GetMapping("/api/public/houses/{id}/viewing-rooms") public Object list(@PathVariable int id,org.springframework.web.context.request.WebRequest request){return conditional.respond(service.list(id),request);}
 @GetMapping("/api/public/houses/{id}/viewing-rooms/{roomId}") public Object detail(@PathVariable int id,@PathVariable int roomId){return ApiResponse.success(service.detail(id,roomId));}
 @PostMapping("/api/public/houses/{id}/deposits") public Object create(@PathVariable int id,@Valid @RequestBody Create r){return ApiResponse.success(service.create(id,r.roomId(),r.name(),r.phone(),r.email(),r.method()));}
 @GetMapping("/api/public/deposits/{code}") public Object receipt(@PathVariable String code,@RequestHeader("X-Receipt-Token") String token){return ApiResponse.success(service.receipt(code,token));}
 @PatchMapping("/api/public/deposits/{code}/contact") public Object contact(@PathVariable String code,@RequestHeader("X-Receipt-Token") String token,@Valid @RequestBody Contact r){return ApiResponse.success(service.updateContact(code,token,r.name(),r.phone(),r.email()));}
 @PostMapping("/api/webhook/sepay/{id}") public org.springframework.http.ResponseEntity<?> hook(@PathVariable int id,@RequestHeader(value="Authorization",required=false) String header,@RequestBody tools.jackson.databind.JsonNode body){service.webhook(id,header,body);return org.springframework.http.ResponseEntity.status(201).body(java.util.Map.of("success",true));}
 @GetMapping(value="/api/rooms/stream",produces="text/event-stream") public Object stream(@RequestParam int houseId){service.list(houseId);return streams.subscribe(houseId);}
 @GetMapping("/api/host/deposits") @PreAuthorize("hasRole('ROOM_HOST')") public Object pending(){return ApiResponse.success(service.pending());}
 @PostMapping("/api/host/deposits/{id}/handover") @PreAuthorize("hasRole('ROOM_HOST')") public Object handover(@PathVariable long id){return ApiResponse.success(service.handover(id));}
 @PostMapping("/api/host/deposits/{id}/cash") @PreAuthorize("hasRole('ROOM_HOST')") public Object cash(@PathVariable long id,@Valid @RequestBody Cash r){return ApiResponse.success(service.cash(id,r.confirm(),r.cashAmount()));}
 @GetMapping("/api/host/sepay") @PreAuthorize("hasRole('ROOM_HOST')") public Object summary(){return ApiResponse.success(sepay.summary(auth.getCurrentUser().getUserId()));}
 @GetMapping("/api/host/sepay/accounts") @PreAuthorize("hasRole('ROOM_HOST')") public Object accounts(){return ApiResponse.success(sepay.accounts(auth.getCurrentUser().getUserId()));}
 @PostMapping("/api/host/sepay/connect") @PreAuthorize("hasRole('ROOM_HOST')") public Object connect(@Valid @RequestBody Token r){return ApiResponse.success(sepay.connectToken(auth.getCurrentUser().getUserId(),r.apiToken()));}
 @PostMapping("/api/host/sepay/account") @PreAuthorize("hasRole('ROOM_HOST')") public Object select(@Valid @RequestBody Select r){return ApiResponse.success(sepay.select(auth.getCurrentUser().getUserId(),r.apiToken(),r.id()));}
 @PostMapping("/api/host/sepay/accounts") @PreAuthorize("hasRole('ROOM_HOST')") public Object inspect(@Valid @RequestBody Token r){return ApiResponse.success(sepay.inspect(r.apiToken()));}
 @GetMapping("/api/host/sepay/setup") @PreAuthorize("hasRole('ROOM_HOST')") public Object setup(){return ApiResponse.success(sepay.setup(auth.getCurrentUser().getUserId()));}
 @PostMapping("/api/host/sepay/sync") @PreAuthorize("hasRole('ROOM_HOST')") public Object sync(){return ApiResponse.success(sync.sync(auth.getCurrentUser().getUserId()));}
 @DeleteMapping("/api/host/sepay") @PreAuthorize("hasRole('ROOM_HOST')") public Object disconnect(){return ApiResponse.success(sepay.disconnect(auth.getCurrentUser().getUserId()));}
}
