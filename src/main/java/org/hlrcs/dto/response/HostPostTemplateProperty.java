package org.hlrcs.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record HostPostTemplateProperty(Integer propertyId, String name, String address,
                                       AccommodationDetail.PublicContact publicContact, List<RoomType> roomTypes) {
    public record RoomType(Integer roomTypeId, String name, BigDecimal price, Float areaSqm,
                           Integer capacity, List<String> amenities, long availableRooms) {}
}
