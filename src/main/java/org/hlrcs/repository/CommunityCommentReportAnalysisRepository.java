/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cộng đồng · bình luận · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «CommunityCommentReportAnalysis.java».
 * Điểm đọc đầu tiên gồm «CommunityCommentReportAnalysisRepository».
 * CommunityCommentReportAnalysisRepository.java · F01628 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.CommunityCommentReportAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

/* Cổng truy cập dữ liệu cộng đồng · bình luận · báo cáo qua Spring Data. */
public interface CommunityCommentReportAnalysisRepository extends JpaRepository<CommunityCommentReportAnalysis,Integer> { }
