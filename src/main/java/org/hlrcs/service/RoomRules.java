/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng.
 * Phụ thuộc nội bộ gồm «AppException.java», «BadRequestException.java».
 * Điểm đọc đầu tiên gồm «RoomRules», «number», «floor», «numberKey», «numberKeys», «reserveNumber».
 * RoomRules.java · F01840 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/* Cung cấp «RoomRules» trong phạm vi phòng. */
public final class RoomRules {
    private static final Pattern NUMBER_PREFIX = Pattern.compile("^(?:PHÒNG|P)[. _-]*(?=[0-9])");
    private static final Pattern LEADING_ZEROS = Pattern.compile("^0+(?=[0-9]+$)");

    /* Khởi tạo «RoomRules» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private RoomRules() {}
    /*
     * Thao tác chính đi qua «value.trim», «number.matches».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «number».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!number.matches(…)) → dừng bằng ngoại lệ».
     */
    public static String number(String value) {
        String number=value==null?"":value.trim().toUpperCase(java.util.Locale.ROOT);
        if(!number.matches("[\\p{L}\\p{N}][\\p{L}\\p{N} ._-]{0,29}"))throw new BadRequestException("Số phòng cần từ 1 đến 30 ký tự, chỉ gồm chữ, số, dấu cách, chấm, gạch ngang hoặc gạch dưới.");
        return number;
    }
    /*
     * Thao tác chính đi qua «value.trim», «floor.isEmpty», «floor.length».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «floor».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(floor.isEmpty() || floor.length() > 50) → dừng bằng ngoại lệ».
     */
    public static String floor(String value) {
        String floor=value==null?"":value.trim();
        if(floor.isEmpty()||floor.length()>50)throw new BadRequestException("Tầng / khu vực cần từ 1 đến 50 ký tự.");
        return floor;
    }

    /*
     * Thao tác chính đi qua «value.trim», «NUMBER_PREFIX.matcher», «LEADING_ZEROS.matcher».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomRules.numberKeys», «RoomRules.reserveNumber».
     */
    static String numberKey(String value) {
        String label = value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
        String key = NUMBER_PREFIX.matcher(label).replaceFirst("");
        return LEADING_ZEROS.matcher(key).replaceFirst("");
    }

    /*
     * Thao tác chính đi qua «keys.add», «numberKey».
     * Đầu vào gồm «numbers» (List<String>).
     * Trả về «Set<String>» với các giá trị trực tiếp như «keys».
     */
    static Set<String> numberKeys(List<String> numbers) {
        var keys = new HashSet<String>();
        for (var number : numbers) keys.add(numberKey(number));
        return keys;
    }

    /*
     * Thao tác chính đi qua «usedKeys.add», «numberKey».
     * Đầu vào gồm «usedKeys» (Set<String>), «number» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!usedKeys.add(numberKey(number))) → dừng bằng ngoại lệ».
     */
    static void reserveNumber(Set<String> usedKeys, String number) {
        if (!usedKeys.add(numberKey(number))) {
            throw new AppException("Số phòng " + number + " đã tồn tại trong nhà trọ hoặc bị trùng trong danh sách.", HttpStatus.CONFLICT);
        }
    }
}
