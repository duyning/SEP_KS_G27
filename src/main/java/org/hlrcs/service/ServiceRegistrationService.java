/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ · đăng ký.
 * Phụ thuộc nội bộ gồm «ServiceRegistrationRequest.java», «ServiceResubmissionRequest.java», «Service.java», «ServiceDocument.java», «ServiceRegistration.java», «RegistrationStatus.java», «AppException.java».
 * Được tham chiếu từ «ServiceRegistrationController.java», «ServiceReviewController.java», «CommunityReportAnalysisRepository.java», «CommunityScanRepository.java», «CommunityAutoModeration.java», «CommunityReportAssistant.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRegistrationService», «DocumentInfo», «RegistrationInfo», «State», «current», «mine», «myServices».
 * ServiceRegistrationService.java · F01858 · docs/modules/M12.md. Bảng liên quan gồm service_registrations, services, users, moderation_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ServiceRegistrationRequest;
import org.hlrcs.dto.request.ServiceResubmissionRequest;
import org.hlrcs.entity.ServiceDocument;
import org.hlrcs.entity.ServiceRegistration;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.*;

/* Cung cấp «ServiceRegistrationService» trong phạm vi dịch vụ · đăng ký. */
@Service
@RequiredArgsConstructor
public class ServiceRegistrationService {
    private final ServiceRealtime realtime;
    private final AuthService auth;
    private final UserRepository users;
    private final ServiceCategoryRepository categories;
    private final ServiceRegistrationRepository registrations;
    private final ServiceDocumentRepository documents;
    private final ServiceRepository listings;
    private final ServicePublicationService publication;
    private final ModerationLogRepository logs;
    private final tools.jackson.databind.ObjectMapper json;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài liệu. */
    public record DocumentInfo(Integer documentId, String name, String contentType, String documentType) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý đăng ký. */
    public record RegistrationInfo(Integer registrationId, Integer applicantId, String applicantName,
            Integer categoryId, String categoryName, String serviceName, String description,
            String pricingType, BigDecimal price, String serviceArea, String contactPhone, String contactEmail,
            RegistrationStatus status, String reasonNote, LocalDateTime createdAt, List<DocumentInfo> documents,
            Integer assignedStaffId, String assignedStaffName, LocalDateTime assignedAt,
            String capabilityDecision, String listingDecision, LocalDateTime reviewedAt, String reviewerName,
            Integer providerId, Integer serviceId, boolean capabilityActive, String serviceState, boolean publicEligible,
            int revision, String requestedChanges, LocalDateTime supplementRequestedAt,
            LocalDateTime resubmittedAt, String resubmissionNote, String operation, Integer targetServiceId, Integer serviceRevision, boolean hasImage, int imageCount, String customServiceAreas, String priceUnit) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «State». */
    public record State(boolean canRegister, String reason, RegistrationInfo registration) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «registrations.findByUser_UserIdOrderByRegistrationIdDesc», «restriction», «reason.equals», «rows.isEmpty».
     * Trả về «State».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceRegistrationController.current».
     * H09017 · service_registrations.
     */
    @Transactional(readOnly = true)
    public State current() {
        var userId = auth.getCurrentUser().getUserId();
        var rows = registrations.findByUser_UserIdOrderByRegistrationIdDesc(userId);
        String reason = restriction(userId);
        return new State(reason.equals("ELIGIBLE"), reason, rows.isEmpty() ? null : info(rows.get(0)));
    }

    /*
     * Thao tác chính đi qua «registrations.findByUser_UserIdOrderByRegistrationIdDesc», «auth.getCurrentUser».
     * Trả về «List<RegistrationInfo>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceRegistrationController.mine».
     * H09018 · service_registrations.
     */
    @Transactional(readOnly = true)
    public List<RegistrationInfo> mine() {
        return registrations.findByUser_UserIdOrderByRegistrationIdDesc(auth.getCurrentUser().getUserId()).stream().map(this::info).toList();
    }

    /*
     * Thao tác chính đi qua «listings.findByProvider_UserIdOrderByServiceIdDesc», «auth.getCurrentUser», «listing.getRegistration», «info».
     * Trả về «List<RegistrationInfo>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceRegistrationController.myServices».
     * H09019 · services.
     */
    @Transactional(readOnly = true)
    public List<RegistrationInfo> myServices() {
        return listings.findByProvider_UserIdOrderByServiceIdDesc(auth.getCurrentUser().getUserId()).stream()
                .filter(listing -> listing.getRegistration() != null)
                .map(listing -> info(listing.getRegistration())).toList();
    }

