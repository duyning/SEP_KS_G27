/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho xác minh · cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «PropertyRegistration.java», «RealtimeOutbox.java».
 * Được tham chiếu từ «AutomaticVerificationAssignment.java», «DevelopmentVerificationAssignments.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VerificationRealtime», «changed».
 * VerificationRealtime.java · F01869 · docs/modules/M10.md.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.PropertyRegistration;
import org.springframework.stereotype.Component;
import java.util.*;

/* Cung cấp «VerificationRealtime» trong phạm vi xác minh · cập nhật thời gian thực. */
@Component @RequiredArgsConstructor
public class VerificationRealtime {
    private final RealtimeOutbox outbox;
    /*
     * Thao tác chính đi qua «scope.add», «row.getUser», «row.getAssignedStaff», «outbox.record», «row.getRegistrationId».
     * Đầu vào gồm «row» (PropertyRegistration), «previousStaff» (Integer).
     * Điểm gọi trong mã gồm «AutomaticVerificationAssignment.assign», «DevelopmentVerificationAssignments.apply».
     */
    public void changed(PropertyRegistration row,Integer previousStaff){
        var scope=new HashSet<String>();scope.add("admin");scope.add("user:"+row.getUser().getUserId());
        if(previousStaff!=null)scope.add("user:"+previousStaff);
        if(row.getAssignedStaff()!=null)scope.add("user:"+row.getAssignedStaff().getUserId());
        outbox.record("property.verification.updated",row.getRegistrationId(),scope);
    }
}
