package org.hlrcs.dto.response;

import java.util.List;

// Trả danh sách nhà trọ và các lịch tương ứng để chủ trọ lọc lịch theo từng nhà.
public record HostViewingsResponse(List<PropertySummary> properties, long pendingRegistrationCount,
                                  List<ViewingResponses.Viewing> viewings) {
    public record PropertySummary(Integer propertyId, String name) {}
}
