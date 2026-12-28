/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · báo cáo.
 * Phụ thuộc nội bộ gồm «Service.java», «ReportTargetType.java», «CommunityCommentReportRepository.java», «ReportRepository.java».
 * Điểm đọc đầu tiên gồm «CommunityReportArchive», «Deleting», «preserve».
 * CommunityReportArchive.java · F01750 · docs/modules/M08.md. Bảng liên quan gồm reports, community_comment_reports. Điểm kích hoạt ngoài HTTP gồm CommunityReportArchive.preserve.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.*;
import org.hlrcs.entity.enums.ReportTargetType;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

/* Cung cấp «CommunityReportArchive» trong phạm vi cộng đồng · báo cáo. */
@Service @RequiredArgsConstructor
public class CommunityReportArchive {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Deleting». */
    public record Deleting(org.hlrcs.dto.response.CommunityPostResponse post) {}
    private final ReportRepository reports;
    private final CommunityCommentReportRepository commentReports;

    /*
     * Thao tác chính đi qua «CommunityReportSnapshot.capture», «event.post», «reports.lockForTarget», «report.getPostSnapshot», «report.setPostSnapshot».
     * Đầu vào gồm «event» · sự kiện (Deleting).
     * Thực thi trong transaction do Spring quản lý.
     * H07836 · reports, community_comment_reports.
     */
    @EventListener @Transactional(propagation = Propagation.MANDATORY)
    public void preserve(Deleting event) {
        String snapshot = CommunityReportSnapshot.capture(event.post());
        for (var report : reports.lockForTarget(ReportTargetType.POST, event.post().id()))
            if (report.getPostSnapshot() == null) report.setPostSnapshot(snapshot);
        for (var report : commentReports.findByPostId(event.post().id())) {
            if (report.getPostSnapshot() == null) report.setPostSnapshot(snapshot);
        }
    }
}
