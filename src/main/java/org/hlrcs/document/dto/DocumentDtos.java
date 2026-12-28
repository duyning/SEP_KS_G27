/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho tài liệu.
 * Được tham chiếu từ «IdentityCardScanController.java», «DocumentProcessingJob.java», «DocumentSchemaValidator.java», «DocumentImageQualityChecker.java», «DocumentReconciliationEngine.java», «DocumentBusinessValidator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentDtos», «VerificationStatus», «DocumentJobStatus», «DocumentCategory», «ImageQualityReport», «FieldEvidence», «ExtractedField».
 * DocumentDtos.java · F01414 · docs/modules/M03.md.
 */
package org.hlrcs.document.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/* Cung cấp «DocumentDtos» trong phạm vi tài liệu. */
public final class DocumentDtos {
    /* Khởi tạo «DocumentDtos» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private DocumentDtos() {}

    /* Tập giá trị được dùng cho xác minh trong các phép so sánh hoặc chuyển trạng thái. */
    public enum VerificationStatus {
        /* MATCHED — đã đối chiếu khớp. */
        MATCHED,
        /* CONFLICT — các nguồn dữ liệu mâu thuẫn. */
        CONFLICT,
        /* SINGLE_SOURCE — chỉ một nguồn cung cấp kết quả. */
        SINGLE_SOURCE,
        /* INVALID — giá trị không hợp lệ. */
        INVALID,
        /* MISSING — chưa có giá trị. */
        MISSING,
        /* USER_CONFIRMED — người dùng đã xác nhận giá trị. */
        USER_CONFIRMED
    }

    /* Tập giá trị được dùng cho tài liệu trong các phép so sánh hoặc chuyển trạng thái. */
    public enum DocumentJobStatus {
        /* UPLOADED — đã nhận tệp. */
        UPLOADED,
        /* VALIDATING_FILE — đang kiểm tra tệp. */
        VALIDATING_FILE,
        /* PREPROCESSING — đang chuẩn bị đầu vào. */
        PREPROCESSING,
        /* OCR_RUNNING — đang nhận dạng chữ. */
        OCR_RUNNING,
        /* LAYOUT_ANALYZING — đang xác định bố cục. */
        LAYOUT_ANALYZING,
        /* QR_DECODING — đang giải mã QR. */
        QR_DECODING,
        /* AI_EXTRACTING — đang trích trường bằng AI. */
        AI_EXTRACTING,
        /* RECONCILING — đang đối chiếu các nguồn. */
        RECONCILING,
        /* VALIDATING_BUSINESS_RULES — đang kiểm tra quy tắc nghiệp vụ. */
        VALIDATING_BUSINESS_RULES,
        /* READY_FOR_REVIEW — có thể mở đối chiếu. */
        READY_FOR_REVIEW,
        /* CONFIRMED — đã xác nhận. */
        CONFIRMED,
        /* FAILED — thất bại. */
        FAILED,
        /* CANCELLED — đã hủy. */
        CANCELLED
    }

    /* Tập giá trị được dùng cho tài liệu trong các phép so sánh hoặc chuyển trạng thái. */
    public enum DocumentCategory {
        /* IDENTITY_CARD — giấy tờ định danh. */
        IDENTITY_CARD,
        /* RENTAL_CONTRACT — hợp đồng thuê. */
        RENTAL_CONTRACT,
        /* CONTRACT_TEMPLATE — mẫu hợp đồng. */
        CONTRACT_TEMPLATE
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý báo cáo. */
    public record ImageQualityReport(
            int width,
            int height,
            double blurScore,
            double glareRatio,
            double meanBrightness,
            boolean isBlurry,
            boolean hasGlare,
            boolean isTooDark,
            boolean isTooBright,
            boolean isLowResolution,
            boolean usableForOcr,
            List<String> warnings
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «FieldEvidence». */
    public record FieldEvidence(
            int page,
            List<Object> bbox,
            String source,
            String rawSnippet
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExtractedField». */
    public record ExtractedField(
            String fieldName,
            String rawValue,
            Object normalizedValue,
            List<String> sources,
            Double ocrConfidence,
            VerificationStatus verificationStatus,
            FieldEvidence evidence,
            boolean requiresReview,
            Map<String, String> sourceValues,
            String note
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý kiểm tra dữ liệu. */
    public record ValidationIssue(
            String fieldName,
            String code,
            String severity,
            String message
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý kiểm tra dữ liệu · báo cáo. */
    public record ValidationReport(
            boolean valid,
            boolean canConfirm,
            int errorCount,
            int warningCount,
            List<ValidationIssue> issues
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhận dạng ký tự. */
    public record OcrLine(
            String text,
            double confidence,
            List<List<Double>> bbox,
            int page
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý bố cục. */
    public record LayoutBlock(
            String blockType,
            List<Double> bbox,
            String text,
            String html,
            double confidence,
            int page
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý định danh · quét tài liệu. */
    public record IdentityScanResponse(
            String documentId,
            String jobId,
            String pipelineMode,
            long processingMs,
            boolean qrDecoded,
            boolean hybridOcrUsed,
            ImageQualityReport quality,
            Map<String, ExtractedField> fields,
            Map<String, String> legacyFlatFields,
            ValidationReport validation,
            List<String> warnings
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng. */
    public record ContractExtractResponse(
            String documentId,
            String jobId,
            String pipelineMode,
            String extractionMethod,
            int pageCount,
            long processingMs,
            boolean hybridOcrUsed,
            Map<String, ExtractedField> fields,
            Map<String, String> legacyFlatFields,
            String rawTranscript,
            String terms,
            List<Map<String, Object>> sections,
            List<Map<String, Object>> tables,
            ValidationReport validation,
            List<String> warnings
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài liệu. */
    public record DocumentUploadResponse(
            String documentId,
            String documentType,
            String originalFilename,
            String mimeType,
            long fileSizeBytes,
            int pageCount,
            String sha256Checksum,
            boolean deduplicated,
            /* createdAt — mốc tạo bản ghi. */
            LocalDateTime createdAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài liệu. */
    public record DocumentJobStatusResponse(
            String documentId,
            String jobId,
            DocumentJobStatus status,
            String statusLabel,
            String pipelineMode,
            int retryCount,
            Long processingMs,
            String errorMessage,
            LocalDateTime startedAt,
            LocalDateTime completedAt,
            /* confirmedAt — mốc ghi nhận xác nhận. */
            LocalDateTime confirmedAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «TemplatePreviewResponse». */
    public record TemplatePreviewResponse(
            String templateCode,
            int templateVersion,
            List<String> detectedPlaceholders,
            List<String> missingPlaceholders,
            List<String> resolvedKeys,
            String renderedTextPreview,
            ValidationReport validation
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng. */
    public record GeneratedContractResponse(
            /* contractId — khóa hợp đồng của đợt thuê. */
            Long contractId,
            int versionNumber,
            String templateCode,
            int templateVersion,
            String docxSha256,
            String pdfSha256,
            String pdfRenderer,
            boolean immutableSigned,
            String downloadDocxUrl,
            String downloadPdfUrl,
            /* createdAt — mốc tạo bản ghi. */
            LocalDateTime createdAt
    ) {}
}
