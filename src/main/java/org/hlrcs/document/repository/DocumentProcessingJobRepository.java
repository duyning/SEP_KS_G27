/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «DocumentProcessingJob.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentProcessingJobRepository», «findByJobUuid», «findFirstByDocumentIdOrderByCreatedAtDesc», «findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc», «findByDocumentIdOrderByCreatedAtDesc».
 * DocumentProcessingJobRepository.java · F01432 · docs/modules/M03.md.
 */
package org.hlrcs.document.repository;

import org.hlrcs.document.entity.DocumentProcessingJob;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu tài liệu qua Spring Data. */
public interface DocumentProcessingJobRepository extends JpaRepository<DocumentProcessingJob, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByJobUuid».
     * Đầu vào gồm «jobUuid» (String).
     * Trả về «Optional<DocumentProcessingJob>».
     */
    Optional<DocumentProcessingJob> findByJobUuid(String jobUuid);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByDocumentIdOrderByCreatedAtDesc».
     * Đầu vào gồm «documentId» (Long).
     * Trả về «Optional<DocumentProcessingJob>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.reprocessDocument», «DocumentProcessingOrchestrator.requireLatestJob».
     */
    Optional<DocumentProcessingJob> findFirstByDocumentIdOrderByCreatedAtDesc(Long documentId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc».
     * Đầu vào gồm «ownerUserId» (Integer), «idempotencyKey» (String).
     * Trả về «Optional<DocumentProcessingJob>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.startAsyncProcessing».
     */
    Optional<DocumentProcessingJob> findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc(
            Integer ownerUserId, String idempotencyKey);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByDocumentIdOrderByCreatedAtDesc».
     * Đầu vào gồm «documentId» (Long).
     * Trả về «List<DocumentProcessingJob>».
     */
    List<DocumentProcessingJob> findByDocumentIdOrderByCreatedAtDesc(Long documentId);
}
