/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «AvailabilityFreshnessTests» qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «AvailabilityFreshnessTests», «individualRoomMappingIncludesExpiredAndMissingConfirmationStates», «handlesThirtyDayBoundaryAndFutureData».
 * AvailabilityFreshnessTests.java · F01948 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.time.Duration;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của «AvailabilityFreshnessTests». */
class AvailabilityFreshnessTests {
    /* Thao tác chính đi qua «org.hlrcs.entity.Property.builder», «org.hlrcs.entity.RoomType.builder», «org.hlrcs.entity.Room.builder», «org.mockito.Mockito.mock», «assertEquals». T01176 đối chiếu qua assertEquals, assertTrue, assertFalse. Thiết lập phụ thuộc qua org.mockito.Mockito.mock. */
    @Test void individualRoomMappingIncludesExpiredAndMissingConfirmationStates() {
        var property=org.hlrcs.entity.Property.builder().propertyId(1).build();
        var type=org.hlrcs.entity.RoomType.builder().roomTypeId(2).property(property).roomType("Studio").build();
        var room=org.hlrcs.entity.Room.builder().roomId(3).property(property).roomType(type).status("VACANT").build();
        var mapping=new RoomMapping(org.mockito.Mockito.mock(tools.jackson.databind.ObjectMapper.class));
        assertEquals("UNCONFIRMED",mapping.summary(room).confirmationStatus());
        room.setConfirmedAt(java.time.LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).minusDays(31));
        assertEquals("STALE",mapping.summary(room).confirmationStatus());assertTrue(mapping.summary(room).confirmationStale());
        room.setConfirmedAt(java.time.LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).minusMinutes(1));
        assertEquals("CURRENT",mapping.summary(room).confirmationStatus());assertFalse(mapping.summary(room).confirmationStale());
    }
    /* Thao tác chính đi qua «Instant.parse», «assertEquals», «AvailabilityFreshness.status», «now.plusSeconds», «now.minus». T01177 đối chiếu qua assertEquals. */
    @Test void handlesThirtyDayBoundaryAndFutureData() {
        var now = Instant.parse("2026-11-11T13:00:00Z");
        assertEquals("UNCONFIRMED", AvailabilityFreshness.status(null, now));
        assertEquals("UNCONFIRMED", AvailabilityFreshness.status(now.plusSeconds(1), now));
        assertEquals("CURRENT", AvailabilityFreshness.status(now, now));
        assertEquals("CURRENT", AvailabilityFreshness.status(now.minus(Duration.ofDays(8)), now));
        assertEquals("CURRENT", AvailabilityFreshness.status(now.minus(Duration.ofDays(30)), now));
        assertEquals("STALE", AvailabilityFreshness.status(now.minus(Duration.ofDays(30)).minusNanos(1), now));
    }
}
