package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.*;
import org.hlrcs.entity.enums.ReportTargetType;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

@Service @RequiredArgsConstructor
public class CommunityReportArchive {
    public record Deleting(org.hlrcs.dto.response.CommunityPostResponse post) {}
    private final ReportRepository reports;
    private final CommunityCommentReportRepository commentReports;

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
