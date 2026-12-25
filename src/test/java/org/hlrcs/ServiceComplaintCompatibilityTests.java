/*
 * Module Dịch vụ và xét duyệt · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ · khiếu nại qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «ServiceComplaint.java».
 * Điểm đọc đầu tiên gồm «ServiceComplaintCompatibilityTests», «legacyReportsRetainResolutionAndOutstandingRequests», «responseIsIndependentOfPendingStatusAndNeverActionableAfterResolution».
 * ServiceComplaintCompatibilityTests.java · F01935 · docs/modules/M12.md.
 */
package org.hlrcs;
import org.hlrcs.entity.ServiceComplaint;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
/* Kiểm thử các trường hợp của dịch vụ · khiếu nại. */
class ServiceComplaintCompatibilityTests {
    /* Thao tác chính đi qua «c.setStatus», «assertEquals», «c.workflowStatus», «c.awaitingResponse», «assertNull». T01092 đối chiếu qua assertEquals, assertNull, assertFalse. */
    @Test void legacyReportsRetainResolutionAndOutstandingRequests() {
        var c = new ServiceComplaint();
        for (String state : new String[]{"PENDING", "NEEDS_EXPLANATION", "EXPLAINED"}) {
            c.setStatus(state); assertEquals("PENDING", c.workflowStatus());
            assertEquals("NEEDS_EXPLANATION".equals(state), c.awaitingResponse()); assertNull(c.resolution());
        }
        c.setStatus("DISMISSED"); assertEquals("RESOLVED", c.workflowStatus()); assertEquals("DISMISS", c.resolution()); assertFalse(c.awaitingResponse());
        c.setStatus("REMOVED"); assertEquals("RESOLVED", c.workflowStatus()); assertEquals("REMOVE", c.resolution());
    }
    /* Thao tác chính đi qua «c.setStatus», «c.setResponseRequested», «assertTrue», «c.awaitingResponse», «assertFalse». T01093 đối chiếu qua assertTrue, assertFalse, assertEquals. */
    @Test void responseIsIndependentOfPendingStatusAndNeverActionableAfterResolution() {
        var c = new ServiceComplaint(); c.setStatus("PENDING"); c.setResponseRequested(true); assertTrue(c.awaitingResponse());
        c.setResponseRequested(false); assertFalse(c.awaitingResponse()); assertEquals("PENDING", c.workflowStatus());
        c.setStatus("RESOLVED"); c.setOutcome("DISMISS"); c.setResponseRequested(true); assertFalse(c.awaitingResponse()); assertEquals("DISMISS", c.resolution());
    }
}
