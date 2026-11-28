package org.hlrcs.document.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class DocumentDtos {
    private DocumentDtos() {}

    public enum VerificationStatus {
        MATCHED,
        CONFLICT,
        SINGLE_SOURCE,
        INVALID,
        MISSING,
        USER_CONFIRMED
    }

    public enum DocumentJobStatus {
        UPLOADED,
        VALIDATING_FILE,
        PREPROCESSING,
        OCR_RUNNING,
        LAYOUT_ANALYZING,
        QR_DECODING,
        AI_EXTRACTING,
        RECONCILING,
        VALIDATING_BUSINESS_RULES,
        READY_FOR_REVIEW,
        CONFIRMED,
        FAILED,
        CANCELLED
    }

    public enum DocumentCategory {
        IDENTITY_CARD,
        RENTAL_CONTRACT,
        CONTRACT_TEMPLATE
    }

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

    public record FieldEvidence(
            int page,
            List<Object> bbox,
            String source,
            String rawSnippet
    ) {}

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

    public record ValidationIssue(
            String fieldName,
            String code,
            String severity,
            String message
    ) {}

    public record ValidationReport(
            boolean valid,
            boolean canConfirm,
            int errorCount,
            int warningCount,
            List<ValidationIssue> issues
    ) {}

    public record OcrLine(
            String text,
            double confidence,
            List<List<Double>> bbox,
            int page
    ) {}

    public record LayoutBlock(
            String blockType,
            List<Double> bbox,
            String text,
            String html,
            double confidence,
            int page
    ) {}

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

    public record DocumentUploadResponse(
            String documentId,
            String documentType,
            String originalFilename,
            String mimeType,
            long fileSizeBytes,
            int pageCount,
            String sha256Checksum,
            boolean deduplicated,
            LocalDateTime createdAt
    ) {}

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
            LocalDateTime confirmedAt
    ) {}

    public record TemplatePreviewResponse(
            String templateCode,
            int templateVersion,
            List<String> detectedPlaceholders,
            List<String> missingPlaceholders,
            List<String> resolvedKeys,
            String renderedTextPreview,
            ValidationReport validation
    ) {}

    public record GeneratedContractResponse(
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
            LocalDateTime createdAt
    ) {}
}
