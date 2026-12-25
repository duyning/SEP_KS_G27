/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «CapabilityRepository.java», «ModerationLogRepository.java», «ServiceDocumentRepository.java», «ServiceRegistrationRepository.java», «ServiceRepository.java», «UserCapabilityRepository.java».
 * Được tham chiếu từ «CommunityModerationController.java», «ServiceReviewController.java», «ServiceReviewUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceReviewService», «Audit», «Snapshot», «Detail», «list», «accessible», «requireReviewer».
 * ServiceReviewService.java · F01860 · docs/modules/M12.md. Bảng liên quan gồm service_registrations, moderation_logs, service_documents, users.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «ServiceReviewService» trong phạm vi dịch vụ. */
@Service
@RequiredArgsConstructor
public class ServiceReviewService {
    private final ServiceRealtime realtime;
    private final NoticeService notices;
    private final AuthService auth;
    private final UserRepository users;
    private final ServiceRegistrationRepository registrations;
    private final ServiceDocumentRepository documents;
    private final ServiceRepository listings;
    private final UserCapabilityRepository capabilities;
    private final CapabilityRepository capabilityTypes;
    private final ModerationLogRepository logs;
    private final ServiceRegistrationService submissions;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Audit». */
    public record Audit(Integer id, String actor, String action, String reason, LocalDateTime time) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Snapshot». */
    public record Snapshot(String serviceName, String description, String pricingType, java.math.BigDecimal price,
                           String serviceArea, int revision, String customServiceAreas, String priceUnit) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(ServiceRegistrationService.RegistrationInfo application, List<Audit> history, Snapshot currentListing) {}

