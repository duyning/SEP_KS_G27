/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository truy vấn nhật ký kiểm toán quảng cáo từ bảng «advertisement_audit_logs».
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdvertisementAuditLogRepository extends JpaRepository<AdvertisementAuditLog, Long> {
    List<AdvertisementAuditLog> findByCampaignIdOrderByCreatedAtDesc(Long campaignId);
    List<AdvertisementAuditLog> findTop100ByOrderByCreatedAtDesc();
}
