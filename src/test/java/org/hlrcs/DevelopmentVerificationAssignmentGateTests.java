/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của phát triển cục bộ · xác minh qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «DevelopmentVerificationAssignmentRunner.java», «DevelopmentVerificationAssignments.java».
 * Điểm đọc đầu tiên gồm «DevelopmentVerificationAssignmentGateTests», «provisioningIsAbsentFromNormalAndProductionContextsEvenWithDevProfileAlsoEnabled».
 * DevelopmentVerificationAssignmentGateTests.java · F01907 · docs/modules/M04.md.
 */
package org.hlrcs;

import org.hlrcs.configuration.DevelopmentVerificationAssignmentRunner;
import org.hlrcs.service.DevelopmentVerificationAssignments;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của phát triển cục bộ · xác minh. */
class DevelopmentVerificationAssignmentGateTests {
    /* Thao tác chính đi qua «context.getEnvironment», «context.register», «context.refresh», «assertTrue», «context.getBeansOfType». T00863 đối chiếu qua assertTrue. */
    @Test void provisioningIsAbsentFromNormalAndProductionContextsEvenWithDevProfileAlsoEnabled() {
        for(var profiles:new String[][]{{"mysql"},{"prod","assignment-dev"},{"production","test","assignment-dev"}}) {
            try(var context=new AnnotationConfigApplicationContext()) {
                context.getEnvironment().setActiveProfiles(profiles);
                context.register(DevelopmentVerificationAssignments.class,DevelopmentVerificationAssignmentRunner.class);
                context.refresh();
                assertTrue(context.getBeansOfType(DevelopmentVerificationAssignments.class).isEmpty());
                assertTrue(context.getBeansOfType(DevelopmentVerificationAssignmentRunner.class).isEmpty());
            }
        }
    }
}
