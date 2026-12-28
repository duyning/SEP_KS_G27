/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho tìm kiếm.
 * Phụ thuộc nội bộ gồm «BadRequestException.java».
 * Được tham chiếu từ «AccommodationController.java», «AccommodationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SearchOrigin», «parse», «radius», «number», «distanceKm».
 * SearchOrigin.java · F01847 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.BadRequestException;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tìm kiếm. */
public record SearchOrigin(double latitude, double longitude) {
    public static final double MAX_RADIUS_KM = 50;

    /*
     * Thao tác chính đi qua «number».
     * Đầu vào gồm «latitude» (String), «longitude» (String).
     * Trả về «SearchOrigin» với các giá trị trực tiếp như «null».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(latitude == null && longitude == null) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationController.list», «AccommodationController.detail», «AccommodationController.fullDetail».
     */
    public static SearchOrigin parse(String latitude, String longitude) {
        if (latitude == null && longitude == null) return null;
        try {
            return new SearchOrigin(number(latitude), number(longitude));
        } catch (IllegalArgumentException error) {
            throw new BadRequestException("Cần nhập đủ vĩ độ từ -90 đến 90 và kinh độ từ -180 đến 180.");
        }
    }

    /*
     * Khởi tạo «SearchOrigin» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «latitude» (double), «longitude» (double).
     * Thao tác chính đi qua «Double.isFinite».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(!Double.isFinite(latitude) || !Double.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) → dừng bằng ngoại lệ».
     */
    public SearchOrigin {
        if (!Double.isFinite(latitude) || !Double.isFinite(longitude)
                || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) throw new IllegalArgumentException();
    }

    /*
     * Thao tác chính đi qua «number».
     * Đầu vào gồm «value» (String), «origin» (SearchOrigin).
     * Trả về «Double» với các giá trị trực tiếp như «null», «radius».
     * Có nhánh phát sinh «BadRequestException», «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm», «(origin == null) → dừng bằng ngoại lệ», «(radius <= 0 || radius > MAX_RADIUS_KM) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AccommodationController.list».
     */
    public static Double radius(String value, SearchOrigin origin) {
        if (value == null) return null;
        if (origin == null) throw new BadRequestException("Cần chọn điểm gốc để lọc theo bán kính.");
        try {
            double radius = number(value);
            if (radius <= 0 || radius > MAX_RADIUS_KM) throw new IllegalArgumentException();
            return radius;
        } catch (IllegalArgumentException error) {
            throw new BadRequestException("Bán kính phải lớn hơn 0 và tối đa 50 km.");
        }
    }

    /*
     * Thao tác chính đi qua «value.strip», «Double.isFinite».
     * Đầu vào gồm «value» (String).
     * Trả về «double» với các giá trị trực tiếp như «number».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(value == null) → dừng bằng ngoại lệ», «(!Double.isFinite(number)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «SearchOrigin.parse», «SearchOrigin.radius».
     */
    private static double number(String value) {
        if (value == null) throw new IllegalArgumentException();
        double number = new java.math.BigDecimal(value.strip()).doubleValue();
        if (!Double.isFinite(number)) throw new IllegalArgumentException();
        return number;
    }

    /*
     * Xử lý «distanceKm» trong phạm vi tìm kiếm.
     * Đầu vào gồm «targetLat» (double), «targetLng» (double).
     * Trả về «double».
     */
    public double distanceKm(double targetLat, double targetLng) {
        double lat = Math.toRadians(targetLat - latitude);
        double lng = Math.toRadians(targetLng - longitude);
        double a = Math.pow(Math.sin(lat / 2), 2)
                + Math.cos(Math.toRadians(latitude)) * Math.cos(Math.toRadians(targetLat))
                * Math.pow(Math.sin(lng / 2), 2);
        return 12_742 * Math.asin(Math.sqrt(Math.min(1, a)));
    }
}
