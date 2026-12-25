/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho sự cố · báo cáo · dịch vụ.
 * Phụ thuộc nội bộ gồm «IncidentReportAttachment.java», «PropertyGroupMember.java», «Service.java», «UserStatus.java», «AppException.java», «BadRequestException.java», «ResourceNotFoundException.java».
 * Được tham chiếu từ «IncidentReportController.java», «MessagingHubController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReportService», «EligibleRoomView», «AttachmentView», «HistoryEntryView», «ReportSummaryView», «ReportDetailView», «DashboardStats».
 * IncidentReportService.java · F01785 · docs/modules/M13.md. Bảng liên quan gồm property_group_members, rooms, rental_contracts, incident_reports.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.IncidentReport.*;
import org.hlrcs.entity.IncidentReportAttachment.Stage;
import org.hlrcs.entity.PropertyGroupMember.MembershipStatus;
import org.hlrcs.entity.PropertyGroupMember.Role;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.MessageDigest;
import java.time.Instant;
import java.time.Year;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

/* Cung cấp «IncidentReportService» trong phạm vi sự cố · báo cáo · dịch vụ. */
/**
 * Tenant -> Landlord Incident Reporting Workflow integrated with 1-to-1 Messaging & Property Group Chat.
 */
@Service
@RequiredArgsConstructor
public class IncidentReportService {

