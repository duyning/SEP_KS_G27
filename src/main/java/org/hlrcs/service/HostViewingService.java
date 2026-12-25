/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · lịch xem phòng · dịch vụ.
 * Phụ thuộc nội bộ gồm «HostViewingsResponse.java», «ViewingResponses.java», «Service.java», «RegistrationStatus.java», «ResourceNotFoundException.java», «BookingRepository.java», «PropertyRegistrationRepository.java».
 * Được tham chiếu từ «HostViewingController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostViewingService», «detail», «availableRooms», «getViewings».
 * HostViewingService.java · F01783 · docs/modules/M11.md. Bảng liên quan gồm bookings, rooms, properties, property_registrations.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.HostViewingsResponse;
import org.hlrcs.dto.response.HostViewingsResponse.PropertySummary;
import org.hlrcs.dto.response.ViewingResponses.Viewing;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.repository.BookingRepository;
import org.hlrcs.repository.RoomRepository;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/* Cung cấp «HostViewingService» trong phạm vi chủ trọ · lịch xem phòng · dịch vụ. */
@Service
@RequiredArgsConstructor
public class HostViewingService {
    /*
     * Thao tác chính đi qua «bookings.findByBookingIdAndRoomType_Property_Owner_UserId», «authService.getCurrentUser».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Viewing».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostViewingController.detail».
     * H08133 · bookings.
     */
    @Transactional(readOnly=true)
    public Viewing detail(Integer id){return bookings.findByBookingIdAndRoomType_Property_Owner_UserId(id,authService.getCurrentUser().getUserId()).map(Viewing::from).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy yêu cầu xem phòng."));}
    private final AuthService authService;
    private final PropertyRepository properties;
    private final PropertyRegistrationRepository registrations;
    private final BookingRepository bookings;
    private final RoomRepository rooms;

    /*
     * Thao tác chính đi qua «bookings.findByBookingIdAndRoomType_Property_Owner_UserId», «authService.getCurrentUser», «rooms.countPublicVacancies», «java.util.List.of», «booking.getRoomType».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «long».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostViewingController.availability».
     * H08134 · bookings, rooms.
     */
    @Transactional(readOnly = true)
    public long availableRooms(Integer id) {
        var booking = bookings.findByBookingIdAndRoomType_Property_Owner_UserId(id, authService.getCurrentUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu xem phòng."));
        return rooms.countPublicVacancies(java.util.List.of(booking.getRoomType().getRoomTypeId())).stream()
                .mapToLong(RoomRepository.VacancyCount::getAvailableRooms).sum();
    }

    /*
     * Thao tác chính đi qua «authService.getCurrentUser», «properties.findByOwner_UserIdOrderByPropertyIdAsc», «property.getPropertyId», «property.getName», «bookings.findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc».
     * Trả về «HostViewingsResponse».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostViewingController.getViewings».
     * H08135 · properties, bookings, property_registrations.
     */
    @Transactional(readOnly = true)
    public HostViewingsResponse getViewings() {
        Integer ownerId = authService.getCurrentUser().getUserId();
        var owned = properties.findByOwner_UserIdOrderByPropertyIdAsc(ownerId).stream()
                .map(property -> new PropertySummary(property.getPropertyId(), property.getName())).toList();
        var requests = bookings.findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc(ownerId).stream()
                .map(Viewing::from).toList();
        return new HostViewingsResponse(owned,
                registrations.countByUser_UserIdAndStatus(ownerId, RegistrationStatus.PENDING), requests);
    }
}
