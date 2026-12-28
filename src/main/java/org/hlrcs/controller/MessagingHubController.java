/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho nhắn tin rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «User.java», «MediaType.java», «UserRole.java», «AuthService.java», «IncidentReportService.java», «MessagingService.java».
 * Điểm đọc đầu tiên gồm «MessagingHubController», «HubResponse», «GroupSendRequest», «PinRequest», «ReadRequest», «RenameRequest», «AcceptInvitationRequest».
 * MessagingHubController.java · F01379 · docs/modules/M13.md. Tra chính sách và kiểu dữ liệu từ A00228 đến A00246 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.service.*;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

/* Tiếp nhận HTTP cho nhắn tin và chuyển dữ liệu sang lớp nghiệp vụ. */
/**
 * Unified Messaging Center endpoints for automatic landlord contacts, official property groups,
 * contract email invitations, and group chat operations. Preserves /api/messaging/conversations/** unchanged.
 */
@RestController
@RequestMapping("/api/messaging")
@RequiredArgsConstructor
public class MessagingHubController {

    private final AuthService auth;
    private final PropertyGroupLifecycleService lifecycle;
    private final PropertyGroupService groupService;
    private final IncidentReportService incidentService;
    private final MessagingService directMessaging;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «HubResponse». */
    public record HubResponse(
            boolean isHost,
            List<PropertyGroupLifecycleService.LandlordContactView> landlordContacts,
            List<PropertyGroupService.GroupSummaryView> groups,
            long totalGroupUnread,
            List<IncidentReportService.EligibleRoomView> eligibleIncidentRooms,
            List<PropertyGroupLifecycleService.HostTenantContactView> hostTenantContacts,
            List<IncidentReportService.PropertyOption> hostProperties,
            long pendingIncidentCount
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhóm. */
    public record GroupSendRequest(
            String clientMessageId,
            String content,
            String messageType,
            Long replyToId,
            Boolean pin,
            String announcementCategory,
            String announcementTitle,
            Boolean notifyMembers
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «PinRequest». */
    public record PinRequest(boolean pinned) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ReadRequest». */
    public record ReadRequest(long through) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «RenameRequest». */
    public record RenameRequest(String title) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lời mời. */
    public record AcceptInvitationRequest(String token) {}

    /*
     * Tổng hợp nhóm, liên hệ chủ trọ và phòng có thể báo sự cố của người đang mở hộp thư.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<HubResponse>».
     * Thao tác chính đi qua «auth.getCurrentUser», «current.getRole», «lifecycle.findHostTenantContacts», «lifecycle.findHostPropertyOptions», «incidentService.countPendingForLandlord».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · hub».
     * H06302 · A00228.
     */
    @GetMapping("/hub")
    public ApiResponse<HubResponse> hub() {
        User current = auth.getCurrentUser();
        boolean isHost = current.getRole() == UserRole.ROOM_HOST || current.getRole() == UserRole.ADMIN;
        List<PropertyGroupLifecycleService.HostTenantContactView> hostTenants = isHost
                ? lifecycle.findHostTenantContacts(current)
                : List.of();
        List<IncidentReportService.PropertyOption> hostProps = isHost
                ? lifecycle.findHostPropertyOptions(current)
                : List.of();
        long pendingIncidents = isHost ? incidentService.countPendingForLandlord(current.getUserId()) : 0L;
        List<PropertyGroupService.GroupSummaryView> myGroups = groupService.listMyGroups();
        List<PropertyGroupLifecycleService.LandlordContactView> contacts = lifecycle.findTenantLandlordContacts(current);
        List<IncidentReportService.EligibleRoomView> eligibleRooms = incidentService.getEligibleRoomsForTenant();
        long groupUnread = myGroups.stream().mapToLong(PropertyGroupService.GroupSummaryView::unreadCount).sum();
        return ApiResponse.success(new HubResponse(
                isHost, contacts, myGroups, groupUnread, eligibleRooms, hostTenants, hostProps, pendingIncidents));
    }

    /*
     * Xử lý GET /api/messaging/conversations/{id}/search.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «q» (String @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<List<MessagingService.Message>>».
     * Thao tác chính đi qua «ApiResponse.success», «directMessaging.searchMessages».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · searchDirect».
     * H06303 · A00229.
     */
    @GetMapping("/conversations/{id}/search")
    public ApiResponse<List<MessagingService.Message>> searchDirect(
            @PathVariable Long id,
            @RequestParam(defaultValue = "") String q) {
        return ApiResponse.success(directMessaging.searchMessages(id, q));
    }

    /*
     * Xử lý GET /api/messaging/conversations/{id}/attachments.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Trả về «ApiResponse<List<MessagingMediaService.Attachment>>».
     * Thao tác chính đi qua «ApiResponse.success», «directMessaging.sharedAttachments».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · directAttachments».
     * H06304 · A00230.
     */
    @GetMapping("/conversations/{id}/attachments")
    public ApiResponse<List<MessagingMediaService.Attachment>> directAttachments(@PathVariable Long id) {
        return ApiResponse.success(directMessaging.sharedAttachments(id));
    }

    /*
     * Xử lý GET /api/messaging/conversations/{id}/incidents.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Trả về «ApiResponse<List<IncidentReportService.ReportSummaryView>>».
     * Thao tác chính đi qua «ApiResponse.success», «incidentService.listForDirectConversation».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · directIncidents».
     * H06305 · A00231.
     */
    @GetMapping("/conversations/{id}/incidents")
    public ApiResponse<List<IncidentReportService.ReportSummaryView>> directIncidents(@PathVariable Long id) {
        return ApiResponse.success(incidentService.listForDirectConversation(id));
    }

    /*
     * Xử lý GET /api/messaging/groups.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<PropertyGroupService.GroupSummaryView>>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.listMyGroups».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · listGroups».
     * H06306 · A00232.
     */
    @GetMapping("/groups")
    public ApiResponse<List<PropertyGroupService.GroupSummaryView>> listGroups() {
        return ApiResponse.success(groupService.listMyGroups());
    }

    /*
     * Xử lý GET /api/messaging/groups/{groupId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable).
     * Trả về «ApiResponse<PropertyGroupService.GroupDetailView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.getGroupDetail».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · groupDetail».
     * H06307 · A00233.
     */
    @GetMapping("/groups/{groupId}")
    public ApiResponse<PropertyGroupService.GroupDetailView> groupDetail(@PathVariable Long groupId) {
        return ApiResponse.success(groupService.getGroupDetail(groupId));
    }

    /*
     * Xử lý GET /api/messaging/groups/{groupId}/messages.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «before» (long @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<PropertyGroupService.GroupHistoryView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.getHistory».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · groupHistory».
     * H06308 · A00234.
     */
    @GetMapping("/groups/{groupId}/messages")
    public ApiResponse<PropertyGroupService.GroupHistoryView> groupHistory(
            @PathVariable Long groupId,
            @RequestParam(defaultValue = "9223372036854775807") long before) {
        return ApiResponse.success(groupService.getHistory(groupId, before));
    }

    /*
     * Xử lý GET /api/messaging/groups/{groupId}/search.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «q» (String @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<List<PropertyGroupService.GroupMessageView>>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.searchMessages».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · searchGroup».
     * H06309 · A00235.
     */
    @GetMapping("/groups/{groupId}/search")
    public ApiResponse<List<PropertyGroupService.GroupMessageView>> searchGroup(
            @PathVariable Long groupId,
            @RequestParam(defaultValue = "") String q) {
        return ApiResponse.success(groupService.searchMessages(groupId, q));
    }

    /*
     * Xử lý POST /api/messaging/groups/{groupId}/messages.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «body» · nội dung gửi (GroupSendRequest @RequestBody).
     * Trả về «ApiResponse<PropertyGroupService.GroupMessageView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.sendMessage», «body.clientMessageId», «body.content», «body.messageType».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · sendGroup».
     * H06310 · A00236.
     */
    @PostMapping(value = "/groups/{groupId}/messages", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<PropertyGroupService.GroupMessageView> sendGroupJson(
            @PathVariable Long groupId,
            @RequestBody GroupSendRequest body) {
        return ApiResponse.success(groupService.sendMessage(
                groupId,
                body.clientMessageId(),
                body.content(),
                body.messageType(),
                body.replyToId(),
                Boolean.TRUE.equals(body.pin()),
                body.announcementCategory(),
                body.announcementTitle(),
                body.notifyMembers(),
                List.of()
        ));
    }

    /*
     * Xử lý POST /api/messaging/groups/{groupId}/messages.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «details» (GroupSendRequest @RequestPart(…)), «files» · các tệp (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Trả về «ApiResponse<PropertyGroupService.GroupMessageView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.sendMessage», «details.clientMessageId», «details.content», «details.messageType».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · sendGroup».
     * H06311 · A00237.
     */
    @PostMapping(value = "/groups/{groupId}/messages", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<PropertyGroupService.GroupMessageView> sendGroupMultipart(
            @PathVariable Long groupId,
            @RequestPart("details") GroupSendRequest details,
            @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        return ApiResponse.success(groupService.sendMessage(
                groupId,
                details.clientMessageId(),
                details.content(),
                details.messageType(),
                details.replyToId(),
                Boolean.TRUE.equals(details.pin()),
                details.announcementCategory(),
                details.announcementTitle(),
                details.notifyMembers(),
                files == null ? List.of() : files
        ));
    }

    /*
     * Xử lý PATCH /api/messaging/groups/{groupId}/messages/{messageId}/pin.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «messageId» · tin nhắn (Long @PathVariable), «body» · nội dung gửi (PinRequest @RequestBody).
     * Trả về «ApiResponse<PropertyGroupService.GroupMessageView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.togglePin», «body.pinned».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · togglePin».
     * H06312 · A00238.
     */
    @PatchMapping("/groups/{groupId}/messages/{messageId}/pin")
    public ApiResponse<PropertyGroupService.GroupMessageView> togglePin(
            @PathVariable Long groupId,
            @PathVariable Long messageId,
            @RequestBody PinRequest body) {
        return ApiResponse.success(groupService.togglePin(groupId, messageId, body.pinned()));
    }

    /*
     * Xử lý PUT /api/messaging/groups/{groupId}/read.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «body» · nội dung gửi (ReadRequest @RequestBody).
     * Trả về «ApiResponse<PropertyGroupService.GroupSummaryView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.markRead», «body.through».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · markGroupRead».
     * H06313 · A00239.
     */
    @PutMapping("/groups/{groupId}/read")
    public ApiResponse<PropertyGroupService.GroupSummaryView> markGroupRead(
            @PathVariable Long groupId,
            @RequestBody ReadRequest body) {
        return ApiResponse.success(groupService.markRead(groupId, body.through()));
    }

    /*
     * Xử lý PATCH /api/messaging/groups/{groupId}/title.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «body» · nội dung gửi (RenameRequest @RequestBody).
     * Trả về «ApiResponse<PropertyGroupService.GroupSummaryView>».
     * Thao tác chính đi qua «ApiResponse.success», «groupService.renameGroup», «body.title».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · renameGroup».
     * H06314 · A00240.
     */
    @PatchMapping("/groups/{groupId}/title")
    public ApiResponse<PropertyGroupService.GroupSummaryView> renameGroup(
            @PathVariable Long groupId,
            @RequestBody RenameRequest body) {
        return ApiResponse.success(groupService.renameGroup(groupId, body.title()));
    }

    /*
     * Xử lý DELETE /api/messaging/groups/{groupId}/members/{userId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «userId» · tài khoản (Integer @PathVariable).
     * Trả về «ApiResponse<Void>».
     * Thao tác chính đi qua «groupService.removeMember», «ApiResponse.success».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · removeMember».
     * H06315 · A00241.
     */
    @DeleteMapping("/groups/{groupId}/members/{userId}")
    public ApiResponse<Void> removeMember(
            @PathVariable Long groupId,
            @PathVariable Integer userId) {
        groupService.removeMember(groupId, userId);
        return ApiResponse.success("Đã gỡ thành viên khỏi nhóm nhà trọ.", null);
    }

    /*
     * Xử lý GET /api/messaging/groups/{groupId}/attachments/{attachmentId}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable), «attachmentId» (Long @PathVariable).
     * Trả về «ResponseEntity<Resource>».
     * Thao tác chính đi qua «groupService.downloadAttachment», «ResponseEntity.ok», «MediaType.parseMediaType», «file.contentType», «ContentDisposition.inline».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · groupAttachment».
     * H06316 · A00242.
     */
    @GetMapping("/groups/{groupId}/attachments/{attachmentId}")
    public ResponseEntity<Resource> downloadGroupAttachment(
            @PathVariable Long groupId,
            @PathVariable Long attachmentId) {
        var file = groupService.downloadAttachment(groupId, attachmentId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header("Cache-Control", "private, no-store")
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Disposition", ContentDisposition.inline()
                        .filename(file.fileName(), StandardCharsets.UTF_8).build().toString())
                .body(new ByteArrayResource(file.bytes()));
    }

    /*
     * Xử lý GET /api/messaging/groups/{groupId}/incidents.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «groupId» · nhóm (Long @PathVariable).
     * Trả về «ApiResponse<List<IncidentReportService.ReportSummaryView>>».
     * Thao tác chính đi qua «ApiResponse.success», «incidentService.listForGroup».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · groupIncidents».
     * H06317 · A00243.
     */
    @GetMapping("/groups/{groupId}/incidents")
    public ApiResponse<List<IncidentReportService.ReportSummaryView>> groupIncidents(@PathVariable Long groupId) {
        return ApiResponse.success(incidentService.listForGroup(groupId));
    }

    /*
     * Xử lý POST /api/messaging/invitations/accept.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «body» · nội dung gửi (AcceptInvitationRequest @RequestBody).
     * Trả về «ApiResponse<PropertyGroupLifecycleService.AcceptedInvitationView>».
     * Thao tác chính đi qua «ApiResponse.success», «lifecycle.acceptInvitation», «body.token».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · acceptInvitation».
     * H06318 · A00244.
     */
    @PostMapping("/invitations/accept")
    public ApiResponse<PropertyGroupLifecycleService.AcceptedInvitationView> acceptInvitation(
            @RequestBody AcceptInvitationRequest body) {
        return ApiResponse.success("Bạn đã tham gia nhóm nhà trọ thành công.",
                lifecycle.acceptInvitation(body != null ? body.token() : null));
    }

    /*
     * Xử lý GET /api/messaging/contracts/{contractId}/group-status.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «contractId» · hợp đồng (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView>».
     * Thao tác chính đi qua «ApiResponse.success», «lifecycle.getContractGroupStatus».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · contractGroupStatus».
     * H06319 · A00245.
     */
    @GetMapping("/contracts/{contractId}/group-status")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView> contractGroupStatus(
            @PathVariable Long contractId) {
        return ApiResponse.success(lifecycle.getContractGroupStatus(contractId));
    }

    /*
     * Xử lý POST /api/messaging/contracts/{contractId}/resend-invite.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «contractId» · hợp đồng (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView>».
     * Thao tác chính đi qua «ApiResponse.success», «lifecycle.resendContractInvitation».
     * Lời gọi cùng phương thức và đường dẫn gồm «messaging.js · resendContractInvite».
     * H06320 · A00246.
     */
    @PostMapping("/contracts/{contractId}/resend-invite")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView> resendContractInvite(
            @PathVariable Long contractId) {
        return ApiResponse.success("Đã xử lý yêu cầu gửi lại lời mời tham gia nhóm.",
                lifecycle.resendContractInvitation(contractId));
    }
}