    private static final int MAX_ATTACHMENTS_PER_ACTION = 6;

    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RentalContractRepository contracts;
    private final PropertyGroupChatRepository groups;
    private final PropertyGroupMemberRepository members;
    private final DirectConversationRepository directConversations;
    private final IncidentReportRepository reports;
    private final IncidentReportHistoryRepository histories;
    private final IncidentReportAttachmentRepository attachments;
    private final PropertyGroupLifecycleService lifecycle;
    private final PropertyGroupService groupService;
    private final MessagingService messagingService;
    private final NoticeService notices;
    private final RealtimeOutbox realtime;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
    public record EligibleRoomView(
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomNumber,
            Long contractId,
            Integer landlordId,
            String landlordName,
            Long groupId
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «AttachmentView». */
    public record AttachmentView(
            Long id,
            String stage,
            String fileName,
            String contentType,
            long size
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «HistoryEntryView». */
    public record HistoryEntryView(
            Long id,
            String previousStatus,
            String newStatus,
            String note,
            Integer changedByUserId,
            String changedByName,
            Instant createdAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý báo cáo. */
    public record ReportSummaryView(
            Long id,
            String reportCode,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomNumber,
            Integer reporterId,
            String reporterName,
            Integer landlordId,
            String landlordName,
            String category,
            String title,
            String priority,
            String status,
            String visibility,
            Long directConversationId,
            Long groupId,
            Instant estimatedCompletionAt,
            Instant createdAt,
            Instant updatedAt,
            Instant resolvedAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý báo cáo. */
    public record ReportDetailView(
            ReportSummaryView summary,
            String description,
            String resolutionNote,
            boolean canLandlordManage,
            boolean canTenantAct,
            boolean restrictedGroupView,
            List<AttachmentView> attachments,
            List<HistoryEntryView> history
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tổng quan. */
    public record DashboardStats(
            long total,
            long pending,
            long inProgress,
            long resolved
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    public record PropertyOption(Integer propertyId, String name) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · tổng quan. */
    public record LandlordDashboardView(
            DashboardStats stats,
            List<ReportSummaryView> items,
            int page,
            int totalPages,
            long totalElements,
            List<PropertyOption> properties
    ) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «u.getStatus».
     * Trả về «User» với các giá trị trực tiếp như «u».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(u.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «IncidentReportService.getEligibleRoomsForTenant», «IncidentReportService.createReport», «IncidentReportService.getDetail».
     */
    private User viewer() {
        User u = auth.getCurrentUser();
        if (u.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Tài khoản không hoạt động.", HttpStatus.FORBIDDEN);
        }
        return u;
    }

    /*
     * Thao tác chính đi qua «viewer», «PropertyGroupLifecycleService.isVerifiedEmailUser», «lifecycle.syncForVerifiedUser», «members.findActiveMembershipsWithGroup», «tenant.getUserId».
     * Trả về «List<EligibleRoomView>» với các giá trị trực tiếp như «out».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!PropertyGroupLifecycleService.isVerifiedEmailUser(tenant)) → trả về sớm», «(activeMemberships.isEmpty()) → trả về sớm», «(prop == null || prop.getOwner() == null) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «IncidentReportController.eligibleRooms», «MessagingHubController.hub», «IncidentReportService.createReport».
     */
    /**
     * Auto-resolves eligible (property, room, contract) pairs for the logged-in tenant so
     * they never have to manually retype property or room info when reporting an incident.
     */
    @Transactional
    public List<EligibleRoomView> getEligibleRoomsForTenant() {
        User tenant = viewer();
        if (!PropertyGroupLifecycleService.isVerifiedEmailUser(tenant)) return List.of();
        lifecycle.syncForVerifiedUser(tenant);

        List<PropertyGroupMember> activeMemberships = members.findActiveMembershipsWithGroup(tenant.getUserId())
                .stream()
                .filter(m -> m.getRole() == Role.TENANT && m.getRoomId() != null)
                .toList();
        if (activeMemberships.isEmpty()) return List.of();

        List<EligibleRoomView> out = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        for (PropertyGroupMember m : activeMemberships) {
            Property prop = properties.findById(m.getGroup().getPropertyId()).orElse(null);
            if (prop == null || prop.getOwner() == null) continue;
            // Also collect ALL active contracts of this tenant in this property (handles multiple rooms in 1 property)
            List<Room> propRooms = rooms.findByProperty_PropertyId(prop.getPropertyId());
            Map<Integer, Room> roomMap = propRooms.stream().collect(Collectors.toMap(Room::getRoomId, r -> r));
            List<Integer> roomIds = propRooms.stream().map(Room::getRoomId).toList();
            String email = PropertyGroupLifecycleService.normalizeEmail(tenant.getEmail());

            boolean foundContract = false;
            if (!roomIds.isEmpty() && email != null) {
                for (RentalContract c : contracts.findByOwnerIdAndRoomIdInAndStatusIn(
                        prop.getOwner().getUserId(), roomIds, List.of("ACTIVE"))) {
                    if (email.equalsIgnoreCase(lifecycle.extractContractTenantEmail(c))) {
                        Room r = roomMap.get(c.getRoomId());
                        String key = prop.getPropertyId() + ":" + c.getRoomId();
                        if (r != null && seen.add(key)) {
                            foundContract = true;
                            out.add(new EligibleRoomView(
                                    prop.getPropertyId(), prop.getName(), r.getRoomId(), r.getRoomNumber(),
                                    c.getId(), prop.getOwner().getUserId(), prop.getOwner().getFullName(),
                                    m.getGroup().getId()));
                        }
                    }
                }
            }
            if (!foundContract && m.getRoomId() != null) {
                String key = prop.getPropertyId() + ":" + m.getRoomId();
                if (seen.add(key)) {
                    out.add(new EligibleRoomView(
                            prop.getPropertyId(), prop.getName(), m.getRoomId(),
                            m.getRoomNumber() != null ? m.getRoomNumber() : "Phòng #" + m.getRoomId(),
                            m.getContractId(), prop.getOwner().getUserId(), prop.getOwner().getFullName(),
                            m.getGroup().getId()));
                }
            }
        }
        return out;
    }

    /*
     * Chọn phòng từ các hợp đồng đang có hiệu lực của người gửi. Trường hợp không có phòng đủ điều kiện bị từ chối ngay trước khi lưu ảnh và báo cáo. Thao tác chính đi qua «viewer», «getEligibleRoomsForTenant», «eligible.isEmpty», «eligible.stream», «e.propertyId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomId» · phòng cần xử lý (Integer), «rawCategory» (String), «rawTitle» (String), «rawDescription» (String), «rawPriority» (String), «rawVisibility» (String), «photos» (List<MultipartFile>).
     * Trả về «ReportDetailView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(eligible.isEmpty()) → dừng bằng ngoại lệ», «(title.length() < 3 || title.length() > 180) → dừng bằng ngoại lệ», «(description.length() < 5 || description.length() > 3000) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «IncidentReportController.createJson», «IncidentReportController.createMultipart».
     * H08140 · incident_reports, incident_report_history, property_group_chats.
     */
    @Transactional
    public ReportDetailView createReport(
            Integer propertyId,
            Integer roomId,
            String rawCategory,
            String rawTitle,
            String rawDescription,
            String rawPriority,
            String rawVisibility,
            List<MultipartFile> photos) {
        User tenant = viewer();
        List<EligibleRoomView> eligible = getEligibleRoomsForTenant();
        if (eligible.isEmpty()) {
            throw new AppException("Bạn cần có hợp đồng thuê phòng đang hiệu lực để gửi báo cáo sự cố.", HttpStatus.FORBIDDEN);
        }

        EligibleRoomView chosen;
        if (propertyId != null && roomId != null) {
            chosen = eligible.stream()
                    .filter(e -> e.propertyId().equals(propertyId) && e.roomId().equals(roomId))
                    .findFirst()
                    .orElseThrow(() -> new AppException("Bạn không có quyền báo cáo sự cố cho phòng này.", HttpStatus.FORBIDDEN));
        } else if (propertyId != null) {
            chosen = eligible.stream()
                    .filter(e -> e.propertyId().equals(propertyId))
                    .findFirst()
                    .orElseThrow(() -> new AppException("Bạn không có quyền báo cáo sự cố tại nhà trọ này.", HttpStatus.FORBIDDEN));
        } else if (eligible.size() == 1) {
            chosen = eligible.get(0);
        } else {
            throw new BadRequestException("Vui lòng chọn nhà trọ và phòng cần báo cáo sự cố.");
        }

        Category category = parseEnum(Category.class, rawCategory, Category.OTHER, "Loại sự cố không hợp lệ.");
        Priority priority = parseEnum(Priority.class, rawPriority, Priority.MEDIUM, "Mức độ ưu tiên không hợp lệ.");
        Visibility visibility = "SHARED_GROUP".equalsIgnoreCase(rawVisibility)
                ? Visibility.SHARED_GROUP : Visibility.PRIVATE_LANDLORD;

        String title = rawTitle == null ? "" : rawTitle.trim();
        String description = rawDescription == null ? "" : rawDescription.trim();
        if (title.length() < 3 || title.length() > 180) {
            throw new BadRequestException("Tiêu đề sự cố phải từ 3 đến 180 ký tự.");
        }
        if (description.length() < 5 || description.length() > 3000) {
            throw new BadRequestException("Mô tả sự cố phải từ 5 đến 3.000 ký tự.");
        }

        List<ValidatedPhoto> validPhotos = validatePhotos(photos);
        Instant now = Instant.now();

        IncidentReport saved = reports.saveAndFlush(IncidentReport.builder()
                .reportCode("SC-TMP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT))
                .propertyId(chosen.propertyId())
                .roomId(chosen.roomId())
                .roomNumber(chosen.roomNumber())
                .contractId(chosen.contractId())
                .reporterId(tenant.getUserId())
                .landlordId(chosen.landlordId())
                .category(category)
                .title(title)
                .description(description)
                .priority(priority)
                .status(Status.PENDING)
                .visibility(visibility)
                .groupId(chosen.groupId())
                .createdAt(now)
                .updatedAt(now)
                .build());

        int year = Year.now(ZoneId.of("Asia/Ho_Chi_Minh")).getValue();
        saved.setReportCode(String.format("SC-%d-%04d", year, saved.getId()));

        histories.save(IncidentReportHistory.builder()
                .report(saved)
                .previousStatus(null)
                .newStatus(Status.PENDING)
                .note("Người thuê tạo báo cáo sự cố.")
                .changedByUserId(tenant.getUserId())
                .createdAt(now)
                .build());

        savePhotos(saved, tenant.getUserId(), Stage.REPORT, validPhotos, now);

        // 1. Always post an Incident Report Card into the private 1-to-1 DM between tenant and landlord
        var openedDm = messagingService.open(chosen.landlordId(), null);
        saved.setDirectConversationId(openedDm.conversation().id());
        reports.saveAndFlush(saved);

        String dmText = String.format("Báo cáo sự cố — Phòng %s: %s", saved.getRoomNumber(), saved.getTitle());
        messagingService.send(
                openedDm.conversation().id(),
                UUID.randomUUID().toString(),
                dmText,
                new MessagingService.Context(IncidentMessagingContextResolver.KIND, saved.getId().intValue())
        );

        // 2. If tenant explicitly opted to share a common incident into the property group, post safe summary card
        if (visibility == Visibility.SHARED_GROUP && chosen.groupId() != null) {
            groups.findById(chosen.groupId()).ifPresent(g ->
                    groupService.postIncidentCardInGroup(g, tenant.getUserId(), saved));
        }

        // Notify landlord (deep-link into Host Portal Messaging)
        users.findById(chosen.landlordId()).ifPresent(landlord ->
                notices.send(landlord, "INCIDENT", "INCIDENT_CREATED",
                        "Báo cáo sự cố mới · Phòng " + saved.getRoomNumber(),
                        saved.getTitle(),
                        null, "/host/messages?tab=incidents&incident=" + saved.getId(), saved.getId().intValue(), null, null));

        emitIncidentRealtime(saved);
        return buildDetail(saved, tenant.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «reports.findById», «verifyReadAccess», «current.getUserId», «buildDetail».
     * Đầu vào gồm «reportId» (Long).
     * Trả về «ReportDetailView».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «IncidentReportController.detail».
     * H08141 · incident_reports.
     */
    @Transactional(readOnly = true)
    public ReportDetailView getDetail(Long reportId) {
        User current = viewer();
        IncidentReport report = reports.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo sự cố."));
        verifyReadAccess(report, current.getUserId());
        return buildDetail(report, current.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «reports.findById», «report.getLandlordId», «landlord.getUserId», «report.getStatus».
     * Đầu vào gồm «reportId» (Long), «rawStatus» (String), «rawNote» (String), «estimatedCompletionAt» (Instant), «resolutionPhotos» (List<MultipartFile>).
     * Trả về «ReportDetailView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!Objects.equals(report.getLandlordId(), landlord.getUserId())) → dừng bằng ngoại lệ», «(prev == Status.CANCELLED) → dừng bằng ngoại lệ», «(note != null && note.length() > 2000) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «IncidentReportController.hostUpdateJson», «IncidentReportController.hostUpdateMultipart».
     * H08142 · incident_reports, incident_report_history, users.
     */
    @Transactional
    public ReportDetailView updateByLandlord(
            Long reportId,
            String rawStatus,
            String rawNote,
            Instant estimatedCompletionAt,
            List<MultipartFile> resolutionPhotos) {
        User landlord = viewer();
        IncidentReport report = reports.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo sự cố."));
        if (!Objects.equals(report.getLandlordId(), landlord.getUserId())) {
            throw new AppException("Bạn không có quyền xử lý báo cáo sự cố này.", HttpStatus.FORBIDDEN);
        }

        Status prev = report.getStatus();
        Status next = (rawStatus == null || rawStatus.isBlank())
                ? prev
                : parseEnum(Status.class, rawStatus, null, "Trạng thái báo cáo sự cố không hợp lệ.");

        if (prev == Status.CANCELLED) {
            throw new AppException("Báo cáo đã bị hủy, không thể cập nhật thêm.", HttpStatus.CONFLICT);
        }

        String note = rawNote == null ? null : rawNote.trim();
        if (note != null && note.length() > 2000) {
            throw new BadRequestException("Ghi chú xử lý tối đa 2.000 ký tự.");
        }
        List<ValidatedPhoto> validPhotos = validatePhotos(resolutionPhotos);
        Instant now = Instant.now();

        report.setStatus(next);
        if (note != null && !note.isBlank()) {
            report.setResolutionNote(note);
        }
        if (estimatedCompletionAt != null) {
            report.setEstimatedCompletionAt(estimatedCompletionAt);
        }
        if (next == Status.RESOLVED) {
            report.setResolvedAt(now);
        } else if (prev == Status.RESOLVED && next != Status.RESOLVED) {
            report.setResolvedAt(null);
        }
        report.setUpdatedAt(now);
        reports.saveAndFlush(report);

        histories.saveAndFlush(IncidentReportHistory.builder()
                .report(report)
                .previousStatus(prev)
                .newStatus(next)
                .note(note != null && !note.isBlank() ? note : "Chủ trọ cập nhật trạng thái xử lý.")
                .changedByUserId(landlord.getUserId())
                .createdAt(now)
                .build());

        savePhotos(report, landlord.getUserId(), Stage.RESOLUTION, validPhotos, now);

        // Notify tenant
        users.findById(report.getReporterId()).ifPresent(tenant ->
                notices.send(tenant, "INCIDENT", "INCIDENT_UPDATED",
                        "Cập nhật báo cáo sự cố · Phòng " + report.getRoomNumber(),
                        "Trạng thái mới: " + statusLabel(next) + (note != null && !note.isBlank() ? " — " + note : ""),
                        null,
                        report.getDirectConversationId() != null
                                ? "/messages?conversation=" + report.getDirectConversationId() + "&incident=" + report.getId()
                                : "/messages?incident=" + report.getId(),
                        report.getId().intValue(), null, null));

        emitIncidentRealtime(report);
        return buildDetail(report, landlord.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «reports.findById», «report.getReporterId», «tenant.getUserId», «action.trim».
     * Đầu vào gồm «reportId» (Long), «action» (String), «rawNote» (String), «extraPhotos» (List<MultipartFile>).
     * Trả về «ReportDetailView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!Objects.equals(report.getReporterId(), tenant.getUserId())) → dừng bằng ngoại lệ», «(note != null && note.length() > 2000) → dừng bằng ngoại lệ», «(prev == Status.RESOLVED || prev == Status.CANCELLED) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «IncidentReportController.tenantActionJson», «IncidentReportController.tenantActionMultipart».
     * H08143 · incident_reports, incident_report_history, users.
     */
    @Transactional
    public ReportDetailView tenantAction(
            Long reportId,
            String action,
            String rawNote,
            List<MultipartFile> extraPhotos) {
        User tenant = viewer();
        IncidentReport report = reports.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo sự cố."));
        if (!Objects.equals(report.getReporterId(), tenant.getUserId())) {
            throw new AppException("Bạn không có quyền cập nhật báo cáo này.", HttpStatus.FORBIDDEN);
        }

        String act = action == null ? "" : action.trim().toUpperCase(Locale.ROOT);
        String note = rawNote == null ? null : rawNote.trim();
        if (note != null && note.length() > 2000) {
            throw new BadRequestException("Nội dung bổ sung tối đa 2.000 ký tự.");
        }
        List<ValidatedPhoto> validPhotos = validatePhotos(extraPhotos);
        Status prev = report.getStatus();
        Status next = prev;
        String historyNote;
        Instant now = Instant.now();

        switch (act) {
            case "ADD_INFO" -> {
                if (prev == Status.RESOLVED || prev == Status.CANCELLED) {
                    throw new AppException("Báo cáo đã đóng, không thể bổ sung thông tin.", HttpStatus.CONFLICT);
                }
                if ((note == null || note.isBlank()) && validPhotos.isEmpty()) {
                    throw new BadRequestException("Vui lòng nhập nội dung bổ sung hoặc đính kèm ảnh.");
                }
                historyNote = note != null && !note.isBlank() ? "Người thuê bổ sung: " + note : "Người thuê bổ sung ảnh hiện trường.";
            }
            case "CONFIRM_RESOLVED" -> {
                if (prev != Status.WAITING_CONFIRMATION && prev != Status.IN_PROGRESS) {
                    throw new AppException("Báo cáo chưa ở trạng thái chờ xác nhận hoàn thành.", HttpStatus.CONFLICT);
                }
                next = Status.RESOLVED;
                report.setResolvedAt(now);
                historyNote = note != null && !note.isBlank() ? "Người thuê xác nhận đã khắc phục: " + note : "Người thuê xác nhận sự cố đã được khắc phục.";
            }
            case "REOPEN" -> {
                if (prev != Status.WAITING_CONFIRMATION && prev != Status.RESOLVED) {
                    throw new AppException("Chỉ có thể yêu cầu xử lý lại khi chủ trọ đã báo hoàn thành hoặc chờ xác nhận.", HttpStatus.CONFLICT);
                }
                next = Status.IN_PROGRESS;
                report.setResolvedAt(null);
                historyNote = note != null && !note.isBlank() ? "Người thuê yêu cầu xử lý lại: " + note : "Người thuê báo sự cố chưa được khắc phục hoàn toàn.";
            }
            case "CANCEL" -> {
                if (prev != Status.PENDING) {
                    throw new AppException("Chỉ có thể hủy báo cáo khi đang chờ tiếp nhận.", HttpStatus.CONFLICT);
                }
                next = Status.CANCELLED;
                historyNote = note != null && !note.isBlank() ? "Người thuê hủy báo cáo: " + note : "Người thuê đã hủy báo cáo.";
            }
            default -> throw new BadRequestException("Thao tác báo cáo sự cố không hợp lệ.");
        }

        report.setStatus(next);
        report.setUpdatedAt(now);
        reports.saveAndFlush(report);

        histories.saveAndFlush(IncidentReportHistory.builder()
                .report(report)
                .previousStatus(prev)
                .newStatus(next)
                .note(historyNote)
                .changedByUserId(tenant.getUserId())
                .createdAt(now)
                .build());

        savePhotos(report, tenant.getUserId(), Stage.REPORT, validPhotos, now);

        users.findById(report.getLandlordId()).ifPresent(landlord ->
                notices.send(landlord, "INCIDENT", "INCIDENT_TENANT_UPDATE",
                        "Phản hồi sự cố · Phòng " + report.getRoomNumber(),
                        historyNote,
                        null, "/host/messages?tab=incidents&incident=" + report.getId(), report.getId().intValue(), null, null));

        emitIncidentRealtime(report);
        return buildDetail(report, tenant.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «rawStatus.isBlank», «parseEnum», «rawCategory.isBlank», «rawPriority.isBlank».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «rawStatus» (String), «rawCategory» (String), «rawPriority» (String), «query» · truy vấn (String), «page» · trang kết quả (int), «size» · kích thước (int).
     * Trả về «LandlordDashboardView».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «IncidentReportController.hostDashboard».
     * H08144 · incident_reports.
     */
    @Transactional(readOnly = true)
    public LandlordDashboardView getLandlordDashboard(
            Integer propertyId,
            String rawStatus,
            String rawCategory,
            String rawPriority,
            String query,
            int page,
            int size) {
        User landlord = viewer();
        int safePage = Math.max(0, Math.min(1000, page));
        int safeSize = Math.max(1, Math.min(50, size));

        Status status = rawStatus == null || rawStatus.isBlank() || "ALL".equalsIgnoreCase(rawStatus)
                ? null : parseEnum(Status.class, rawStatus, null, "Trạng thái lọc không hợp lệ.");
        Category category = rawCategory == null || rawCategory.isBlank() || "ALL".equalsIgnoreCase(rawCategory)
                ? null : parseEnum(Category.class, rawCategory, null, "Loại sự cố lọc không hợp lệ.");
        Priority priority = rawPriority == null || rawPriority.isBlank() || "ALL".equalsIgnoreCase(rawPriority)
                ? null : parseEnum(Priority.class, rawPriority, null, "Mức độ ưu tiên lọc không hợp lệ.");

        String cleanQ = query == null ? "" : query.trim();
        String term = cleanQ.isEmpty() ? "" : "%" + cleanQ.toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";

        Page<IncidentReport> resultPage = reports.searchForLandlord(
                landlord.getUserId(), propertyId, status, category, priority, term, PageRequest.of(safePage, safeSize));

        DashboardStats stats = new DashboardStats(
                reports.countByLandlordId(landlord.getUserId()),
                reports.countByLandlordIdAndStatus(landlord.getUserId(), Status.PENDING),
                reports.countByLandlordIdAndStatusIn(landlord.getUserId(),
                        List.of(Status.ACKNOWLEDGED, Status.IN_PROGRESS, Status.WAITING_CONFIRMATION)),
                reports.countByLandlordIdAndStatus(landlord.getUserId(), Status.RESOLVED)
        );

        List<PropertyOption> propOptions = properties.findByOwner_UserIdOrderByPropertyIdAsc(landlord.getUserId())
                .stream()
                .map(p -> new PropertyOption(p.getPropertyId(), p.getName()))
                .toList();

        return new LandlordDashboardView(
                stats,
                toSummaryViews(resultPage.getContent(), landlord.getUserId()),
                resultPage.getNumber(),
                resultPage.getTotalPages(),
                resultPage.getTotalElements(),
                propOptions
        );
    }

    /*
     * Thao tác chính đi qua «reports.countByLandlordIdAndStatus».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «long» với các giá trị trực tiếp như «0L».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(landlordId == null) → trả về sớm».
     * Điểm gọi trong mã gồm «MessagingHubController.hub».
     * H08145 · incident_reports.
     */
    @Transactional(readOnly = true)
    public long countPendingForLandlord(Integer landlordId) {
        if (landlordId == null) return 0L;
        return reports.countByLandlordIdAndStatus(landlordId, Status.PENDING);
    }

    /*
     * Thao tác chính đi qua «viewer», «toSummaryViews», «reports.findByReporterIdOrderByCreatedAtDescIdDesc», «current.getUserId».
     * Trả về «List<ReportSummaryView>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «IncidentReportController.myReports».
     * H08146 · incident_reports.
     */
    @Transactional(readOnly = true)
    public List<ReportSummaryView> listMyTenantReports() {
        User current = viewer();
        return toSummaryViews(reports.findByReporterIdOrderByCreatedAtDescIdDesc(current.getUserId()), current.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «members.findByGroup_IdAndUserIdAndMembershipStatus», «current.getUserId», «me.getGroup», «reports.findByPropertyIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «groupId» · nhóm (Long).
     * Trả về «List<ReportSummaryView>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «MessagingHubController.groupIncidents».
     * H08147 · property_group_members, incident_reports.
     */
    @Transactional(readOnly = true)
    public List<ReportSummaryView> listForGroup(Long groupId) {
        User current = viewer();
        PropertyGroupMember me = members.findByGroup_IdAndUserIdAndMembershipStatus(groupId, current.getUserId(), MembershipStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhóm nhà trọ."));
        Integer propId = me.getGroup().getPropertyId();
        List<IncidentReport> all = reports.findByPropertyIdOrderByCreatedAtDescIdDesc(propId);
        // Privacy filter: Owner sees all reports for their property; tenant sees ONLY their own reports + SHARED_GROUP reports
        List<IncidentReport> visible = all.stream()
                .filter(r -> me.getRole() == Role.OWNER
                        || Objects.equals(r.getReporterId(), current.getUserId())
                        || r.getVisibility() == Visibility.SHARED_GROUP)
                .limit(30)
                .toList();
        return toSummaryViews(visible, current.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «directConversations.findById», «c.getLowUser», «current.getUserId», «c.getHighUser».
     * Đầu vào gồm «conversationId» (Long).
     * Trả về «List<ReportSummaryView>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «MessagingHubController.directIncidents».
     * H08148 · messaging_conversations, incident_reports.
     */
    @Transactional(readOnly = true)
    public List<ReportSummaryView> listForDirectConversation(Long conversationId) {
        User current = viewer();
        DirectConversation conv = directConversations.findById(conversationId)
                .filter(c -> c.getLowUser().getUserId().equals(current.getUserId())
                        || c.getHighUser().getUserId().equals(current.getUserId()))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hội thoại."));
        Integer peerId = conv.getLowUser().getUserId().equals(current.getUserId())
                ? conv.getHighUser().getUserId() : conv.getLowUser().getUserId();

        List<IncidentReport> mine = reports.findByReporterIdOrderByCreatedAtDescIdDesc(current.getUserId()).stream()
                .filter(r -> Objects.equals(r.getLandlordId(), peerId))
                .toList();
        List<IncidentReport> asLandlord = reports.findByReporterIdOrderByCreatedAtDescIdDesc(peerId).stream()
                .filter(r -> Objects.equals(r.getLandlordId(), current.getUserId()))
                .toList();

        List<IncidentReport> combined = new ArrayList<>();
        combined.addAll(mine);
        combined.addAll(asLandlord);
        combined.sort(Comparator.comparing(IncidentReport::getCreatedAt).reversed());
        return toSummaryViews(combined.stream().limit(30).toList(), current.getUserId());
    }

    /*
     * Thao tác chính đi qua «viewer», «reports.findById», «report.getReporterId», «current.getUserId», «report.getLandlordId».
     * Đầu vào gồm «reportId» (Long), «attachmentId» (Long).
     * Trả về «CommunityImageService.ImageContent».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «IncidentReportController.downloadAttachment».
     * H08149 · incident_reports.
     */
    @Transactional(readOnly = true)
    public CommunityImageService.ImageContent downloadAttachment(Long reportId, Long attachmentId) {
        User current = viewer();
        IncidentReport report = reports.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo sự cố."));
        // Strict privacy: ONLY the reporter and the landlord can download incident photos (NEVER other group members!)
        if (!Objects.equals(report.getReporterId(), current.getUserId())
                && !Objects.equals(report.getLandlordId(), current.getUserId())) {
            throw new AppException("Bạn không có quyền xem hình ảnh riêng tư của báo cáo này.", HttpStatus.FORBIDDEN);
        }
        IncidentReportAttachment file = attachments.findById(attachmentId)
                .filter(a -> a.getReport().getId().equals(reportId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh đính kèm của báo cáo."));
        return new CommunityImageService.ImageContent(file.getContent(), file.getContentType(), file.getFileName());
    }

    /*
     * Thao tác chính đi qua «report.getReporterId», «report.getLandlordId», «report.getVisibility», «report.getGroupId», «members.findByGroup_IdAndUserIdAndMembershipStatus».
     * Đầu vào gồm «report» (IncidentReport), «userId» · tài khoản (Integer).
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(Objects.equals(report.getReporterId(), userId) || Objects.equals(report.getLandlordId(), userId)) → trả về sớm».
     * Điểm gọi trong mã gồm «IncidentReportService.getDetail».
     * H08150 · property_group_members.
     */
    private void verifyReadAccess(IncidentReport report, Integer userId) {
        if (Objects.equals(report.getReporterId(), userId) || Objects.equals(report.getLandlordId(), userId)) {
            return;
        }
        if (report.getVisibility() == Visibility.SHARED_GROUP && report.getGroupId() != null
                && members.findByGroup_IdAndUserIdAndMembershipStatus(report.getGroupId(), userId, MembershipStatus.ACTIVE).isPresent()) {
            return;
        }
        throw new ResourceNotFoundException("Không tìm thấy báo cáo sự cố hoặc bạn không có quyền xem.");
    }

    /*
     * Thao tác chính đi qua «r.getLandlordId», «r.getReporterId», «toSummaryViews», «attachments.metadata», «r.getId».
     * Đầu vào gồm «r» (IncidentReport), «viewerId» (Integer).
     * Trả về «ReportDetailView».
     * Điểm gọi trong mã gồm «IncidentReportService.createReport», «IncidentReportService.getDetail», «IncidentReportService.updateByLandlord».
     * H08151 · incident_report_history, users.
     */
    private ReportDetailView buildDetail(IncidentReport r, Integer viewerId) {
        boolean isLandlord = Objects.equals(r.getLandlordId(), viewerId);
        boolean isReporter = Objects.equals(r.getReporterId(), viewerId);
        boolean restrictedGroupView = !isLandlord && !isReporter;

        ReportSummaryView summary = toSummaryViews(List.of(r), viewerId).get(0);
        List<AttachmentView> attachViews = restrictedGroupView ? List.of()
                : attachments.metadata(r.getId()).stream()
                        .map(a -> new AttachmentView(a.getId(), a.getStage().name(), a.getFileName(), a.getContentType(), a.getByteSize()))
                        .toList();

        List<IncidentReportHistory> histRows = histories.findByReport_IdOrderByCreatedAtAscIdAsc(r.getId());
        Set<Integer> actorIds = histRows.stream().map(IncidentReportHistory::getChangedByUserId).collect(Collectors.toSet());
        Map<Integer, User> userMap = actorIds.isEmpty() ? Map.of()
                : users.findAllById(actorIds).stream().collect(Collectors.toMap(User::getUserId, u -> u));

        List<HistoryEntryView> histViews = restrictedGroupView
                ? histRows.stream().map(h -> new HistoryEntryView(
                        h.getId(),
                        h.getPreviousStatus() != null ? h.getPreviousStatus().name() : null,
                        h.getNewStatus().name(),
                        null,
                        null,
                        Objects.equals(h.getChangedByUserId(), r.getLandlordId()) ? "Chủ trọ" : "Người báo cáo",
                        h.getCreatedAt())).toList()
                : histRows.stream().map(h -> {
                    User actor = userMap.get(h.getChangedByUserId());
                    return new HistoryEntryView(
                            h.getId(),
                            h.getPreviousStatus() != null ? h.getPreviousStatus().name() : null,
                            h.getNewStatus().name(),
                            h.getNote(),
                            h.getChangedByUserId(),
                            actor != null && actor.getFullName() != null ? actor.getFullName() : "Người dùng",
                            h.getCreatedAt());
                }).toList();

        return new ReportDetailView(
                summary,
                restrictedGroupView ? "Sự cố khu vực chung đang được chủ trọ theo dõi xử lý." : r.getDescription(),
                r.getResolutionNote(),
                isLandlord && r.getStatus() != Status.CANCELLED,
                isReporter && r.getStatus() != Status.CANCELLED,
                restrictedGroupView,
                attachViews,
                histViews
        );
    }

    /*
     * Thao tác chính đi qua «rows.isEmpty», «rows.stream», «Collectors.toSet», «userIds.add», «r.getReporterId».
     * Đầu vào gồm «rows» (List<IncidentReport>), «viewerId» (Integer).
     * Trả về «List<ReportSummaryView>».
     * Điểm dừng trong thân hàm gồm «(rows.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «IncidentReportService.getLandlordDashboard», «IncidentReportService.listMyTenantReports», «IncidentReportService.listForGroup».
     * H08152 · users.
     */
    private List<ReportSummaryView> toSummaryViews(List<IncidentReport> rows, Integer viewerId) {
        if (rows.isEmpty()) return List.of();
        Set<Integer> propIds = rows.stream().map(IncidentReport::getPropertyId).collect(Collectors.toSet());
        Set<Integer> userIds = new HashSet<>();
        for (IncidentReport r : rows) {
            userIds.add(r.getReporterId());
            userIds.add(r.getLandlordId());
        }
        Map<Integer, Property> propMap = properties.findAllById(propIds).stream()
                .collect(Collectors.toMap(Property::getPropertyId, p -> p));
        Map<Integer, User> userMap = users.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getUserId, u -> u));

        return rows.stream().map(r -> {
            boolean privateAllowed = Objects.equals(r.getReporterId(), viewerId) || Objects.equals(r.getLandlordId(), viewerId);
            Property prop = propMap.get(r.getPropertyId());
            User reporter = userMap.get(r.getReporterId());
            User landlord = userMap.get(r.getLandlordId());
            return new ReportSummaryView(
                    r.getId(),
                    r.getReportCode(),
                    r.getPropertyId(),
                    prop != null ? prop.getName() : "Nhà trọ #" + r.getPropertyId(),
                    privateAllowed ? r.getRoomId() : null,
                    privateAllowed ? r.getRoomNumber() : "Khu vực chung",
                    privateAllowed ? r.getReporterId() : null,
                    privateAllowed ? (reporter != null && reporter.getFullName() != null ? reporter.getFullName() : "Người thuê") : "Thành viên nhóm",
                    r.getLandlordId(),
                    landlord != null && landlord.getFullName() != null ? landlord.getFullName() : "Chủ trọ",
                    r.getCategory().name(),
                    r.getTitle(),
                    r.getPriority().name(),
                    r.getStatus().name(),
                    r.getVisibility().name(),
                    privateAllowed ? r.getDirectConversationId() : null,
                    r.getGroupId(),
                    r.getEstimatedCompletionAt(),
                    r.getCreatedAt(),
                    r.getUpdatedAt(),
                    r.getResolvedAt()
            );
        }).toList();
    }

    /*
     * Thao tác chính đi qua «scopes.add», «report.getReporterId», «report.getLandlordId», «report.getVisibility», «report.getGroupId».
     * Đầu vào gồm «report» (IncidentReport).
     * Điểm gọi trong mã gồm «IncidentReportService.createReport», «IncidentReportService.updateByLandlord», «IncidentReportService.tenantAction».
     * H08153 · property_group_members.
     */
    private void emitIncidentRealtime(IncidentReport report) {
        Set<String> scopes = new HashSet<>();
        scopes.add("user:" + report.getReporterId());
        scopes.add("user:" + report.getLandlordId());
        if (report.getVisibility() == Visibility.SHARED_GROUP && report.getGroupId() != null) {
            for (Integer uid : members.findActiveUserIds(report.getGroupId())) {
                scopes.add("user:" + uid);
            }
        }
        realtime.record("message.created", report.getId(), scopes);
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ValidatedPhoto». */
    private record ValidatedPhoto(String fileName, String contentType, String digest, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «files.isEmpty», «files.size», «file.isEmpty», «CommunityImageService.validate», «out.add».
     * Đầu vào gồm «files» · các tệp (List<MultipartFile>).
     * Trả về «List<ValidatedPhoto>» với các giá trị trực tiếp như «out».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(files == null || files.isEmpty()) → trả về sớm», «(files.size() > MAX_ATTACHMENTS_PER_ACTION) → dừng bằng ngoại lệ», «(file == null || file.isEmpty()) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «IncidentReportService.createReport», «IncidentReportService.updateByLandlord», «IncidentReportService.tenantAction».
     */
    private List<ValidatedPhoto> validatePhotos(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) return List.of();
        if (files.size() > MAX_ATTACHMENTS_PER_ACTION) {
            throw new BadRequestException("Tối đa 6 hình ảnh cho mỗi lần gửi.");
        }
        List<ValidatedPhoto> out = new ArrayList<>();
        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) continue;
            var valid = CommunityImageService.validate(file, "photos");
            out.add(new ValidatedPhoto(valid.fileName(), valid.contentType(), sha256Hex(valid.bytes()), valid.bytes()));
        }
        return out;
    }

    /*
     * Thao tác chính đi qua «attachments.save», «IncidentReportAttachment.builder», «p.fileName», «p.contentType», «p.bytes».
     * Đầu vào gồm «report» (IncidentReport), «uploaderId» (Integer), «stage» (Stage), «photos» (List<ValidatedPhoto>), «now» (Instant).
     * Điểm gọi trong mã gồm «IncidentReportService.createReport», «IncidentReportService.updateByLandlord», «IncidentReportService.tenantAction».
     */
    private void savePhotos(IncidentReport report, Integer uploaderId, Stage stage, List<ValidatedPhoto> photos, Instant now) {
        for (ValidatedPhoto p : photos) {
            attachments.save(IncidentReportAttachment.builder()
                    .report(report)
                    .uploadedByUserId(uploaderId)
                    .stage(stage)
                    .fileName(p.fileName())
                    .contentType(p.contentType())
                    .byteSize(p.bytes().length)
                    .digest(p.digest())
                    .content(p.bytes())
                    .createdAt(now)
                    .build());
        }
        if (!photos.isEmpty()) attachments.flush();
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «Enum.valueOf», «raw.trim».
     * Đầu vào gồm «type» · loại (Class<E>), «raw» (String), «fallback» (E), «errorMsg» (String).
     * Trả về «E» với các giá trị trực tiếp như «fallback».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(fallback != null) → trả về sớm».
     * Điểm gọi trong mã gồm «IncidentReportService.createReport», «IncidentReportService.updateByLandlord», «IncidentReportService.getLandlordDashboard».
     */
    private static <E extends Enum<E>> E parseEnum(Class<E> type, String raw, E fallback, String errorMsg) {
        if (raw == null || raw.isBlank()) {
            if (fallback != null) return fallback;
            throw new BadRequestException(errorMsg);
        }
        try {
            return Enum.valueOf(type, raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException(errorMsg);
        }
    }

    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «IncidentReportService.validatePhotos».
     */
    private static String sha256Hex(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    /*
     * Xử lý «statusLabel» trong phạm vi sự cố · báo cáo · dịch vụ.
     * Đầu vào gồm «s» (Status).
     * Trả về «String».
     * Điểm gọi trong mã gồm «IncidentReportService.updateByLandlord».
     */
    public static String statusLabel(Status s) {
        return switch (s) {
            case PENDING -> "Chờ tiếp nhận";
            case ACKNOWLEDGED -> "Đã tiếp nhận";
            case IN_PROGRESS -> "Đang xử lý";
            case WAITING_CONFIRMATION -> "Chờ xác nhận";
            case RESOLVED -> "Đã hoàn thành";
            case CANCELLED -> "Đã hủy";
        };
    }
}
