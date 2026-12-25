/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho báo cáo.
 * Phụ thuộc nội bộ gồm «HostPlanPurchaseService.java».
 * Điểm đọc đầu tiên gồm «ReportStatusSchemaMigration», «run».
 * ReportStatusSchemaMigration.java · F01338 · docs/modules/M04.md.
 */
package org.hlrcs.configuration;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.SQLException;

/* Cung cấp «ReportStatusSchemaMigration» trong phạm vi báo cáo. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class ReportStatusSchemaMigration implements CommandLineRunner {
    private final DataSource dataSource;

    /*
     * Thao tác chính đi qua «PostStatusSchemaMigration.expandStatus», «PostStatusSchemaMigration.STATUS_COLUMN.replace».
     * Đầu vào gồm «args» (String[]).
     */
    @Override
    public void run(String... args) throws SQLException {
        PostStatusSchemaMigration.expandStatus(dataSource,
                PostStatusSchemaMigration.STATUS_COLUMN.replace("TABLE_NAME='posts'", "TABLE_NAME='reports'"),
                "ALTER TABLE reports MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING' "
                        + "COMMENT 'PENDING, OPEN, RESOLVED, DISMISSED'");
    }
}
