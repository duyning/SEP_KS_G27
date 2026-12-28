/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu · đối soát.
 * Phụ thuộc nội bộ gồm «DocumentDtos.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentIntelligenceBenchmarkTest.java», «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentReconciliationEngine», «SourceCandidate», «reconcileField», «reconcileIdentity», «reconcileContract», «addCandidate», «pickPreferred».
 * DocumentReconciliationEngine.java · F01427 · docs/modules/M02.md.
 */
package org.hlrcs.document.reconciliation;

import org.hlrcs.document.dto.DocumentDtos.ExtractedField;
import org.hlrcs.document.dto.DocumentDtos.FieldEvidence;
import org.hlrcs.document.dto.DocumentDtos.VerificationStatus;
import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.*;

/* Cung cấp «DocumentReconciliationEngine» trong phạm vi tài liệu · đối soát. */
/**
 * Multi-source reconciliation engine for Identity Cards and Rental Contracts.
 * Compares ZXing QR, PaddleOCR, VLM, DOCX/PDF text, and Regex outputs.
 * Rules:
 *  - 2+ sources agree -> MATCHED (requiresReview = false unless low confidence)
 *  - 2+ sources disagree on critical fields -> CONFLICT (never auto-picks silently; requiresReview = true)
 *  - 1 valid source -> SINGLE_SOURCE (requiresReview = true for sensitive fields)
 *  - 0 sources -> MISSING
 */
@Component
public class DocumentReconciliationEngine {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SourceCandidate». */
    public record SourceCandidate(String source, String rawValue, String normalizedValue, Double confidence, Integer page) {}

    private static final Set<String> CRITICAL_FIELDS = Set.of(
            "idNumber", "fullName", "dateOfBirth", "issueDate",
            "tenantIdentity", "tenantName", "landlordIdentity", "landlordName",
            "startDate", "endDate", "rent", "deposit",
            "electricityPrice", "waterPrice", "initialElectricityReading", "initialWaterReading"
    );

    /*
     * Thao tác chính đi qua «candidates.stream», «c.rawValue», «nonBlank.isEmpty», «effectiveVal», «sourceValues.put».
     * Đầu vào gồm «fieldName» (String), «candidates» (List<SourceCandidate>).
     * Trả về «ExtractedField».
     * Điểm dừng trong thân hàm gồm «(nonBlank.isEmpty()) → trả về sớm», «(canonicalValues.size() == 1) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentReconciliationEngine.reconcileIdentity», «DocumentReconciliationEngine.reconcileContract».
     */
    public ExtractedField reconcileField(String fieldName, List<SourceCandidate> candidates) {
        List<SourceCandidate> nonBlank = candidates == null ? List.of() : candidates.stream()
                .filter(c -> c != null && c.rawValue() != null && !c.rawValue().isBlank())
                .toList();

        if (nonBlank.isEmpty()) {
            return new ExtractedField(
                    fieldName, null, null, List.of(), null,
                    VerificationStatus.MISSING, null, true, Map.of(),
                    "Không đọc được giá trị từ tài liệu."
            );
        }

        Map<String, String> sourceValues = new LinkedHashMap<>();
        List<String> sources = new ArrayList<>();
        Double bestConfidence = null;

        for (SourceCandidate c : nonBlank) {
            String effective = effectiveVal(c);
            sourceValues.put(c.source(), effective);
            if (!sources.contains(c.source())) {
                sources.add(c.source());
            }
            if (c.confidence() != null && (bestConfidence == null || c.confidence() > bestConfidence)) {
                bestConfidence = c.confidence();
            }
        }

        if (nonBlank.size() == 1) {
            SourceCandidate only = nonBlank.get(0);
            boolean qrTrusted = "ZXING_QR".equals(only.source()) && Set.of("idNumber", "fullName", "dateOfBirth", "issueDate", "permanentAddress").contains(fieldName);
            boolean requiresReview = !qrTrusted || CRITICAL_FIELDS.contains(fieldName);
            return new ExtractedField(
                    fieldName,
                    only.rawValue().strip(),
                    effectiveVal(only),
                    List.copyOf(sources),
                    only.confidence(),
                    VerificationStatus.SINGLE_SOURCE,
                    new FieldEvidence(only.page() == null ? 1 : only.page(), null, only.source(), snippet(only.rawValue())),
                    requiresReview,
                    Map.copyOf(sourceValues),
                    "Chỉ đọc được từ 1 nguồn (" + only.source() + "), cần người dùng kiểm tra."
            );
        }

        // Compare canonical forms across all sources
        Set<String> canonicalValues = new LinkedHashSet<>();
        for (SourceCandidate c : nonBlank) {
            canonicalValues.add(canonicalize(fieldName, effectiveVal(c)));
        }

        SourceCandidate preferred = pickPreferred(nonBlank);
        FieldEvidence evidence = new FieldEvidence(
                preferred.page() == null ? 1 : preferred.page(),
                null,
                preferred.source(),
                snippet(preferred.rawValue())
        );

        if (canonicalValues.size() == 1) {
            return new ExtractedField(
                    fieldName,
                    preferred.rawValue().strip(),
                    effectiveVal(preferred),
                    List.copyOf(sources),
                    bestConfidence,
                    VerificationStatus.MATCHED,
                    evidence,
                    false,
                    Map.copyOf(sourceValues),
                    "Các nguồn trích xuất khớp nhau (" + String.join(", ", sources) + ")."
            );
        }

        // Conflict detected across sources! Never silently hide or claim verified.
        return new ExtractedField(
                fieldName,
                preferred.rawValue().strip(),
                effectiveVal(preferred),
                List.copyOf(sources),
                bestConfidence,
                VerificationStatus.CONFLICT,
                evidence,
                true,
                Map.copyOf(sourceValues),
                "Phát hiện xung đột giữa các nguồn (" + String.join(" vs ", sources) + "). Bắt buộc người dùng chọn hoặc chỉnh sửa."
        );
    }

