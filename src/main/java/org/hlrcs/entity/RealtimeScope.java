/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Ánh xạ «RealtimeScope» tới bảng «realtime_scopes».
 * Được tham chiếu từ «RealtimeScopeRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeScope».
 * RealtimeScope.java · F01551 · docs/modules/M10.md. Bảng liên quan gồm realtime_scopes.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.*;

/* Biểu diễn bản ghi cập nhật thời gian thực được JPA ánh xạ tới bảng «realtime_scopes». */
/** Locked until commit: sequence order is commit order within this scope. */
@Entity @Table(name="realtime_scopes") @Getter @Setter @NoArgsConstructor
public class RealtimeScope {
    /* Định danh bản ghi trong bảng «realtime_scopes». */
    @Id @Column(length=80) private String scopeKey;
    /* Lưu giá trị «lastSequence» trong cột «last_sequence». Cột được khai báo không nhận NULL. */
    @Column(nullable=false) private long lastSequence;
}
