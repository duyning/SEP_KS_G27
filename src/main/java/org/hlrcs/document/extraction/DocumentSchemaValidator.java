/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu.
 * Phụ thuộc nội bộ gồm «DocumentDtos.java».
 * Được tham chiếu từ «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentSchemaValidator», «validateIdentityJson», «validateContractJson», «parseObject», «checkOptionalPattern», «buildReport».
 * DocumentSchemaValidator.java · F01422 · docs/modules/M03.md.
 */
package org.hlrcs.document.extraction;

import org.hlrcs.document.dto.DocumentDtos.ValidationIssue;
import org.hlrcs.document.dto.DocumentDtos.ValidationReport;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.*;
import java.util.regex.Pattern;

/* Cung cấp «DocumentSchemaValidator» trong phạm vi tài liệu. */
/**
 * Independent JSON Schema & structural payload validator for AI/OCR extraction results.
 * Rejects hallucinated keys, malformed dates, non-numeric IDs, and broken JSON before data reaches business logic.
 */
@Component
public class DocumentSchemaValidator {
    private static final Pattern ISO_DATE = Pattern.compile("^\\d{4}-\\d{2}-\\d{2}$");
    private static final Pattern ID_NUMBER = Pattern.compile("^([0-9]{9}|[0-9]{12})$");

    private static final Set<String> IDENTITY_ALLOWED_KEYS = Set.of(
            "documentType", "idNumber", "fullName", "dateOfBirth", "gender",
            "nationality", "placeOfOrigin", "permanentAddress", "issueDate",
            "expiryDate", "issuePlace", "oldIdentityNumber", "uncertainFields"
    );

    private static final Set<String> CONTRACT_ALLOWED_KEYS = Set.of(
            "contractNumber", "contractDate",
            "landlordName", "landlordBirthDate", "landlordIdentity", "landlordIdentityDate", "landlordIdentityPlace", "landlordAddress", "landlordPhone",
            "tenantName", "tenantBirthDate", "tenantIdentity", "tenantIdentityDate", "tenantIdentityPlace", "tenantAddress", "tenantPhone",
            "roomNumber", "detectedRoomNumber", "propertyAddress", "detectedPropertyAddress",
            "startDate", "endDate", "rent", "deposit",
            "electricityPrice", "initialElectricityReading", "waterPrice", "waterUnit", "initialWaterReading",
            "internetPrice", "servicePrice", "paymentDay", "paymentCycle", "paymentMethod",
            "terms", "rawTranscript", "uncertainNotes"
    );

    private final ObjectMapper json;

    /*
     * Khởi tạo «DocumentSchemaValidator» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «json» (ObjectMapper).
     */
    public DocumentSchemaValidator(ObjectMapper json) {
        this.json = json;
    }

    /*
     * Thao tác chính đi qua «parseObject», «buildReport», «node.propertyNames», «IDENTITY_ALLOWED_KEYS.contains», «issues.add».
     * Đầu vào gồm «rawJson» (String).
     * Trả về «ValidationReport».
     * Điểm dừng trong thân hàm gồm «(node == null) → trả về sớm».
     */
    public ValidationReport validateIdentityJson(String rawJson) {
        List<ValidationIssue> issues = new ArrayList<>();
        JsonNode node = parseObject(rawJson, issues);
        if (node == null) {
            return buildReport(issues);
        }
        for (String key : node.propertyNames()) {
            if (!IDENTITY_ALLOWED_KEYS.contains(key)) {
                issues.add(new ValidationIssue(key, "SCHEMA_UNEXPECTED_FIELD", "WARNING",
                        "Trường ngoài schema được AI trả về: " + key));
            }
        }
        checkOptionalPattern(node, "idNumber", ID_NUMBER, "Số CCCD/CMND phải là chuỗi 9 hoặc 12 chữ số.", issues);
        checkOptionalPattern(node, "dateOfBirth", ISO_DATE, "Ngày sinh không đúng định dạng YYYY-MM-DD.", issues);
        checkOptionalPattern(node, "issueDate", ISO_DATE, "Ngày cấp không đúng định dạng YYYY-MM-DD.", issues);
        checkOptionalPattern(node, "expiryDate", ISO_DATE, "Ngày hết hạn không đúng định dạng YYYY-MM-DD.", issues);
        return buildReport(issues);
    }

