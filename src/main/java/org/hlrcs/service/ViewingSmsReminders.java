/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho lịch xem phòng.
 * Phụ thuộc nội bộ gồm «Service.java», «ViewingSmsReminderRepository.java», «EsmsSmsClient.java», «ServiceRegistrationService.java».
 * Được tham chiếu từ «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingSmsReminders», «Delivery», «enqueue», «dispatch», «claim», «configured», «finish».
 * ViewingSmsReminders.java · F01873 · docs/modules/M11.md. Bảng liên quan gồm viewing_sms_reminders. Điểm kích hoạt ngoài HTTP gồm ViewingSmsReminders.dispatch.
 */
package org.hlrcs.service;

import org.hlrcs.entity.*;
import org.hlrcs.entity.ViewingSmsReminder.State;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.ViewingSmsReminderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import java.net.URI;
import java.time.Instant;

/* Cung cấp «ViewingSmsReminders» trong phạm vi lịch xem phòng. */
/** Durable at-most-once attempts: an SMS failure never rolls back a viewing request. */
@Service
public class ViewingSmsReminders {
    private static final org.slf4j.Logger LOG = org.slf4j.LoggerFactory.getLogger(ViewingSmsReminders.class);
    private final ViewingSmsReminderRepository repository;
    private final EsmsSmsClient sms;
    private final TransactionTemplate transaction;
    private final String template, publicUrl;
    private final boolean enabled;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Delivery». */
    private record Delivery(Integer id, String phone, String content) {}

    /*
     * Khởi tạo «ViewingSmsReminders» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «repository» (ViewingSmsReminderRepository), «sms» (EsmsSmsClient), «manager» (PlatformTransactionManager), «template» (String @Value(…)), «publicUrl» (String @Value(…)), «enabled» · cờ kích hoạt (boolean @Value(…)).
     * Thao tác chính đi qua «publicUrl.replaceAll».
     */
    public ViewingSmsReminders(ViewingSmsReminderRepository repository, EsmsSmsClient sms, PlatformTransactionManager manager,
            @Value("${app.viewing.sms-template:}") String template,
            @Value("${app.viewing.public-url:}") String publicUrl,
            @Value("${app.viewing.sms-enabled:true}") boolean enabled) {
        this.repository = repository; this.sms = sms; this.transaction = new TransactionTemplate(manager);
        this.template = template; this.publicUrl = publicUrl.replaceAll("/+$", ""); this.enabled = enabled;
    }

    /*
     * Thao tác chính đi qua «reminder.setBooking», «reminder.setState», «reminder.setCreatedAt», «Instant.now», «repository.save».
     * Đầu vào gồm «booking» (Booking).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «ViewingService.create».
     * H09209 · viewing_sms_reminders.
     */
    @Transactional(propagation = org.springframework.transaction.annotation.Propagation.MANDATORY)
    public void enqueue(Booking booking) {
        var reminder = new ViewingSmsReminder(); reminder.setBooking(booking);
        reminder.setState(State.QUEUED); reminder.setCreatedAt(Instant.now()); repository.save(reminder);
    }

    /*
     * Thao tác chính đi qua «transaction.execute», «repository.findTop20ByStateOrderByBookingId», «claim», «sms.send», «delivery.phone».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm dừng trong thân hàm gồm «(delivery == null) → bỏ qua lượt này».
     * H09210 · viewing_sms_reminders.
     */
    @Scheduled(fixedDelayString = "${app.viewing.sms-interval-ms:5000}", initialDelayString = "${app.viewing.sms-initial-delay-ms:5000}")
    public void dispatch() {
        var ids = transaction.execute(status -> repository.findTop20ByStateOrderByBookingId(State.QUEUED)
                .stream().map(ViewingSmsReminder::getBookingId).toList());
        for (var id : ids) {
            Delivery delivery = transaction.execute(status -> claim(id));
            if (delivery == null) continue;
            // Claim commits before network I/O. A crash/timeout is never retried automatically.
            try {
                String providerId = sms.send(delivery.phone(), delivery.content());
                finish(id, State.SENT, providerId, "PROVIDER_ACCEPTED");
            } catch (RuntimeException ex) {
                finish(id, State.FAILED, null, "NOT_CONFIRMED");
                LOG.warn("Viewing SMS not confirmed for request {}. No automatic retry.", id);
            }
        }
    }

