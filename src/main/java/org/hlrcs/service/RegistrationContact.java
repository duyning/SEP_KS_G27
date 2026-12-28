/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho đăng ký.
 * Phụ thuộc nội bộ gồm «FieldValidationException.java».
 * Được tham chiếu từ «CustomUserDetailsService.java», «AuthServiceImpl.java», «RegistrationOtpTestSupport.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegistrationContact», «parse», «accountEmail», «internationalPhone», «phoneVariants», «localPhone».
 * RegistrationContact.java · F01829 · docs/modules/M04.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.FieldValidationException;

import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý đăng ký. */
public record RegistrationContact(String identifier, boolean phone) {
    private static final String PHONE_EMAIL_SUFFIX = "@hlrcs.user";
    private static final Pattern PHONE = Pattern.compile("(?:0|\\+84)[35789][0-9]{8}");
    private static final String EMAIL_ATOM = "[a-z0-9!#$%&'*+/=?^_`{|}~-]+";
    private static final String DOMAIN_LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
    private static final Pattern EMAIL = Pattern.compile(
            EMAIL_ATOM + "(?:\\." + EMAIL_ATOM + ")*@" + DOMAIN_LABEL + "(?:\\." + DOMAIN_LABEL + ")+");

    /*
     * Thao tác chính đi qua «input.trim», «localPhone», «value.indexOf», «value.length», «EMAIL.matcher».
     * Đầu vào gồm «input» (String).
     * Trả về «RegistrationContact».
     * Có nhánh phát sinh «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(localPhone != null) → trả về sớm», «(value.length() <= 254 && at <= 64 && EMAIL.matcher(value).matches() && !value.endsWith(PHONE_EMAIL_SUFFIX)) → trả về sớm».
     * Điểm gọi trong mã gồm «AuthServiceImpl.register», «AuthServiceImpl.updateProfile», «RegistrationOtpTestSupport.captureCode».
     */
    public static RegistrationContact parse(String input) {
        String value = input == null ? "" : input.trim().toLowerCase(Locale.ROOT);
        String localPhone = localPhone(value);
        if (localPhone != null) {
            return new RegistrationContact(localPhone, true);
        }
        int at = value.indexOf('@');
        if (value.length() <= 254 && at <= 64 && EMAIL.matcher(value).matches() && !value.endsWith(PHONE_EMAIL_SUFFIX)) {
            return new RegistrationContact(value, false);
        }
        throw new FieldValidationException("identifier", "Email hoặc số điện thoại không hợp lệ.");
    }

    /*
     * Xử lý «accountEmail» trong phạm vi tài khoản · email.
     * Trả về «String».
     */
    public String accountEmail() {
        return phone ? identifier + PHONE_EMAIL_SUFFIX : identifier;
    }

    /*
     * Thao tác chính đi qua «identifier.substring».
     * Trả về «String».
     * Điểm gọi trong mã gồm «RegistrationContact.phoneVariants».
     */
    public String internationalPhone() {
        return "84" + identifier.substring(1);
    }

    /*
     * Thao tác chính đi qua «internationalPhone».
     * Trả về «List<String>».
     */
    public List<String> phoneVariants() {
        return List.of(identifier, "+" + internationalPhone());
    }

    /*
     * Thao tác chính đi qua «PHONE.matcher», «value.startsWith», «value.substring».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(!PHONE.matcher(value).matches()) → trả về sớm».
     * Điểm gọi trong mã gồm «CustomUserDetailsService.findAlternatePhone», «RegistrationContact.parse».
     */
    public static String localPhone(String value) {
        if (!PHONE.matcher(value).matches()) return null;
        return value.startsWith("+84") ? "0" + value.substring(3) : value;
    }
}
