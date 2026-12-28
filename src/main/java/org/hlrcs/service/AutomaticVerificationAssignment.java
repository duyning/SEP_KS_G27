/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho xác minh.
 * Phụ thuộc nội bộ gồm «Service.java», «PropertyAssignmentEventRepository.java», «PropertyRegistrationRepository.java», «UserRepository.java», «VerificationAssignmentQueueRepository.java», «PropertyVerificationAccess.java», «VerificationRealtime.java».
 * Được tham chiếu từ «AutomaticAssignmentConfiguration.java», «AutomaticVerificationAssignmentTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AutomaticVerificationAssignment», «Submitted», «initialize», «assign», «tryAssign», «retryWaiting».
 * AutomaticVerificationAssignment.java · F01727 · docs/modules/M04.md. Bảng liên quan gồm verification_assignment_queue, property_registrations, users, property_assignment_events.
 */
package org.hlrcs.service;

import lombok.extern.slf4j.Slf4j;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «AutomaticVerificationAssignment» trong phạm vi xác minh. */
@Service @Slf4j
public class AutomaticVerificationAssignment {
    @org.springframework.beans.factory.annotation.Autowired private VerificationRealtime realtime;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Submitted». */
    public record Submitted(Integer registrationId) {}
    private final VerificationAssignmentQueueRepository queue;
    private final PropertyRegistrationRepository registrations;
    private final PropertyAssignmentEventRepository events;
    private final UserRepository users;
    private final PropertyVerificationAccess policy;
    private final jakarta.persistence.EntityManager em;
    private final TransactionTemplate transaction;
    private final boolean enabled;

    /*
     * Khởi tạo «AutomaticVerificationAssignment» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «queue» (VerificationAssignmentQueueRepository), «registrations» (PropertyRegistrationRepository), «events» (PropertyAssignmentEventRepository), «users» (UserRepository), «policy» (PropertyVerificationAccess), «em» (jakarta.persistence.EntityManager), «manager» (PlatformTransactionManager), «enabled» · cờ kích hoạt (boolean @Value(…)).
     * Thao tác chính đi qua «transaction.setPropagationBehavior», «transaction.setIsolationLevel», «transaction.setTimeout».
     */
    public AutomaticVerificationAssignment(VerificationAssignmentQueueRepository queue,
            PropertyRegistrationRepository registrations, PropertyAssignmentEventRepository events,
            UserRepository users, PropertyVerificationAccess policy, jakarta.persistence.EntityManager em,
            PlatformTransactionManager manager,
            @Value("${app.verification.auto-assignment.enabled:false}") boolean enabled) {
        this.queue=queue; this.registrations=registrations; this.events=events;
        this.users=users; this.policy=policy; this.em=em; this.enabled=enabled;
        transaction=new TransactionTemplate(manager);
        transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        transaction.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
        transaction.setTimeout(20);
    }

    /*
     * Thao tác chính đi qua «transaction.executeWithoutResult», «queue.existsById», «queue.saveAndFlush».
     * Điểm dừng trong thân hàm gồm «(!enabled) → trả về sớm», «(!queue.existsById(1)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AutomaticAssignmentConfiguration.run».
     * H07539 · verification_assignment_queue.
     */
    public void initialize() {
        if (!enabled) return;
        try {
            transaction.executeWithoutResult(status -> {
                if (!queue.existsById(1)) queue.saveAndFlush(new VerificationAssignmentQueue(1));
            });
        } catch (org.springframework.dao.DataIntegrityViolationException concurrentStartup) {
            if (!queue.existsById(1)) throw concurrentStartup;
        }
    }

