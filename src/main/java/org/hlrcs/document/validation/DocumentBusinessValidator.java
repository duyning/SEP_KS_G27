/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu.
 * Phụ thuộc nội bộ gồm «DocumentDtos.java», «RentalContract.java», «RentalContractRepository.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentIntelligenceBenchmarkTest.java», «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentBusinessValidator», «validateIdentityFields», «validateContractFields», «checkConflicts», «parseDate», «validateMoney», «validateNonNegativeDecimal».
 * DocumentBusinessValidator.java · F01439 · docs/modules/M03.md. Bảng liên quan gồm rental_contracts.
 */
package org.hlrcs.document.validation;

import lombok.RequiredArgsConstructor;
import org.hlrcs.document.dto.DocumentDtos.ExtractedField;
import org.hlrcs.document.dto.DocumentDtos.ValidationIssue;
import org.hlrcs.document.dto.DocumentDtos.ValidationReport;
import org.hlrcs.document.dto.DocumentDtos.VerificationStatus;
import org.hlrcs.entity.RentalContract;
import org.hlrcs.repository.RentalContractRepository;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

/* Cung cấp «DocumentBusinessValidator» trong phạm vi tài liệu. */
/**
 * Spring Boot domain & business rule validator for Identity Cards and Rental Contracts.
 * Validates string-preserved CCCD/CMND, date chronology, financial numbers, conflicts, and overlapping active contracts.
 */
@Component
@RequiredArgsConstructor
public class DocumentBusinessValidator {
    private final RentalContractRepository contractRepository;

    /*
     * Thao tác chính đi qua «fields.isEmpty», «issues.add», «buildReport», «checkConflicts», «valueOf».
     * Đầu vào gồm «fields» (Map<String, ExtractedField>).
     * Trả về «ValidationReport».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.confirmExtraction», «DocumentProcessingOrchestrator.verifyIdentityFields», «DocumentProcessingOrchestrator.runIdentityPipeline».
     */
    public ValidationReport validateIdentityFields(Map<String, ExtractedField> fields) {
        List<ValidationIssue> issues = new ArrayList<>();
        if (fields == null || fields.isEmpty()) {
            issues.add(new ValidationIssue("identity", "IDENTITY_EMPTY", "ERROR", "Không trích xuất được dữ liệu CCCD."));
            return buildReport(issues);
        }

        checkConflicts(fields, issues);

        String idNum = valueOf(fields, "idNumber");
        if (idNum.isEmpty()) {
            issues.add(new ValidationIssue("idNumber", "CCCD_MISSING", "ERROR", "Thiếu số CCCD/CMND."));
        } else if (!idNum.matches("^([0-9]{12}|[0-9]{9})$")) {
            issues.add(new ValidationIssue("idNumber", "CCCD_INVALID_FORMAT", "ERROR",
                    "Số CCCD phải gồm đúng 12 chữ số (hoặc 9 chữ số đối với CMND cũ), giữ nguyên số 0 đầu."));
        }

        String fullName = valueOf(fields, "fullName");
        if (fullName.isEmpty()) {
            issues.add(new ValidationIssue("fullName", "NAME_MISSING", "WARNING", "Chưa đọc được họ và tên."));
        } else if (fullName.length() < 2 || fullName.length() > 150) {
            issues.add(new ValidationIssue("fullName", "NAME_INVALID_LENGTH", "ERROR", "Họ và tên không hợp lệ."));
        }

        LocalDate dob = parseDate(valueOf(fields, "dateOfBirth"), "dateOfBirth", "Ngày sinh", issues);
        LocalDate issueDate = parseDate(valueOf(fields, "issueDate"), "issueDate", "Ngày cấp", issues);
        LocalDate expiryDate = parseDate(valueOf(fields, "expiryDate"), "expiryDate", "Ngày hết hạn", issues);

        LocalDate today = LocalDate.now();
        if (dob != null && (dob.isAfter(today.minusYears(14)) || dob.isBefore(LocalDate.of(1900, 1, 1)))) {
            issues.add(new ValidationIssue("dateOfBirth", "DOB_OUT_OF_RANGE", "ERROR", "Ngày sinh không hợp lý."));
        }
        if (issueDate != null) {
            if (issueDate.isAfter(today)) {
                issues.add(new ValidationIssue("issueDate", "ISSUE_DATE_FUTURE", "ERROR", "Ngày cấp không được nằm trong tương lai."));
            }
            if (dob != null && issueDate.isBefore(dob.plusYears(14))) {
                issues.add(new ValidationIssue("issueDate", "ISSUE_DATE_BEFORE_ELIGIBLE_AGE", "WARNING",
                        "Ngày cấp cách ngày sinh dưới 14 năm — vui lòng kiểm tra lại ảnh CCCD."));
            }
        }
        if (expiryDate != null && issueDate != null && expiryDate.isBefore(issueDate)) {
            issues.add(new ValidationIssue("expiryDate", "EXPIRY_BEFORE_ISSUE", "ERROR", "Ngày hết hạn nhỏ hơn ngày cấp."));
        }
        if (expiryDate != null && expiryDate.isBefore(today)) {
            issues.add(new ValidationIssue("expiryDate", "CCCD_EXPIRED", "WARNING", "CCCD đã hết hạn sử dụng."));
        }

        return buildReport(issues);
    }

