/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho «AvailabilityFreshness».
 * Điểm đọc đầu tiên gồm «AvailabilityFreshness», «status», «stale».
 * AvailabilityFreshness.java · F01728 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import java.time.Duration;
import java.time.Instant;

/* Cung cấp «AvailabilityFreshness» trong phạm vi «AvailabilityFreshness». */
/** One server-side rule for host and public readers. Exactly 30 days is still current. */
public final class AvailabilityFreshness {
    private static final Duration CONFIRMATION_WINDOW = Duration.ofDays(30);

    /* Khởi tạo «AvailabilityFreshness» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private AvailabilityFreshness() { }
    /*
     * Thao tác chính đi qua «confirmedAt.isAfter», «confirmedAt.plus».
     * Đầu vào gồm «confirmedAt» (Instant), «now» (Instant).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(confirmedAt == null || confirmedAt.isAfter(now)) → trả về sớm».
     * Điểm gọi trong mã gồm «AvailabilityFreshness.status», «AvailabilityFreshness.stale».
     */
    public static String status(Instant confirmedAt, Instant now) {
        if (confirmedAt == null || confirmedAt.isAfter(now)) return "UNCONFIRMED";
        return confirmedAt.plus(CONFIRMATION_WINDOW).isBefore(now) ? "STALE" : "CURRENT";
    }
    /*
     * Thao tác chính đi qua «status», «Instant.now».
     * Đầu vào gồm «confirmedAt» (Instant).
     * Trả về «String».
     * Điểm gọi trong mã gồm «AvailabilityFreshness.status», «AvailabilityFreshness.stale».
     */
    public static String status(Instant confirmedAt) { return status(confirmedAt, Instant.now()); }
    /*
     * Thao tác chính đi qua «status».
     * Đầu vào gồm «confirmedAt» (Instant).
     * Trả về «boolean».
     */
    public static boolean stale(Instant confirmedAt) { return "STALE".equals(status(confirmedAt)); }
}