    /*
     * Thao tác chính đi qua «publication.hasCapability».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceReviewService.review», «ServiceReviewUnitTests.setUp», «ServiceReviewUnitTests.prepare».
     */
    public boolean canManage(Integer userId) { return publication.hasCapability(userId); }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «listings.findById», «s.getProvider», «owner.getUserId».
     * Đầu vào gồm «serviceId» (Integer), «revision» (int).
     * Trả về «RegistrationInfo».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(….equals(listing.getStatus()) || listing.getRevision() != revision) → dừng bằng ngoại lệ», «(listing.getRegistration() == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationController.remove», «ServiceOwnerRemovalTest.removesImmediatelyAndRetainsRegistrationWithAudit», «ServiceOwnerRemovalTest.rejectsOtherOwnerAndStaleVersionWithoutWrites».
     * H09021 · users, services, service_registrations.
     */
    @Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public RegistrationInfo remove(Integer serviceId, int revision) {
        var owner = users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var listing = listings.findById(serviceId).filter(s -> s.getProvider().getUserId().equals(owner.getUserId()))
                .orElseThrow(() -> new AppException("Không tìm thấy dịch vụ của bạn.", HttpStatus.NOT_FOUND));
        if ("DELETED".equals(listing.getStatus()) || listing.getRevision() != revision)
            throw new AppException("Dịch vụ đã thay đổi. Vui lòng tải lại.", HttpStatus.CONFLICT);
        if (registrations.existsByTargetService_ServiceIdAndStatusIn(serviceId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))
            throw new AppException("Dịch vụ đang có yêu cầu chờ xử lý. Hãy xử lý hồ sơ hiện tại trước khi gỡ.", HttpStatus.CONFLICT);
        if (listing.getRegistration() == null) throw new AppException("Dịch vụ thiếu hồ sơ gốc.", HttpStatus.CONFLICT);
        String previousStatus = listing.getStatus();boolean previouslyPublic=realtime.isPublic(listing);
        listing.setStatus("DELETED");
        listing.setRevision(listing.getRevision() + 1);
        listings.saveAndFlush(listing);
        realtime.listing(listing,previouslyPublic);
        logs.save(org.hlrcs.entity.ModerationLog.builder().staff(owner).targetType("SERVICE").targetId(serviceId)
                .action("OWNER_REMOVED").note(previousStatus + " -> DELETED").build());
        return info(listing.getRegistration());
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «registrations.findForReview», «r.getUser», «actor.getUserId», «row.getStatus».
     * Đầu vào gồm «id» · định danh (Integer), «revision» (int).
     * Trả về «RegistrationInfo».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(row.getStatus() != RegistrationStatus.PENDING || row.getRevision() != revision) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationController.cancel».
     * H09022 · service_registrations, users, moderation_logs.
     */
    @Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public RegistrationInfo cancel(Integer id, int revision) {
        var actor = auth.getCurrentUser();
        var row = registrations.findForReview(id).filter(r -> r.getUser().getUserId().equals(actor.getUserId()))
                .orElseThrow(() -> new AppException("Không tìm thấy hồ sơ của bạn.", HttpStatus.NOT_FOUND));
        /* Ràng buộc về phiên bản dữ liệu. Nếu nhánh này chạy, ngoại lệ ngăn bước row.setStatus phía dưới. */
        if (row.getStatus() != RegistrationStatus.PENDING || row.getRevision() != revision)
            throw new AppException("Hồ sơ đã thay đổi hoặc không còn chờ duyệt. Vui lòng tải lại.", HttpStatus.CONFLICT);
        users.findForRegistrationUpdate(actor.getUserId()).orElseThrow();
        row.setStatus(RegistrationStatus.CANCELLED);
        row.setRevision(row.getRevision() + 1);
        registrations.saveAndFlush(row);
        realtime.application(row);
        logs.save(org.hlrcs.entity.ModerationLog.builder().staff(actor).targetType("SERVICE_REGISTRATION").targetId(id)
                .action("CANCELLED").note("Người đăng ký đã hủy hồ sơ chờ xét duyệt.").build());
        return info(row);
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «listings.findById», «s.getProvider», «owner.getUserId».
     * Đầu vào gồm «serviceId» (Integer), «request» · yêu cầu (org.hlrcs.dto.request.ServiceChangeRequest), «images» (List<MultipartFile>), «idCardFront» (MultipartFile), «idCardBack» (MultipartFile).
     * Trả về «RegistrationInfo».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(request.note().trim().length() < 10) → dừng bằng ngoại lệ», «(previous == null) → dừng bằng ngoại lệ», «(request.details() == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationController.change», «ServiceUpdateUnitTests.utc03StopsWhenTheOwnerCannotBeLocked», «ServiceUpdateUnitTests.utc18PropagatesAnAreaPolicyFailureWithoutWriting».
     * H09023 · users, services, service_registrations.
     */
    @Transactional(rollbackFor = Exception.class, isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public RegistrationInfo change(Integer serviceId, org.hlrcs.dto.request.ServiceChangeRequest request, List<MultipartFile> images, MultipartFile idCardFront, MultipartFile idCardBack) throws IOException {
        return change(serviceId, request, images, idCardFront, idCardBack, null);
    }

    @Transactional(rollbackFor = Exception.class, isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public RegistrationInfo change(Integer serviceId, org.hlrcs.dto.request.ServiceChangeRequest request, List<MultipartFile> images, MultipartFile idCardFront, MultipartFile idCardBack, List<MultipartFile> uploads) throws IOException {
        var owner = users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var listing = listings.findById(serviceId).filter(s -> s.getProvider().getUserId().equals(owner.getUserId()))
                .orElseThrow(() -> new AppException("Không tìm thấy dịch vụ của bạn.", HttpStatus.NOT_FOUND));
        if (!publication.hasCapability(owner.getUserId()) || "DELETED".equals(listing.getStatus()) || listing.getRevision() != request.serviceRevision())
            throw new AppException("Dịch vụ đã thay đổi hoặc tài khoản không còn quyền quản lý. Vui lòng tải lại.", HttpStatus.CONFLICT);
        if (registrations.existsByTargetService_ServiceIdAndStatusIn(serviceId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))
            throw new AppException("Dịch vụ đang có yêu cầu chờ xử lý. Hãy xem hồ sơ hiện tại.", HttpStatus.CONFLICT);
        if (request.note().trim().length() < 10) throw new BadRequestException("Lý do thay đổi cần ít nhất 10 ký tự.");
        var previous = listing.getRegistration();
        if (previous == null) throw new AppException("Dịch vụ thiếu hồ sơ gốc.", HttpStatus.CONFLICT);
        var row = ServiceRegistration.builder().user(owner).category(listing.getCategory()).targetService(listing)
                .operation(request.operation()).serviceRevision(listing.getRevision()).status(RegistrationStatus.PENDING)
                .applicantName(previous.getApplicantName()).serviceName(listing.getServiceName()).description(listing.getDescription())
                .contactInfo(listing.getContactInfo()).contactEmail(listing.getContactEmail()).pricingType(listing.getPricingType())
                .priceUnit(listing.getPriceUnit()).price(listing.getPrice()).serviceArea(listing.getServiceArea()).customServiceAreas(listing.getCustomServiceAreas()).resubmissionNote(request.note().trim())
                .imageContent(previous.getImageContent()).imageContentType(previous.getImageContentType()).build();
        if ("UPDATE".equals(request.operation())) {
            if (request.details() == null) throw new BadRequestException("Thiếu thông tin cập nhật.");
            var value = request.details(); validate(value);
            var areas = ServiceAreaPolicy.normalize(value.serviceArea(), value.customServiceAreas(), Boolean.TRUE.equals(value.otherAreasEnabled()));
            if (listings.findByProvider_UserIdOrderByServiceIdDesc(owner.getUserId()).stream().anyMatch(s -> !s.getServiceId().equals(serviceId)
                    && !"DELETED".equals(s.getStatus()) && s.getServiceName().equalsIgnoreCase(value.serviceName().trim())))
                throw new AppException("Bạn đã có dịch vụ khác trùng tên.", HttpStatus.CONFLICT);
            row.setCategory(categories.findById(value.categoryId()).orElseThrow(() -> new BadRequestException("Danh mục không hợp lệ.")));
            row.setApplicantName(value.applicantName().trim()); row.setServiceName(value.serviceName().trim()); row.setDescription(value.description().trim());
            row.setContactInfo(value.contactPhone().replaceAll("[\\s.-]", "")); row.setContactEmail(value.contactEmail());
            row.setPricingType(value.pricingType()); row.setPrice(value.price()); row.setPriceUnit(normalizePriceUnit(value.priceUnit())); row.setServiceArea(areas.standard()); row.setCustomServiceAreas(areas.custom());
        }
        row.getAdditionalImages().addAll(previous.getAdditionalImages().stream().map(i -> new org.hlrcs.entity.ServiceImage(i.getContent(), i.getContentType())).toList());
        if ("UPDATE".equals(request.operation())) {
            applyImageChanges(row, previous, request.imageOrder(), images);
        }
        registrations.save(row);
        realtime.application(row);
        var prevDocs = documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(previous.getRegistrationId());
        var newFiles = uploads == null ? List.<MultipartFile>of() : uploads;
        var retainedIds = request.retainedDocumentIds();
        if (retainedIds != null) {
            if (new HashSet<>(retainedIds).size() != retainedIds.size()
                    || retainedIds.stream().anyMatch(key -> prevDocs.stream().noneMatch(f -> key.equals(f.getDocumentId())))) {
                throw new BadRequestException("Tài liệu giữ lại không hợp lệ hoặc không thuộc hồ sơ.");
            }
            long keptGeneral = prevDocs.stream()
                    .filter(f -> !ServiceIdentityPolicy.isIdentity(f) && retainedIds.contains(f.getDocumentId()))
                    .count();
            if (keptGeneral + newFiles.size() > 5) {
                throw new BadRequestException("Hồ sơ có tối đa 5 tài liệu xác minh.");
            }
        } else if (!newFiles.isEmpty()) {
            long existingGeneral = prevDocs.stream().filter(f -> !ServiceIdentityPolicy.isIdentity(f)).count();
            if (existingGeneral + newFiles.size() > 5) {
                throw new BadRequestException("Hồ sơ có tối đa 5 tài liệu xác minh.");
            }
        }
        for (var file : prevDocs) {
            boolean keepDoc = ServiceIdentityPolicy.isIdentity(file)
                    || retainedIds == null
                    || retainedIds.contains(file.getDocumentId());
            if (!keepDoc) continue;
            documents.save(ServiceDocument.builder().registration(row).documentName(file.getDocumentName()).documentType(file.getDocumentType()).contentType(file.getContentType())
                    .fileContent(file.getFileContent()).verificationStatus("PENDING").build());
        }
        for (var file : newFiles) saveFile(row, file);
        if (!"DELETE".equals(request.operation())) saveIdentity(row, idCardFront, idCardBack);
        logs.save(org.hlrcs.entity.ModerationLog.builder().staff(owner).targetType("SERVICE_REGISTRATION").targetId(row.getRegistrationId())
                .action("CHANGE_REQUESTED").note(request.operation() + ": " + request.note().trim()).build());
        return info(row);
    }

    /**
     * Cập nhật danh sách ảnh dịch vụ theo thứ tự chính xác (ảnh cũ giữ lại + ảnh mới thêm, ảnh đầu tiên là ảnh đại diện).
     * Nếu imageOrder == null, giữ nguyên hành vi cũ (chỉ thay khi có ảnh mới tải lên).
     */
    private void applyImageChanges(ServiceRegistration row, ServiceRegistration source,
                                   List<String> imageOrder, List<MultipartFile> uploads) throws IOException {
        if (imageOrder == null) {
            saveImages(row, uploads);
            return;
        }
        if (imageOrder.isEmpty() || imageOrder.size() > 5) {
            throw new BadRequestException("Hồ sơ cần từ 1 đến 5 ảnh dịch vụ.");
        }
        var newList = uploads == null ? List.<MultipartFile>of() : uploads;
        var validatedNew = new ArrayList<org.hlrcs.entity.ServiceImage>(newList.size());
        for (var upload : newList) validatedNew.add(validateImage(upload));

        var resolved = new ArrayList<org.hlrcs.entity.ServiceImage>(imageOrder.size());
        var seenTokens = new HashSet<String>();
        int sourceCount = source.imageCount();
        for (String token : imageOrder) {
            if (!seenTokens.add(token)) throw new BadRequestException("Thứ tự ảnh dịch vụ bị trùng lặp.");
            if (token.startsWith("old:")) {
                int idx = parseNonNegativeIndex(token.substring(4), "Chỉ số ảnh cũ không hợp lệ.");
                if (idx >= sourceCount) throw new BadRequestException("Ảnh dịch vụ cũ không tồn tại trong hồ sơ.");
                var oldImg = source.imageAt(idx);
                resolved.add(new org.hlrcs.entity.ServiceImage(oldImg.getContent(), oldImg.getContentType()));
            } else if (token.startsWith("new:")) {
                int idx = parseNonNegativeIndex(token.substring(4), "Chỉ số ảnh mới không hợp lệ.");
                if (idx >= validatedNew.size()) throw new BadRequestException("Thiếu tệp ảnh mới tương ứng.");
                resolved.add(validatedNew.get(idx));
            } else {
                throw new BadRequestException("Định dạng thứ tự ảnh dịch vụ không hợp lệ.");
            }
        }
        row.setImageContent(resolved.get(0).getContent());
        row.setImageContentType(resolved.get(0).getContentType());
        row.getAdditionalImages().clear();
        row.getAdditionalImages().addAll(resolved.subList(1, resolved.size()));
    }

    private static int parseNonNegativeIndex(String raw, String message) {
        try {
            int val = Integer.parseInt(raw);
            if (val < 0) throw new BadRequestException(message);
            return val;
        } catch (NumberFormatException ex) {
            throw new BadRequestException(message);
        }
    }

    /*
     * Thao tác chính đi qua «images.isEmpty», «images.size», «validated.add», «validateImage», «row.setImageContent».
     * Đầu vào gồm «row» (ServiceRegistration), «images» (List<MultipartFile>).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(images == null || images.isEmpty()) → trả về sớm», «(images.size() > 5) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.change», «ServiceRegistrationService.submit», «ServiceRegistrationService.resubmit».
     */
    private void saveImages(ServiceRegistration row, List<MultipartFile> images) throws IOException {
        if (images == null || images.isEmpty()) return;
        if (images.size() > 5) throw new BadRequestException("Chọn tối đa 5 ảnh dịch vụ.");
        var validated = new ArrayList<org.hlrcs.entity.ServiceImage>();
        for (var image : images) validated.add(validateImage(image));
        row.setImageContent(validated.get(0).getContent()); row.setImageContentType(validated.get(0).getContentType());
        row.getAdditionalImages().clear(); row.getAdditionalImages().addAll(validated.subList(1, validated.size()));
    }

    /*
     * Thao tác chính đi qua «image.isEmpty», «image.getSize», «image.getBytes», «image.getContentType», «Arrays.equals».
     * Đầu vào gồm «image» (MultipartFile).
     * Trả về «org.hlrcs.entity.ServiceImage».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(image.isEmpty() || image.getSize() > 5L * 1024 * 1024) → dừng bằng ngoại lệ», «(!valid) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.saveImages».
     */
    private org.hlrcs.entity.ServiceImage validateImage(MultipartFile image) throws IOException {
        if (image.isEmpty() || image.getSize() > 5L * 1024 * 1024) throw new BadRequestException("Ảnh phải có nội dung, tối đa 5 MB.");
        byte[] bytes = image.getBytes(); String mime = Objects.toString(image.getContentType(), "");
        boolean valid = switch (mime) {
            case "image/jpeg" -> bytes.length > 3 && (bytes[0] & 255) == 255 && (bytes[1] & 255) == 216 && (bytes[2] & 255) == 255;
            case "image/png" -> bytes.length > 8 && Arrays.equals(Arrays.copyOf(bytes, 8), new byte[]{(byte)137,80,78,71,13,10,26,10});
            case "image/webp" -> bytes.length > 12 && new String(bytes,0,4,StandardCharsets.US_ASCII).equals("RIFF") && new String(bytes,8,4,StandardCharsets.US_ASCII).equals("WEBP");
            default -> false;
        };
        if (!valid) throw new BadRequestException("Ảnh chỉ nhận JPG, PNG, WEBP đúng định dạng.");
        return new org.hlrcs.entity.ServiceImage(bytes, mime);
    }

    /*
     * Thao tác chính đi qua «registrations.findById», «auth.getCurrentUser», «row.getUser», «actor.getUserId», «actor.getRole».
     * Đầu vào gồm «id» · định danh (Integer), «index» (int).
     * Trả về «StaffService.FileContent».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «ServiceRegistrationController.image».
     * H09026 · service_registrations.
     */
    @Transactional(readOnly = true)
    public StaffService.FileContent image(Integer id, int index) {
        var row = registrations.findById(id).orElseThrow(() -> new AppException("Không tìm thấy ảnh.", HttpStatus.NOT_FOUND));
        var actor = auth.getCurrentUser();
        if ((!row.getUser().getUserId().equals(actor.getUserId()) && !Set.of(org.hlrcs.entity.enums.UserRole.STAFF, org.hlrcs.entity.enums.UserRole.ADMIN).contains(actor.getRole())) || row.getImageContent() == null)
            throw new AppException("Không tìm thấy ảnh.", HttpStatus.NOT_FOUND);
        var source = row.imageAt(index);
        return new StaffService.FileContent(source.getContent(), source.getContentType());
    }

    /*
     * Thao tác chính đi qua «publication.hasCapability», «registrations.existsByUser_UserIdAndStatusIn».
     * Đầu vào gồm «userId» · tài khoản (Integer).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(publication.hasCapability(userId)) → trả về sớm», «(registrations.existsByUser_UserIdAndStatusIn(userId, List.of(RegistrationStatus.APPROVED))) → trả về sớm».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.current», «ServiceRegistrationService.submit».
     * H09027 · service_registrations.
     */
    private String restriction(Integer userId) {
        if (publication.hasCapability(userId)) return "ELIGIBLE";
        if (registrations.existsByUser_UserIdAndStatusIn(userId, List.of(RegistrationStatus.APPROVED))) return "APPROVED";
        if (registrations.existsByUser_UserIdAndStatusIn(userId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT))) return "IN_REVIEW";
        return "ELIGIBLE";
    }

    /*
     * Thao tác chính đi qua «value.trim», «java.text.Normalizer.normalize», «java.util.Locale.forLanguageTag», «unit.length», «unit.substring».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(value == null || value.trim().isEmpty()) → trả về sớm», «(unit.length() < 2 || unit.length() > 20) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.change», «ServiceRegistrationService.validate», «ServiceRegistrationService.submit».
     */
    private String normalizePriceUnit(String value) {
        if (value == null || value.trim().isEmpty()) return null;
        String unit = java.text.Normalizer.normalize(value, java.text.Normalizer.Form.NFC).trim().replaceAll("\\s+", " ").toLowerCase(java.util.Locale.forLanguageTag("vi-VN"));
        if (unit.length() < 2 || unit.length() > 20) throw new BadRequestException("Đơn vị tính phải có từ 2 đến 20 ký tự.");
        return Set.of("lần", "giờ", "kg", "chuyến", "m²").contains(unit) ? unit : unit.substring(0, 1).toUpperCase(java.util.Locale.forLanguageTag("vi-VN")) + unit.substring(1);
    }

    /*
     * Thao tác chính đi qua «normalizePriceUnit», «value.priceUnit», «ServiceAreaPolicy.normalize», «value.serviceArea», «value.customServiceAreas».
     * Đầu vào gồm «value» (ServiceRegistrationRequest).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!phone.matches(…)) → dừng bằng ngoại lệ», «(….equals(value.pricingType()) ? value.price() != null : value.price() == null || value.price().signum() <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.change», «ServiceRegistrationService.submit», «ServiceRegistrationService.resubmit».
     */
    private void validate(ServiceRegistrationRequest value) {
        normalizePriceUnit(value.priceUnit());
        ServiceAreaPolicy.normalize(value.serviceArea(), value.customServiceAreas(), Boolean.TRUE.equals(value.otherAreasEnabled()));
        if (value.applicantName().trim().length() < 2 || value.serviceName().trim().length() < 3
                || value.description().trim().length() < 20)
            throw new BadRequestException("Vui lòng nhập đầy đủ tên người đăng ký, tên dịch vụ, mô tả (ít nhất 20 ký tự) và khu vực phục vụ.");
        String phone = value.contactPhone().replaceAll("[\\s.-]", "");
        if (!phone.matches("(?:0|\\+84)[35789]\\d{8}")) throw new BadRequestException("Số điện thoại Việt Nam không hợp lệ.");
        if ("NEGOTIABLE".equals(value.pricingType()) ? value.price() != null : value.price() == null || value.price().signum() <= 0)
            throw new BadRequestException("Giá cố định / giá từ phải lớn hơn 0; giá thỏa thuận không nhập số tiền.");
    }

    /*
     * Thao tác chính đi qua «validate», «images.isEmpty», «ServiceAreaPolicy.normalize», «value.serviceArea», «value.customServiceAreas».
     * Đầu vào gồm «value» (ServiceRegistrationRequest), «files» · các tệp (List<MultipartFile>), «images» (List<MultipartFile>), «idCardFront» (MultipartFile), «idCardBack» (MultipartFile).
     * Trả về «RegistrationInfo».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(images == null || images.isEmpty()) → dừng bằng ngoại lệ», «(files.size() > 5) → dừng bằng ngoại lệ», «(!restriction(user.getUserId()).equals(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationController.submit».
     * H09030 · service_categories, users, services.
     */
    @Transactional(rollbackFor = Exception.class, isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public RegistrationInfo submit(ServiceRegistrationRequest value, List<MultipartFile> files, List<MultipartFile> images, MultipartFile idCardFront, MultipartFile idCardBack) throws IOException {
        validate(value);
        if (images == null || images.isEmpty())
            throw new BadRequestException("Vui lòng chọn ít nhất 1 ảnh dịch vụ.");
        var areas = ServiceAreaPolicy.normalize(value.serviceArea(), value.customServiceAreas(), Boolean.TRUE.equals(value.otherAreasEnabled()));
        if (files == null) files = List.of();
        if (files.size() > 5) throw new BadRequestException("Hồ sơ có tối đa 5 tài liệu xác minh.");
        var category = categories.findById(value.categoryId()).orElseThrow(() -> new BadRequestException("Danh mục dịch vụ không hợp lệ."));
        // Serialize submissions for this applicant, including concurrent requests.
        var user = users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow(() -> new BadRequestException("Không tìm thấy người đăng ký."));
        if (!restriction(user.getUserId()).equals("ELIGIBLE")) throw new AppException("Bạn đã có quyền cung cấp dịch vụ hoặc hồ sơ đang được xử lý / đã được duyệt.", HttpStatus.CONFLICT);
        if (listings.existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot(user.getUserId(), value.serviceName().trim(), "DELETED"))
            throw new AppException("Tên dịch vụ đã có trong danh sách của bạn.", HttpStatus.CONFLICT);
        if (registrations.existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn(user.getUserId(), value.serviceName().trim(), List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))
            throw new AppException("Bạn đã có yêu cầu đang xử lý cho tên dịch vụ này.", HttpStatus.CONFLICT);
        var row = registrations.save(ServiceRegistration.builder().user(user).category(category)
                .applicantName(value.applicantName().trim()).serviceName(value.serviceName().trim())
                .description(value.description().trim()).pricingType(value.pricingType()).priceUnit(normalizePriceUnit(value.priceUnit())).price(value.price())
                .serviceArea(areas.standard()).customServiceAreas(areas.custom()).contactInfo(value.contactPhone().replaceAll("[\\s.-]", ""))
                .contactEmail(value.contactEmail() == null ? null : value.contactEmail().trim())
                .status(RegistrationStatus.PENDING).build());
        for (var file : files) saveFile(row, file);
        saveImages(row, images);
        saveIdentity(row, idCardFront, idCardBack);
        realtime.application(row);
        return info(row);
    }

    /*
     * Thao tác chính đi qua «registrations.findForReview», «r.getUser», «auth.getCurrentUser», «row.getStatus», «row.getRevision».
     * Đầu vào gồm «id» · định danh (Integer), «request» · yêu cầu (ServiceResubmissionRequest), «uploads» (List<MultipartFile>), «images» (List<MultipartFile>), «idCardFront» (MultipartFile), «idCardBack» (MultipartFile).
     * Trả về «RegistrationInfo».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(row.getStatus() != RegistrationStatus.NEEDS_SUPPLEMENT || row.getRevision() != request.revision()) → dừng bằng ngoại lệ», «(note.length() < 10) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationController.resubmit».
     * H09031 · service_registrations, users, services.
     */
    @Transactional(rollbackFor = Exception.class, isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public RegistrationInfo resubmit(Integer id, ServiceResubmissionRequest request, List<MultipartFile> uploads, List<MultipartFile> images, MultipartFile idCardFront, MultipartFile idCardBack) throws IOException {
        var row = registrations.findForReview(id).filter(r -> r.getUser().getUserId().equals(auth.getCurrentUser().getUserId()))
                .orElseThrow(() -> new AppException("Không tìm thấy hồ sơ của bạn.", HttpStatus.NOT_FOUND));
        if (row.getStatus() != RegistrationStatus.NEEDS_SUPPLEMENT || row.getRevision() != request.revision())
            throw new AppException("Hồ sơ đã thay đổi hoặc không còn chờ bổ sung. Vui lòng cập nhật kết quả.", HttpStatus.CONFLICT);
        users.findForRegistrationUpdate(row.getUser().getUserId()).orElseThrow();
        if ((row.getTargetService() == null && listings.existsByRegistration_RegistrationId(id)) || (row.getTargetService() != null && (!publication.hasCapability(row.getUser().getUserId()) || "DELETED".equals(row.getTargetService().getStatus()))))
            throw new AppException("Hồ sơ đã có quyền hoặc dịch vụ, không thể nộp bổ sung.", HttpStatus.CONFLICT);
        validate(request.details());
        applyImageChanges(row, row, request.imageOrder(), images);
        String note = request.note().trim();
        if (note.length() < 10) throw new BadRequestException("Nội dung bổ sung cần ít nhất 10 ký tự.");
        var oldFiles = documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(id);
        var keep = request.retainedDocumentIds();
        if (new HashSet<>(keep).size() != keep.size() || keep.stream().anyMatch(key -> oldFiles.stream().noneMatch(f -> key.equals(f.getDocumentId()))))
            throw new BadRequestException("Tài liệu giữ lại không hợp lệ hoặc không thuộc hồ sơ.");
        var files = uploads == null ? List.<MultipartFile>of() : uploads;
        if (oldFiles.stream().filter(f -> keep.contains(f.getDocumentId()) && !ServiceIdentityPolicy.isIdentity(f)).count() + files.size() > 5)
            throw new BadRequestException("Hồ sơ có tối đa 5 tài liệu.");
        var value = request.details();
        var areas = ServiceAreaPolicy.normalize(value.serviceArea(), value.customServiceAreas(), Boolean.TRUE.equals(value.otherAreasEnabled()));
        row.setCategory(categories.findById(value.categoryId()).orElseThrow(() -> new BadRequestException("Danh mục không hợp lệ.")));
        row.setApplicantName(value.applicantName().trim()); row.setServiceName(value.serviceName().trim());
        row.setDescription(value.description().trim()); row.setPricingType(value.pricingType()); row.setPrice(value.price()); row.setPriceUnit(normalizePriceUnit(value.priceUnit()));
        row.setServiceArea(areas.standard()); row.setCustomServiceAreas(areas.custom()); row.setContactInfo(value.contactPhone().replaceAll("[\\s.-]", ""));
        row.setContactEmail(value.contactEmail() == null ? null : value.contactEmail().trim());
        for (var file : files) saveFile(row, file);
        for (var file : oldFiles) {
            if (!keep.contains(file.getDocumentId())) documents.delete(file);
            else file.setVerificationStatus("PENDING");
        }
        if (!"DELETE".equals(row.getOperation())) saveIdentity(row, idCardFront, idCardBack);
        row.setStatus(RegistrationStatus.PENDING); row.setRevision(row.getRevision() + 1);
        row.setResubmittedAt(LocalDateTime.now()); row.setResubmissionNote(note);
        row.setCapabilityDecision(null); row.setListingDecision(null); row.setReasonNote(null);
        row.setReviewer(null); row.setReviewedAt(null);
        registrations.saveAndFlush(row);
        realtime.application(row);
        logs.saveAndFlush(org.hlrcs.entity.ModerationLog.builder().staff(auth.getCurrentUser()).targetType("SERVICE_REGISTRATION")
                .targetId(id).action("RESUBMITTED").note("Revision " + row.getRevision() + ": " + json.writeValueAsString(request)).build());
        return info(row);
    }

    /*
     * Thao tác chính đi qua «documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc», «row.getRegistrationId», «ServiceIdentityPolicy.FRONT.equals», «ServiceIdentityPolicy.validate», «replacement.setRegistration».
     * Đầu vào gồm «row» (ServiceRegistration), «front» (MultipartFile), «back» (MultipartFile).
     * Điểm dừng trong thân hàm gồm «(upload == null) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.change», «ServiceRegistrationService.submit», «ServiceRegistrationService.resubmit».
     */
    private void saveIdentity(ServiceRegistration row, MultipartFile front, MultipartFile back) throws IOException {
        var files = documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(row.getRegistrationId());
        var next = new ArrayList<>(files);
        for (String type : List.of(ServiceIdentityPolicy.FRONT, ServiceIdentityPolicy.BACK)) {
            var upload = ServiceIdentityPolicy.FRONT.equals(type) ? front : back;
            if (upload == null) continue;
            var replacement = ServiceIdentityPolicy.validate(upload, type);
            replacement.setRegistration(row);
            for (var old : files) if (type.equals(old.getDocumentType())) { documents.delete(old); next.remove(old); }
            documents.save(replacement); next.add(replacement);
        }
        ServiceIdentityPolicy.requireBoth(next);
    }

    /*
     * Thao tác chính đi qua «file.isEmpty», «file.getSize», «file.getBytes», «file.getContentType», «Arrays.equals».
     * Đầu vào gồm «row» (ServiceRegistration), «file» · tệp (MultipartFile).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(file == null || file.isEmpty() || file.getSize() > 10L * 1024 * 1024) → dừng bằng ngoại lệ», «(!valid) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.submit», «ServiceRegistrationService.resubmit».
     */
    private void saveFile(ServiceRegistration row, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty() || file.getSize() > 10L * 1024 * 1024) throw new BadRequestException("Mỗi tài liệu phải có nội dung và tối đa 10 MB.");
        byte[] bytes = file.getBytes();
        String mime = file.getContentType();
        boolean valid = switch (mime == null ? "" : mime) {
            case "application/pdf" -> bytes.length > 5 && new String(bytes, 0, 5, StandardCharsets.US_ASCII).equals("%PDF-");
            case "image/jpeg" -> bytes.length > 3 && (bytes[0] & 255) == 255 && (bytes[1] & 255) == 216 && (bytes[2] & 255) == 255;
            case "image/png" -> bytes.length > 8 && Arrays.equals(Arrays.copyOf(bytes, 8), new byte[]{(byte)137, 80, 78, 71, 13, 10, 26, 10});
            case "image/webp" -> bytes.length > 12 && new String(bytes, 0, 4, StandardCharsets.US_ASCII).equals("RIFF") && new String(bytes, 8, 4, StandardCharsets.US_ASCII).equals("WEBP");
            default -> false;
        };
        if (!valid) throw new BadRequestException("Tài liệu chỉ chấp nhận PDF, JPG, PNG, WEBP có nội dung đúng định dạng.");
        String name = Optional.ofNullable(file.getOriginalFilename()).orElse("document").replaceAll("[\\p{Cntrl}\\\\/]", "_");
        documents.save(ServiceDocument.builder().registration(row).documentName(name.substring(0, Math.min(200, name.length())))
                .verificationStatus("PENDING").contentType(mime).fileContent(bytes).build());
    }

    /*
     * Thao tác chính đi qua «row.getTargetService», «listings.findByRegistration_RegistrationId», «row.getRegistrationId», «row.getUser», «row.getApplicantName».
     * Đầu vào gồm «row» (ServiceRegistration).
     * Trả về «RegistrationInfo».
     * Điểm gọi trong mã gồm «ServiceRegistrationService.current», «ServiceRegistrationService.myServices», «ServiceRegistrationService.remove».
     * H09034 · services.
     */
    public RegistrationInfo info(ServiceRegistration row) {
        var listing = row.getTargetService() != null ? row.getTargetService() : listings.findByRegistration_RegistrationId(row.getRegistrationId()).orElse(null);
        return new RegistrationInfo(row.getRegistrationId(), row.getUser().getUserId(), row.getApplicantName(),
                row.getCategory().getCategoryId(), row.getCategory().getName(), row.getServiceName(), row.getDescription(),
                row.getPricingType(), row.getPrice(), row.getServiceArea(), row.getContactInfo(), row.getContactEmail(),
                row.getStatus(), row.getReasonNote(), row.getCreatedAt(),
                documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(row.getRegistrationId()).stream()
                        .map(d -> new DocumentInfo(d.getDocumentId(), d.getDocumentName(), d.getContentType(), d.getDocumentType())).toList(),
                row.getAssignedStaff() == null ? null : row.getAssignedStaff().getUserId(),
                row.getAssignedStaff() == null ? null : row.getAssignedStaff().getFullName(), row.getAssignedAt(),
                row.getCapabilityDecision(), row.getListingDecision(), row.getReviewedAt(),
                row.getReviewer() == null ? null : row.getReviewer().getFullName(), row.getUser().getUserId(),
                listing == null ? null : listing.getServiceId(), publication.hasCapability(row.getUser().getUserId()),
                listing == null ? null : listing.getStatus(), listing != null && publication.isPublic(listing),
                row.getRevision(), row.getRequestedChanges(), row.getSupplementRequestedAt(), row.getResubmittedAt(), row.getResubmissionNote(), row.getOperation() == null ? "CREATE" : row.getOperation(),
                row.getTargetService() == null ? null : row.getTargetService().getServiceId(), listing == null ? null : listing.getRevision(), row.getImageContent() != null, row.imageCount(), row.getCustomServiceAreas(), row.getPriceUnit());
    }

    /*
     * Thao tác chính đi qua «documents.findByDocumentIdAndRegistration_User_UserId», «auth.getCurrentUser».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «ServiceDocument».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceRegistrationController.document».
     */
    @Transactional(readOnly = true)
    public ServiceDocument document(Integer id) {
        return documents.findByDocumentIdAndRegistration_User_UserId(id, auth.getCurrentUser().getUserId())
                .orElseThrow(() -> new AppException("Không tìm thấy tài liệu.", HttpStatus.NOT_FOUND));
    }
}
