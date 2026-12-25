/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho lịch xem phòng.
 * Phụ thuộc nội bộ gồm «BookingStatus.java».
 * Được tham chiếu từ «HostViewingController.java», «ViewingController.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingRequests», «Create», «Cancel», «Decision», «ApprovalItem», «BatchApproval», «ScheduleItem».
 * ViewingRequests.java · F01476 · docs/modules/M11.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import org.hlrcs.entity.enums.BookingStatus;

import java.time.LocalDateTime;
import java.util.List;

/* Cung cấp «ViewingRequests» trong phạm vi lịch xem phòng. */
public final class ViewingRequests {
    /* Khởi tạo «ViewingRequests» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private ViewingRequests() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Create». */
    public record Create(@NotNull @Positive Integer propertyId, @NotNull @Positive Integer roomTypeId,
                         /* Trường «scheduledDate» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
                         @NotNull LocalDateTime scheduledDate, @NotBlank @Size(max = 120) String contactName,
                         /* Trường «contactPhone» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                         @NotBlank @Size(max = 40) String contactPhone, @Size(max = 1000) String note) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Cancel». */
    public record Cancel(@Size(max = 500) String reason) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Decision». */
    public record Decision(@NotNull BookingStatus status, @Size(max = 500) String reason, LocalDateTime expectedScheduledDate) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ApprovalItem». */
    public record ApprovalItem(@NotNull @Positive Integer bookingId, @NotNull LocalDateTime expectedScheduledDate) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BatchApproval». */
    public record BatchApproval(@NotNull LocalDateTime from, @NotNull LocalDateTime to,
                                /* Trường «items» có ràng buộc «@NotEmpty», «@Size» khi được kiểm tra bằng Bean Validation. */
                                @NotEmpty @Size(max = 50) List<@NotNull @Valid ApprovalItem> items) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ScheduleItem». */
    public record ScheduleItem(@NotNull @Positive Integer bookingId, @NotNull LocalDateTime expectedScheduledDate,
                               /* Trường «expectedOfferRevision» có ràng buộc «@Min» khi được kiểm tra bằng Bean Validation. */
                               @Min(0) long expectedOfferRevision) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Availability». */
    public record Availability(@NotNull LocalDateTime from, @NotNull LocalDateTime to,
                               /* Trường «approvals» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
                               @NotNull @Size(max = 50) List<@NotNull @Valid ScheduleItem> approvals,
                               /* Trường «offers» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
                               @NotNull @Size(max = 100) List<@NotNull @Valid ScheduleItem> offers,
                               /* Trường «vacanciesConfirmed» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
                               @NotNull Boolean vacanciesConfirmed) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «OfferResponse». */
    public record OfferResponse(@Min(1) long revision, @NotNull Boolean accept) {}
}
