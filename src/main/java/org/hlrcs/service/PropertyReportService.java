/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Luồng nghiệp vụ Báo cáo thông tin nhà trọ (target_type = PROPERTY):
 *   1. Người dùng gửi báo cáo (POST /api/properties/{propertyId}/reports) -> lưu bảng reports (PENDING)
 *      và tự động gửi thông báo tới các tài khoản STAFF đang hoạt động.
 *   2. Staff/Admin xem chi tiết báo cáo (GET /api/staff/property-reports/{reportId}).
 *   3. Staff/Admin xử lý & phản hồi (POST /api/staff/property-reports/{reportId}/resolve):
 *      - Cập nhật trạng thái RESOLVED / DISMISSED, handler, resolution_note, resolved_at.
 *      - Ghi nhật ký kiểm duyệt vào bảng moderation_logs (target_type = PROPERTY_REPORT).
 *      - Gửi thông báo phản hồi lại cho người báo cáo (và tùy chọn gửi nhắc chỉnh sửa cho Chủ trọ khi RESOLVED).
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.ModerationLog;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.Report;
import org.hlrcs.entity.enums.ReportStatus;
import org.hlrcs.entity.enums.ReportTargetType;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.ModerationLogRepository;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.ReportRepository;
import org.hlrcs.repository.RoomTypeRepository;
import org.hlrcs.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PropertyReportService {

    private static final Map<String, String> REASON_LABELS = Map.of(
            "PRICE", "Thông tin giá thuê",
            "LOCATION", "Địa chỉ / vị trí không chính xác",
            "IMAGE", "Hình ảnh không đúng thực tế",
            "CONTACT", "Thông tin liên hệ",
            "OTHER", "Vấn đề khác"
    );

    private static final Set<ReportStatus> OPEN_STATUSES = Set.of(
            ReportStatus.PENDING,
            ReportStatus.OPEN
    );

    private final AuthService auth;
    private final PropertyRepository properties;
    private final RoomTypeRepository roomTypes;
    private final ReportRepository reports;
    private final UserRepository users;
    private final ModerationLogRepository logs;
    private final NoticeService notices;

    public record SubmittedReport(
            Integer reportId,
            Integer propertyId,
            String reasonCode,
            String status,
            LocalDateTime createdAt
    ) {}

    public record PropertyReportDetail(
            Integer reportId,
            Integer propertyId,
            String propertyName,
            String propertyAddress,
            String propertyStatus,
            String reportTitle,
            String hostName,
            String hostEmail,
            String hostPhone,
            String reporterName,
            String reporterEmail,
            String reasonCode,
            String reasonLabel,
            String reasonContent,
            String status,
            String handlerName,
            String resolutionNote,
            LocalDateTime resolvedAt,
            LocalDateTime createdAt,
            String publicListingUrl
    ) {}

    /**
     * Lưu báo cáo thông tin nhà trọ mới từ người dùng đã đăng nhập và gửi thông báo tới đội ngũ STAFF.
     */
    @Transactional
    public SubmittedReport submit(Integer propertyId, Integer roomTypeId, String reasonCode, String note) {
        var reporter = auth.getCurrentUser();
        var property = properties.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ cần báo cáo."));

        String normalizedCode = reasonCode == null ? "" : reasonCode.trim().toUpperCase(Locale.ROOT);
        String reasonLabel = REASON_LABELS.get(normalizedCode);
        if (reasonLabel == null) {
            throw new BadRequestException("Loại thông tin phản ánh không hợp lệ.");
        }

        String cleanNote = note == null ? "" : note.trim();
        if (cleanNote.isEmpty()) {
            throw new BadRequestException("Vui lòng nhập nội dung phản ánh.");
        }
        if (cleanNote.length() > 1000) {
            throw new BadRequestException("Nội dung phản ánh không được vượt quá 1.000 ký tự.");
        }

        boolean alreadyOpen = reports.findByTargetTypeAndTargetId(ReportTargetType.PROPERTY, propertyId).stream()
                .anyMatch(existing -> existing.getReporter() != null
                        && existing.getReporter().getUserId().equals(reporter.getUserId())
                        && OPEN_STATUSES.contains(existing.getStatus()));
        if (alreadyOpen) {
            throw new BadRequestException("Bạn đã gửi báo cáo cho nhà trọ này và đang chờ kiểm duyệt.");
        }

        String title = property.getName();
        if (roomTypeId != null) {
            var roomType = roomTypes.findById(roomTypeId).orElse(null);
            if (roomType != null && roomType.getProperty() != null
                    && propertyId.equals(roomType.getProperty().getPropertyId())
                    && roomType.getRoomType() != null && !roomType.getRoomType().isBlank()) {
                title = property.getName() + " – " + roomType.getRoomType();
            }
        }

        var saved = reports.save(Report.builder()
                .reporter(reporter)
                .targetType(ReportTargetType.PROPERTY)
                .targetId(propertyId)
                .reasonCode(normalizedCode)
                .postTitle(title)
                .reason("[" + reasonLabel + "] " + cleanNote)
                .status(ReportStatus.PENDING)
                .build());

        // Gửi thông báo tới toàn bộ nhân viên STAFF đang hoạt động để tiếp nhận kiểm duyệt
        String reporterDisplay = reporter.getFullName() != null && !reporter.getFullName().isBlank()
                ? reporter.getFullName()
                : reporter.getEmail();
        String staffTarget = "/staff?view=content-moderation&reportId=" + saved.getReportId();
        for (var staffMember : users.findByRoleAndStatusOrderByUserIdAsc(UserRole.STAFF, UserStatus.ACTIVE)) {
            notices.send(
                    staffMember,
                    "REPORT",
                    "PROPERTY_REPORT_SUBMITTED",
                    "Báo cáo thông tin nhà trọ: " + title,
                    reporterDisplay + " vừa phản ánh [" + reasonLabel + "]: " + cleanNote,
                    null,
                    staffTarget,
                    saved.getReportId(),
                    null,
                    null
            );
        }

        return new SubmittedReport(
                saved.getReportId(),
                propertyId,
                saved.getReasonCode(),
                saved.getStatus().name(),
                saved.getCreatedAt()
        );
    }

    /**
     * Lấy chi tiết báo cáo nhà trọ để Staff/Admin kiểm tra và phản hồi.
     */
    @Transactional(readOnly = true)
    public PropertyReportDetail detail(Integer reportId) {
        requireOperator();
        var report = reports.findByReportIdAndTargetType(reportId, ReportTargetType.PROPERTY)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo thông tin nhà trọ."));
        return toDetail(report);
    }

    /**
     * Staff/Admin xử lý báo cáo nhà trọ (RESOLVED hoặc DISMISSED), ghi nhật ký kiểm duyệt
     * và gửi thông báo phản hồi về cho người gửi báo cáo (và tùy chọn gửi nhắc Chủ trọ).
     */
    @Transactional
    public PropertyReportDetail resolve(Integer reportId, String decision, String resolutionNote, boolean notifyHost) {
        var actor = requireOperator();
        var report = reports.findByReportIdAndTargetType(reportId, ReportTargetType.PROPERTY)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy báo cáo thông tin nhà trọ."));

        if (!OPEN_STATUSES.contains(report.getStatus())) {
            throw new AppException("Báo cáo này đã được xử lý trước đó.", HttpStatus.CONFLICT);
        }

        String normalizedDecision = decision == null ? "" : decision.trim().toUpperCase(Locale.ROOT);
        ReportStatus targetStatus;
        if ("RESOLVED".equals(normalizedDecision)) {
            targetStatus = ReportStatus.RESOLVED;
        } else if ("DISMISSED".equals(normalizedDecision)) {
            targetStatus = ReportStatus.DISMISSED;
        } else {
            throw new BadRequestException("Quyết định xử lý không hợp lệ (chỉ chấp nhận RESOLVED hoặc DISMISSED).");
        }

        String cleanNote = resolutionNote == null ? "" : resolutionNote.trim();
        if (cleanNote.length() < 5) {
            throw new BadRequestException("Vui lòng nhập nội dung phản hồi tối thiểu 5 ký tự.");
        }
        if (cleanNote.length() > 1000) {
            throw new BadRequestException("Nội dung phản hồi không được vượt quá 1.000 ký tự.");
        }

        report.setStatus(targetStatus);
        report.setHandler(actor);
        report.setResolutionNote(cleanNote);
        report.setResolvedAt(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")));
        reports.save(report);

        logs.save(ModerationLog.builder()
                .staff(actor)
                .targetType("PROPERTY_REPORT")
                .targetId(report.getReportId())
                .action(targetStatus.name())
                .note(cleanNote)
                .build());

        var detailView = toDetail(report);
        String displayTitle = detailView.reportTitle();

        // 1. Gửi thông báo phản hồi cho người đã gửi báo cáo
        if (report.getReporter() != null) {
            String reporterTitle = targetStatus == ReportStatus.RESOLVED
                    ? "Báo cáo nhà trọ của bạn đã được xử lý"
                    : "Phản hồi về báo cáo nhà trọ của bạn";
            String reporterContent = targetStatus == ReportStatus.RESOLVED
                    ? "Đội ngũ kiểm duyệt NestHub đã xác minh và xử lý phản ánh về " + displayTitle + ". Phản hồi: " + cleanNote
                    : "Đội ngũ kiểm duyệt NestHub đã kiểm tra phản ánh về " + displayTitle + ". Phản hồi: " + cleanNote;
            notices.send(
                    report.getReporter(),
                    "REPORT",
                    "PROPERTY_REPORT_" + targetStatus.name(),
                    reporterTitle,
                    reporterContent,
                    report.getReason(),
                    detailView.publicListingUrl() != null ? detailView.publicListingUrl() : "/notifications",
                    report.getReportId(),
                    null,
                    null
            );
        }

        // 2. Khi báo cáo hợp lệ (RESOLVED) và Staff chọn thông báo chủ trọ -> gửi nhắc cập nhật tới chủ trọ
        if (targetStatus == ReportStatus.RESOLVED && notifyHost) {
            Property property = properties.findById(report.getTargetId()).orElse(null);
            if (property != null && property.getOwner() != null) {
                notices.send(
                        property.getOwner(),
                        "REPORT",
                        "PROPERTY_REPORT_HOST_NOTICE",
                        "Yêu cầu kiểm tra thông tin nhà trọ: " + property.getName(),
                        "Đội ngũ kiểm duyệt NestHub ghi nhận phản ánh [" + detailView.reasonLabel()
                                + "] đối với nhà trọ của bạn. Ghi chú từ nhân viên kiểm duyệt: " + cleanNote,
                        null,
                        "/host/property",
                        property.getPropertyId(),
                        null,
                        null
                );
            }
        }

        return detailView;
    }

    private org.hlrcs.entity.User requireOperator() {
        var actor = auth.getCurrentUser();
        if ((actor.getRole() != UserRole.STAFF && actor.getRole() != UserRole.ADMIN)
                || actor.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Chỉ nhân viên vận hành hoặc quản trị viên đang hoạt động được xử lý báo cáo.", HttpStatus.FORBIDDEN);
        }
        return actor;
    }

    private PropertyReportDetail toDetail(Report report) {
        Property property = properties.findById(report.getTargetId()).orElse(null);
        String reasonCode = report.getReasonCode() != null ? report.getReasonCode().toUpperCase(Locale.ROOT) : "OTHER";
        String reasonLabel = REASON_LABELS.getOrDefault(reasonCode, "Phản ánh thông tin nhà trọ");

        String rawReason = report.getReason() == null ? "" : report.getReason().trim();
        String prefix = "[" + reasonLabel + "]";
        String reasonContent = rawReason.startsWith(prefix)
                ? rawReason.substring(prefix.length()).trim()
                : rawReason;

        String title = report.getPostTitle() != null && !report.getPostTitle().isBlank()
                ? report.getPostTitle()
                : (property != null ? property.getName() : "Báo cáo #" + report.getReportId());

        String publicUrl = null;
        if (property != null) {
            var firstType = roomTypes.findByProperty_PropertyId(property.getPropertyId()).stream().findFirst().orElse(null);
            if (firstType != null) {
                publicUrl = "/properties/detail?propertyId=" + property.getPropertyId() + "&roomTypeId=" + firstType.getRoomTypeId();
            }
        }

        var owner = property != null ? property.getOwner() : null;
        var reporter = report.getReporter();
        var handler = report.getHandler();

        return new PropertyReportDetail(
                report.getReportId(),
                report.getTargetId(),
                property != null ? property.getName() : title,
                property != null ? property.getAddress() : null,
                property != null ? property.getStatus() : null,
                title,
                owner != null ? owner.getFullName() : null,
                owner != null ? owner.getEmail() : null,
                owner != null ? owner.getPhoneNumber() : null,
                reporter != null ? (reporter.getFullName() != null && !reporter.getFullName().isBlank() ? reporter.getFullName() : reporter.getEmail()) : "Người dùng",
                reporter != null ? reporter.getEmail() : null,
                reasonCode,
                reasonLabel,
                reasonContent,
                report.getStatus().name(),
                handler != null ? handler.getFullName() : null,
                report.getResolutionNote(),
                report.getResolvedAt(),
                report.getCreatedAt(),
                publicUrl
        );
    }
}
