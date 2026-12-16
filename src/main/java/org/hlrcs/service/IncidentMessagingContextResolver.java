package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.IncidentReport;
import org.hlrcs.entity.Property;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.IncidentReportRepository;
import org.hlrcs.repository.PropertyRepository;
import org.springframework.stereotype.Component;

import java.util.Objects;

/**
 * Integrates live Incident Report Cards directly into existing 1-to-1 DirectMessages
 * via MessagingContextResolver without modifying messaging_messages schema.
 */
@Component
@RequiredArgsConstructor
public class IncidentMessagingContextResolver implements MessagingContextResolver {

    public static final String KIND = "INCIDENT_REPORT";

    private final IncidentReportRepository reports;
    private final PropertyRepository properties;

    @Override
    public String kind() {
        return KIND;
    }

    @Override
    public MessagingService.Reference resolve(Integer id, Integer viewer, Integer peer, boolean sending) {
        IncidentReport report = id == null ? null : reports.findById(id.longValue()).orElse(null);
        boolean authorized = report != null
                && ((Objects.equals(report.getReporterId(), viewer) && Objects.equals(report.getLandlordId(), peer))
                || (Objects.equals(report.getLandlordId(), viewer) && Objects.equals(report.getReporterId(), peer)));
        if (sending && !authorized) {
            throw new BadRequestException("Báo cáo sự cố không thuộc hội thoại này.");
        }
        if (!authorized) {
            return new MessagingService.Reference(KIND, id, "Báo cáo sự cố không còn khả dụng", null, false, null, null);
        }
        String propName = report.getPropertyId() == null ? null
                : properties.findById(report.getPropertyId()).map(Property::getName).orElse(null);
        String locationLabel = (propName != null && !propName.isBlank())
                ? propName + " · Phòng " + report.getRoomNumber()
                : "Phòng " + report.getRoomNumber();
        String subtitle = String.format("%s|%s|%s|%s|%s",
                report.getReportCode(),
                report.getCategory().name(),
                report.getStatus().name(),
                report.getPriority().name(),
                locationLabel);
        String targetUrl = Objects.equals(report.getLandlordId(), viewer)
                ? "/host/messages?incident=" + report.getId()
                : "/messages?incident=" + report.getId();
        return new MessagingService.Reference(
                KIND,
                id,
                report.getTitle(),
                targetUrl,
                true,
                null,
                subtitle
        );
    }
}
