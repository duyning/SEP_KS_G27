/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho cập nhật thời gian thực trong tầng repository.
 * Phụ thuộc nội bộ gồm «RealtimeScope.java».
 * Điểm đọc đầu tiên gồm «RealtimeScopeRepository», «ensure», «locked».
 * RealtimeScopeRepository.java · F01675 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RealtimeScope;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

/* Cổng truy cập dữ liệu cập nhật thời gian thực qua Spring Data. */
public interface RealtimeScopeRepository extends JpaRepository<RealtimeScope,String> {
    /*
     * Kiểm tra điều kiện «ensure» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «scope» (String @Param(…)).
     * Truy vấn khai báo riêng ràng buộc «scope».
     */
    @Modifying @Query(value="insert into realtime_scopes (scope_key,last_sequence) values (:scope,0) on duplicate key update scope_key=scope_key",nativeQuery=true)
    void ensure(@Param("scope") String scope);
    /*
     * Xử lý «locked» trong phạm vi cập nhật thời gian thực.
     * Đầu vào gồm «scope» (String @Param(…)).
     * Trả về «Optional<RealtimeScope>».
     * Truy vấn khai báo riêng ràng buộc «scope».
     * Đọc với khóa theo @Lock. Xem nơi mở transaction trước khi dùng lại truy vấn.
     */
    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from RealtimeScope s where s.scopeKey=:scope")
    Optional<RealtimeScope> locked(@Param("scope") String scope);
}
