/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «DocumentAuditLog.java».
 * Được tham chiếu từ «DocumentAuditService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocumentAuditLogRepository», «findTop50ByDocumentIdOrderByCreatedAtDesc».
 * DocumentAuditLogRepository.java · F01431 · docs/modules/M03.md.
 */
package org.hlrcs.document.repository;

import org.hlrcs.document.entity.DocumentAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/* Cổng truy cập dữ liệu tài liệu qua Spring Data. */
public interface DocumentAuditLogRepository extends JpaRepository<DocumentAuditLog, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findTop50ByDocumentIdOrderByCreatedAtDesc».
     * Đầu vào gồm «documentId» (Long).
     * Trả về «List<DocumentAuditLog>».
     */
    List<DocumentAuditLog> findTop50ByDocumentIdOrderByCreatedAtDesc(Long documentId);
}
