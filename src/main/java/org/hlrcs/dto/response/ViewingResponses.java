/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho lịch xem phòng.
 * Phụ thuộc nội bộ gồm «Booking.java», «ViewingNotification.java», «BookingStatus.java».
 * Được tham chiếu từ «HostViewingController.java», «HostDashboardService.java», «HostViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingResponses», «Viewing», «from», «ViewingRoom», «ViewingSummary», «ViewingPage», «Notification».
 * ViewingResponses.java · F01494 · docs/modules/M11.md.
 */
package org.hlrcs.dto.response;

import org.hlrcs.entity.Booking;
import org.hlrcs.entity.enums.BookingStatus;
import org.hlrcs.entity.ViewingNotification;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/* Cung cấp «ViewingResponses» trong phạm vi lịch xem phòng. */
public final class ViewingResponses {
    /* Khởi tạo «ViewingResponses» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private ViewingResponses() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lịch xem phòng. */
    public record Viewing(Integer bookingId, Integer propertyId, String propertyName, Integer roomTypeId,
                          String roomType, String renterName, String renterPhone, LocalDateTime scheduledDate,
                          BookingStatus status, String note, LocalDateTime createdAt, String decisionReason,
                          LocalDateTime processedAt, LocalDateTime offerFrom, LocalDateTime offerTo,
                          LocalDateTime offerExpiresAt, long offerRevision) {
        /*
         * Thao tác chính đi qua «booking.getRoomType», «type.getProperty», «booking.getBookingId», «property.getPropertyId», «property.getName».
         * Đầu vào gồm «booking» (Booking).
         * Trả về «Viewing».
         */
        public static Viewing from(Booking booking) {
            var type = booking.getRoomType();
            var property = type.getProperty();
            return new Viewing(booking.getBookingId(), property.getPropertyId(), property.getName(),
                    type.getRoomTypeId(), type.getRoomType(),
                    booking.getContactName() == null ? booking.getRenter().getFullName() : booking.getContactName(),
                    booking.getContactPhone() == null ? booking.getRenter().getPhoneNumber() : booking.getContactPhone(),
                    booking.getScheduledDate(), booking.getStatus(), booking.getNote(), booking.getCreatedAt(),
                    booking.getDecisionReason(), booking.getProcessedAt(), booking.getOfferFrom(), booking.getOfferTo(),
                    booking.getOfferExpiresAt(), booking.getOfferRevision());
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lịch xem phòng · phòng. */
    public record ViewingRoom(java.math.BigDecimal price, Float areaSqm, String address) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lịch xem phòng. */
    public record ViewingSummary(Map<BookingStatus, Long> counts, long upcoming, long ended) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lịch xem phòng. */
    public record ViewingPage(List<Viewing> items, boolean hasNext, Map<Integer, String> coverImages,
                              Map<Integer, ViewingRoom> rooms, ViewingSummary summary) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thông báo. */
    public record Notification(Integer notificationId, Integer bookingId, ViewingNotification.Event event,
                               String content, boolean read, LocalDateTime createdAt) {
        /*
         * Thao tác chính đi qua «notification.getNotificationId», «notification.getBooking», «notification.getEvent», «notification.getContent», «notification.isRead».
         * Đầu vào gồm «notification» (ViewingNotification).
         * Trả về «Notification».
         */
        public static Notification from(ViewingNotification notification) {
            return new Notification(notification.getNotificationId(), notification.getBooking().getBookingId(),
                    notification.getEvent(), notification.getContent(), notification.isRead(), notification.getCreatedAt());
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Inbox». */
    public record Inbox(List<Notification> items, boolean hasNext, long unreadCount) {}
}