    /*
     * Thao tác chính đi qua «addCandidate», «out.put», «reconcileField».
     * Đầu vào gồm «qrFields» (Map<String, String>), «paddleOcrFields» (Map<String, String>), «vlmFields» (Map<String, String>).
     * Trả về «Map<String, ExtractedField>» với các giá trị trực tiếp như «out».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline».
     */
    public Map<String, ExtractedField> reconcileIdentity(
            Map<String, String> qrFields,
            Map<String, String> paddleOcrFields,
            Map<String, String> vlmFields
    ) {
        List<String> orderedKeys = List.of(
                "idNumber", "oldIdentityNumber", "fullName", "dateOfBirth", "gender",
                "nationality", "placeOfOrigin", "permanentAddress",
                "issueDate", "expiryDate", "issuePlace"
        );
        Map<String, ExtractedField> out = new LinkedHashMap<>();
        for (String key : orderedKeys) {
            List<SourceCandidate> candidates = new ArrayList<>();
            addCandidate(candidates, "ZXING_QR", qrFields, key, 1.0);
            addCandidate(candidates, "PADDLE_OCR", paddleOcrFields, key, 0.90);
            addCandidate(candidates, "VLM", vlmFields, key, 0.85);
            out.put(key, reconcileField(key, candidates));
        }
        return out;
    }

    /*
     * Thao tác chính đi qua «allKeys.addAll», «primaryFields.keySet», «secondaryFields.keySet», «addCandidate», «out.put».
     * Đầu vào gồm «primaryFields» (Map<String, String>), «primarySource» (String), «secondaryFields» (Map<String, String>), «secondarySource» (String).
     * Trả về «Map<String, ExtractedField>» với các giá trị trực tiếp như «out».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runContractPipeline».
     */
    public Map<String, ExtractedField> reconcileContract(
            Map<String, String> primaryFields,
            String primarySource,
            Map<String, String> secondaryFields,
            String secondarySource
    ) {
        LinkedHashSet<String> allKeys = new LinkedHashSet<>(List.of(
                "contractNumber", "contractDate",
                "landlordName", "landlordIdentity", "landlordPhone", "landlordAddress",
                "tenantName", "tenantIdentity", "tenantPhone", "tenantAddress",
                "roomNumber", "propertyAddress",
                "startDate", "endDate",
                "rent", "deposit", "paymentDay", "paymentCycle", "paymentMethod",
                "electricityPrice", "initialElectricityReading",
                "waterPrice", "waterUnit", "initialWaterReading",
                "internetPrice", "servicePrice"
        ));
        if (primaryFields != null) allKeys.addAll(primaryFields.keySet());
        if (secondaryFields != null) allKeys.addAll(secondaryFields.keySet());

        Map<String, ExtractedField> out = new LinkedHashMap<>();
        for (String key : allKeys) {
            List<SourceCandidate> candidates = new ArrayList<>();
            addCandidate(candidates, primarySource, primaryFields, key, 0.94);
            addCandidate(candidates, secondarySource, secondaryFields, key, 0.86);
            out.put(key, reconcileField(key, candidates));
        }
        return out;
    }

