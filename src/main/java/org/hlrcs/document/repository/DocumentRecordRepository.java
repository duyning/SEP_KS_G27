/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «DocumentRecord.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentRecordRepository», «findByDocumentUuid», «findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc».
 * DocumentRecordRepository.java · F01433 · docs/modules/M03.md.
 */
package org.hlrcs.document.repository;

import org.hlrcs.document.entity.DocumentRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/* Cổng truy cập dữ liệu tài liệu qua Spring Data. */
public interface DocumentRecordRepository extends JpaRepository<DocumentRecord, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByDocumentUuid».
     * Đầu vào gồm «documentUuid» (String).
     * Trả về «Optional<DocumentRecord>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.requireOwnedDocument».
     */
    Optional<DocumentRecord> findByDocumentUuid(String documentUuid);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc».
     * Đầu vào gồm «ownerUserId» (Integer), «sha256Checksum» (String), «documentType» (String).
     * Trả về «Optional<DocumentRecord>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument».
     */
    Optional<DocumentRecord> findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc(
            Integer ownerUserId, String sha256Checksum, String documentType);
}
