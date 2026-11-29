package org.hlrcs.service;

import org.hlrcs.exception.FieldValidationException;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

public final class PasswordRules {
    private static final Pattern INITIAL_CHANGE = Pattern.compile("(?s)(?=.*\\p{Lu})(?=.*\\p{Ll})(?=.*\\p{Nd}).{8,}");
    private PasswordRules() {}
    public static void validate(String value) {
        if (value == null || value.isBlank() || value.length() < 6
                || value.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new FieldValidationException("newPassword", "Mật khẩu cần ít nhất 6 ký tự và không quá 72 byte UTF-8.");
    }

    public static void validateInitialChange(String value) {
        validate(value);
        if (!INITIAL_CHANGE.matcher(value).matches()) {
            throw new FieldValidationException("newPassword", "Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.");
        }
    }
}
