/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Ánh xạ «CommunityReportEvidence» tới bảng «community_report_evidence».
 * Được tham chiếu từ «CommunityReportEvidenceRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityReportEvidence».
 * CommunityReportEvidence.java · F01508 · docs/modules/M08.md. Bảng liên quan gồm community_report_evidence.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi cộng đồng · báo cáo được JPA ánh xạ tới bảng «community_report_evidence». */
@Entity
@Table(name = "community_report_evidence")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommunityReportEvidence {
    /* Định danh bản ghi trong bảng «community_report_evidence». */
    @Id
    private Integer reportId;

    /* Liên kết «Report» bằng cột «report_id». */
    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "report_id")
    private Report report;

    /* Lưu giá trị «fileName» trong cột «file_name». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 200)
    private String fileName;

    /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
    @Column(nullable = false, length = 40)
    private String contentType;

    /* Lưu giá trị «fileContent» trong cột «file_content». Cột được khai báo không nhận NULL. Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Lob
    @Column(nullable = false, columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
