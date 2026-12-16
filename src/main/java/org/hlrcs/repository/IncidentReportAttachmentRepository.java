package org.hlrcs.repository;

import org.hlrcs.entity.IncidentReportAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface IncidentReportAttachmentRepository extends JpaRepository<IncidentReportAttachment, Long> {

    interface Metadata {
        Long getId();
        IncidentReportAttachment.Stage getStage();
        String getFileName();
        String getContentType();
        long getByteSize();
        Integer getUploadedByUserId();
    }

    @Query("""
            select a.id as id, a.stage as stage, a.fileName as fileName,
                   a.contentType as contentType, a.byteSize as byteSize,
                   a.uploadedByUserId as uploadedByUserId
            from IncidentReportAttachment a
            where a.report.id = :reportId
            order by a.id asc
            """)
    List<Metadata> metadata(@Param("reportId") Long reportId);
}