    /*
     * Thao tác chính đi qua «Boolean.TRUE.equals», «transaction.execute», «queue.lockQueue», «registrations.findForReview», «em.refresh».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(!enabled) → trả về sớm», «(row == null) → trả về sớm», «(row.getAssignedStaff() != null || row.getStatus() != RegistrationStatus.PENDING) → trả về sớm».
     * Điểm gọi trong mã gồm «AutomaticVerificationAssignment.tryAssign», «AutomaticVerificationAssignmentTests.leastWorkloadIncludesSupplementButExcludesCompletedAndWritesAuditOnce», «AutomaticVerificationAssignmentTests.equalWorkloadPrioritizesStaffWhoHasNeverBeenAssigned».
     */
    /** Separate transaction: assignment failure must not undo a submitted application. */
    public boolean assign(Integer id) {
        if (!enabled) return false;
        return Boolean.TRUE.equals(transaction.execute(status -> {
            queue.lockQueue().orElseThrow(() -> new IllegalStateException("Assignment queue not initialized"));
            var row=registrations.findForReview(id).orElse(null);
            if (row==null) return false;
            em.refresh(row, jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
            // Never replace an existing assignee, including supplement/resubmission flows.
            if (row.getAssignedStaff()!=null || row.getStatus()!=RegistrationStatus.PENDING) return false;
            var candidates=new ArrayList<>(users.findByRoleAndStatusOrderByUserIdAsc(UserRole.STAFF,UserStatus.ACTIVE));
            var loads=new HashMap<Integer,Long>();
            var lastAssigned=new HashMap<Integer,LocalDateTime>();
            for (var staff:candidates) {
                loads.put(staff.getUserId(), registrations.countByAssignedStaff_UserIdAndStatus(staff.getUserId(),RegistrationStatus.PENDING)
                    + registrations.countByAssignedStaff_UserIdAndStatus(staff.getUserId(),RegistrationStatus.NEEDS_SUPPLEMENT));
                lastAssigned.put(staff.getUserId(),events.lastAssignedAt(staff.getUserId()));
            }
            candidates.sort(Comparator.<User>comparingLong(s -> loads.get(s.getUserId()))
                .thenComparing(s -> lastAssigned.get(s.getUserId()),Comparator.nullsFirst(Comparator.naturalOrder()))
                .thenComparing(User::getUserId));
            for (var candidate:candidates) {
                if (policy.conflict(row,candidate.getUserId())) continue;
                var staff=users.findForRegistrationUpdate(candidate.getUserId()).orElse(null);
                if(staff==null) continue;
                em.refresh(staff,jakarta.persistence.LockModeType.PESSIMISTIC_WRITE);
                if(staff.getRole()!=UserRole.STAFF || staff.getStatus()!=UserStatus.ACTIVE || policy.conflict(row,staff.getUserId())) continue;
                row.setAssignedStaff(staff);
                row.setAssignmentVersion(row.getAssignmentVersion()+1);
                registrations.saveAndFlush(row);
                if(realtime!=null)realtime.changed(row,null);
                events.saveAndFlush(PropertyAssignmentEvent.builder().registration(row)
                    .assignmentVersion(row.getAssignmentVersion()).newStaffId(staff.getUserId())
                    .actor("SYSTEM:auto-assignment").action("ASSIGNED").build());
                return true;
            }
            return false;
        }));
    }

    /*
     * Thao tác chính đi qua «assign», «failure.getClass».
     * Đầu vào gồm «id» · định danh (Integer).
     * Điểm gọi trong mã gồm «AutomaticAssignmentConfiguration.submitted», «AutomaticVerificationAssignment.retryWaiting».
     */
    public void tryAssign(Integer id) {
        try { assign(id); }
        catch (RuntimeException failure) {
            // Do not log documents, personal details, or full SQL in submission responses.
            log.warn("Automatic assignment deferred for registration {} ({})",id,failure.getClass().getSimpleName());
        }
    }

    /*
     * Thao tác chính đi qua «registrations.findWaitingAssignmentIds», «org.springframework.data.domain.PageRequest.of», «batch.isEmpty», «tryAssign», «batch.get».
     * Điểm dừng trong thân hàm gồm «(!enabled) → trả về sớm», «(batch.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «AutomaticAssignmentConfiguration.retryWaiting», «AutomaticVerificationAssignmentTests.noEligibleStaffStaysWaitingAndRetryPicksUpWhenStaffBecomesAvailable».
     * H07542 · property_registrations.
     */
    public void retryWaiting() {
        if (!enabled) return;
        int afterId=0;
        while (true) {
            var batch=registrations.findWaitingAssignmentIds(afterId,org.springframework.data.domain.PageRequest.of(0,100));
            if (batch.isEmpty()) return;
            for (var id:batch) tryAssign(id);
            afterId=batch.get(batch.size()-1);
        }
    }
}
