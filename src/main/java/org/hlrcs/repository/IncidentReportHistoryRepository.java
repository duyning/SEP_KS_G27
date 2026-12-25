/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho sự cố · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «IncidentReportHistory.java».
 * Được tham chiếu từ «IncidentReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReportHistoryRepository», «findByReport_IdOrderByCreatedAtAscIdAsc».
 * IncidentReportHistoryRepository.java · F01648 · docs/modules/M13.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.IncidentReportHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/* Cổng truy cập dữ liệu sự cố · báo cáo qua Spring Data. */
public interface IncidentReportHistoryRepository extends JpaRepository<IncidentReportHistory, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByReport_IdOrderByCreatedAtAscIdAsc».
     * Đầu vào gồm «reportId» (Long).
     * Trả về «List<IncidentReportHistory>».
     * Điểm gọi trong mã gồm «IncidentReportService.buildDetail».
     */
    List<IncidentReportHistory> findByReport_IdOrderByCreatedAtAscIdAsc(Long reportId);
}
