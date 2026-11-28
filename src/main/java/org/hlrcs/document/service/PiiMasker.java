package org.hlrcs.document.service;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Masks sensitive personal data (CCCD/CMND, phone numbers, QR payloads) before audit logging or diagnostics.
 */
public final class PiiMasker {
    private PiiMasker() {}

    public static String maskIdentityNumber(String idNumber) {
        if (idNumber == null || idNumber.isBlank()) return "";
        String digits = idNumber.replaceAll("\\s+", "");
        if (digits.length() <= 4) return "****";
        return "*".repeat(digits.length() - 4) + digits.substring(digits.length() - 4);
    }

    public static String maskPhone(String phone) {
        if (phone == null || phone.isBlank()) return "";
        String digits = phone.replaceAll("\\s+", "");
        if (digits.length() <= 3) return "***";
        return "*".repeat(digits.length() - 3) + digits.substring(digits.length() - 3);
    }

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