    /*
     * Thao tác chính đi qua «issues.add», «buildReport», «checkConflicts», «valueOf», «tenantName.isEmpty».
     * Đầu vào gồm «fields» (Map<String, ExtractedField>), «roomId» · phòng cần xử lý (Integer), «strictForConfirmation» (boolean).
     * Trả về «ValidationReport».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.confirmExtraction», «DocumentProcessingOrchestrator.previewContractTemplate», «DocumentProcessingOrchestrator.runContractPipeline».
     * H06662 · rental_contracts.
     */
    public ValidationReport validateContractFields(Map<String, ExtractedField> fields, Integer roomId, boolean strictForConfirmation) {
        List<ValidationIssue> issues = new ArrayList<>();
        if (fields == null) {
            issues.add(new ValidationIssue("contract", "CONTRACT_EMPTY", "ERROR", "Không có dữ liệu hợp đồng."));
            return buildReport(issues);
        }

        checkConflicts(fields, issues);

        String tenantName = valueOf(fields, "tenantName");
        if (tenantName.isEmpty() && strictForConfirmation) {
            issues.add(new ValidationIssue("tenantName", "TENANT_NAME_REQUIRED", "ERROR", "Thiếu họ tên Bên thuê (Bên B)."));
        }

        String tenantId = valueOf(fields, "tenantIdentity");
        if (!tenantId.isEmpty() && !tenantId.matches("^([0-9]{12}|[0-9]{9})$")) {
            issues.add(new ValidationIssue("tenantIdentity", "TENANT_ID_INVALID", "ERROR", "CCCD/CMND Bên thuê phải gồm 9 hoặc 12 chữ số."));
        }

        String landlordId = valueOf(fields, "landlordIdentity");
        if (!landlordId.isEmpty() && !landlordId.matches("^([0-9]{12}|[0-9]{9})$")) {
            issues.add(new ValidationIssue("landlordIdentity", "LANDLORD_ID_INVALID", "ERROR", "CCCD/CMND Bên cho thuê phải gồm 9 hoặc 12 chữ số."));
        }

        LocalDate startDate = parseDate(valueOf(fields, "startDate"), "startDate", "Ngày bắt đầu thuê", issues);
        LocalDate endDate = parseDate(valueOf(fields, "endDate"), "endDate", "Ngày kết thúc thuê", issues);

        if (strictForConfirmation && startDate == null) {
            issues.add(new ValidationIssue("startDate", "START_DATE_REQUIRED", "ERROR", "Cần nhập ngày bắt đầu thuê."));
        }
        if (strictForConfirmation && endDate == null) {
            issues.add(new ValidationIssue("endDate", "END_DATE_REQUIRED", "ERROR", "Cần nhập ngày kết thúc thuê."));
        }
        if (startDate != null && endDate != null && !endDate.isAfter(startDate)) {
            issues.add(new ValidationIssue("endDate", "END_BEFORE_START", "ERROR", "Ngày kết thúc phải sau ngày bắt đầu thuê."));
        }

        validateMoney(valueOf(fields, "rent"), "rent", "Giá thuê phòng", strictForConfirmation, true, issues);
        validateMoney(valueOf(fields, "deposit"), "deposit", "Tiền đặt cọc", false, false, issues);
        validateMoney(valueOf(fields, "electricityPrice"), "electricityPrice", "Đơn giá điện", false, false, issues);
        validateMoney(valueOf(fields, "waterPrice"), "waterPrice", "Đơn giá nước", false, false, issues);
        validateNonNegativeDecimal(valueOf(fields, "initialElectricityReading"), "initialElectricityReading", "Chỉ số điện ban đầu", issues);
        validateNonNegativeDecimal(valueOf(fields, "initialWaterReading"), "initialWaterReading", "Chỉ số nước ban đầu", issues);

        // Check date overlap with existing active contracts on the same room
        if (roomId != null && startDate != null && endDate != null) {
            List<RentalContract> existing = contractRepository.findByRoomIdOrderByCreatedAtDesc(roomId);
            for (RentalContract c : existing) {
                if ("ACTIVE".equalsIgnoreCase(c.getStatus()) && c.getStartDate() != null && c.getEndDate() != null) {
                    boolean overlaps = !startDate.isAfter(c.getEndDate()) && !endDate.isBefore(c.getStartDate());
                    if (overlaps) {
                        issues.add(new ValidationIssue("startDate", "CONTRACT_DATE_OVERLAP", "WARNING",
                                "Thời hạn hợp đồng bị chồng lấn với hợp đồng đang hiệu lực #" + c.getId()
                                        + " (" + c.getStartDate() + " → " + c.getEndDate() + ")."));
                        break;
                    }
                }
            }
        }

        return buildReport(issues);
    }

