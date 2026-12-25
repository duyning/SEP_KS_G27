/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho sự cố · báo cáo trong tầng repository.
 * Phụ thuộc nội bộ gồm «IncidentReport.java», «CommunityReportService.java», «VietmapLocationService.java».
 * Được tham chiếu từ «IncidentMessagingContextResolver.java», «IncidentReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «IncidentReportRepository», «findByReportCode», «findByReporterIdOrderByCreatedAtDescIdDesc», «findByPropertyIdOrderByCreatedAtDescIdDesc», «findByPropertyIdAndVisibilityOrderByCreatedAtDescIdDesc», «countByLandlordId», «countByLandlordIdAndStatus».
 * IncidentReportRepository.java · F01649 · docs/modules/M13.md.
 */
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

/* Cổng truy cập dữ liệu sự cố · báo cáo qua Spring Data. */
public interface IncidentReportRepository extends JpaRepository<IncidentReport, Long> {

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByReportCode».
     * Đầu vào gồm «reportCode» (String).
     * Trả về «Optional<IncidentReport>».
     */
    Optional<IncidentReport> findByReportCode(String reportCode);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByReporterIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «reporterId» (Integer).
     * Trả về «List<IncidentReport>».
     * Điểm gọi trong mã gồm «IncidentReportService.listMyTenantReports», «IncidentReportService.listForDirectConversation».
     */
    List<IncidentReport> findByReporterIdOrderByCreatedAtDescIdDesc(Integer reporterId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «List<IncidentReport>».
     * Điểm gọi trong mã gồm «IncidentReportService.listForGroup».
     */
    List<IncidentReport> findByPropertyIdOrderByCreatedAtDescIdDesc(Integer propertyId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndVisibilityOrderByCreatedAtDescIdDesc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «visibility» (IncidentReport.Visibility).
     * Trả về «List<IncidentReport>».
     */
    List<IncidentReport> findByPropertyIdAndVisibilityOrderByCreatedAtDescIdDesc(
            Integer propertyId, IncidentReport.Visibility visibility);

    /*
     * Xử lý «countByLandlordId» trong phạm vi chủ trọ.
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «IncidentReportService.getLandlordDashboard».
     */
    long countByLandlordId(Integer landlordId);

    /*
     * Xử lý «countByLandlordIdAndStatus» trong phạm vi chủ trọ.
     * Đầu vào gồm «landlordId» (Integer), «status» · trạng thái (Status).
     * Trả về «long».
     * Điểm gọi trong mã gồm «IncidentReportService.getLandlordDashboard», «IncidentReportService.countPendingForLandlord».
     */
    long countByLandlordIdAndStatus(Integer landlordId, Status status);

    /*
     * Xử lý «countByLandlordIdAndStatusIn» trong phạm vi chủ trọ.
     * Đầu vào gồm «landlordId» (Integer), «statuses» (Collection<Status>).
     * Trả về «long».
     * Điểm gọi trong mã gồm «IncidentReportService.getLandlordDashboard».
     */
    long countByLandlordIdAndStatusIn(Integer landlordId, Collection<Status> statuses);

    /*
     * Đọc hoặc tra cứu «searchForLandlord» trong phạm vi tìm kiếm · chủ trọ.
     * Đầu vào gồm «landlordId» (Integer @Param(…)), «propertyId» · nhà trọ (Integer @Param(…)), «status» · trạng thái (Status @Param(…)), «category» (Category @Param(…)), «priority» (Priority @Param(…)), «q» (String @Param(…)), «pageable» (Pageable).
     * Trả về «Page<IncidentReport>».
     * Truy vấn khai báo riêng ràng buộc «landlordId», «propertyId», «status», «category», «priority», «q» với thứ tự do truy vấn xác định.
     * Điểm gọi trong mã gồm «IncidentReportService.getLandlordDashboard».
     */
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
