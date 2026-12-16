package org.hlrcs.repository;

import org.hlrcs.entity.IncidentReportHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidentReportHistoryRepository extends JpaRepository<IncidentReportHistory, Long> {
    List<IncidentReportHistory> findByReport_IdOrderByCreatedAtAscIdAsc(Long reportId);
}
