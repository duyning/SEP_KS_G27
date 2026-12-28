/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ.
 * Điểm đọc đầu tiên gồm «PropertyAreas», «fromAdministrativeNames», «contains», «normalize».
 * PropertyAreas.java · F01806 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

/* Cung cấp «PropertyAreas» trong phạm vi nhà trọ. */
/** Registration areas shared by validation and reverse-geocoding suggestions. */
final class PropertyAreas {
    static final List<String> VALUES = List.of("Tân Xã", "Thạch Hòa", "Bình Yên",
            "Khu Công nghệ cao Hòa Lạc", "Hòa Lạc", "Hạ Bằng");

    /* Khởi tạo «PropertyAreas» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private PropertyAreas() {}

    /*
     * Thao tác chính đi qua «VALUES.stream», «area.equals», «names.stream», «contains», «matches.size».
     * Đầu vào gồm «names» (List<String>).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(matches.size() == 1) → trả về sớm», «(!matches.isEmpty()) → trả về sớm».
     */
    static String fromAdministrativeNames(List<String> names) {
        // Older locality names can coexist with a broader, current administrative name.
        // Prefer an unambiguous specific area; never infer from a nearby business's name.
        var matches = VALUES.stream().filter(area -> !area.equals("Hòa Lạc"))
                .filter(area -> names.stream().anyMatch(name -> contains(name, area))).toList();
        if (matches.size() == 1) return matches.get(0);
        if (!matches.isEmpty()) return null;
        return names.stream().anyMatch(name -> contains(name, "Hòa Lạc")) ? "Hòa Lạc" : null;
    }

    /*
     * Thao tác chính đi qua «normalize».
     * Đầu vào gồm «name» · tên (String), «area» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PropertyAreas.fromAdministrativeNames».
     */
    private static boolean contains(String name, String area) {
        return (" " + normalize(name) + " ").contains(" " + normalize(area) + " ");
    }

    /*
     * Thao tác chính đi qua «Normalizer.normalize».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PropertyAreas.contains».
     */
    private static String normalize(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .replace('đ', 'd').replace('Đ', 'D').toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", " ").trim();
    }
}