    /*
     * Thao tác chính đi qua «repository.findLocked», «row.getState», «row.getBooking», «booking.getRoomType», «configured».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Delivery» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(row == null || row.getState() != State.QUEUED) → trả về sớm».
     * Điểm gọi trong mã gồm «ViewingSmsReminders.dispatch».
     * H09211 · viewing_sms_reminders.
     */
    private Delivery claim(Integer id) {
        var row = repository.findLocked(id).orElse(null);
        if (row == null || row.getState() != State.QUEUED) return null;
        var booking = row.getBooking(); var host = booking.getRoomType().getProperty().getOwner();
        String skip = null, phone = "";
        if (!enabled) skip = "DISABLED";
        else if (!configured()) skip = "NOT_CONFIGURED";
        else if (booking.getStatus() != BookingStatus.PENDING || host.getStatus() != UserStatus.ACTIVE) skip = "NO_LONGER_PENDING";
        else if (!(booking.getOfferFrom() == null ? booking.getScheduledDate().minusMinutes(15) : booking.getOfferExpiresAt())
                .isAfter(java.time.LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh")))) skip = "EXPIRED";
        else try { phone = PhoneVerificationService.normalize(host.getPhoneNumber()); } catch (RuntimeException ex) { skip = "INVALID_HOST_PHONE"; }
        if (skip == null && phone.isBlank()) skip = "NO_HOST_PHONE";
        row.setAttemptedAt(Instant.now());
        if (skip != null) { row.setState(State.SKIPPED); row.setOutcome(skip); return null; }
        row.setState(State.SENDING);
        String content = template.replace("{bookingId}", id.toString())
                .replace("{viewingsUrl}", publicUrl + "/host/viewings?id=" + id)
                .replace("{roomsUrl}", publicUrl + "/host/rooms?propertyId=" + booking.getRoomType().getProperty().getPropertyId());
        return new Delivery(id, phone, content);
    }
    /*
     * Thao tác chính đi qua «template.contains», «URI.create», «uri.getScheme», «uri.getHost», «uri.getUserInfo».
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm dừng trong thân hàm gồm «(!template.contains(…) || !template.contains(…) || !template.contains(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «ViewingSmsReminders.claim».
     */
    private boolean configured() {
        if (!template.contains("{bookingId}") || !template.contains("{viewingsUrl}") || !template.contains("{roomsUrl}")) return false;
        try { var uri = URI.create(publicUrl); return "https".equals(uri.getScheme()) && uri.getHost() != null
                && uri.getUserInfo() == null && uri.getQuery() == null && uri.getFragment() == null && (uri.getPath().isEmpty() || uri.getPath().equals("/")); }
        catch (IllegalArgumentException ex) { return false; }
    }
    /*
     * Thao tác chính đi qua «transaction.executeWithoutResult», «repository.findLocked», «row.getState», «row.setState», «row.setProviderId».
     * Đầu vào gồm «id» · định danh (Integer), «state» (State), «providerId» (String), «outcome» (String).
     * Điểm gọi trong mã gồm «ViewingSmsReminders.dispatch».
     * H09213 · viewing_sms_reminders.
     */
    private void finish(Integer id, State state, String providerId, String outcome) {
        transaction.executeWithoutResult(status -> { var row = repository.findLocked(id).orElseThrow();
            if (row.getState() == State.SENDING) { row.setState(state); row.setProviderId(providerId); row.setOutcome(outcome); } });
    }
}
