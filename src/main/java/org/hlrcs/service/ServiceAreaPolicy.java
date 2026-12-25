/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ.
 * Phụ thuộc nội bộ gồm «BadRequestException.java».
 * Điểm đọc đầu tiên gồm «ServiceAreaPolicy», «Areas», «clean», «displayName», «split», «normalize».
 * ServiceAreaPolicy.java · F01851 · docs/modules/M12.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.BadRequestException;
import java.util.*;

/* Cung cấp «ServiceAreaPolicy» trong phạm vi dịch vụ. */
/** Shared normalization for create, resubmit and change proposals. */
public final class ServiceAreaPolicy {
    public static final String ALL = "Tất cả các khu vực";
    public static final List<String> STANDARD = List.of("Tân Xã", "Thạch Hòa", "Bình Yên", "Khu Công nghệ cao Hòa Lạc");
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Areas». */
    public record Areas(String standard, String custom) {}
    /* Khởi tạo «ServiceAreaPolicy» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private ServiceAreaPolicy() {}

    /*
     * Thao tác chính đi qua «java.text.Normalizer.normalize».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     */
    private static String clean(String value) {
        return java.text.Normalizer.normalize(value, java.text.Normalizer.Form.NFC).replaceAll("(?U)\\s+", " ").trim();
    }
    /*
     * Thao tác chính đi qua «Locale.forLanguageTag», «java.util.regex.Pattern.compile», «value.toLowerCase», «matcher.replaceAll», «java.util.regex.Matcher.quoteReplacement».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     */
    private static String displayName(String value) {
        var locale = Locale.forLanguageTag("vi-VN");
        var matcher = java.util.regex.Pattern.compile("(?U)(^|[\\s-])(\\p{L})").matcher(value.toLowerCase(locale));
        return matcher.replaceAll(match -> java.util.regex.Matcher.quoteReplacement(match.group(1) + match.group(2).toUpperCase(locale)));
    }
    /*
     * Thao tác chính đi qua «Arrays.stream», «value.split», «s.isEmpty».
     * Đầu vào gồm «value» (String), «separator» (String).
     * Trả về «List<String>».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm».
     * Điểm gọi trong mã gồm «ServiceAreaPolicy.normalize».
     */
    private static List<String> split(String value, String separator) {
        if (value == null) return List.of();
        return Arrays.stream(value.split(separator)).map(ServiceAreaPolicy::clean).filter(s -> !s.isEmpty()).toList();
    }
    /*
     * Thao tác chính đi qua «split», «customInput.stream», «s.toLowerCase», «customInput.isEmpty», «original.stream».
     * Đầu vào gồm «standardValue» (String), «customValue» (String), «otherEnabled» (boolean).
     * Trả về «Areas».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(customInput.stream().map((s)->s.toLowerCase(Locale.ROOT)).distinct().count() > 5) → dừng bằng ngoại lệ», «(otherEnabled && customInput.isEmpty()) → dừng bằng ngoại lệ», «(original.stream().anyMatch((s)->!ALL.equalsIgnoreCase(s)) || !customInput.isEmpty() || otherEnabled) → dừng bằng ngoại lệ».
     */
    public static Areas normalize(String standardValue, String customValue, boolean otherEnabled) {
        var original = split(standardValue, "[,;|/\\n]+");
        var customInput = split(customValue, ",");
        if (customInput.stream().map(s -> s.toLowerCase(Locale.ROOT)).distinct().count() > 5)
            throw new BadRequestException("Chỉ được nhập tối đa 5 khu vực khác.");
        if (otherEnabled && customInput.isEmpty()) throw new BadRequestException("Khu vực khác: vui lòng nhập ít nhất một khu vực.");
        if (original.stream().anyMatch(ALL::equalsIgnoreCase)) {
            if (original.stream().anyMatch(s -> !ALL.equalsIgnoreCase(s)) || !customInput.isEmpty() || otherEnabled)
                throw new BadRequestException("Tất cả các khu vực không được chọn cùng khu vực khác.");
            return new Areas(ALL, "");
        }
        var standard = new LinkedHashMap<String, String>();
        var custom = new LinkedHashMap<String, String>();
        // Accept legacy clients that submitted free text in serviceArea; store it separately.
        for (var item : original) {
            var canonical = STANDARD.stream().filter(s -> s.equalsIgnoreCase(item)).findFirst();
            if (canonical.isPresent()) standard.put(canonical.get().toLowerCase(Locale.ROOT), canonical.get());
            else custom.putIfAbsent(item.toLowerCase(Locale.ROOT), item);
        }
        for (var item : customInput) {
            if (item.length() < 2 || item.length() > 100) throw new BadRequestException("Mỗi khu vực khác phải có từ 2 đến 100 ký tự.");
            if (ALL.equalsIgnoreCase(item)) throw new BadRequestException("Hãy dùng ô Tất cả các khu vực thay vì nhập vào Khu vực khác.");
            var canonical = STANDARD.stream().filter(s -> s.equalsIgnoreCase(item)).findFirst();
            if (canonical.isPresent()) standard.put(canonical.get().toLowerCase(Locale.ROOT), canonical.get());
            else custom.putIfAbsent(item.toLowerCase(Locale.ROOT), item);
        }
        if (custom.size() > 5) throw new BadRequestException("Chỉ được nhập tối đa 5 khu vực khác.");
        if (custom.values().stream().anyMatch(s -> s.length() < 2 || s.length() > 100))
            throw new BadRequestException("Mỗi khu vực khác phải có từ 2 đến 100 ký tự.");
        if (standard.isEmpty() && custom.isEmpty()) throw new BadRequestException("Vui lòng chọn ít nhất một khu vực phục vụ.");
        return new Areas(String.join(", ", standard.values()), String.join(", ", custom.values().stream().map(ServiceAreaPolicy::displayName).toList()));
    }
}
