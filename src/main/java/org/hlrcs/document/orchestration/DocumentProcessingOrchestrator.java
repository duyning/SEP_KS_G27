/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho tài liệu.
 * Phụ thuộc nội bộ gồm «DocumentAiServiceClient.java», «DocumentAiProperties.java», «DocxContractReader.java», «ContractPdfExportService.java», «DocumentImageQualityChecker.java», «DocumentReconciliationEngine.java», «ContractDocumentVersionRepository.java».
 * Được tham chiếu từ «ContractIntelligenceController.java», «DocumentIntelligenceController.java», «IdentityCardScanController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentProcessingOrchestrator», «uploadDocument», «startAsyncProcessing», «executeJobAsync», «getJobStatus», «getExtractionResult», «getValidationResult».
 * DocumentProcessingOrchestrator.java · F01425 · docs/modules/M03.md. Bảng liên quan gồm document_records, document_processing_jobs, contract_template_assets, contract_template_versions. Điểm kích hoạt ngoài HTTP gồm DocumentProcessingOrchestrator.executeJobAsync.
 */
package org.hlrcs.document.orchestration;

import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.hlrcs.document.client.DocumentAiServiceClient;
import org.hlrcs.document.config.DocumentAiProperties;
import org.hlrcs.document.dto.DocumentDtos.*;
import org.hlrcs.document.entity.*;
import org.hlrcs.document.extraction.DocxContractReader;
import org.hlrcs.document.generator.ContractPdfExportService;
import org.hlrcs.document.quality.DocumentImageQualityChecker;
import org.hlrcs.document.reconciliation.DocumentReconciliationEngine;
import org.hlrcs.document.repository.*;
import org.hlrcs.document.service.DocumentAuditService;
import org.hlrcs.document.storage.DocumentObjectStorage;
import org.hlrcs.document.storage.LocalPrivateObjectStorage;
import org.hlrcs.document.template.ContractTemplateEngine;
import org.hlrcs.document.validation.DocumentBusinessValidator;
import org.hlrcs.entity.RentalContract;
import org.hlrcs.entity.Room;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.RentalContractRepository;
import org.hlrcs.service.*;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «DocumentProcessingOrchestrator» trong phạm vi tài liệu. */
/**
 * End-to-end Document Intelligence Orchestrator.
 * Coordinates private storage, SHA-256 deduplication, quality gating, multi-pass ZXing QR,
 * Python FastAPI Hybrid OCR/Layout (when enabled), VLM fallback, cross-source reconciliation,
 * Spring Boot business validation, async job tracking, and versioned DOCX/PDF contract generation.
 */
@Service
@RequiredArgsConstructor
public class DocumentProcessingOrchestrator {
    private static final Set<String> ALLOWED_CONTRACT_MIMES = Set.of(
            "image/jpeg", "image/png", "application/pdf", DocxContractReader.DOCX_MIME
    );
    private static final Set<String> ALLOWED_IDENTITY_MIMES = Set.of("image/jpeg", "image/png");

    private final AuthService auth;
    private final RentalContractService contractService;
    private final RentalContractRepository contractRepository;
    private final TenantIdentityVlm tenantIdentityVlm;
    private final RentalContractScanService legacyScanService;
    private final DocumentAiProperties properties;
    private final DocumentObjectStorage storage;
    private final DocumentRecordRepository documentRepo;
    private final DocumentProcessingJobRepository jobRepo;
    private final ContractTemplateAssetRepository templateAssetRepo;
    private final ContractTemplateVersionRepository templateVersionRepo;
    private final ContractDocumentVersionRepository contractDocVersionRepo;
    private final DocumentAuditService auditService;
    private final DocumentImageQualityChecker qualityChecker;
    private final DocxContractReader docxReader;
    private final DocumentAiServiceClient aiServiceClient;
    private final DocumentReconciliationEngine reconciliationEngine;
    private final DocumentBusinessValidator businessValidator;
    private final ContractTemplateEngine templateEngine;
    private final ContractPdfExportService pdfExportService;
    private final ObjectMapper json;

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «contractService.owned», «validateUpload», «LocalPrivateObjectStorage.sha256Hex», «validated.bytes».
     * Đầu vào gồm «file» · tệp (MultipartFile), «category» (DocumentCategory), «roomId» · phòng cần xử lý (Integer), «contractId» · hợp đồng (Long).
     * Trả về «DocumentUploadResponse».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.upload».
     * H06555 · document_records.
     */
    public DocumentUploadResponse uploadDocument(MultipartFile file, DocumentCategory category, Integer roomId, Long contractId) {
        Integer userId = auth.getCurrentUser().getUserId();
        if (roomId != null) {
            contractService.owned(roomId);
        }
        ValidatedUpload validated = validateUpload(file, category);
        String checksum = LocalPrivateObjectStorage.sha256Hex(validated.bytes());

        Optional<DocumentRecord> existing = documentRepo
                .findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc(userId, checksum, category.name());
        if (existing.isPresent()) {
            DocumentRecord rec = existing.get();
            auditService.record(userId, rec.getId(), null, contractId, "DOCUMENT_UPLOAD_DEDUP", "SUCCESS",
                    Map.of("documentType", category.name(), "checksumPrefix", checksum.substring(0, 12)));
            return toUploadResponse(rec, true);
        }

        String folder = switch (category) {
            case IDENTITY_CARD -> "identity-cards";
            case CONTRACT_TEMPLATE -> "contract-templates";
            default -> "rental-contracts";
        };
        var stored = storage.putImmutable(folder, validated.extension(), validated.bytes());

        DocumentRecord rec = new DocumentRecord();
        rec.setDocumentUuid(UUID.randomUUID().toString());
        rec.setOwnerUserId(userId);
        rec.setRoomId(roomId);
        rec.setContractId(contractId);
        rec.setDocumentType(category.name());
        rec.setOriginalFilename(validated.safeFilename());
        rec.setMimeType(validated.mimeType());
        rec.setFileSizeBytes(stored.sizeBytes());
        rec.setPageCount(validated.pageCount());
        rec.setSha256Checksum(stored.sha256());
        rec.setStorageProvider(stored.provider());
        rec.setStorageKey(stored.storageKey());
        rec.setRetentionUntil(LocalDateTime.now().plusDays(category == DocumentCategory.IDENTITY_CARD ? 90 : 365 * 3));
        rec = documentRepo.save(rec);

        auditService.record(userId, rec.getId(), null, contractId, "DOCUMENT_UPLOADED", "SUCCESS",
                Map.of("documentType", category.name(), "mimeType", validated.mimeType(), "pages", validated.pageCount()));
        return toUploadResponse(rec, false);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedDocument», «idempotencyKey.isBlank», «jobRepo.findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc», «idempotencyKey.strip».
     * Đầu vào gồm «documentUuid» (String), «idempotencyKey» (String), «consent» (boolean).
     * Trả về «DocumentJobStatusResponse».
     * Điểm dừng trong thân hàm gồm «(dup.isPresent() && dup.get().getDocumentId().equals(doc.getId())) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.process».
     * H06556 · document_processing_jobs.
     */
    public DocumentJobStatusResponse startAsyncProcessing(String documentUuid, String idempotencyKey, boolean consent) {
        Integer userId = auth.getCurrentUser().getUserId();
        DocumentRecord doc = requireOwnedDocument(documentUuid, userId);

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<DocumentProcessingJob> dup = jobRepo
                    .findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc(userId, idempotencyKey.strip());
            if (dup.isPresent() && dup.get().getDocumentId().equals(doc.getId())) {
                return toJobStatus(doc.getDocumentUuid(), dup.get());
            }
        }

        DocumentProcessingJob job = createJob(doc, userId, idempotencyKey);
        executeJobAsync(job.getId(), doc.getId(), consent);
        return toJobStatus(doc.getDocumentUuid(), job);
    }

