/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho mật khẩu.
 * Phụ thuộc nội bộ gồm «FieldValidationException.java».
 * Điểm đọc đầu tiên gồm «PasswordRules», «validate», «validateInitialChange».
 * PasswordRules.java · F01799 · docs/modules/M06.md.
 */
package org.hlrcs.service;

import org.hlrcs.exception.FieldValidationException;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

/* Cung cấp «PasswordRules» trong phạm vi mật khẩu. */
public final class PasswordRules {
    private static final Pattern INITIAL_CHANGE = Pattern.compile("(?s)(?=.*\\p{Lu})(?=.*\\p{Ll})(?=.*\\p{Nd}).{8,}");
    /* Khởi tạo «PasswordRules» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private PasswordRules() {}
    /*
     * Thao tác chính đi qua «value.isBlank», «value.length», «value.getBytes».
     * Đầu vào gồm «value» (String).
     * Có nhánh phát sinh «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank() || value.length() < 6 || value.getBytes(StandardCharsets.UTF_8).length > 72) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PasswordRules.validateInitialChange».
     */
    public static void validate(String value) {
        if (value == null || value.isBlank() || value.length() < 6
                || value.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new FieldValidationException("newPassword", "Mật khẩu cần ít nhất 6 ký tự và không quá 72 byte UTF-8.");
    }

    /*
     * Thao tác chính đi qua «validate», «INITIAL_CHANGE.matcher».
     * Đầu vào gồm «value» (String).
     * Có nhánh phát sinh «FieldValidationException».
     * Điểm dừng trong thân hàm gồm «(!INITIAL_CHANGE.matcher(value).matches()) → dừng bằng ngoại lệ».
     */
    public static void validateInitialChange(String value) {
        validate(value);
        if (!INITIAL_CHANGE.matcher(value).matches()) {
            throw new FieldValidationException("newPassword", "Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.");
        }
    }
}