    /*
     * Thao tác chính đi qua «fields.values», «field.verificationStatus», «issues.add», «field.fieldName».
     * Đầu vào gồm «fields» (Map<String, ExtractedField>), «issues» (List<ValidationIssue>).
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateIdentityFields», «DocumentBusinessValidator.validateContractFields».
     */
    private static void checkConflicts(Map<String, ExtractedField> fields, List<ValidationIssue> issues) {
        for (ExtractedField field : fields.values()) {
            if (field.verificationStatus() == VerificationStatus.CONFLICT) {
                issues.add(new ValidationIssue(
                        field.fieldName(),
                        "SOURCE_CONFLICT",
                        "ERROR",
                        "Xung đột dữ liệu giữa các nguồn trích xuất ở trường " + field.fieldName() + ". Vui lòng chọn hoặc xác nhận lại."
                ));
            }
        }
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «LocalDate.parse», «raw.strip», «issues.add».
     * Đầu vào gồm «raw» (String), «field» (String), «label» (String), «issues» (List<ValidationIssue>).
     * Trả về «LocalDate» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateIdentityFields», «DocumentBusinessValidator.validateContractFields».
     */
    private static LocalDate parseDate(String raw, String field, String label, List<ValidationIssue> issues) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return LocalDate.parse(raw.strip());
        } catch (Exception ex) {
            issues.add(new ValidationIssue(field, "INVALID_DATE", "ERROR", label + " không đúng định dạng YYYY-MM-DD."));
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «issues.add», «Long.parseLong», «raw.replaceAll».
     * Đầu vào gồm «raw» (String), «field» (String), «label» (String), «required» (boolean), «mustBePositive» (boolean), «issues» (List<ValidationIssue>).
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateContractFields».
     */
    private static void validateMoney(String raw, String field, String label, boolean required, boolean mustBePositive, List<ValidationIssue> issues) {
        if (raw == null || raw.isBlank()) {
            if (required) {
                issues.add(new ValidationIssue(field, "MONEY_REQUIRED", "ERROR", "Thiếu thông tin " + label + "."));
            }
            return;
        }
        try {
            long amount = Long.parseLong(raw.replaceAll("[^0-9-]", ""));
            if (mustBePositive && amount <= 0) {
                issues.add(new ValidationIssue(field, "MONEY_NON_POSITIVE", "ERROR", label + " phải lớn hơn 0."));
            } else if (amount < 0) {
                issues.add(new ValidationIssue(field, "MONEY_NEGATIVE", "ERROR", label + " không được âm."));
            }
        } catch (NumberFormatException ex) {
            issues.add(new ValidationIssue(field, "MONEY_INVALID", "ERROR", label + " không phải số tiền hợp lệ."));
        }
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.replace», «val.compareTo», «issues.add».
     * Đầu vào gồm «raw» (String), «field» (String), «label» (String), «issues» (List<ValidationIssue>).
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateContractFields».
     */
    private static void validateNonNegativeDecimal(String raw, String field, String label, List<ValidationIssue> issues) {
        if (raw == null || raw.isBlank()) return;
        try {
            BigDecimal val = new BigDecimal(raw.replace(",", ".").trim());
            if (val.compareTo(BigDecimal.ZERO) < 0) {
                issues.add(new ValidationIssue(field, "READING_NEGATIVE", "ERROR", label + " không được nhỏ hơn 0."));
            }
        } catch (NumberFormatException ex) {
            issues.add(new ValidationIssue(field, "READING_INVALID", "ERROR", label + " không phải số hợp lệ."));
        }
    }

    /*
     * Thao tác chính đi qua «fields.get», «f.normalizedValue».
     * Đầu vào gồm «fields» (Map<String, ExtractedField>), «key» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(f == null || f.normalizedValue() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateIdentityFields», «DocumentBusinessValidator.validateContractFields».
     */
    private static String valueOf(Map<String, ExtractedField> fields, String key) {
        ExtractedField f = fields.get(key);
        if (f == null || f.normalizedValue() == null) return "";
        return String.valueOf(f.normalizedValue()).strip();
    }

    /*
     * Thao tác chính đi qua «issues.stream», «i.severity».
     * Đầu vào gồm «issues» (List<ValidationIssue>).
     * Trả về «ValidationReport».
     * Điểm gọi trong mã gồm «DocumentBusinessValidator.validateIdentityFields», «DocumentBusinessValidator.validateContractFields».
     */
    private static ValidationReport buildReport(List<ValidationIssue> issues) {
        int errors = (int) issues.stream().filter(i -> "ERROR".equals(i.severity())).count();
        int warnings = (int) issues.stream().filter(i -> "WARNING".equals(i.severity())).count();
        return new ValidationReport(errors == 0, errors == 0, errors, warnings, List.copyOf(issues));
    }
}
