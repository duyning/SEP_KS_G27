/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho «AutomaticAssignmentConfiguration».
 * Phụ thuộc nội bộ gồm «AutomaticVerificationAssignment.java».
 * Điểm đọc đầu tiên gồm «AutomaticAssignmentConfiguration», «run», «submitted», «retryWaiting».
 * AutomaticAssignmentConfiguration.java · F01327 · docs/modules/M04.md. Điểm kích hoạt ngoài HTTP gồm AutomaticAssignmentConfiguration.submitted, AutomaticAssignmentConfiguration.retryWaiting.
 */
package org.hlrcs.configuration;

import lombok.RequiredArgsConstructor;
import org.hlrcs.service.AutomaticVerificationAssignment;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.*;
import org.springframework.transaction.event.*;

/*
 * Cung cấp «AutomaticAssignmentConfiguration» trong phạm vi «AutomaticAssignmentConfiguration».
 * Spring đọc cấu hình này khi dựng application context.
 */
@Configuration @EnableScheduling @RequiredArgsConstructor
public class AutomaticAssignmentConfiguration implements ApplicationRunner {
    private final AutomaticVerificationAssignment assignment;
    /*
     * Thao tác chính đi qua «assignment.initialize».
     * Đầu vào gồm «args» (ApplicationArguments).
     */
    @Override public void run(ApplicationArguments args) { assignment.initialize(); }

    /*
     * Thao tác chính đi qua «assignment.tryAssign», «event.registrationId».
     * Đầu vào gồm «event» · sự kiện (AutomaticVerificationAssignment.Submitted).
     * Thực thi trong transaction do Spring quản lý.
     */
    @TransactionalEventListener(phase=TransactionPhase.AFTER_COMMIT)
    public void submitted(AutomaticVerificationAssignment.Submitted event) { assignment.tryAssign(event.registrationId()); }

    /*
     * Thao tác chính đi qua «assignment.retryWaiting».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     */
    @Scheduled(initialDelayString="${app.verification.auto-assignment.initial-delay-ms:30000}",
        fixedDelayString="${app.verification.auto-assignment.retry-delay-ms:60000}")
    public void retryWaiting() { assignment.retryWaiting(); }
}