    /*
     * Thao tác chính đi qua «jobRepo.findById», «documentRepo.findById», «job.getStatus», «System.currentTimeMillis», «updateJobStatus».
     * Đầu vào gồm «jobId» (Long), «documentId» (Long), «consent» (boolean).
     * Điểm dừng trong thân hàm gồm «(job == null || doc == null || job.getStatus() == DocumentJobStatus.CANCELLED) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.startAsyncProcessing», «DocumentProcessingOrchestrator.reprocessDocument».
     * H06557 · document_processing_jobs, document_records.
     */
    @Async("documentAiExecutor")
    public void executeJobAsync(Long jobId, Long documentId, boolean consent) {
        DocumentProcessingJob job = jobRepo.findById(jobId).orElse(null);
        DocumentRecord doc = documentRepo.findById(documentId).orElse(null);
        if (job == null || doc == null || job.getStatus() == DocumentJobStatus.CANCELLED) return;

        long started = System.currentTimeMillis();
        try {
            updateJobStatus(job, DocumentJobStatus.VALIDATING_FILE);
            byte[] bytes = storage.get(doc.getStorageKey());

            if (DocumentCategory.IDENTITY_CARD.name().equals(doc.getDocumentType())) {
                IdentityScanResponse result = runIdentityPipeline(doc, job, List.of(new RawFile(doc.getOriginalFilename(), doc.getMimeType(), bytes)), consent, started, false);
                job.setExtractionJson(json.writeValueAsString(result));
                job.setValidationJson(json.writeValueAsString(result.validation()));
                job.setQualityJson(json.writeValueAsString(result.quality()));
            } else {
                ContractExtractResponse result = runContractPipeline(doc, job, List.of(new RawFile(doc.getOriginalFilename(), doc.getMimeType(), bytes)), doc.getRoomId(), consent, started);
                job.setExtractionJson(json.writeValueAsString(result));
                job.setValidationJson(json.writeValueAsString(result.validation()));
            }
            job.setProcessingMs(System.currentTimeMillis() - started);
            job.setCompletedAt(LocalDateTime.now());
            updateJobStatus(job, DocumentJobStatus.READY_FOR_REVIEW);
        } catch (Exception ex) {
            job.setErrorMessage(truncate(ex.getMessage(), 950));
            job.setProcessingMs(System.currentTimeMillis() - started);
            job.setCompletedAt(LocalDateTime.now());
            updateJobStatus(job, DocumentJobStatus.FAILED);
        }
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedDocument», «requireLatestJob», «doc.getId», «toJobStatus».
     * Đầu vào gồm «documentUuid» (String).
     * Trả về «DocumentJobStatusResponse».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.status».
     */
    public DocumentJobStatusResponse getJobStatus(String documentUuid) {
        Integer userId = auth.getCurrentUser().getUserId();
        DocumentRecord doc = requireOwnedDocument(documentUuid, userId);
        DocumentProcessingJob job = requireLatestJob(doc.getId());
        return toJobStatus(doc.getDocumentUuid(), job);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedDocument», «requireLatestJob», «doc.getId», «job.getExtractionJson».
     * Đầu vào gồm «documentUuid» (String).
     * Trả về «JsonNode».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(job.getExtractionJson() == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.extraction».
     */
    public JsonNode getExtractionResult(String documentUuid) {
        Integer userId = auth.getCurrentUser().getUserId();
        DocumentRecord doc = requireOwnedDocument(documentUuid, userId);
        DocumentProcessingJob job = requireLatestJob(doc.getId());
        if (job.getExtractionJson() == null) {
            throw new BadRequestException("Tài liệu chưa hoàn tất trích xuất (trạng thái hiện tại: " + job.getStatus() + ").");
        }
        return json.readTree(job.getExtractionJson());
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedDocument», «requireLatestJob», «doc.getId», «job.getValidationJson».
     * Đầu vào gồm «documentUuid» (String).
     * Trả về «ValidationReport».
     * Điểm dừng trong thân hàm gồm «(job.getValidationJson() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.validation».
     */
    public ValidationReport getValidationResult(String documentUuid) {
        Integer userId = auth.getCurrentUser().getUserId();
        DocumentRecord doc = requireOwnedDocument(documentUuid, userId);
        DocumentProcessingJob job = requireLatestJob(doc.getId());
        if (job.getValidationJson() == null) {
            return new ValidationReport(false, false, 1, 0,
                    List.of(new ValidationIssue("job", "NOT_VALIDATED", "ERROR", "Chưa có kết quả kiểm tra nghiệp vụ.")));
        }
        return json.readValue(job.getValidationJson(), ValidationReport.class);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedDocument», «jobRepo.findFirstByDocumentIdOrderByCreatedAtDesc», «doc.getId», «latest.map».
     * Đầu vào gồm «documentUuid» (String), «consent» (boolean).
     * Trả về «DocumentJobStatusResponse».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(retries > Math.max(2, properties.getAi().getService().getMaxRetries() + 2)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.reprocess».
     * H06561 · document_processing_jobs.
     */
    public DocumentJobStatusResponse reprocessDocument(String documentUuid, boolean consent) {
        Integer userId = auth.getCurrentUser().getUserId();
        DocumentRecord doc = requireOwnedDocument(documentUuid, userId);
        Optional<DocumentProcessingJob> latest = jobRepo.findFirstByDocumentIdOrderByCreatedAtDesc(doc.getId());
        int retries = latest.map(j -> j.getRetryCount() + 1).orElse(0);
        if (retries > Math.max(2, properties.getAi().getService().getMaxRetries() + 2)) {
            throw new BadRequestException("Tài liệu đã vượt quá số lần xử lý lại tối đa.");
        }
        DocumentProcessingJob job = createJob(doc, userId, null);
        job.setRetryCount(retries);
        jobRepo.save(job);
        executeJobAsync(job.getId(), doc.getId(), consent);
        auditService.record(userId, doc.getId(), job.getId(), doc.getContractId(), "DOCUMENT_REPROCESS", "STARTED", Map.of("retryCount", retries));
        return toJobStatus(doc.getDocumentUuid(), job);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedDocument», «requireLatestJob», «doc.getId», «confirmedFields.isEmpty».
     * Đầu vào gồm «documentUuid» (String), «confirmedFields» (Map<String, Object>).
     * Trả về «Map<String, Object>».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(confirmedFields == null || confirmedFields.isEmpty()) → dừng bằng ngoại lệ», «(!report.canConfirm()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentIntelligenceController.confirm».
     */
    @Transactional
    public Map<String, Object> confirmExtraction(String documentUuid, Map<String, Object> confirmedFields) {
        Integer userId = auth.getCurrentUser().getUserId();
        DocumentRecord doc = requireOwnedDocument(documentUuid, userId);
        DocumentProcessingJob job = requireLatestJob(doc.getId());

        if (confirmedFields == null || confirmedFields.isEmpty()) {
            throw new BadRequestException("Cần cung cấp dữ liệu đã rà soát để xác nhận.");
        }

        // Convert confirmed inputs to USER_CONFIRMED ExtractedField map and re-validate strictly
        Map<String, ExtractedField> checked = new LinkedHashMap<>();
        for (var e : confirmedFields.entrySet()) {
            String val = e.getValue() == null ? "" : String.valueOf(e.getValue()).strip();
            checked.put(e.getKey(), new ExtractedField(
                    e.getKey(), val, val.isEmpty() ? null : val, List.of("USER_CONFIRMED"), 1.0,
                    val.isEmpty() ? VerificationStatus.MISSING : VerificationStatus.USER_CONFIRMED,
                    null, false, Map.of("USER_CONFIRMED", val), "Người dùng đã xác nhận."
            ));
        }

        ValidationReport report = DocumentCategory.IDENTITY_CARD.name().equals(doc.getDocumentType())
                ? businessValidator.validateIdentityFields(checked)
                : businessValidator.validateContractFields(checked, doc.getRoomId(), true);

        if (!report.canConfirm()) {
            throw new BadRequestException("Dữ liệu xác nhận còn " + report.errorCount() + " lỗi cần chỉnh sửa: "
                    + report.issues().stream().filter(i -> "ERROR".equals(i.severity())).findFirst().map(ValidationIssue::message).orElse(""));
        }

        job.setConfirmedJson(json.writeValueAsString(confirmedFields));
        job.setValidationJson(json.writeValueAsString(report));
        job.setConfirmedAt(LocalDateTime.now());
        updateJobStatus(job, DocumentJobStatus.CONFIRMED);

        auditService.record(userId, doc.getId(), job.getId(), doc.getContractId(), "DOCUMENT_CONFIRMED", "SUCCESS",
                Map.of("fieldCount", confirmedFields.size()));

        return Map.of(
                "documentId", doc.getDocumentUuid(),
                "jobId", job.getJobUuid(),
                "status", job.getStatus(),
                "validation", report,
                "confirmedAt", job.getConfirmedAt()
        );
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «contractService.owned», «files.isEmpty», «files.size», «System.currentTimeMillis».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «consent» (boolean), «files» · các tệp (List<MultipartFile>).
     * Trả về «IdentityScanResponse» với các giá trị trực tiếp như «response».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(files == null || files.isEmpty() || files.size() > 2) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «IdentityCardScanController.scan».
     */
    /**
     * Synchronous structured Identity Card scan endpoint (/api/identity-cards/scan).
     * Room contract scans use ZXing first, with consented vision fallback.
     */
    public IdentityScanResponse scanIdentityCards(Integer roomId, boolean consent, List<MultipartFile> files) {
        Integer userId = auth.getCurrentUser().getUserId();
        if (roomId != null) contractService.owned(roomId);
        if (files == null || files.isEmpty() || files.size() > 2) {
            throw new BadRequestException("Vui lòng chọn 1 hoặc 2 ảnh CCCD (mặt trước và mặt sau).");
        }
        long started = System.currentTimeMillis();
        List<RawFile> rawFiles = new ArrayList<>();
        for (MultipartFile f : files) {
            ValidatedUpload v = validateUpload(f, DocumentCategory.IDENTITY_CARD);
            rawFiles.add(new RawFile(v.safeFilename(), v.mimeType(), v.bytes()));
        }

        // Persist first image privately for auditability
        var primary = rawFiles.get(0);
        var stored = storage.putImmutable("identity-cards", extensionForMime(primary.mimeType()), primary.bytes());
        DocumentRecord doc = new DocumentRecord();
        doc.setDocumentUuid(UUID.randomUUID().toString());
        doc.setOwnerUserId(userId);
        doc.setRoomId(roomId);
        doc.setDocumentType(DocumentCategory.IDENTITY_CARD.name());
        doc.setOriginalFilename(primary.filename());
        doc.setMimeType(primary.mimeType());
        doc.setFileSizeBytes(stored.sizeBytes());
        doc.setPageCount(rawFiles.size());
        doc.setSha256Checksum(stored.sha256());
        doc.setStorageProvider(stored.provider());
        doc.setStorageKey(stored.storageKey());
        doc.setRetentionUntil(LocalDateTime.now().plusDays(90));
        doc = documentRepo.save(doc);

        DocumentProcessingJob job = createJob(doc, userId, null);
        IdentityScanResponse response;
        try {
            response = runIdentityPipeline(doc, job, rawFiles, consent, started, roomId != null);
        } catch (RuntimeException failure) {
            job.setErrorMessage("Không thể hoàn tất quét CCCD.");
            job.setProcessingMs(System.currentTimeMillis() - started);
            job.setCompletedAt(LocalDateTime.now());
            updateJobStatus(job, DocumentJobStatus.FAILED);
            throw failure;
        }
        job.setQualityJson(json.writeValueAsString(response.quality()));
        job.setExtractionJson(json.writeValueAsString(response));
        job.setValidationJson(json.writeValueAsString(response.validation()));
        job.setProcessingMs(response.processingMs());
        job.setCompletedAt(LocalDateTime.now());
        updateJobStatus(job, DocumentJobStatus.READY_FOR_REVIEW);

        auditService.record(userId, doc.getId(), job.getId(), null, "IDENTITY_SCAN", "SUCCESS",
                Map.of("qrDecoded", response.qrDecoded(), "hybridOcrUsed", response.hybridOcrUsed(), "ms", response.processingMs()));
        return response;
    }

    /*
     * Thao tác chính đi qua «flatFields.entrySet», «e.getValue», «wrapped.put», «e.getKey», «val.isEmpty».
     * Đầu vào gồm «flatFields» (Map<String, String>).
     * Trả về «ValidationReport».
     * Điểm gọi trong mã gồm «IdentityCardScanController.verifyFields».
     */
    /**
     * Verifies user-edited identity fields without modifying any database state.
     */
    public ValidationReport verifyIdentityFields(Map<String, String> flatFields) {
        Map<String, ExtractedField> wrapped = new LinkedHashMap<>();
        if (flatFields != null) {
            for (var e : flatFields.entrySet()) {
                String val = e.getValue() == null ? "" : e.getValue().strip();
                wrapped.put(e.getKey(), new ExtractedField(
                        e.getKey(), val, val.isEmpty() ? null : val, List.of("USER_INPUT"), 1.0,
                        val.isEmpty() ? VerificationStatus.MISSING : VerificationStatus.USER_CONFIRMED,
                        null, false, Map.of("USER_INPUT", val), null
                ));
            }
        }
        return businessValidator.validateIdentityFields(wrapped);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «contractService.owned», «files.isEmpty», «files.size», «System.currentTimeMillis».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «consent» (boolean), «files» · các tệp (List<MultipartFile>).
     * Trả về «ContractExtractResponse» với các giá trị trực tiếp như «response».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(files == null || files.isEmpty() || files.size() > 5) → dừng bằng ngoại lệ», «(totalPages > properties.getAi().getLimits().getMaxPages()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ContractIntelligenceController.extract».
     */
    /**
     * Synchronous structured Rental Contract extraction endpoint (/api/contracts/extract).
     * Supports JPG, PNG, PDF, and DOCX!
     */
    public ContractExtractResponse extractContract(Integer roomId, boolean consent, List<MultipartFile> files) {
        Integer userId = auth.getCurrentUser().getUserId();
        if (roomId != null) contractService.owned(roomId);
        if (files == null || files.isEmpty() || files.size() > 5) {
            throw new BadRequestException("Vui lòng chọn từ 1 đến 5 tệp hợp đồng (JPG, PNG, PDF hoặc DOCX).");
        }
        long started = System.currentTimeMillis();
        List<RawFile> rawFiles = new ArrayList<>();
        int totalPages = 0;
        for (MultipartFile f : files) {
            ValidatedUpload v = validateUpload(f, DocumentCategory.RENTAL_CONTRACT);
            totalPages += v.pageCount();
            rawFiles.add(new RawFile(v.safeFilename(), v.mimeType(), v.bytes()));
        }
        if (totalPages > properties.getAi().getLimits().getMaxPages()) {
            throw new BadRequestException("Tổng số trang vượt quá giới hạn tối đa (" + properties.getAi().getLimits().getMaxPages() + ").");
        }

        RawFile primary = rawFiles.get(0);
        var stored = storage.putImmutable("rental-contracts", extensionForMime(primary.mimeType()), primary.bytes());
        DocumentRecord doc = new DocumentRecord();
        doc.setDocumentUuid(UUID.randomUUID().toString());
        doc.setOwnerUserId(userId);
        doc.setRoomId(roomId);
        doc.setDocumentType(DocumentCategory.RENTAL_CONTRACT.name());
        doc.setOriginalFilename(primary.filename());
        doc.setMimeType(primary.mimeType());
        doc.setFileSizeBytes(stored.sizeBytes());
        doc.setPageCount(totalPages);
        doc.setSha256Checksum(stored.sha256());
        doc.setStorageProvider(stored.provider());
        doc.setStorageKey(stored.storageKey());
        doc.setRetentionUntil(LocalDateTime.now().plusYears(3));
        doc = documentRepo.save(doc);

        DocumentProcessingJob job = createJob(doc, userId, null);
        ContractExtractResponse response = runContractPipeline(doc, job, rawFiles, roomId, consent, started);
        job.setExtractionJson(json.writeValueAsString(response));
        job.setValidationJson(json.writeValueAsString(response.validation()));
        job.setProcessingMs(response.processingMs());
        job.setCompletedAt(LocalDateTime.now());
        updateJobStatus(job, DocumentJobStatus.READY_FOR_REVIEW);

        auditService.record(userId, doc.getId(), job.getId(), null, "CONTRACT_EXTRACT", "SUCCESS",
                Map.of("method", response.extractionMethod(), "pages", response.pageCount(), "ms", response.processingMs()));
        return response;
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «validateUpload», «templateEngine.inspectPlaceholders», «validated.bytes», «storage.putImmutable».
     * Đầu vào gồm «templateCode» (String), «name» · tên (String), «description» · mô tả (String), «docxFile» (MultipartFile).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «created».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «ContractIntelligenceController.uploadTemplate».
     */
    /**
     * Upload a custom DOCX contract template (versioned per templateCode).
     */
    @Transactional
    public Map<String, Object> uploadContractTemplate(String templateCode, String name, String description, MultipartFile docxFile) {
        Integer userId = auth.getCurrentUser().getUserId();
        ValidatedUpload validated = validateUpload(docxFile, DocumentCategory.CONTRACT_TEMPLATE);
        List<String> placeholders = templateEngine.inspectPlaceholders(validated.bytes());
        var stored = storage.putImmutable("contract-templates", "docx", validated.bytes());

        String normalizedCode = (templateCode == null || templateCode.isBlank())
                ? "custom-" + userId + "-" + System.currentTimeMillis()
                : templateCode.strip().toLowerCase().replaceAll("[^a-z0-9_-]", "-");

        ContractTemplateAsset asset = templateAssetRepo.findByTemplateCode(normalizedCode).orElseGet(() -> {
            ContractTemplateAsset created = new ContractTemplateAsset();
            created.setTemplateCode(normalizedCode);
            created.setOwnerUserId(userId);
            created.setSystemDefault(false);
            created.setActiveVersionNumber(0);
            return created;
        });

        if (asset.getId() != null && !Boolean.TRUE.equals(asset.getSystemDefault())
                && !Objects.equals(asset.getOwnerUserId(), userId)) {
            throw new AppException("Bạn không có quyền cập nhật mẫu hợp đồng này.", HttpStatus.FORBIDDEN);
        }

        int nextVersion = asset.getActiveVersionNumber() + 1;
        asset.setName((name == null || name.isBlank()) ? validated.safeFilename() : name.strip());
        asset.setDescription(description);
        asset.setActiveVersionNumber(nextVersion);
        asset = templateAssetRepo.save(asset);

        ContractTemplateVersion ver = new ContractTemplateVersion();
        ver.setTemplateId(asset.getId());
        ver.setVersionNumber(nextVersion);
        ver.setOriginalFilename(validated.safeFilename());
        ver.setStorageKey(stored.storageKey());
        ver.setSha256Checksum(stored.sha256());
        ver.setPlaceholdersJson(json.writeValueAsString(placeholders));
        ver.setCreatedByUserId(userId);
        templateVersionRepo.save(ver);

        auditService.record(userId, null, null, null, "TEMPLATE_UPLOADED", "SUCCESS",
                Map.of("templateCode", normalizedCode, "version", nextVersion, "placeholderCount", placeholders.size()));

        return Map.of(
                "templateCode", asset.getTemplateCode(),
                "name", asset.getName(),
                "version", nextVersion,
                "placeholders", placeholders,
                "sha256", stored.sha256()
        );
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «list.add», «templateAssetRepo.findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc», «a.getTemplateCode», «a.getName».
     * Trả về «List<Map<String, Object>>» với các giá trị trực tiếp như «list».
     * Điểm gọi trong mã gồm «ContractIntelligenceController.listTemplates».
     * H06567 · contract_template_assets.
     */
    public List<Map<String, Object>> listTemplates() {
        Integer userId = auth.getCurrentUser().getUserId();
        List<Map<String, Object>> list = new ArrayList<>();
        list.add(Map.of(
                "templateCode", "nesthub-default-v1",
                "name", "Mẫu hợp đồng thuê phòng trọ chuẩn NestHub (DOCX)",
                "systemDefault", true,
                "activeVersion", 1
        ));
        for (ContractTemplateAsset a : templateAssetRepo.findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc(userId)) {
            list.add(Map.of(
                    "templateCode", a.getTemplateCode(),
                    "name", a.getName(),
                    "description", Objects.toString(a.getDescription(), ""),
                    "systemDefault", Boolean.TRUE.equals(a.getSystemDefault()),
                    "activeVersion", a.getActiveVersionNumber()
            ));
        }
        return list;
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «resolveTemplateBytes», «templateEngine.render», «resolved.bytes», «variables.entrySet».
     * Đầu vào gồm «templateCode» (String), «roomId» · phòng cần xử lý (Integer), «variables» (Map<String, Object>).
     * Trả về «TemplatePreviewResponse».
     * Điểm gọi trong mã gồm «ContractIntelligenceController.preview».
     */
    public TemplatePreviewResponse previewContractTemplate(String templateCode, Integer roomId, Map<String, Object> variables) {
        Integer userId = auth.getCurrentUser().getUserId();
        ResolvedTemplate resolved = resolveTemplateBytes(templateCode, userId);
        ContractTemplateEngine.RenderResult rendered = templateEngine.render(resolved.bytes(), variables);

        Map<String, ExtractedField> checkFields = new LinkedHashMap<>();
        if (variables != null) {
            for (var e : variables.entrySet()) {
                if (e.getValue() != null) {
                    String s = String.valueOf(e.getValue()).strip();
                    checkFields.put(e.getKey(), new ExtractedField(
                            e.getKey(), s, s, List.of("USER_INPUT"), 1.0, VerificationStatus.USER_CONFIRMED,
                            null, false, Map.of("USER_INPUT", s), null));
                }
            }
        }
        ValidationReport validation = businessValidator.validateContractFields(checkFields, roomId, false);
        return new TemplatePreviewResponse(
                resolved.code(),
                resolved.version(),
                rendered.detectedPlaceholders(),
                rendered.missingPlaceholders(),
                rendered.resolvedKeys(),
                rendered.renderedTextPreview(),
                validation
        );
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedContract», «contract.getStatus», «contract.getTenantSignatureJson», «variables.put».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «templateCode» (String), «overrideVariables» (Map<String, Object>).
     * Trả về «GeneratedContractResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «ContractIntelligenceController.generate».
     * H06569 · contract_document_versions.
     */
    @Transactional
    public GeneratedContractResponse generateContractDocument(Long contractId, String templateCode, Map<String, Object> overrideVariables) {
        Integer userId = auth.getCurrentUser().getUserId();
        RentalContract contract = requireOwnedContract(contractId, userId);

        // Protect signed/active contracts from overwriting immutable signed snapshots — always create a new version number!
        boolean isSigned = "ACTIVE".equalsIgnoreCase(contract.getStatus()) || "CLOSED".equalsIgnoreCase(contract.getStatus())
                || contract.getTenantSignatureJson() != null;

        Map<String, Object> variables = new LinkedHashMap<>();
        variables.put("contractNumber", contract.getContractNumber());
        variables.put("roomNumber", contract.getRoomNumber());
        variables.put("propertyName", contract.getPropertyName());
        variables.put("propertyAddress", contract.getPropertyAddress());
        if (contract.getStartDate() != null) variables.put("startDate", contract.getStartDate().toString());
        if (contract.getEndDate() != null) variables.put("endDate", contract.getEndDate().toString());
        if (contract.getInitialElectricityReading() != null) variables.put("initialElectricityReading", contract.getInitialElectricityReading().toPlainString());
        if (contract.getInitialWaterReading() != null) variables.put("initialWaterReading", contract.getInitialWaterReading().toPlainString());

        if (contract.getDetailsJson() != null && !contract.getDetailsJson().isBlank()) {
            try {
                JsonNode details = json.readTree(contract.getDetailsJson());
                if (details.isObject()) {
                    for (String k : details.propertyNames()) {
                        JsonNode val = details.get(k);
                        if (val != null && !val.isNull() && !val.isObject() && !val.isArray()) {
                            variables.put(k, val.asText());
                        }
                    }
                }
            } catch (Exception ignored) {}
        }
        if (overrideVariables != null) {
            variables.putAll(overrideVariables);
        }

        ResolvedTemplate resolved = resolveTemplateBytes(templateCode, userId);
        ContractTemplateEngine.RenderResult rendered = templateEngine.render(resolved.bytes(), variables);
        ContractPdfExportService.PdfExportResult pdf = pdfExportService.exportToPdf(rendered.docxBytes(), rendered.renderedTextPreview());

        var storedDocx = storage.putImmutable("generated-contracts", "docx", rendered.docxBytes());
        var storedPdf = storage.putImmutable("generated-contracts", "pdf", pdf.pdfBytes());

        int nextVersion = contractDocVersionRepo.findFirstByContractIdOrderByVersionNumberDesc(contractId)
                .map(v -> v.getVersionNumber() + 1)
                .orElse(1);

        ContractDocumentVersion version = new ContractDocumentVersion();
        version.setContractId(contractId);
        version.setOwnerUserId(userId);
        version.setVersionNumber(nextVersion);
        version.setTemplateCode(resolved.code());
        version.setTemplateVersion(resolved.version());
        version.setDocxStorageKey(storedDocx.storageKey());
        version.setPdfStorageKey(storedPdf.storageKey());
        version.setDocxSha256(storedDocx.sha256());
        version.setPdfSha256(storedPdf.sha256());
        version.setPdfRenderer(pdf.renderer());
        version.setImmutableSigned(isSigned);
        version.setCreatedByUserId(userId);
        version = contractDocVersionRepo.save(version);

        auditService.record(userId, null, null, contractId, "CONTRACT_GENERATED", "SUCCESS",
                Map.of("version", nextVersion, "templateCode", resolved.code(), "pdfRenderer", pdf.renderer()));

        return toGeneratedResponse(version);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedContract», «contractDocVersionRepo.findByContractIdOrderByVersionNumberDesc».
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «List<GeneratedContractResponse>».
     * Điểm gọi trong mã gồm «ContractIntelligenceController.versions».
     * H06570 · contract_document_versions.
     */
    public List<GeneratedContractResponse> listContractVersions(Long contractId) {
        Integer userId = auth.getCurrentUser().getUserId();
        requireOwnedContract(contractId, userId);
        return contractDocVersionRepo.findByContractIdOrderByVersionNumberDesc(contractId)
                .stream().map(this::toGeneratedResponse).toList();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DownloadFile». */
    public record DownloadFile(String filename, String contentType, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «requireOwnedContract», «contractDocVersionRepo.findByContractIdAndVersionNumber», «contractDocVersionRepo.findFirstByContractIdOrderByVersionNumberDesc», «version.getDocxStorageKey».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «format» (String), «versionNumber» (Integer).
     * Trả về «DownloadFile».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(key == null || key.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «ContractIntelligenceController.download».
     * H06571 · contract_document_versions.
     */
    public DownloadFile downloadContractVersion(Long contractId, String format, Integer versionNumber) {
        Integer userId = auth.getCurrentUser().getUserId();
        RentalContract contract = requireOwnedContract(contractId, userId);
        ContractDocumentVersion version = (versionNumber != null)
                ? contractDocVersionRepo.findByContractIdAndVersionNumber(contractId, versionNumber)
                .orElseThrow(() -> new AppException("Không tìm thấy phiên bản hợp đồng #" + versionNumber, HttpStatus.NOT_FOUND))
                : contractDocVersionRepo.findFirstByContractIdOrderByVersionNumberDesc(contractId)
                .orElseThrow(() -> new AppException("Hợp đồng chưa có tệp DOCX/PDF nào được tạo.", HttpStatus.NOT_FOUND));

        boolean wantDocx = "docx".equalsIgnoreCase(format);
        String key = wantDocx ? version.getDocxStorageKey() : version.getPdfStorageKey();
        if (key == null || key.isBlank()) {
            throw new AppException("Định dạng tệp yêu cầu không khả dụng.", HttpStatus.NOT_FOUND);
        }
        byte[] bytes = storage.get(key);
        String ext = wantDocx ? "docx" : "pdf";
        String mime = wantDocx ? DocxContractReader.DOCX_MIME : "application/pdf";
        String filename = "HopDong-Phong-" + contract.getRoomNumber().replaceAll("[^A-Za-z0-9_-]", "") + "-v" + version.getVersionNumber() + "." + ext;

        auditService.record(userId, null, null, contractId, "CONTRACT_DOWNLOADED", "SUCCESS",
                Map.of("format", ext, "version", version.getVersionNumber()));
        return new DownloadFile(filename, mime, bytes);
    }

    // ==================== Internal Pipelines ====================

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «RawFile». */
    private record RawFile(String filename, String mimeType, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «updateJobStatus», «qualityChecker.evaluate», «files.get», «quality.warnings», «CitizenIdentityQr.decodeSides».
     * Đầu vào gồm «doc» (DocumentRecord), «job» (DocumentProcessingJob), «files» · các tệp (List<RawFile>), «consent» (boolean), «startedMs» (long), «contractScan» (boolean).
     * Trả về «IdentityScanResponse».
     * Điểm dừng trong thân hàm gồm «(contractScan) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.executeJobAsync», «DocumentProcessingOrchestrator.scanIdentityCards».
     */
    private IdentityScanResponse runIdentityPipeline(
            DocumentRecord doc, DocumentProcessingJob job, List<RawFile> files, boolean consent, long startedMs,
            boolean contractScan) {
        updateJobStatus(job, DocumentJobStatus.PREPROCESSING);
        ImageQualityReport quality = qualityChecker.evaluate(files.get(0).bytes());
        List<String> warnings = new ArrayList<>(quality.warnings());

        // 1. Multi-pass ZXing QR decoding across all uploaded sides
        updateJobStatus(job, DocumentJobStatus.QR_DECODING);
        Map<String, String> qrFields = new LinkedHashMap<>();
        var qr = CitizenIdentityQr.decodeSides(files.stream().map(RawFile::bytes).toList());
        boolean qrDecoded = qr.isPresent();
        qr.ifPresent(d -> {
            putIfText(qrFields, "idNumber", d.identity());
            putIfText(qrFields, "oldIdentityNumber", d.oldIdentity());
            putIfText(qrFields, "fullName", d.name());
            putIfText(qrFields, "dateOfBirth", d.birthDate().toString());
            putIfText(qrFields, "gender", d.gender());
            putIfText(qrFields, "permanentAddress", d.address());
            putIfText(qrFields, "issueDate", d.identityDate().toString());
        });

        // 2. Optional Hybrid Python FastAPI OCR (OpenCV + PaddleOCR) when feature flag enabled
        Map<String, String> paddleFields = new LinkedHashMap<>();
        boolean hybridOcrUsed = false;
        if (!contractScan && aiServiceClient.isHybridEnabled()) {
            updateJobStatus(job, DocumentJobStatus.OCR_RUNNING);
            for (int i = 0; i < files.size(); i++) {
                RawFile f = files.get(i);
                Optional<JsonNode> ocrNode = aiServiceClient.scanIdentityCard(f.bytes(), f.filename(), f.mimeType(), i == 0 ? "FRONT" : "BACK");
                if (ocrNode.isPresent()) {
                    hybridOcrUsed = true;
                    extractFieldsFromPythonNode(ocrNode.get().path("fields"), paddleFields);
                    // Also try ZXing on OpenCV cropped QR region if direct QR failed
                    if (!qrDecoded) {
                        String qrCropB64 = ocrNode.get().path("qrRegionBase64").asText("");
                        if (!qrCropB64.isBlank()) {
                            try {
                                byte[] cropBytes = Base64.getDecoder().decode(qrCropB64);
                                CitizenIdentityQr.decodeExtended(cropBytes).ifPresent(d -> {
                                    putIfText(qrFields, "idNumber", d.identity());
                                    putIfText(qrFields, "oldIdentityNumber", d.oldIdentity());
                                    putIfText(qrFields, "fullName", d.name());
                                    putIfText(qrFields, "dateOfBirth", d.birthDate() == null ? null : d.birthDate().toString());
                                    putIfText(qrFields, "gender", d.gender());
                                    putIfText(qrFields, "permanentAddress", d.address());
                                    putIfText(qrFields, "issueDate", d.identityDate() == null ? null : d.identityDate().toString());
                                });
                                qrDecoded = !qrFields.isEmpty();
                            } catch (Exception ignored) {}
                        }
                    }
                }
            }
            if (!hybridOcrUsed) {
                warnings.add("Dịch vụ Hybrid OCR (PaddleOCR) hiện không khả dụng — hệ thống đã tự động dùng ZXing QR và VLM dự phòng.");
            }
        }

        // 3. Existing VLM Extraction when consent is granted and configured
        Map<String, String> vlmFields = new LinkedHashMap<>();
        boolean needsVision = !contractScan || qr.isEmpty() || qr.get().needsVision();
        if (needsVision && consent && tenantIdentityVlm.available()) {
            updateJobStatus(job, DocumentJobStatus.AI_EXTRACTING);
            try {
                List<MultipartFile> inMem = files.stream()
                        .map(f -> (MultipartFile) new ByteArrayMultipartFile(f.filename(), f.mimeType(), f.bytes()))
                        .toList();
                Map<String, String> vlmRaw = tenantIdentityVlm.read(inMem);
                if (vlmRaw != null) {
                    putIfText(vlmFields, "fullName", vlmRaw.getOrDefault("name", vlmRaw.get("tenantName")));
                    putIfText(vlmFields, "idNumber", vlmRaw.getOrDefault("identity", vlmRaw.get("tenantIdentity")));
                    putIfText(vlmFields, "permanentAddress", vlmRaw.getOrDefault("address", vlmRaw.get("tenantAddress")));
                    putIfText(vlmFields, "dateOfBirth", vlmRaw.getOrDefault("birthDate", vlmRaw.get("tenantBirthDate")));
                    putIfText(vlmFields, "issueDate", vlmRaw.getOrDefault("identityDate", vlmRaw.get("tenantIdentityDate")));
                    putIfText(vlmFields, "issuePlace", vlmRaw.getOrDefault("identityPlace", vlmRaw.get("tenantIdentityPlace")));
                }
            } catch (BadRequestException ex) {
                if (contractScan) throw ex;
                warnings.add(ex.getMessage());
            } catch (Exception ex) {
                warnings.add(qrDecoded ? "AI chưa đọc được phần còn thiếu. Bạn có thể bổ sung từ thẻ."
                        : "AI chưa đọc được ảnh CCCD. Hãy thử lại với ảnh rõ nét hoặc nhập tay.");
            }
        } else if (!qrDecoded && !hybridOcrUsed) {
            warnings.add("Chưa đọc được mã QR CCCD. Hãy chụp rõ vùng mã QR hoặc nhập tay.");
        }

        // 4. Multi-source reconciliation
        updateJobStatus(job, DocumentJobStatus.RECONCILING);
        Map<String, ExtractedField> reconciled = reconciliationEngine.reconcileIdentity(qrFields, paddleFields, vlmFields);

        // 5. Business validation
        updateJobStatus(job, DocumentJobStatus.VALIDATING_BUSINESS_RULES);
        ValidationReport validation = businessValidator.validateIdentityFields(reconciled);

        // Build backward-compatible flat map supporting both legacy tenant* keys and RentalContractEditor form keys
        Map<String, String> legacyFlat = new LinkedHashMap<>();
        putFieldValue(legacyFlat, "name", reconciled.get("fullName"));
        putFieldValue(legacyFlat, "identity", reconciled.get("idNumber"));
        putFieldValue(legacyFlat, "address", reconciled.get("permanentAddress"));
        putFieldValue(legacyFlat, "birthDate", reconciled.get("dateOfBirth"));
        putFieldValue(legacyFlat, "identityDate", reconciled.get("issueDate"));
        putFieldValue(legacyFlat, "identityPlace", reconciled.get("issuePlace"));
        putFieldValue(legacyFlat, "tenantName", reconciled.get("fullName"));
        putFieldValue(legacyFlat, "tenantIdentity", reconciled.get("idNumber"));
        putFieldValue(legacyFlat, "tenantAddress", reconciled.get("permanentAddress"));
        putFieldValue(legacyFlat, "tenantBirthDate", reconciled.get("dateOfBirth"));
        putFieldValue(legacyFlat, "tenantIdentityDate", reconciled.get("issueDate"));
        putFieldValue(legacyFlat, "tenantIdentityPlace", reconciled.get("issuePlace"));

        String mode;
        if (hybridOcrUsed) mode = "HYBRID_QR_PADDLE_VLM";
        else if (qrDecoded) mode = vlmFields.isEmpty() ? "QR_ONLY" : "QR_PLUS_VLM";
        else mode = vlmFields.isEmpty() ? "NO_RESULT" : "VLM_ONLY";
        return new IdentityScanResponse(
                doc.getDocumentUuid(),
                job.getJobUuid(),
                mode,
                System.currentTimeMillis() - startedMs,
                qrDecoded,
                hybridOcrUsed,
                quality,
                reconciled,
                legacyFlat,
                validation,
                List.copyOf(warnings)
        );
    }

    /*
     * Thao tác chính đi qua «contractService.owned», «room.getRoomNumber», «room.getProperty», «updateJobStatus», «DocxContractReader.DOCX_MIME.equals».
     * Đầu vào gồm «doc» (DocumentRecord), «job» (DocumentProcessingJob), «files» · các tệp (List<RawFile>), «roomId» · phòng cần xử lý (Integer), «consent» (boolean), «startedMs» (long).
     * Trả về «ContractExtractResponse».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.executeJobAsync», «DocumentProcessingOrchestrator.extractContract».
     */
    private ContractExtractResponse runContractPipeline(
            DocumentRecord doc, DocumentProcessingJob job, List<RawFile> files, Integer roomId, boolean consent, long startedMs) {
        String roomNum = null;
        String propName = null;
        String propAddr = null;
        if (roomId != null) {
            Room room = contractService.owned(roomId);
            roomNum = room.getRoomNumber();
            propName = room.getProperty().getName();
            propAddr = room.getProperty().getAddress();
        }

        List<String> warnings = new ArrayList<>();
        List<Map<String, Object>> sections = new ArrayList<>();
        List<Map<String, Object>> tables = new ArrayList<>();
        StringBuilder transcriptBuilder = new StringBuilder();
        String extractionMethod = "REGEX_FALLBACK";
        boolean hybridOcrUsed = false;
        int totalPages = 0;

        // 1. Direct lossless extraction for DOCX and text-based PDFs
        updateJobStatus(job, DocumentJobStatus.OCR_RUNNING);
        List<RawFile> needsOcrFiles = new ArrayList<>();
        for (RawFile f : files) {
            if (DocxContractReader.DOCX_MIME.equals(f.mimeType())) {
                var docx = docxReader.read(f.bytes());
                transcriptBuilder.append(docx.fullText()).append("\n\n");
                tables.addAll(docx.tables());
                totalPages += docx.estimatedPages();
                extractionMethod = "DOCX_TEXT";
            } else if ("application/pdf".equals(f.mimeType())) {
                try (PDDocument pdf = Loader.loadPDF(f.bytes())) {
                    int pc = pdf.getNumberOfPages();
                    totalPages += pc;
                    PDFTextStripper stripper = new PDFTextStripper();
                    stripper.setSortByPosition(true);
                    String text = Objects.toString(stripper.getText(pdf), "").trim();
                    if (text.length() >= 80 && !text.contains("\uFFFD")) {
                        transcriptBuilder.append(text).append("\n\n");
                        if (!"DOCX_TEXT".equals(extractionMethod)) extractionMethod = "PDF_TEXT";
                    } else {
                        needsOcrFiles.add(f);
                    }
                } catch (IOException ex) {
                    warnings.add("Không thể đọc lớp văn bản PDF cho tệp " + f.filename());
                    needsOcrFiles.add(f);
                }
            } else {
                totalPages += 1;
                ImageQualityReport q = qualityChecker.evaluate(f.bytes());
                warnings.addAll(q.warnings());
                needsOcrFiles.add(f);
            }
        }

        // 2. Hybrid Python FastAPI OCR + PP-StructureV3 Layout when enabled
        if (!needsOcrFiles.isEmpty() && aiServiceClient.isHybridEnabled()) {
            updateJobStatus(job, DocumentJobStatus.LAYOUT_ANALYZING);
            List<DocumentAiServiceClient.MultipartPart> parts = needsOcrFiles.stream()
                    .map(f -> new DocumentAiServiceClient.MultipartPart("files", f.filename(), f.mimeType(), f.bytes()))
                    .toList();
            Optional<JsonNode> analyzed = aiServiceClient.analyzeContract(parts, true);
            if (analyzed.isPresent()) {
                hybridOcrUsed = true;
                extractionMethod = "PADDLE_OCR_PP_STRUCTURE";
                JsonNode root = analyzed.get();
                String ocrText = root.path("rawText").asText("");
                if (!ocrText.isBlank()) {
                    transcriptBuilder.append(ocrText).append("\n\n");
                }
                JsonNode secNode = root.path("layout").path("sections");
                if (secNode.isArray()) {
                    for (JsonNode s : secNode) {
                        sections.add(json.convertValue(s, Map.class));
                    }
                }
                JsonNode tabNode = root.path("layout").path("tables");
                if (tabNode.isArray()) {
                    for (JsonNode t : tabNode) {
                        tables.add(json.convertValue(t, Map.class));
                    }
                }
            } else {
                warnings.add("Dịch vụ Hybrid OCR (PaddleOCR + PP-StructureV3) chưa sẵn sàng; chuyển sang chế độ VLM/Regex dự phòng.");
            }
        }

        // 3. Deterministic Regex Extraction + VLM fallback/enrichment
        updateJobStatus(job, DocumentJobStatus.AI_EXTRACTING);
        String transcript = transcriptBuilder.toString().trim();
        var regexResult = ExternalContractOcrParser.parse(transcript, roomNum, propName, propAddr);
        Map<String, String> primaryMap = new LinkedHashMap<>(regexResult.fields());
        String primarySource = "DOCX_TEXT".equals(extractionMethod) ? "DOCX_TEXT"
                : ("PDF_TEXT".equals(extractionMethod) ? "PDF_TEXT" : (hybridOcrUsed ? "PADDLE_OCR" : "REGEX"));

        Map<String, String> secondaryMap = new LinkedHashMap<>();
        String secondarySource = null;
        String terms = transcript;

        if (!needsOcrFiles.isEmpty() && !hybridOcrUsed && consent && roomId != null && legacyScanService.available()) {
            try {
                List<MultipartFile> inMem = needsOcrFiles.stream()
                        .map(f -> (MultipartFile) new ByteArrayMultipartFile(f.filename(), f.mimeType(), f.bytes()))
                        .toList();
                var vlmRes = legacyScanService.scanWithVlm(roomId, true, inMem);
                if (vlmRes != null) {
                    secondaryMap.putAll(vlmRes.fields());
                    secondarySource = "VLM";
                    extractionMethod = vlmRes.engine();
                    if (transcript.isBlank()) {
                        transcript = vlmRes.rawTranscript();
                        terms = vlmRes.terms();
                    }
                    warnings.addAll(vlmRes.warnings());
                }
            } catch (Exception ex) {
                warnings.add("VLM trích xuất gặp lỗi tạm thời; giữ nguyên kết quả trích xuất văn bản cục bộ.");
            }
        } else if (transcript.isBlank() && !needsOcrFiles.isEmpty()) {
            warnings.add("Ảnh/PDF scan cần bật Hybrid OCR (PaddleOCR) hoặc cung cấp khóa VLM với sự đồng ý của người dùng.");
        }

        // 4. Cross-source reconciliation & business rule validation
        updateJobStatus(job, DocumentJobStatus.RECONCILING);
        Map<String, ExtractedField> reconciled = reconciliationEngine.reconcileContract(
                primaryMap, primarySource,
                secondaryMap.isEmpty() ? null : secondaryMap, secondarySource
        );

        updateJobStatus(job, DocumentJobStatus.VALIDATING_BUSINESS_RULES);
        ValidationReport validation = businessValidator.validateContractFields(reconciled, roomId, false);

        Map<String, String> legacyFlat = new LinkedHashMap<>();
        for (var e : reconciled.entrySet()) {
            putFieldValue(legacyFlat, e.getKey(), e.getValue());
        }

        String mode = hybridOcrUsed ? "HYBRID_OCR_LAYOUT" : extractionMethod;
        return new ContractExtractResponse(
                doc.getDocumentUuid(),
                job.getJobUuid(),
                mode,
                extractionMethod,
                Math.max(1, totalPages),
                System.currentTimeMillis() - startedMs,
                hybridOcrUsed,
                reconciled,
                legacyFlat,
                transcript,
                terms,
                List.copyOf(sections),
                List.copyOf(tables),
                validation,
                List.copyOf(warnings)
        );
    }

    // ==================== Helpers ====================

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ValidatedUpload». */
    private record ValidatedUpload(String safeFilename, String mimeType, String extension, byte[] bytes, int pageCount) {}

    /*
     * Thao tác chính đi qua «file.isEmpty», «properties.getAi», «file.getSize», «file.getBytes», «sanitizeFilename».
     * Đầu vào gồm «file» · tệp (MultipartFile), «category» (DocumentCategory).
     * Trả về «ValidatedUpload».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(file == null || file.isEmpty()) → dừng bằng ngoại lệ», «(file.getSize() > maxBytes) → dừng bằng ngoại lệ», «(!allowed.contains(mime)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument», «DocumentProcessingOrchestrator.scanIdentityCards», «DocumentProcessingOrchestrator.extractContract».
     */
    private ValidatedUpload validateUpload(MultipartFile file, DocumentCategory category) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Tệp tải lên không có nội dung.");
        }
        long maxBytes = properties.getAi().getLimits().getMaxFileBytes();
        if (file.getSize() > maxBytes) {
            throw new BadRequestException("Tệp vượt quá dung lượng tối đa cho phép (" + (maxBytes / (1024 * 1024)) + " MB).");
        }
        try {
            byte[] bytes = file.getBytes();
            String safeName = sanitizeFilename(file.getOriginalFilename());
            String mime = detectEffectiveMime(file.getContentType(), safeName);

            Set<String> allowed = switch (category) {
                case IDENTITY_CARD -> ALLOWED_IDENTITY_MIMES;
                case CONTRACT_TEMPLATE -> Set.of(DocxContractReader.DOCX_MIME);
                case RENTAL_CONTRACT -> ALLOWED_CONTRACT_MIMES;
            };
            if (!allowed.contains(mime)) {
                throw new BadRequestException("Định dạng tệp không được hỗ trợ cho loại tài liệu này (" + mime + ").");
            }

            int pages = 1;
            if ("application/pdf".equals(mime)) {
                try (PDDocument pdf = Loader.loadPDF(bytes)) {
                    pages = Math.max(1, pdf.getNumberOfPages());
                }
            } else if (DocxContractReader.DOCX_MIME.equals(mime)) {
                pages = docxReader.read(bytes).estimatedPages();
            }
            return new ValidatedUpload(safeName, mime, extensionForMime(mime), bytes, pages);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new BadRequestException("Không thể đọc nội dung tệp tải lên.");
        }
    }

    /*
     * Thao tác chính đi qua «documentRepo.findByDocumentUuid», «doc.getOwnerUserId».
     * Đầu vào gồm «documentUuid» (String), «userId» · tài khoản (Integer).
     * Trả về «DocumentRecord» với các giá trị trực tiếp như «doc».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!Objects.equals(doc.getOwnerUserId(), userId)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.startAsyncProcessing», «DocumentProcessingOrchestrator.getJobStatus», «DocumentProcessingOrchestrator.getExtractionResult».
     * H06575 · document_records.
     */
    private DocumentRecord requireOwnedDocument(String documentUuid, Integer userId) {
        DocumentRecord doc = documentRepo.findByDocumentUuid(documentUuid)
                .orElseThrow(() -> new AppException("Không tìm thấy tài liệu.", HttpStatus.NOT_FOUND));
        if (!Objects.equals(doc.getOwnerUserId(), userId)) {
            throw new AppException("Bạn không có quyền truy cập tài liệu này.", HttpStatus.FORBIDDEN);
        }
        return doc;
    }

    /*
     * Thao tác chính đi qua «contractRepository.findById», «contract.getOwnerId».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «userId» · tài khoản (Integer).
     * Trả về «RentalContract» với các giá trị trực tiếp như «contract».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!Objects.equals(contract.getOwnerId(), userId)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.generateContractDocument», «DocumentProcessingOrchestrator.listContractVersions», «DocumentProcessingOrchestrator.downloadContractVersion».
     * H06576 · rental_contracts.
     */
    private RentalContract requireOwnedContract(Long contractId, Integer userId) {
        RentalContract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new AppException("Không tìm thấy hợp đồng #" + contractId, HttpStatus.NOT_FOUND));
        if (!Objects.equals(contract.getOwnerId(), userId)) {
            throw new AppException("Bạn không có quyền truy cập hợp đồng này.", HttpStatus.FORBIDDEN);
        }
        return contract;
    }

    /*
     * Thao tác chính đi qua «jobRepo.findFirstByDocumentIdOrderByCreatedAtDesc».
     * Đầu vào gồm «documentId» (Long).
     * Trả về «DocumentProcessingJob».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.getJobStatus», «DocumentProcessingOrchestrator.getExtractionResult», «DocumentProcessingOrchestrator.getValidationResult».
     * H06577 · document_processing_jobs.
     */
    private DocumentProcessingJob requireLatestJob(Long documentId) {
        return jobRepo.findFirstByDocumentIdOrderByCreatedAtDesc(documentId)
                .orElseThrow(() -> new AppException("Chưa có phiên xử lý nào cho tài liệu này.", HttpStatus.NOT_FOUND));
    }

    /*
     * Thao tác chính đi qua «job.setJobUuid», «UUID.randomUUID», «job.setDocumentId», «doc.getId», «job.setOwnerUserId».
     * Đầu vào gồm «doc» (DocumentRecord), «userId» · tài khoản (Integer), «idempotencyKey» (String).
     * Trả về «DocumentProcessingJob».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.startAsyncProcessing», «DocumentProcessingOrchestrator.reprocessDocument», «DocumentProcessingOrchestrator.scanIdentityCards».
     * H06578 · document_processing_jobs.
     */
    private DocumentProcessingJob createJob(DocumentRecord doc, Integer userId, String idempotencyKey) {
        DocumentProcessingJob job = new DocumentProcessingJob();
        job.setJobUuid(UUID.randomUUID().toString());
        job.setDocumentId(doc.getId());
        job.setOwnerUserId(userId);
        job.setStatus(DocumentJobStatus.UPLOADED);
        job.setPipelineMode(aiServiceClient.isHybridEnabled() ? "HYBRID" : "FALLBACK_LOCAL_VLM");
        job.setIdempotencyKey(idempotencyKey == null || idempotencyKey.isBlank() ? null : idempotencyKey.strip());
        job.setStartedAt(LocalDateTime.now());
        return jobRepo.save(job);
    }

    /*
     * Thao tác chính đi qua «job.setStatus», «jobRepo.save».
     * Đầu vào gồm «job» (DocumentProcessingJob), «status» · trạng thái (DocumentJobStatus).
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.executeJobAsync», «DocumentProcessingOrchestrator.confirmExtraction», «DocumentProcessingOrchestrator.scanIdentityCards».
     * H06579 · document_processing_jobs.
     */
    private void updateJobStatus(DocumentProcessingJob job, DocumentJobStatus status) {
        job.setStatus(status);
        jobRepo.save(job);
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ResolvedTemplate». */
    private record ResolvedTemplate(String code, int version, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «templateCode.isBlank», «templateCode.strip», «templateEngine.buildDefaultVietnameseTemplate», «templateAssetRepo.findByTemplateCode», «Boolean.TRUE.equals».
     * Đầu vào gồm «templateCode» (String), «userId» · tài khoản (Integer).
     * Trả về «ResolvedTemplate».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(templateCode == null || templateCode.isBlank() || ….equals(templateCode.strip())) → trả về sớm», «(!Boolean.TRUE.equals(asset.getSystemDefault()) && !Objects.equals(asset.getOwnerUserId(), userId)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.previewContractTemplate», «DocumentProcessingOrchestrator.generateContractDocument».
     * H06580 · contract_template_assets, contract_template_versions.
     */
    private ResolvedTemplate resolveTemplateBytes(String templateCode, Integer userId) {
        if (templateCode == null || templateCode.isBlank() || "nesthub-default-v1".equals(templateCode.strip())) {
            return new ResolvedTemplate("nesthub-default-v1", 1, templateEngine.buildDefaultVietnameseTemplate());
        }
        ContractTemplateAsset asset = templateAssetRepo.findByTemplateCode(templateCode.strip())
                .orElseThrow(() -> new AppException("Không tìm thấy mẫu hợp đồng: " + templateCode, HttpStatus.NOT_FOUND));
        if (!Boolean.TRUE.equals(asset.getSystemDefault()) && !Objects.equals(asset.getOwnerUserId(), userId)) {
            throw new AppException("Bạn không có quyền sử dụng mẫu hợp đồng này.", HttpStatus.FORBIDDEN);
        }
        ContractTemplateVersion ver = templateVersionRepo
                .findByTemplateIdAndVersionNumber(asset.getId(), asset.getActiveVersionNumber())
                .orElseThrow(() -> new AppException("Không tìm thấy phiên bản mẫu hợp đồng.", HttpStatus.NOT_FOUND));
        return new ResolvedTemplate(asset.getTemplateCode(), ver.getVersionNumber(), storage.get(ver.getStorageKey()));
    }

    /*
     * Thao tác chính đi qua «fieldsNode.isObject», «fieldsNode.propertyNames», «fieldsNode.get», «f.isObject», «f.get».
     * Đầu vào gồm «fieldsNode» (JsonNode), «out» (Map<String, String>).
     * Điểm dừng trong thân hàm gồm «(fieldsNode == null || !fieldsNode.isObject()) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline».
     */
    private static void extractFieldsFromPythonNode(JsonNode fieldsNode, Map<String, String> out) {
        if (fieldsNode == null || !fieldsNode.isObject()) return;
        for (String key : fieldsNode.propertyNames()) {
            JsonNode f = fieldsNode.get(key);
            if (f != null && f.isObject()) {
                JsonNode norm = f.get("normalizedValue");
                String val = (norm != null && !norm.isNull()) ? norm.asText("").strip() : f.path("rawValue").asText("").strip();
                if (!val.isBlank()) out.put(key, val);
            }
        }
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «map.put», «value.strip».
     * Đầu vào gồm «map» (Map<String, String>), «key» (String), «value» (String).
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline».
     */
    private static void putIfText(Map<String, String> map, String key, String value) {
        if (value != null && !value.isBlank()) map.put(key, value.strip());
    }

    /*
     * Thao tác chính đi qua «field.normalizedValue», «s.isBlank», «map.put».
     * Đầu vào gồm «map» (Map<String, String>), «key» (String), «field» (ExtractedField).
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runIdentityPipeline», «DocumentProcessingOrchestrator.runContractPipeline».
     */
    private static void putFieldValue(Map<String, String> map, String key, ExtractedField field) {
        if (field != null && field.normalizedValue() != null) {
            String s = String.valueOf(field.normalizedValue()).strip();
            if (!s.isBlank()) map.put(key, s);
        }
    }

    /*
     * Thao tác chính đi qua «rec.getDocumentUuid», «rec.getDocumentType», «rec.getOriginalFilename», «rec.getMimeType», «rec.getFileSizeBytes».
     * Đầu vào gồm «rec» (DocumentRecord), «deduplicated» (boolean).
     * Trả về «DocumentUploadResponse».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument».
     */
    private static DocumentUploadResponse toUploadResponse(DocumentRecord rec, boolean deduplicated) {
        return new DocumentUploadResponse(
                rec.getDocumentUuid(), rec.getDocumentType(), rec.getOriginalFilename(),
                rec.getMimeType(), rec.getFileSizeBytes(), rec.getPageCount(),
                rec.getSha256Checksum(), deduplicated, rec.getCreatedAt()
        );
    }

    /*
     * Thao tác chính đi qua «job.getJobUuid», «job.getStatus», «vietnameseStatusLabel», «job.getPipelineMode», «job.getRetryCount».
     * Đầu vào gồm «documentUuid» (String), «job» (DocumentProcessingJob).
     * Trả về «DocumentJobStatusResponse».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.startAsyncProcessing», «DocumentProcessingOrchestrator.getJobStatus», «DocumentProcessingOrchestrator.reprocessDocument».
     */
    private static DocumentJobStatusResponse toJobStatus(String documentUuid, DocumentProcessingJob job) {
        return new DocumentJobStatusResponse(
                documentUuid, job.getJobUuid(), job.getStatus(), vietnameseStatusLabel(job.getStatus()),
                job.getPipelineMode(), job.getRetryCount(), job.getProcessingMs(),
                job.getErrorMessage(), job.getStartedAt(), job.getCompletedAt(), job.getConfirmedAt()
        );
    }

    /*
     * Thao tác chính đi qua «v.getContractId», «v.getVersionNumber», «v.getTemplateCode», «v.getTemplateVersion», «v.getDocxSha256».
     * Đầu vào gồm «v» (ContractDocumentVersion).
     * Trả về «GeneratedContractResponse».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.generateContractDocument».
     */
    private GeneratedContractResponse toGeneratedResponse(ContractDocumentVersion v) {
        return new GeneratedContractResponse(
                v.getContractId(), v.getVersionNumber(), v.getTemplateCode(), v.getTemplateVersion(),
                v.getDocxSha256(), v.getPdfSha256(), v.getPdfRenderer(), Boolean.TRUE.equals(v.getImmutableSigned()),
                "/api/contracts/" + v.getContractId() + "/download?format=docx&version=" + v.getVersionNumber(),
                "/api/contracts/" + v.getContractId() + "/download?format=pdf&version=" + v.getVersionNumber(),
                v.getCreatedAt()
        );
    }

    /*
     * Xử lý «vietnameseStatusLabel» trong phạm vi tài liệu.
     * Đầu vào gồm «status» · trạng thái (DocumentJobStatus).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.toJobStatus».
     */
    public static String vietnameseStatusLabel(DocumentJobStatus status) {
        return switch (status) {
            case UPLOADED -> "Đã tải tệp lên";
            case VALIDATING_FILE -> "Đang kiểm tra định dạng tệp";
            case PREPROCESSING -> "Đang tiền xử lý và đánh giá chất lượng ảnh";
            case OCR_RUNNING -> "Đang nhận diện văn bản (OCR)";
            case LAYOUT_ANALYZING -> "Đang phân tích cấu trúc & bảng biểu";
            case QR_DECODING -> "Đang giải mã QR CCCD";
            case AI_EXTRACTING -> "Đang trích xuất trường thông tin";
            case RECONCILING -> "Đang đối chiếu chéo đa nguồn";
            case VALIDATING_BUSINESS_RULES -> "Đang kiểm tra ràng buộc nghiệp vụ";
            case READY_FOR_REVIEW -> "Sẵn sàng để đối chiếu & xác nhận";
            case CONFIRMED -> "Đã xác nhận";
            case FAILED -> "Xử lý thất bại";
            case CANCELLED -> "Đã hủy";
        };
    }

    /*
     * Thao tác chính đi qua «filename.toLowerCase», «lowerName.endsWith», «rawMime.strip».
     * Đầu vào gồm «rawMime» (String), «filename» (String).
     * Trả về «String» với các giá trị trực tiếp như «DocxContractReader.DOCX_MIME».
     * Điểm dừng trong thân hàm gồm «(lowerName.endsWith(…)) → trả về sớm», «(lowerName.endsWith(…) || lowerName.endsWith(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.validateUpload».
     */
    private static String detectEffectiveMime(String rawMime, String filename) {
        String lowerName = filename.toLowerCase(Locale.ROOT);
        if (lowerName.endsWith(".docx")) return DocxContractReader.DOCX_MIME;
        if (lowerName.endsWith(".pdf")) return "application/pdf";
        if (lowerName.endsWith(".png")) return "image/png";
        if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) return "image/jpeg";
        return rawMime == null ? "application/octet-stream" : rawMime.strip().toLowerCase(Locale.ROOT);
    }

    /*
     * Xử lý «extensionForMime» trong phạm vi tài liệu.
     * Đầu vào gồm «mime» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.scanIdentityCards», «DocumentProcessingOrchestrator.extractContract», «DocumentProcessingOrchestrator.validateUpload».
     */
    private static String extensionForMime(String mime) {
        return switch (mime) {
            case "image/png" -> "png";
            case "image/jpeg" -> "jpg";
            case "application/pdf" -> "pdf";
            case DocxContractReader.DOCX_MIME -> "docx";
            default -> "bin";
        };
    }

    /*
     * Thao tác chính đi qua «name.isBlank», «name.replace», «base.lastIndexOf», «base.substring», «trimmed.isEmpty».
     * Đầu vào gồm «name» · tên (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(name == null || name.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.validateUpload».
     */
    private static String sanitizeFilename(String name) {
        if (name == null || name.isBlank()) return "document";
        String base = name.replace('\\', '/');
        int idx = base.lastIndexOf('/');
        String trimmed = (idx >= 0 ? base.substring(idx + 1) : base).strip();
        return trimmed.isEmpty() ? "document" : trimmed.substring(0, Math.min(trimmed.length(), 180));
    }

    /*
     * Thao tác chính đi qua «s.length», «s.substring».
     * Đầu vào gồm «s» (String), «max» (int).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(s == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.executeJobAsync».
     */
    private static String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }

    /* Cung cấp «ByteArrayMultipartFile» trong phạm vi «ByteArrayMultipartFile». */
    /** Lightweight in-memory MultipartFile adapter for delegating already-validated bytes to existing VLM readers. */
    private static final class ByteArrayMultipartFile implements MultipartFile {
        private final String name;
        private final String contentType;
        private final byte[] bytes;

        /*
         * Khởi tạo «ByteArrayMultipartFile» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «name» · tên (String), «contentType» (String), «bytes» (byte[]).
         */
        private ByteArrayMultipartFile(String name, String contentType, byte[] bytes) {
            this.name = name;
            this.contentType = contentType;
            this.bytes = bytes;
        }

        /*
         * Đọc hoặc tra cứu «getName» trong phạm vi «ByteArrayMultipartFile».
         * Trả về «String».
         */
        @Override public String getName() { return "files"; }
        /*
         * Đọc hoặc tra cứu «getOriginalFilename» trong phạm vi «ByteArrayMultipartFile».
         * Trả về «String» với các giá trị trực tiếp như «name».
         */
        @Override public String getOriginalFilename() { return name; }
        /*
         * Đọc hoặc tra cứu «getContentType» trong phạm vi loại.
         * Trả về «String» với các giá trị trực tiếp như «contentType».
         */
        @Override public String getContentType() { return contentType; }
        /*
         * Kiểm tra điều kiện «isEmpty» trong phạm vi «ByteArrayMultipartFile».
         * Trả về «boolean».
         */
        @Override public boolean isEmpty() { return bytes.length == 0; }
        /*
         * Đọc hoặc tra cứu «getSize» trong phạm vi «ByteArrayMultipartFile».
         * Trả về «long» với các giá trị trực tiếp như «bytes.length».
         */
        @Override public long getSize() { return bytes.length; }
        /*
         * Đọc hoặc tra cứu «getBytes» trong phạm vi «ByteArrayMultipartFile».
         * Trả về «byte[]» với các giá trị trực tiếp như «bytes».
         */
        @Override public byte[] getBytes() { return bytes; }
        /*
         * Đọc hoặc tra cứu «getInputStream» trong phạm vi «ByteArrayMultipartFile».
         * Trả về «java.io.InputStream».
         */
        @Override public java.io.InputStream getInputStream() { return new java.io.ByteArrayInputStream(bytes); }
        /*
         * Thao tác chính đi qua «java.nio.file.Files.write», «dest.toPath».
         * Đầu vào gồm «dest» (java.io.File).
         */
        @Override public void transferTo(java.io.File dest) throws IOException { java.nio.file.Files.write(dest.toPath(), bytes); }
    }
}
