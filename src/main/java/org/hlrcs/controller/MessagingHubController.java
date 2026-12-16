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

    public record PinRequest(boolean pinned) {}

    public record ReadRequest(long through) {}

    public record RenameRequest(String title) {}

    public record AcceptInvitationRequest(String token) {}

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

    @GetMapping("/conversations/{id}/search")
    public ApiResponse<List<MessagingService.Message>> searchDirect(
            @PathVariable Long id,
            @RequestParam(defaultValue = "") String q) {
        return ApiResponse.success(directMessaging.searchMessages(id, q));
    }

    @GetMapping("/conversations/{id}/attachments")
    public ApiResponse<List<MessagingMediaService.Attachment>> directAttachments(@PathVariable Long id) {
        return ApiResponse.success(directMessaging.sharedAttachments(id));
    }

    @GetMapping("/conversations/{id}/incidents")
    public ApiResponse<List<IncidentReportService.ReportSummaryView>> directIncidents(@PathVariable Long id) {
        return ApiResponse.success(incidentService.listForDirectConversation(id));
    }

    @GetMapping("/groups")
    public ApiResponse<List<PropertyGroupService.GroupSummaryView>> listGroups() {
        return ApiResponse.success(groupService.listMyGroups());
    }

    @GetMapping("/groups/{groupId}")
    public ApiResponse<PropertyGroupService.GroupDetailView> groupDetail(@PathVariable Long groupId) {
        return ApiResponse.success(groupService.getGroupDetail(groupId));
    }

    @GetMapping("/groups/{groupId}/messages")
    public ApiResponse<PropertyGroupService.GroupHistoryView> groupHistory(
            @PathVariable Long groupId,
            @RequestParam(defaultValue = "9223372036854775807") long before) {
        return ApiResponse.success(groupService.getHistory(groupId, before));
    }

    @GetMapping("/groups/{groupId}/search")
    public ApiResponse<List<PropertyGroupService.GroupMessageView>> searchGroup(
            @PathVariable Long groupId,
            @RequestParam(defaultValue = "") String q) {
        return ApiResponse.success(groupService.searchMessages(groupId, q));
    }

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

    @PatchMapping("/groups/{groupId}/messages/{messageId}/pin")
    public ApiResponse<PropertyGroupService.GroupMessageView> togglePin(
            @PathVariable Long groupId,
            @PathVariable Long messageId,
            @RequestBody PinRequest body) {
        return ApiResponse.success(groupService.togglePin(groupId, messageId, body.pinned()));
    }

    @PutMapping("/groups/{groupId}/read")
    public ApiResponse<PropertyGroupService.GroupSummaryView> markGroupRead(
            @PathVariable Long groupId,
            @RequestBody ReadRequest body) {
        return ApiResponse.success(groupService.markRead(groupId, body.through()));
    }

    @PatchMapping("/groups/{groupId}/title")
    public ApiResponse<PropertyGroupService.GroupSummaryView> renameGroup(
            @PathVariable Long groupId,
            @RequestBody RenameRequest body) {
        return ApiResponse.success(groupService.renameGroup(groupId, body.title()));
    }

    @DeleteMapping("/groups/{groupId}/members/{userId}")
    public ApiResponse<Void> removeMember(
            @PathVariable Long groupId,
            @PathVariable Integer userId) {
        groupService.removeMember(groupId, userId);
        return ApiResponse.success("Đã gỡ thành viên khỏi nhóm nhà trọ.", null);
    }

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

    @GetMapping("/groups/{groupId}/incidents")
    public ApiResponse<List<IncidentReportService.ReportSummaryView>> groupIncidents(@PathVariable Long groupId) {
        return ApiResponse.success(incidentService.listForGroup(groupId));
    }

    @PostMapping("/invitations/accept")
    public ApiResponse<PropertyGroupLifecycleService.AcceptedInvitationView> acceptInvitation(
            @RequestBody AcceptInvitationRequest body) {
        return ApiResponse.success("Bạn đã tham gia nhóm nhà trọ thành công.",
                lifecycle.acceptInvitation(body != null ? body.token() : null));
    }

    @GetMapping("/contracts/{contractId}/group-status")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView> contractGroupStatus(
            @PathVariable Long contractId) {
        return ApiResponse.success(lifecycle.getContractGroupStatus(contractId));
    }

    @PostMapping("/contracts/{contractId}/resend-invite")
    @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
    public ApiResponse<PropertyGroupLifecycleService.ContractGroupStatusView> resendContractInvite(
            @PathVariable Long contractId) {
        return ApiResponse.success("Đã xử lý yêu cầu gửi lại lời mời tham gia nhóm.",
                lifecycle.resendContractInvitation(contractId));
    }
}