    /*
     * Thao tác chính đi qua «requireReviewer», «registrations.findAllByOrderByRegistrationIdDesc».
     * Trả về «List<ServiceRegistrationService.RegistrationInfo>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceReviewController.list».
     * H09043 · service_registrations.
     */
    @Transactional(readOnly = true)
    public List<ServiceRegistrationService.RegistrationInfo> list() {
        requireReviewer();
        return registrations.findAllByOrderByRegistrationIdDesc().stream().map(submissions::info).toList();
    }
    /*
     * Thao tác chính đi qua «registrations.findById», «requireReviewer».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «ServiceRegistration» với các giá trị trực tiếp như «row».
     * Điểm gọi trong mã gồm «ServiceReviewService.detail», «ServiceReviewService.file».
     * H09044 · service_registrations.
     */
    private ServiceRegistration accessible(Integer id) {
        var row = registrations.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ dịch vụ."));
        requireReviewer();
        return row;
    }
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «actor.getRole», «actor.getStatus».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole()) || actor.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceReviewService.list», «ServiceReviewService.accessible», «ServiceReviewService.review».
     */
    private void requireReviewer() {
        var actor = auth.getCurrentUser();
        if (!Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole()) || actor.getStatus() != UserStatus.ACTIVE)
            throw new AppException("Chỉ Staff hoặc Admin đang hoạt động được xét duyệt hồ sơ dịch vụ.", HttpStatus.FORBIDDEN);
    }
    /*
     * Thao tác chính đi qua «accessible», «application.getTargetService», «submissions.info», «logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc», «l.getLogId».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Detail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceReviewController.detail», «ServiceReviewService.review», «ServiceReviewService.requestSupplement».
     * H09046 · moderation_logs.
     */
    @Transactional(readOnly = true)
    public Detail detail(Integer id) {
        var application = accessible(id);
        var target = application.getTargetService();
        return new Detail(submissions.info(application), logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("SERVICE_REGISTRATION", id)
                .stream().map(l -> new Audit(l.getLogId(), l.getStaff().getFullName(), l.getAction(), l.getNote(), l.getCreatedAt())).toList(),
                target == null ? null : new Snapshot(target.getServiceName(), target.getDescription(), target.getPricingType(), target.getPrice(), target.getServiceArea(), target.getRevision(), target.getCustomServiceAreas(), target.getPriceUnit()));
    }
    /*
     * Thao tác chính đi qua «accessible», «documents.findById», «file.getRegistration», «file.getFileContent», «file.getContentType».
     * Đầu vào gồm «id» · định danh (Integer), «fileId» (Integer).
     * Trả về «StaffService.FileContent».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm gọi trong mã gồm «ServiceReviewController.file».
     * H09047 · service_documents.
     */
    @Transactional(readOnly = true)
    public StaffService.FileContent file(Integer id, Integer fileId) {
        accessible(id);
        var file = documents.findById(fileId).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài liệu."));
        if (!file.getRegistration().getRegistrationId().equals(id) || file.getFileContent() == null
                || !Set.of("application/pdf", "image/jpeg", "image/png", "image/webp").contains(Objects.toString(file.getContentType(), "")))
            throw new ResourceNotFoundException("Không tìm thấy tài liệu.");
        return new StaffService.FileContent(file.getFileContent(), file.getContentType());
    }
    /*
     * Thao tác chính đi qua «row.getStatus».
     * Đầu vào gồm «row» (ServiceRegistration).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(row.getStatus() != RegistrationStatus.PENDING) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceReviewService.review», «ServiceReviewService.requestSupplement».
     */
    private void pending(ServiceRegistration row) {
        if (row.getStatus() != RegistrationStatus.PENDING) throw new AppException("Hồ sơ đã được xử lý. Vui lòng tải lại.", HttpStatus.CONFLICT);
    }
    /*
     * Thao tác chính đi qua «logs.saveAndFlush», «ModerationLog.builder», «auth.getCurrentUser», «row.getRegistrationId».
     * Đầu vào gồm «row» (ServiceRegistration), «action» (String), «reason» · lý do (String).
     * Điểm gọi trong mã gồm «ServiceReviewService.requestSupplement».
     * H09049 · moderation_logs.
     */
    private void audit(ServiceRegistration row, String action, String reason) {
        logs.saveAndFlush(ModerationLog.builder().staff(auth.getCurrentUser()).targetType("SERVICE_REGISTRATION")
                .targetId(row.getRegistrationId()).action(action).note(reason).build());
    }
    /*
     * Xét riêng quyền cung cấp và nội dung. Không duyệt nội dung khi quyền bị từ chối. Người nộp không tự xét hồ sơ. Đọc lại hồ sơ để kiểm tra trạng thái và revision. Thao tác chính đi qua «requireReviewer», «auth.getCurrentUser», «reason.trim», «note.isEmpty», «note.length».
     * Đầu vào gồm «id» · định danh (Integer), «capabilityDecision» (String), «listingDecision» (String), «reason» · lý do (String), «revision» (int).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «((!approved && note.length() < 10) || note.length() > 2000) → dừng bằng ngoại lệ», «(capabilityDecision.equals(…) && listingDecision.equals(…)) → dừng bằng ngoại lệ», «(actor.getUserId().equals(row.getUser().getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceReviewController.review», «ServiceReviewUnitTests.reviewsApplication».
     * H09050 · service_registrations, users, service_documents.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail review(Integer id, String capabilityDecision, String listingDecision, String reason, int revision) {
        requireReviewer();
        var actor = auth.getCurrentUser();
        if (!Set.of("APPROVE", "REJECT").contains(Objects.toString(capabilityDecision, "")) || !Set.of("APPROVE", "REJECT").contains(Objects.toString(listingDecision, "")))
            throw new BadRequestException("Cần quyết định duyệt hoặc từ chối cho capability và nội dung dịch vụ.");
        String note = reason == null ? "" : reason.trim();
        boolean approved = "APPROVE".equals(capabilityDecision) && "APPROVE".equals(listingDecision);
        if (approved && note.isEmpty()) note = "Đã kiểm tra và duyệt thành công.";
        if ((!approved && note.length() < 10) || note.length() > 2000) throw new BadRequestException("Lý do từ chối phải có từ 10 đến 2000 ký tự.");
        if (capabilityDecision.equals("REJECT") && listingDecision.equals("APPROVE")) throw new BadRequestException("Không thể công khai dịch vụ khi từ chối capability.");
        var row = registrations.findForReview(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ."));
        if (actor.getUserId().equals(row.getUser().getUserId()))
            throw new AppException("Không được tự xét duyệt hồ sơ của mình.", HttpStatus.FORBIDDEN);
        pending(row);
        if (row.getRevision() != revision) throw new AppException("Hồ sơ đã có phiên bản mới. Vui lòng tải lại trước khi duyệt.", HttpStatus.CONFLICT);
        var owner = users.findForRegistrationUpdate(row.getUser().getUserId()).orElseThrow();
        if (owner.getStatus() != UserStatus.ACTIVE) throw new AppException("Tài khoản người đăng ký không còn hoạt động.", HttpStatus.CONFLICT);
        var target = row.getTargetService();
        boolean previouslyPublic=realtime.isPublic(target);
        if (target != null && !Objects.equals(target.getProvider().getUserId(), owner.getUserId()))
            throw new AppException("Dịch vụ không thuộc người gửi yêu cầu.", HttpStatus.CONFLICT);
        if (target != null && "APPROVE".equals(listingDecision) && (!submissions.canManage(owner.getUserId()) || "DELETED".equals(target.getStatus()) || !Objects.equals(row.getServiceRevision(), target.getRevision())))
            throw new AppException("Dịch vụ gốc đã thay đổi hoặc quyền quản lý đã ngừng. Không thể áp dụng yêu cầu cũ.", HttpStatus.CONFLICT);
        var files = documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(id);
        boolean approveCapability = capabilityDecision.equals("APPROVE");
        if (!"DELETE".equals(row.getOperation()) && (approveCapability || "APPROVE".equals(listingDecision)))
            ServiceIdentityPolicy.requireBoth(files);
        if (approveCapability && target == null) {
            if (!"DELETE".equals(row.getOperation()) && files.stream().anyMatch(f -> f.getFileContent() == null || f.getFileContent().length == 0))
                throw new BadRequestException("Hồ sơ thiếu tài liệu xác minh, chưa thể cấp capability.");
            var type = capabilityTypes.findByCode("MANAGE_SERVICE").orElseThrow(() -> new BadRequestException("Chưa cấu hình capability MANAGE_SERVICE."));
            var existing = capabilities.findByUser_UserId(owner.getUserId()).stream().filter(c -> c.getCapability().getCode().equals("MANAGE_SERVICE")).findFirst();
            var capability = existing.orElseGet(() -> UserCapability.builder().user(owner).capability(type).build());
            if (!"ACTIVE".equals(capability.getStatus())) { capability.setStatus("ACTIVE"); capability.setGrantedAt(LocalDateTime.now()); capabilities.save(capability); }
        }
        if (listingDecision.equals("APPROVE")) {
            if (!"DELETE".equals(row.getOperation()) && listings.findByProvider_UserIdOrderByServiceIdDesc(owner.getUserId()).stream()
                    .anyMatch(s -> (target == null || !s.getServiceId().equals(target.getServiceId())) && !"DELETED".equals(s.getStatus())
                            && s.getServiceName().equalsIgnoreCase(row.getServiceName().trim())))
                throw new AppException("Tên dịch vụ trùng với dịch vụ khác của nhà cung cấp.", HttpStatus.CONFLICT);
            if (row.getServiceName() == null || row.getServiceName().isBlank() || row.getDescription() == null || row.getDescription().isBlank()
                    || (row.getServiceArea() == null || row.getServiceArea().isBlank()) && (row.getCustomServiceAreas() == null || row.getCustomServiceAreas().isBlank()) || row.getContactInfo() == null || row.getContactInfo().isBlank()
                    || !Set.of("FIXED", "FROM", "NEGOTIABLE").contains(Objects.toString(row.getPricingType(), ""))
                    || (!"NEGOTIABLE".equals(row.getPricingType()) && (row.getPrice() == null || row.getPrice().signum() <= 0)))
                throw new BadRequestException("Thông tin dịch vụ chưa đầy đủ để công khai.");
            if (listings.existsByRegistration_RegistrationId(id)) throw new AppException("Hồ sơ đã có dịch vụ.", HttpStatus.CONFLICT);
            var listing = target == null ? org.hlrcs.entity.Service.builder().provider(owner).build() : target;
            if (target != null && target.getRegistration() != null) target.getRegistration().setTargetService(target);
            if ("DELETE".equals(row.getOperation())) listing.setStatus("DELETED");
            else {
                listing.setCategory(row.getCategory()); listing.setServiceName(row.getServiceName()); listing.setDescription(row.getDescription());
                listing.setContactInfo(row.getContactInfo()); listing.setContactEmail(row.getContactEmail()); listing.setPricingType(row.getPricingType());
                listing.setPrice(row.getPrice()); listing.setPriceUnit(row.getPriceUnit()); listing.setServiceArea(row.getServiceArea()); listing.setCustomServiceAreas(row.getCustomServiceAreas()); listing.setStatus("ACTIVE");
            }
            listing.setRegistration(row); listing.setRevision(listing.getRevision() + 1);
            listings.saveAndFlush(listing); row.setTargetService(listing);
        }
        row.setCapabilityDecision(capabilityDecision); row.setListingDecision(listingDecision);
        row.setStatus(approveCapability ? RegistrationStatus.APPROVED : RegistrationStatus.REJECTED);
        row.setReviewer(actor); row.setReviewedAt(LocalDateTime.now()); row.setReasonNote(note);
        row.setRevision(row.getRevision() + 1);
        files.forEach(f -> f.setVerificationStatus(approveCapability ? "APPROVED" : "REJECTED"));
        registrations.saveAndFlush(row);
        realtime.application(row);if(row.getTargetService()!=null)realtime.listing(row.getTargetService(),previouslyPublic);
        String auditAction = approveCapability ? "APPROVED" : "REJECTED";
        String auditNote = "Capability: " + capabilityDecision + "; Listing: " + listingDecision + ". " + note;
        logs.saveAndFlush(ModerationLog.builder().staff(actor).targetType("SERVICE_REGISTRATION").targetId(id)
                .action(auditAction).note(auditNote).build());
        String kind = approved ? "APPROVED" : "REJECTED";
        String result = approved ? "Yêu cầu đã được duyệt." : approveCapability
                ? "Quyền quản lý dịch vụ đã được duyệt, nhưng nội dung dịch vụ chưa được duyệt để công khai."
                : "Yêu cầu đã bị từ chối.";
        notifyApplicant(row, kind, approved ? "Đã duyệt hồ sơ dịch vụ" : "Từ chối hồ sơ dịch vụ",
                result + "\n" + (approved ? "Nhận xét: " : "Lý do: ") + note);
        return detail(id);
    }

    /*
     * Thao tác chính đi qua «requireReviewer», «registrations.findForReview», «row.getUser», «auth.getCurrentUser», «pending».
     * Đầu vào gồm «id» · định danh (Integer), «reason» · lý do (String), «revision» (int).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(row.getUser().getUserId().equals(auth.getCurrentUser().getUserId())) → dừng bằng ngoại lệ», «(row.getRevision() != revision) → dừng bằng ngoại lệ», «(note.length() < 10 || note.length() > 2000) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceReviewController.supplement», «ServiceReviewUnitTests.reviewsApplication».
     * H09051 · service_registrations.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail requestSupplement(Integer id, String reason, int revision) {
        requireReviewer();
        var row = registrations.findForReview(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ."));
        if (row.getUser().getUserId().equals(auth.getCurrentUser().getUserId())) throw new AppException("Không được tự xét duyệt hồ sơ của mình.", HttpStatus.FORBIDDEN);
        pending(row);
        if (row.getRevision() != revision) throw new AppException("Hồ sơ đã có phiên bản mới. Vui lòng tải lại.", HttpStatus.CONFLICT);
        String note = reason.trim();
        if (note.length() < 10 || note.length() > 2000) throw new BadRequestException("Yêu cầu bổ sung cần từ 10 đến 2000 ký tự.");
        row.setStatus(RegistrationStatus.NEEDS_SUPPLEMENT); row.setRequestedChanges(note);
        row.setSupplementRequestedAt(LocalDateTime.now()); row.setReviewer(auth.getCurrentUser());
        row.setReviewedAt(LocalDateTime.now()); row.setReasonNote(note); row.setRevision(row.getRevision() + 1);
        registrations.saveAndFlush(row);
        realtime.application(row);
        audit(row, "REQUESTED_SUPPLEMENT", "Revision " + row.getRevision() + ": " + note);
        notifyApplicant(row, "NEEDS_SUPPLEMENT", "Yêu cầu bổ sung hồ sơ dịch vụ",
                "Hồ sơ cần bổ sung thông tin trước khi tiếp tục xét duyệt.\nNội dung cần bổ sung: " + note);
        return detail(id);
    }

    /*
     * Thao tác chính đi qua «row.getOperation», «notices.send», «row.getUser», «row.getServiceName», «row.getRegistrationId».
     * Đầu vào gồm «row» (ServiceRegistration), «kind» (String), «title» · tiêu đề (String), «content» (String).
     * Điểm gọi trong mã gồm «ServiceReviewService.review», «ServiceReviewService.requestSupplement».
     */
    private void notifyApplicant(ServiceRegistration row, String kind, String title, String content) {
        String operation = switch (Objects.toString(row.getOperation(), "CREATE")) {
            case "UPDATE" -> "Đề nghị cập nhật dịch vụ";
            case "DELETE" -> "Đề nghị gỡ dịch vụ";
            default -> "Đăng ký dịch vụ";
        };
        notices.send(row.getUser(), "APPLICATION", kind, title + ": " + row.getServiceName(),
                operation + " #" + row.getRegistrationId() + ". " + content,
                "Hồ sơ dịch vụ #" + row.getRegistrationId(),
                "/services?applicationId=" + row.getRegistrationId(), row.getRegistrationId(), null, null);
    }
}
