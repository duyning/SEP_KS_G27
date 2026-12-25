/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityReportEvidence.java».
 * Điểm đọc đầu tiên gồm «CommunityReportEvidenceRepository».
 * CommunityReportEvidenceRepository.java · F01633 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.CommunityReportEvidence;
import org.springframework.data.jpa.repository.JpaRepository;

/* Cổng truy cập dữ liệu cộng đồng · báo cáo qua Spring Data. */
public interface CommunityReportEvidenceRepository extends JpaRepository<CommunityReportEvidence, Integer> {}
