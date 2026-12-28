/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thanh toán · dịch vụ.
 * Phụ thuộc nội bộ gồm «PaymentAuditLog.java», «Service.java», «PaymentAuditLogRepository.java».
 * Được tham chiếu từ «BankAccountService.java», «BillingNotificationService.java», «InvoicePaymentService.java», «InvoicePaymentSettingsService.java», «InvoicePaymentSnapshotService.java», «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentAuditService», «AuditEntryView», «rentScheduleOverrides», «record», «recentForLandlord».
 * PaymentAuditService.java · F01801 · docs/modules/M02.md. Bảng liên quan gồm payment_audit_logs.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.PaymentAuditLog;
import org.hlrcs.repository.PaymentAuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Set;

/* Cung cấp «PaymentAuditService» trong phạm vi thanh toán · dịch vụ. */
@Service
@RequiredArgsConstructor
public class PaymentAuditService {
    private static final Logger log = LoggerFactory.getLogger(PaymentAuditService.class);

    private final PaymentAuditLogRepository auditLogs;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «AuditEntryView». */
    public record AuditEntryView(Long id, String action, String entityType, String entityId,
                                 String summary, Integer actorUserId, Instant createdAt) {}

    /*
     * Thao tác chính đi qua «tenancyIds.isEmpty», «auditLogs.findRentScheduleOverrides», «tenancyIds.stream».
     * Đầu vào gồm «landlordId» (Integer), «tenancyIds» (Collection<Long>).
     * Trả về «Set<String>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(tenancyIds.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomBillingService.ledger», «RoomBillingService.schedule».
     * H08270 · payment_audit_logs.
     */
    @Transactional(readOnly = true)
    public Set<String> rentScheduleOverrides(Integer landlordId, Collection<Long> tenancyIds) {
        if (tenancyIds.isEmpty()) return Set.of();
        return Set.copyOf(auditLogs.findRentScheduleOverrides(landlordId,
                tenancyIds.stream().map(String::valueOf).toList()));
    }

    /*
     * Thao tác chính đi qua «safeMaskedSummary.trim», «cleanSummary.length», «cleanSummary.substring», «entry.setLandlordId», «entry.setActorUserId».
     * Đầu vào gồm «landlordId» (Integer), «actorUserId» (Integer), «action» (String), «entityType» (String), «entityId» (String), «safeMaskedSummary» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.setDefaultAccount».
     * H08271 · payment_audit_logs.
     */
    @Transactional(propagation = Propagation.REQUIRED)
    public void record(Integer landlordId, Integer actorUserId, String action,
                       String entityType, String entityId, String safeMaskedSummary) {
        String cleanSummary = safeMaskedSummary == null ? action : safeMaskedSummary.trim();
        if (cleanSummary.length() > 500) {
            cleanSummary = cleanSummary.substring(0, 500);
        }
        var entry = new PaymentAuditLog();
        entry.setLandlordId(landlordId);
        entry.setActorUserId(actorUserId != null ? actorUserId : landlordId);
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setSummary(cleanSummary);
        entry.setCreatedAt(Instant.now());
        auditLogs.save(entry);
        // Log only masked summary — never raw bank account numbers
        log.info("payment_audit landlordId={} actorId={} action={} entity={}:{} summary={}",
                landlordId, actorUserId, action, entityType, entityId, cleanSummary);
    }

    /*
     * Thao tác chính đi qua «auditLogs.findTop100ByLandlordIdOrderByCreatedAtDescIdDesc», «e.getId», «e.getAction», «e.getEntityType», «e.getEntityId».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «List<AuditEntryView>».
     * Thực thi trong transaction chỉ đọc.
     * H08272 · payment_audit_logs.
     */
    @Transactional(readOnly = true)
    public List<AuditEntryView> recentForLandlord(Integer landlordId) {
        return auditLogs.findTop100ByLandlordIdOrderByCreatedAtDescIdDesc(landlordId).stream()
                .map(e -> new AuditEntryView(e.getId(), e.getAction(), e.getEntityType(),
                        e.getEntityId(), e.getSummary(), e.getActorUserId(), e.getCreatedAt()))
                .toList();
    }
}
