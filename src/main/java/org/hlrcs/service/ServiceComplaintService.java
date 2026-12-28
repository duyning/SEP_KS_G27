/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ · khiếu nại.
 * Phụ thuộc nội bộ gồm «Service.java», «AppException.java», «ServiceComplaintEventRepository.java», «ServiceComplaintRepository.java», «UserRepository.java», «AuthService.java», «ServicePublicationService.java».
 * Được tham chiếu từ «ServiceComplaintController.java», «ViewingService.java», «ServiceFeedbackUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceComplaintService», «Summary», «Event», «Detail», «missing», «staff», «requireStaff».
 * ServiceComplaintService.java · F01852 · docs/modules/M12.md. Bảng liên quan gồm service_complaints, service_complaint_events, services, users.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.AppException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.time.Instant;
import java.util.*;

/* Cung cấp «ServiceComplaintService» trong phạm vi dịch vụ · khiếu nại. */
@Service @RequiredArgsConstructor @Transactional(readOnly = true)
public class ServiceComplaintService {
    private final ServiceRealtime realtime;
    private static final List<String> OPEN = List.of("PENDING", "NEEDS_EXPLANATION", "EXPLAINED");
    private final AuthService auth;
    private final ServiceComplaintRepository complaints;
    private final ServiceComplaintEventRepository events;
    private final ServiceRepository services;
    private final UserRepository users;
    private final ModerationLogRepository logs;
    private final ServicePublicationService publication;
    private final jakarta.persistence.EntityManager entityManager;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Summary». */
    public record Summary(Integer complaintId, Integer serviceId, String serviceName, String providerName,
                          String content, String status, Instant createdAt, int revision, boolean moderationHidden, String outcome, boolean responseRequested) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Event». */
    public record Event(Integer eventId, String actorName, String action, String content, Instant createdAt, List<String> imageUrls) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
    public record Detail(Summary complaint, String reporterName, List<String> imageUrls, List<Event> history,
                         boolean canReview, boolean canExplain) {}
    /*
     * Xử lý «missing» trong phạm vi dịch vụ · khiếu nại.
     * Trả về «AppException».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.accessible», «ServiceComplaintService.explain», «ServiceComplaintService.image».
     */
    private AppException missing() { return new AppException("Không tìm thấy báo cáo dịch vụ.", HttpStatus.NOT_FOUND); }
    /*
     * Thao tác chính đi qua «actor.getStatus», «actor.getRole».
     * Đầu vào gồm «actor» (User).
     * Trả về «boolean».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.requireStaff», «ServiceComplaintService.accessible», «ServiceComplaintService.detail».
     */
    private boolean staff(User actor) { return actor.getStatus() == UserStatus.ACTIVE && Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole()); }
    /*
     * Thao tác chính đi qua «staff», «auth.getCurrentUser».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!staff(auth.getCurrentUser())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintService.list», «ServiceComplaintService.review».
     */
    private void requireStaff() { if (!staff(auth.getCurrentUser())) throw new AppException("Chỉ nhân viên hoặc quản trị viên được xử lý báo cáo.", HttpStatus.FORBIDDEN); }
    /*
     * Thao tác chính đi qua «c.getService», «actor.getUserId».
     * Đầu vào gồm «c» (ServiceComplaint), «actor» (User).
     * Trả về «boolean».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.impartial», «ServiceComplaintService.accessible», «ServiceComplaintService.detail».
     */
    private boolean owner(ServiceComplaint c, User actor) { return c.getService().getProvider().getUserId().equals(actor.getUserId()); }
    /*
     * Thao tác chính đi qua «owner», «c.getReporter», «actor.getUserId».
     * Đầu vào gồm «c» (ServiceComplaint), «actor» (User).
     * Trả về «boolean».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.detail», «ServiceComplaintService.review».
     */
    private boolean impartial(ServiceComplaint c, User actor) { return !owner(c, actor) && !c.getReporter().getUserId().equals(actor.getUserId()); }
    /*
     * Thao tác chính đi qua «complaints.findById», «auth.getCurrentUser», «staff», «owner», «c.getReporter».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «ServiceComplaint» với các giá trị trực tiếp như «c».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(!staff(actor) && !owner(c, actor) && !c.getReporter().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintService.detail», «ServiceComplaintService.image».
     * H08984 · service_complaints.
     */
    private ServiceComplaint accessible(Integer id) {
        var c = complaints.findById(id).orElseThrow(this::missing);
        var actor = auth.getCurrentUser();
        if (!staff(actor) && !owner(c, actor) && !c.getReporter().getUserId().equals(actor.getUserId())) throw missing();
        return c;
    }
    /*
     * Thao tác chính đi qua «c.getComplaintId», «c.getService», «c.getContent», «c.workflowStatus», «c.getCreatedAt».
     * Đầu vào gồm «c» (ServiceComplaint).
     * Trả về «Summary».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.detail».
     */
    private Summary summary(ServiceComplaint c) {
        return new Summary(c.getComplaintId(), c.getService().getServiceId(), c.getService().getServiceName(), c.getService().getProvider().getFullName(),
                c.getContent(), c.workflowStatus(), c.getCreatedAt(), c.getRevision(), c.getService().isModerationHidden(), c.resolution(), c.awaitingResponse());
    }
    /*
     * Thao tác chính đi qua «java.util.stream.IntStream.range».
     * Đầu vào gồm «base» (String), «count» (int).
     * Trả về «List<String>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.detail».
     */
    private List<String> urls(String base, int count) { return java.util.stream.IntStream.range(0, count).mapToObj(i -> base + i).toList(); }
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireStaff», «complaints.findAllByOrderByComplaintIdDesc», «complaints.findByService_Provider_UserIdOrderByComplaintIdDesc», «complaints.findByReporter_UserIdOrderByComplaintIdDesc».
     * Đầu vào gồm «scope» (String).
     * Trả về «List<Summary>».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «ServiceComplaintController.mine», «ServiceComplaintController.incoming», «ServiceComplaintController.list».
     * H08987 · service_complaints.
     */
    public List<Summary> list(String scope) {
        var id = auth.getCurrentUser().getUserId();
        List<ServiceComplaint> rows;
        switch (scope) {
            case "staff" -> { requireStaff(); rows = complaints.findAllByOrderByComplaintIdDesc(); }
            case "incoming" -> rows = complaints.findByService_Provider_UserIdOrderByComplaintIdDesc(id);
            case "mine" -> rows = complaints.findByReporter_UserIdOrderByComplaintIdDesc(id);
            default -> throw new AppException("Danh sách báo cáo không hợp lệ.");
        }
        return rows.stream().map(this::summary).toList();
    }
    /*
     * Thao tác chính đi qua «accessible», «auth.getCurrentUser», «summary», «staff», «owner».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Detail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintController.detail», «ServiceComplaintService.submit», «ServiceComplaintService.explain».
     * H08988 · service_complaint_events.
     */
    public Detail detail(Integer id) {
        var c = accessible(id); var actor = auth.getCurrentUser();
        String base = "/api/service-complaints/" + id;
        return new Detail(summary(c), staff(actor) && !owner(c, actor) ? c.getReporter().getFullName() : null,
                urls(base + "/images/", c.getImages().size()),
                events.findByComplaint_ComplaintIdOrderByEventIdAsc(id).stream().map(e -> new Event(e.getEventId(), e.getActor().getFullName(),
                        e.getAction(), e.getContent(), e.getCreatedAt(), urls(base + "/events/" + e.getEventId() + "/images/", e.getImages().size()))).toList(),
                staff(actor) && impartial(c, actor) && OPEN.contains(c.getStatus()), owner(c, actor) && c.awaitingResponse());
    }
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «services.findById», «users.findForRegistrationUpdate», «listing.getProvider», «entityManager.refresh».
     * Đầu vào gồm «serviceId» (Integer), «content» (String), «images» (List<MultipartFile>).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!publication.isPublic(listing)) → dừng bằng ngoại lệ», «(listing.getProvider().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ», «(complaints.existsByService_ServiceIdAndReporter_UserIdAndStatusIn(serviceId, actor.getUserId(), OPEN)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintController.submit», «ServiceFeedbackUnitTests.submitsComplaint», «ServiceFeedbackUnitTests.rejectsComplaint».
     * H08989 · services, users, service_complaints.
     */
    @Transactional(rollbackFor = Exception.class, isolation = Isolation.READ_COMMITTED)
    public Detail submit(Integer serviceId, String content, List<MultipartFile> images) throws IOException {
        var actor = auth.getCurrentUser();
        var listing = services.findById(serviceId).orElseThrow(this::missing);
        users.findForRegistrationUpdate(listing.getProvider().getUserId()).orElseThrow(this::missing);
        entityManager.refresh(listing);
        if (!publication.isPublic(listing)) throw new AppException("Dịch vụ không còn công khai.", HttpStatus.CONFLICT);
        if (listing.getProvider().getUserId().equals(actor.getUserId())) throw new AppException("Không thể báo cáo dịch vụ của chính mình.", HttpStatus.FORBIDDEN);
        if (complaints.existsByService_ServiceIdAndReporter_UserIdAndStatusIn(serviceId, actor.getUserId(), OPEN))
            throw new AppException("Bạn đã có báo cáo đang chờ xử lý cho dịch vụ này.", HttpStatus.CONFLICT);
        var c = new ServiceComplaint();
        c.setService(listing); c.setReporter(actor); c.setContent(ServiceFeedbackImages.text(content, 10));
        c.setImages(ServiceFeedbackImages.read(images)); c.setStatus("PENDING"); c.setCreatedAt(Instant.now());
        complaints.saveAndFlush(c);
        realtime.complaint(c);
        return detail(c.getComplaintId());
    }
    /*
     * Thao tác chính đi qua «c.getRevision», «OPEN.contains», «c.getStatus».
     * Đầu vào gồm «c» (ServiceComplaint), «revision» (int).
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(c.getRevision() != revision || !OPEN.contains(c.getStatus())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintService.explain», «ServiceComplaintService.review».
     */
    private void fresh(ServiceComplaint c, int revision) {
        if (c.getRevision() != revision || !OPEN.contains(c.getStatus())) throw new AppException("Báo cáo đã thay đổi hoặc đã xử lý. Vui lòng tải lại.", HttpStatus.CONFLICT);
    }
    /*
     * Thao tác chính đi qua «e.setComplaint», «e.setActor», «auth.getCurrentUser», «e.setAction», «e.setContent».
     * Đầu vào gồm «c» (ServiceComplaint), «action» (String), «content» (String), «images» (List<ServiceImage>).
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «ServiceComplaintService.explain», «ServiceComplaintService.review».
     * H08991 · service_complaint_events, moderation_logs, service_complaints.
     */
    private void event(ServiceComplaint c, String action, String content, List<ServiceImage> images) {
        var e = new ServiceComplaintEvent(); e.setComplaint(c); e.setActor(auth.getCurrentUser());
        e.setAction(action); e.setContent(content); e.setCreatedAt(Instant.now()); e.setImages(images);
        events.save(e);
        logs.save(ModerationLog.builder().staff(auth.getCurrentUser()).targetType("SERVICE_COMPLAINT").targetId(c.getComplaintId())
                .action(action).note(content).build());
        c.setRevision(c.getRevision() + 1); complaints.saveAndFlush(c);
        realtime.complaint(c);
    }
    /*
     * Thao tác chính đi qua «complaints.findForReview», «owner», «auth.getCurrentUser», «missing», «fresh».
     * Đầu vào gồm «id» · định danh (Integer), «revision» (int), «content» (String), «images» (List<MultipartFile>).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!owner(c, auth.getCurrentUser())) → dừng bằng ngoại lệ», «(!c.awaitingResponse()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintController.explain».
     * H08992 · service_complaints.
     */
    @Transactional(rollbackFor = Exception.class, isolation = Isolation.READ_COMMITTED)
    public Detail explain(Integer id, int revision, String content, List<MultipartFile> images) throws IOException {
        var c = complaints.findForReview(id).orElseThrow(this::missing);
        if (!owner(c, auth.getCurrentUser())) throw missing();
        fresh(c, revision);
        if (!c.awaitingResponse()) throw new AppException("Báo cáo không chờ giải trình.", HttpStatus.CONFLICT);
        String note = ServiceFeedbackImages.text(content, 10);
        var photos = ServiceFeedbackImages.read(images);
        c.setStatus("PENDING"); c.setResponseRequested(false); event(c, "EXPLAINED", note, photos);
        return detail(id);
    }
    /*
     * Thao tác chính đi qua «requireStaff», «complaints.findForReview», «impartial», «auth.getCurrentUser», «fresh».
     * Đầu vào gồm «id» · định danh (Integer), «revision» (int), «action» (String), «content» (String).
     * Trả về «Detail».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!impartial(c, auth.getCurrentUser())) → dừng bằng ngoại lệ», «(!Set.of(…, …, …).contains(action)) → dừng bằng ngoại lệ», «(action.equals(…) && c.awaitingResponse()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintController.review».
     * H08993 · service_complaints, users, services.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Detail review(Integer id, int revision, String action, String content) {
        requireStaff();
        var c = complaints.findForReview(id).orElseThrow(this::missing);
        if (!impartial(c, auth.getCurrentUser())) throw new AppException("Không được xử lý báo cáo liên quan đến dịch vụ của mình hoặc do mình gửi.", HttpStatus.FORBIDDEN);
        fresh(c, revision);
        if (!Set.of("REQUEST_EXPLANATION", "DISMISS", "REMOVE").contains(action)) throw new AppException("Quyết định không hợp lệ.");
        if (action.equals("REQUEST_EXPLANATION") && c.awaitingResponse()) throw new AppException("Đang chờ nhà cung cấp giải trình.", HttpStatus.CONFLICT);
        String note = ServiceFeedbackImages.text(content, 10);
        var listing = c.getService();
        users.findForRegistrationUpdate(listing.getProvider().getUserId()).orElseThrow(this::missing);
        entityManager.refresh(listing);
        boolean previouslyPublic=realtime.isPublic(listing);
        switch (action) {
            case "REQUEST_EXPLANATION" -> { c.setStatus("PENDING"); c.setResponseRequested(true); }
            case "DISMISS" -> { c.setStatus("RESOLVED"); c.setOutcome("DISMISS"); c.setResponseRequested(false); }
            case "REMOVE" -> {
                listing.setModerationHidden(true); listing.setRevision(listing.getRevision() + 1);
                services.saveAndFlush(listing); c.setStatus("RESOLVED"); c.setOutcome("REMOVE"); c.setResponseRequested(false);
            }
        }
        event(c, action, note, new ArrayList<>());
        if("REMOVE".equals(action))realtime.listing(listing,previouslyPublic);
        return detail(id);
    }
    /*
     * Thao tác chính đi qua «accessible», «c.getImages», «events.findById», «e.getComplaint», «missing».
     * Đầu vào gồm «id» · định danh (Integer), «eventId» (Integer), «index» (int).
     * Trả về «StaffService.FileContent».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(!e.getComplaint().getComplaintId().equals(id)) → dừng bằng ngoại lệ», «(index < 0 || index >= images.size()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ServiceComplaintController.image», «ServiceComplaintController.eventImage».
     * H08994 · service_complaint_events.
     */
    public StaffService.FileContent image(Integer id, Integer eventId, int index) {
        var c = accessible(id);
        List<ServiceImage> images;
        if (eventId == null) images = c.getImages();
        else {
            var e = events.findById(eventId).orElseThrow(this::missing);
            if (!e.getComplaint().getComplaintId().equals(id)) throw missing();
            images = e.getImages();
        }
        if (index < 0 || index >= images.size()) throw missing();
        var image = images.get(index);
        return new StaffService.FileContent(image.getContent(), image.getContentType());
    }
}
