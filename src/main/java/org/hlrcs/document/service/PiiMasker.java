/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho «PiiMasker».
 * Được tham chiếu từ «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PiiMasker», «maskIdentityNumber», «maskPhone», «maskName», «sanitizeAuditMetadata».
 * PiiMasker.java · F01435 · docs/modules/M03.md.
 */
package org.hlrcs.document.service;

import java.util.LinkedHashMap;
import java.util.Map;

/* Cung cấp «PiiMasker» trong phạm vi «PiiMasker». */
/**
 * Masks sensitive personal data (CCCD/CMND, phone numbers, QR payloads) before audit logging or diagnostics.
 */
public final class PiiMasker {
    /* Khởi tạo «PiiMasker» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private PiiMasker() {}

    /*
     * Thao tác chính đi qua «idNumber.isBlank», «idNumber.replaceAll», «digits.length», «digits.substring».
     * Đầu vào gồm «idNumber» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(idNumber == null || idNumber.isBlank()) → trả về sớm», «(digits.length() <= 4) → trả về sớm».
     * Điểm gọi trong mã gồm «PiiMasker.sanitizeAuditMetadata», «DocumentIntelligenceUnitTests.schemaValidatorBusinessValidatorAndPiiMaskerEnforceStrictRules».
     */
    public static String maskIdentityNumber(String idNumber) {
        if (idNumber == null || idNumber.isBlank()) return "";
        String digits = idNumber.replaceAll("\\s+", "");
        if (digits.length() <= 4) return "****";
        return "*".repeat(digits.length() - 4) + digits.substring(digits.length() - 4);
    }

    /*
     * Thao tác chính đi qua «phone.isBlank», «phone.replaceAll», «digits.length», «digits.substring».
     * Đầu vào gồm «phone» · điện thoại (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(phone == null || phone.isBlank()) → trả về sớm», «(digits.length() <= 3) → trả về sớm».
     * Điểm gọi trong mã gồm «PiiMasker.sanitizeAuditMetadata», «DocumentIntelligenceUnitTests.schemaValidatorBusinessValidatorAndPiiMaskerEnforceStrictRules».
     */
    public static String maskPhone(String phone) {
        if (phone == null || phone.isBlank()) return "";
        String digits = phone.replaceAll("\\s+", "");
        if (digits.length() <= 3) return "***";
        return "*".repeat(digits.length() - 3) + digits.substring(digits.length() - 3);
    }

    /*
     * Thao tác chính đi qua «name.isBlank», «name.trim», «sb.append», «p.charAt», «sb.toString».
     * Đầu vào gồm «name» · tên (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(name == null || name.isBlank()) → trả về sớm», «(parts.length == 1) → trả về sớm».
     */
    public static String maskName(String name) {
        if (name == null || name.isBlank()) return "";
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0].charAt(0) + "***";
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) sb.append(' ');
            String p = parts[i];
            sb.append(i == parts.length - 1 ? p : (p.charAt(0) + "***"));
        }
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «raw.entrySet», «entry.getKey», «key.toLowerCase», «entry.getValue», «lower.contains».
     * Đầu vào gồm «raw» (Map<String, Object>).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «safe».
     * Điểm dừng trong thân hàm gồm «(raw == null) → trả về sớm», «(val == null) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «DocumentIntelligenceUnitTests.schemaValidatorBusinessValidatorAndPiiMaskerEnforceStrictRules».
     */
    public static Map<String, Object> sanitizeAuditMetadata(Map<String, Object> raw) {
        Map<String, Object> safe = new LinkedHashMap<>();
        if (raw == null) return safe;
        for (var entry : raw.entrySet()) {
            String key = entry.getKey() == null ? "" : entry.getKey();
            String lower = key.toLowerCase();
            Object val = entry.getValue();
            if (val == null) continue;
            if (lower.contains("identity") || lower.contains("cccd") || lower.contains("cmnd") || lower.contains("idnumber")) {
                safe.put(key, maskIdentityNumber(String.valueOf(val)));
            } else if (lower.contains("phone") || lower.contains("sdt")) {
                safe.put(key, maskPhone(String.valueOf(val)));
            } else if (lower.contains("token") || lower.contains("secret") || lower.contains("apikey") || lower.contains("qr")) {
                safe.put(key, "[REDACTED]");
            } else if (lower.contains("rawtext") || lower.contains("transcript") || lower.contains("body")) {
                safe.put(key, "[OMITTED:" + String.valueOf(val).length() + "_CHARS]");
            } else {
                safe.put(key, val);
            }
        }
        return safe;
    }
}
