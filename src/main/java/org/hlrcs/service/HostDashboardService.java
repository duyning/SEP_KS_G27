/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · tổng quan · dịch vụ.
 * Phụ thuộc nội bộ gồm «HostDashboardResponse.java», «HostPostTemplateProperty.java», «HostViewingsResponse.java», «ViewingResponses.java», «RoomType.java», «Service.java», «BookingStatus.java».
 * Được tham chiếu từ «HostDashboardController.java», «DepositOutcomeTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostDashboardService», «getPostTemplateProperties», «getDashboard».
 * HostDashboardService.java · F01774 · docs/modules/M07.md. Bảng liên quan gồm properties, bookings, rooms, property_registrations.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.HostDashboardResponse;
import org.hlrcs.dto.response.HostDashboardResponse.PropertySummary;
import org.hlrcs.dto.response.HostDashboardResponse.ViewingSummary;
import org.hlrcs.dto.response.HostPostTemplateProperty;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.enums.BookingStatus;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/* Cung cấp «HostDashboardService» trong phạm vi chủ trọ · tổng quan · dịch vụ. */
@Service
@RequiredArgsConstructor
public class HostDashboardService {
    private final AuthService authService;
    private final PropertyRepository properties;
    private final RoomTypeRepository roomTypes;
    private final BookingRepository bookings;
    private final PropertyRegistrationRepository registrations;
    private final RoomRepository rooms;
    private final AccommodationService accommodations;

    /*
     * Thao tác chính đi qua «accommodations.shareableProperties», «authService.getCurrentUser».
     * Trả về «List<HostPostTemplateProperty>».
     * Điểm gọi trong mã gồm «HostDashboardController.postTemplates».
     */
    public List<HostPostTemplateProperty> getPostTemplateProperties() {
        return accommodations.shareableProperties(authService.getCurrentUser().getUserId());
    }

    /*
     * Thao tác chính đi qua «authService.getCurrentUser», «properties.dashboardRows», «propertyRows.stream», «p.getPropertyId», «p.getName».
     * Trả về «HostDashboardResponse».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostDashboardController.dashboard», «DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail».
     * H08038 · properties, bookings, rooms.
     */
    @Transactional(readOnly = true)
    public HostDashboardResponse getDashboard() {
        // Ownership comes only from the authenticated principal, never a query parameter.
        Integer ownerId = authService.getCurrentUser().getUserId();
        var propertyRows=properties.dashboardRows(ownerId);
        var summaries=propertyRows.stream().map(p->new PropertySummary(p.getPropertyId(),p.getName(),p.getAddress(),p.getStatus(),p.getTypeCount(),p.getMinimumPrice())).toList();
        var recent = bookings.findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc(ownerId).stream()
                .map(booking -> new ViewingSummary(booking.getBookingId(), booking.getRenter().getFullName(),
                        booking.getRenter().getPhoneNumber(), booking.getRoomType().getProperty().getName(),
                        booking.getRoomType().getRoomType(), booking.getScheduledDate(), booking.getStatus().name())).toList();
        var inventory=rooms.inventoryCounts(ownerId);
        long total=inventory.getTotal(),vacant=inventory.getVacant();
        return new HostDashboardResponse(summaries, Math.toIntExact(propertyRows.stream().mapToLong(PropertyRepository.DashboardRow::getTypeCount).sum()),
                bookings.countByRoomType_Property_Owner_UserIdAndStatus(ownerId, BookingStatus.PENDING),
                registrations.countByUser_UserIdAndStatus(ownerId, RegistrationStatus.PENDING), recent,total,vacant,(total==0?0:Math.round(100d*inventory.getOccupied()/total))+"%",inventory.getOccupied(),inventory.getDeposited());
    }
}