    /*
     * Thao tác chính đi qua «parseObject», «buildReport», «node.propertyNames», «CONTRACT_ALLOWED_KEYS.contains», «issues.add».
     * Đầu vào gồm «rawJson» (String).
     * Trả về «ValidationReport».
     * Điểm dừng trong thân hàm gồm «(node == null) → trả về sớm».
     */
    public ValidationReport validateContractJson(String rawJson) {
        List<ValidationIssue> issues = new ArrayList<>();
        JsonNode node = parseObject(rawJson, issues);
        if (node == null) {
            return buildReport(issues);
        }
        for (String key : node.propertyNames()) {
            if (!CONTRACT_ALLOWED_KEYS.contains(key)) {
                issues.add(new ValidationIssue(key, "SCHEMA_UNEXPECTED_FIELD", "WARNING",
                        "Trường ngoài schema hợp đồng: " + key));
            }
        }
        checkOptionalPattern(node, "contractDate", ISO_DATE, "Ngày lập hợp đồng không đúng định dạng YYYY-MM-DD.", issues);
        checkOptionalPattern(node, "startDate", ISO_DATE, "Ngày bắt đầu không đúng định dạng YYYY-MM-DD.", issues);
        checkOptionalPattern(node, "endDate", ISO_DATE, "Ngày kết thúc không đúng định dạng YYYY-MM-DD.", issues);
        checkOptionalPattern(node, "landlordIdentity", ID_NUMBER, "CCCD/CMND Bên A không hợp lệ.", issues);
        checkOptionalPattern(node, "tenantIdentity", ID_NUMBER, "CCCD/CMND Bên B không hợp lệ.", issues);
        return buildReport(issues);
    }

    /*
     * Thao tác chính đi qua «rawJson.isBlank», «issues.add», «json.readTree», «node.isObject».
     * Đầu vào gồm «rawJson» (String), «issues» (List<ValidationIssue>).
     * Trả về «JsonNode» với các giá trị trực tiếp như «null», «node».
     * Điểm gọi trong mã gồm «DocumentSchemaValidator.validateIdentityJson», «DocumentSchemaValidator.validateContractJson».
     */
    private JsonNode parseObject(String rawJson, List<ValidationIssue> issues) {
        if (rawJson == null || rawJson.isBlank()) {
            issues.add(new ValidationIssue("payload", "SCHEMA_EMPTY", "ERROR", "JSON đầu ra rỗng."));
            return null;
        }
        try {
            JsonNode node = json.readTree(rawJson);
            if (!node.isObject()) {
                issues.add(new ValidationIssue("payload", "SCHEMA_NOT_OBJECT", "ERROR", "JSON đầu ra phải là object."));
                return null;
            }
            return node;
        } catch (Exception ex) {
            issues.add(new ValidationIssue("payload", "SCHEMA_INVALID_JSON", "ERROR", "JSON đầu ra sai cú pháp."));
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «node.get», «child.isNull», «child.asText», «value.isEmpty», «pattern.matcher».
     * Đầu vào gồm «node» (JsonNode), «field» (String), «pattern» (Pattern), «message» (String), «issues» (List<ValidationIssue>).
     * Điểm dừng trong thân hàm gồm «(child == null || child.isNull()) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentSchemaValidator.validateIdentityJson», «DocumentSchemaValidator.validateContractJson».
     */
    private static void checkOptionalPattern(JsonNode node, String field, Pattern pattern, String message, List<ValidationIssue> issues) {
        JsonNode child = node.get(field);
        if (child == null || child.isNull()) return;
        String value = child.asText("").strip();
        if (!value.isEmpty() && !pattern.matcher(value).matches()) {
            issues.add(new ValidationIssue(field, "SCHEMA_PATTERN_MISMATCH", "ERROR", message));
        }
    }

    /*
     * Thao tác chính đi qua «issues.stream», «i.severity».
     * Đầu vào gồm «issues» (List<ValidationIssue>).
     * Trả về «ValidationReport».
     * Điểm gọi trong mã gồm «DocumentSchemaValidator.validateIdentityJson», «DocumentSchemaValidator.validateContractJson».
     */
    private static ValidationReport buildReport(List<ValidationIssue> issues) {
        int errors = (int) issues.stream().filter(i -> "ERROR".equals(i.severity())).count();
        int warnings = (int) issues.stream().filter(i -> "WARNING".equals(i.severity())).count();
        return new ValidationReport(errors == 0, errors == 0, errors, warnings, List.copyOf(issues));
    }
}