    /*
     * Thao tác chính đi qua «map.get», «val.isBlank», «list.add», «val.strip».
     * Đầu vào gồm «list» (List<SourceCandidate>), «source» (String), «map» (Map<String, String>), «key» (String), «conf» (Double).
     * Điểm dừng trong thân hàm gồm «(map == null || source == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentReconciliationEngine.reconcileIdentity», «DocumentReconciliationEngine.reconcileContract».
     */
    private static void addCandidate(List<SourceCandidate> list, String source, Map<String, String> map, String key, Double conf) {
        if (map == null || source == null) return;
        String val = map.get(key);
        if (val != null && !val.isBlank()) {
            list.add(new SourceCandidate(source, val, val.strip(), conf, 1));
        }
    }

    /*
     * Thao tác chính đi qua «candidates.stream», «Comparator.comparingInt», «priority.indexOf», «c.source», «candidates.get».
     * Đầu vào gồm «candidates» (List<SourceCandidate>).
     * Trả về «SourceCandidate».
     * Điểm gọi trong mã gồm «DocumentReconciliationEngine.reconcileField».
     */
    private static SourceCandidate pickPreferred(List<SourceCandidate> candidates) {
        List<String> priority = List.of("ZXING_QR", "DOCX_TEXT", "PDF_TEXT", "PADDLE_OCR", "VLM", "REGEX");
        return candidates.stream()
                .min(Comparator.comparingInt(c -> {
                    int idx = priority.indexOf(c.source());
                    return idx < 0 ? 99 : idx;
                }))
                .orElse(candidates.get(0));
    }

    /*
     * Thao tác chính đi qua «c.normalizedValue», «c.rawValue».
     * Đầu vào gồm «c» (SourceCandidate).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentReconciliationEngine.reconcileField».
     */
    private static String effectiveVal(SourceCandidate c) {
        return (c.normalizedValue() != null && !c.normalizedValue().isBlank())
                ? c.normalizedValue().strip()
                : c.rawValue().strip();
    }

    /*
     * Thao tác chính đi qua «fieldName.toLowerCase», «lowerField.contains», «value.replaceAll», «Normalizer.normalize», «decomposed.toUpperCase».
     * Đầu vào gồm «fieldName» (String), «value» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm», «(lowerField.contains(…) || lowerField.contains(…) || lowerField.contains(…) || lowerField.contains(…)) → trả về sớm», «(lowerField.contains(…) || lowerField.contains(…) || lowerField.contains(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentReconciliationEngine.reconcileField».
     */
    private static String canonicalize(String fieldName, String value) {
        if (value == null) return "";
        String lowerField = fieldName.toLowerCase();
        if (lowerField.contains("rent") || lowerField.contains("deposit") || lowerField.contains("price") || lowerField.contains("reading")) {
            return value.replaceAll("[^0-9.]", "");
        }
        if (lowerField.contains("identity") || lowerField.contains("idnumber") || lowerField.contains("phone")) {
            return value.replaceAll("\\D+", "");
        }
        String decomposed = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace('đ', 'd')
                .replace('Đ', 'D');
        return decomposed.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]+", " ").trim();
    }

    /*
     * Thao tác chính đi qua «raw.strip», «s.length», «s.substring».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentReconciliationEngine.reconcileField».
     */
    private static String snippet(String raw) {
        String s = raw.strip();
        return s.length() <= 120 ? s : s.substring(0, 120);
    }
}
