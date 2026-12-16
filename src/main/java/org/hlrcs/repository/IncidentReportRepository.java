package org.hlrcs.repository;

import org.hlrcs.entity.IncidentReport;
import org.hlrcs.entity.IncidentReport.Category;
import org.hlrcs.entity.IncidentReport.Priority;
import org.hlrcs.entity.IncidentReport.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface IncidentReportRepository extends JpaRepository<IncidentReport, Long> {

    Optional<IncidentReport> findByReportCode(String reportCode);

    List<IncidentReport> findByReporterIdOrderByCreatedAtDescIdDesc(Integer reporterId);

    List<IncidentReport> findByPropertyIdOrderByCreatedAtDescIdDesc(Integer propertyId);

    List<IncidentReport> findByPropertyIdAndVisibilityOrderByCreatedAtDescIdDesc(
            Integer propertyId, IncidentReport.Visibility visibility);

    long countByLandlordId(Integer landlordId);

    long countByLandlordIdAndStatus(Integer landlordId, Status status);

    long countByLandlordIdAndStatusIn(Integer landlordId, Collection<Status> statuses);

    @Query("""
            select r from IncidentReport r
            where r.landlordId = :landlordId
              and (:propertyId is null or r.propertyId = :propertyId)
              and (:status is null or r.status = :status)
              and (:category is null or r.category = :category)
              and (:priority is null or r.priority = :priority)
              and (:q is null or :q = '' or lower(r.title) like :q escape '!'
                   or lower(r.reportCode) like :q escape '!'
                   or lower(r.roomNumber) like :q escape '!')
            order by r.createdAt desc, r.id desc
            """)
    Page<IncidentReport> searchForLandlord(
            @Param("landlordId") Integer landlordId,
            @Param("propertyId") Integer propertyId,
            @Param("status") Status status,
            @Param("category") Category category,
            @Param("priority") Priority priority,
            @Param("q") String q,
            Pageable pageable);
}
