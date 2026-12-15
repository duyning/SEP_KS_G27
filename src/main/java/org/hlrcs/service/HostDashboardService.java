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

    public List<HostPostTemplateProperty> getPostTemplateProperties() {
        return accommodations.shareableProperties(authService.getCurrentUser().getUserId());
    }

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
