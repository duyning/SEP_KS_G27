/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho nhắn tin rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «MessagingService.java».
 * Điểm đọc đầu tiên gồm «MessagingController», «Open», «Send», «Read», «inbox», «open», «history».
 * MessagingController.java · F01378 · docs/modules/M13.md. Tra chính sách và kiểu dữ liệu từ A00221 đến A00227 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.MessagingService;
import org.hlrcs.service.RoomInquiryMessagingService;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho nhắn tin và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequestMapping("/api/messaging") @RequiredArgsConstructor
public class MessagingController {
    private final MessagingService messaging;
    private final RoomInquiryMessagingService roomInquiry;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Open». */
    public record Open(Integer recipientId,MessagingService.Context context) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Send». */
    public record Send(String clientMessageId,String content,MessagingService.Context context,Long replyToId) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Read». */
    public record Read(long through) {}
    /* Dữ liệu yêu cầu chuẩn bị hỏi phòng từ trang chi tiết nhà trọ/phòng (không nhận hostId từ client). */
    public record RoomInquiryRequest(Integer propertyId,Integer roomTypeId) {}
    /* Dữ liệu gửi tin nhắn đầu tiên từ trạng thái nháp hỏi phòng. */
    public record RoomInquirySendRequest(Integer propertyId,Integer roomTypeId,String clientMessageId,String content,Boolean attachRoomCard) {}
    /*
     * Xử lý GET /api/messaging/conversations.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «page» · trang kết quả (int @RequestParam(defaultValue = …)), «q» (String @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<MessagingService.Inbox>».
     * Thao tác chính đi qua «ApiResponse.success», «messaging.inbox».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · inbox».
     * H06295 · A00221.
     */
    @GetMapping("/conversations")
    public ApiResponse<MessagingService.Inbox> inbox(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="") String q){return ApiResponse.success(messaging.inbox(page,q));}
    /*
     * Xử lý POST /api/messaging/conversations.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (Open @RequestBody).
     * Trả về «ApiResponse<MessagingService.Opened>».
     * Thao tác chính đi qua «ApiResponse.success», «messaging.open», «body.recipientId», «body.context».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · open».
     * H06296 · A00222.
     */
    @PostMapping("/conversations")
    public ApiResponse<MessagingService.Opened> open(@RequestBody Open body){return ApiResponse.success(messaging.open(body.recipientId(),body.context()));}
    /*
     * Xử lý GET /api/messaging/conversations/{id}/messages.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «before» (long @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<MessagingService.History>».
     * Thao tác chính đi qua «ApiResponse.success», «messaging.history».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · history».
     * H06297 · A00223.
     */
    @GetMapping("/conversations/{id}/messages")
    public ApiResponse<MessagingService.History> history(@PathVariable Long id,@RequestParam(defaultValue="9223372036854775807") long before){return ApiResponse.success(messaging.history(id,before));}
    /*
     * Xử lý POST /api/messaging/conversations/{id}/messages.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «body» · nội dung gửi (Send @RequestBody).
     * Trả về «ApiResponse<MessagingService.Message>».
     * Thao tác chính đi qua «ApiResponse.success», «messaging.send», «body.clientMessageId», «body.content», «body.context».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · send».
     * H06298 · A00224.
     */
    @PostMapping(value="/conversations/{id}/messages",consumes="application/json")
    public ApiResponse<MessagingService.Message> send(@PathVariable Long id,@RequestBody Send body){return ApiResponse.success(messaging.send(id,body.clientMessageId(),body.content(),body.context(),body.replyToId(),java.util.List.of()));}
    /*
     * Xử lý POST /api/messaging/conversations/{id}/messages.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «details» (Send @RequestPart), «files» · các tệp (java.util.List<org.springframework.web.multipart.MultipartFile> @RequestPart).
     * Trả về «ApiResponse<MessagingService.Message>».
     * Thao tác chính đi qua «ApiResponse.success», «messaging.send», «details.clientMessageId», «details.content», «details.context».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · send».
     * H06299 · A00225.
     */
    @PostMapping(value="/conversations/{id}/messages",consumes="multipart/form-data")
    public ApiResponse<MessagingService.Message> upload(@PathVariable Long id,@RequestPart Send details,
            @RequestPart java.util.List<org.springframework.web.multipart.MultipartFile> files){
        return ApiResponse.success(messaging.send(id,details.clientMessageId(),details.content(),details.context(),details.replyToId(),files));
    }
    /*
     * Xử lý GET /api/messaging/conversations/{id}/attachments/{attachmentId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «attachmentId» (Long @PathVariable).
     * Trả về «org.springframework.http.ResponseEntity<org.springframework.core.io.Resource>».
     * Thao tác chính đi qua «messaging.attachment», «org.springframework.http.ResponseEntity.ok», «org.springframework.http.MediaType.parseMediaType», «file.contentType», «org.springframework.http.ContentDisposition.inline».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · attachment».
     * H06300 · A00226.
     */
    @GetMapping("/conversations/{id}/attachments/{attachmentId}")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.Resource> attachment(@PathVariable Long id,@PathVariable Long attachmentId){
        var file=messaging.attachment(id,attachmentId);
        return org.springframework.http.ResponseEntity.ok().contentType(org.springframework.http.MediaType.parseMediaType(file.contentType()))
            .header("Cache-Control","private, no-store").header("X-Content-Type-Options","nosniff")
            .header("Content-Disposition",org.springframework.http.ContentDisposition.inline().filename(file.fileName(),java.nio.charset.StandardCharsets.UTF_8).build().toString())
            .body(new org.springframework.core.io.ByteArrayResource(file.bytes()));
    }
    /*
     * Xử lý PUT /api/messaging/conversations/{id}/read.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «body» · nội dung gửi (Read @RequestBody).
     * Trả về «ApiResponse<MessagingService.Conversation>».
     * Thao tác chính đi qua «ApiResponse.success», «messaging.markRead», «body.through».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · read».
     * H06301 · A00227.
     */
    @PutMapping("/conversations/{id}/read")
    public ApiResponse<MessagingService.Conversation> read(@PathVariable Long id,@RequestBody Read body){return ApiResponse.success(messaging.markRead(id,body.through()));}

    /**
     * Kiểm tra quyền nhắn tin trên trang chi tiết nhà trọ (ẩn nút Nhắn tin nếu người xem là chủ trọ sở hữu).
     */
    @GetMapping("/room-inquiry/eligibility")
    public ApiResponse<RoomInquiryMessagingService.InquiryEligibility> roomInquiryEligibility(
            @RequestParam Integer propertyId,
            @RequestParam(required = false) Integer roomTypeId) {
        return ApiResponse.success(roomInquiry.checkEligibility(propertyId, roomTypeId));
    }

    /**
     * Chuẩn bị ngữ cảnh hỏi phòng khi người thuê nhấn "Nhắn tin" tại trang chi tiết nhà trọ/loại phòng.
     * Chỉ đọc/tìm hội thoại sẵn có — không tạo hội thoại rỗng, không tự động gửi tin nhắn.
     */
    @PostMapping("/room-inquiry")
    public ApiResponse<RoomInquiryMessagingService.RoomInquiryPrepared> prepareRoomInquiry(
            @RequestBody RoomInquiryRequest body) {
        return ApiResponse.success(roomInquiry.prepareInquiry(
                body != null ? body.propertyId() : null,
                body != null ? body.roomTypeId() : null));
    }

    /**
     * Gửi tin nhắn đầu tiên từ bản nháp hỏi phòng (khi chưa tồn tại hội thoại trực tiếp).
     */
    @PostMapping(value = "/room-inquiry/send", consumes = "application/json")
    public ApiResponse<RoomInquiryMessagingService.RoomInquirySent> sendFirstRoomInquiry(
            @RequestBody RoomInquirySendRequest body) {
        return ApiResponse.success(roomInquiry.sendFirstInquiryMessage(
                body != null ? body.propertyId() : null,
                body != null ? body.roomTypeId() : null,
                body != null ? body.clientMessageId() : null,
                body != null ? body.content() : null,
                body == null || !Boolean.FALSE.equals(body.attachRoomCard()),
                java.util.List.of()));
    }

    /**
     * Gửi tin nhắn đầu tiên kèm tệp đính kèm từ bản nháp hỏi phòng.
     */
    @PostMapping(value = "/room-inquiry/send", consumes = "multipart/form-data")
    public ApiResponse<RoomInquiryMessagingService.RoomInquirySent> sendFirstRoomInquiryMultipart(
            @RequestPart("details") RoomInquirySendRequest details,
            @RequestPart(value = "files", required = false) java.util.List<org.springframework.web.multipart.MultipartFile> files) {
        return ApiResponse.success(roomInquiry.sendFirstInquiryMessage(
                details != null ? details.propertyId() : null,
                details != null ? details.roomTypeId() : null,
                details != null ? details.clientMessageId() : null,
                details != null ? details.content() : null,
                details == null || !Boolean.FALSE.equals(details.attachRoomCard()),
                files == null ? java.util.List.of() : files));
    }
}
