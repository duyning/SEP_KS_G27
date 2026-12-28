/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho xác minh.
 * Phụ thuộc nội bộ gồm «HostPlanPurchaseService.java».
 * Điểm đọc đầu tiên gồm «VerificationAssignmentSchema», «upgradeVerificationAssignment», «add».
 * VerificationAssignmentSchema.java · F01341 · docs/modules/M04.md.
 */
package org.hlrcs.configuration;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import javax.sql.DataSource;
import java.sql.*;

/*
 * Cung cấp «VerificationAssignmentSchema» trong phạm vi xác minh.
 * Spring đọc cấu hình này khi dựng application context.
 */
/** Same additive startup compatibility mechanism as DocumentMetadataSchema. Never assign legacy rows. */
@Configuration
public class VerificationAssignmentSchema {
    /*
     * Thao tác chính đi qua «source.getConnection», «connection.getMetaData», «add».
     * Đầu vào gồm «source» (DataSource).
     * Trả về «ApplicationRunner».
     * Điểm dừng trong thân hàm gồm «(!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase(…)) → trả về sớm».
     */
    @Bean @Order(Ordered.HIGHEST_PRECEDENCE)
    ApplicationRunner upgradeVerificationAssignment(DataSource source) {
        return args -> {
            try (var connection = source.getConnection()) {
                if (!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase("MySQL")) return;
                add(connection, "assigned_staff_id", "INT NULL");
                add(connection, "assignment_version", "BIGINT NOT NULL DEFAULT 0");
                // The event entity/table and foreign keys are created by the existing Hibernate update mechanism.
            }
        };
    }
    /*
     * Thao tác chính đi qua «connection.getMetaData», «connection.getCatalog», «columns.next», «connection.createStatement», «statement.executeUpdate».
     * Đầu vào gồm «connection» (Connection), «column» (String), «definition» (String).
     * Điểm dừng trong thân hàm gồm «(columns.next()) → trả về sớm», «(error.getErrorCode() != 1060) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «VerificationAssignmentSchema.upgradeVerificationAssignment».
     */
    private void add(Connection connection, String column, String definition) throws SQLException {
        try (var columns = connection.getMetaData().getColumns(connection.getCatalog(), null, "property_registrations", column)) {if (columns.next()) return;}
        try (var statement = connection.createStatement()) {statement.executeUpdate("ALTER TABLE property_registrations ADD COLUMN " + column + " " + definition);}
        catch (SQLException error) {if(error.getErrorCode() != 1060) throw error;}
    }
}
