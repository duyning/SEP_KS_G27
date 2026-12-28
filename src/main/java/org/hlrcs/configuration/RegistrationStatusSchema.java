/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho đăng ký.
 * Phụ thuộc nội bộ gồm «HostPlanPurchaseService.java».
 * Điểm đọc đầu tiên gồm «RegistrationStatusSchema», «upgradeRegistrationStatus».
 * RegistrationStatusSchema.java · F01337 · docs/modules/M04.md.
 */
package org.hlrcs.configuration;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import javax.sql.DataSource;

/*
 * Cung cấp «RegistrationStatusSchema» trong phạm vi đăng ký.
 * Spring đọc cấu hình này khi dựng application context.
 */
/** Older installations used an ENUM without NEEDS_SUPPLEMENT. Preserve all rows. */
@Configuration
public class RegistrationStatusSchema {
    /*
     * Thao tác chính đi qua «source.getConnection», «connection.getMetaData», «connection.prepareStatement», «query.executeQuery», «column.next».
     * Đầu vào gồm «source» (DataSource).
     * Trả về «ApplicationRunner».
     * Điểm dừng trong thân hàm gồm «(!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase(…)) → trả về sớm», «(!column.next()) → trả về sớm», «(!….equalsIgnoreCase(type) && !(….equalsIgnoreCase(type) && column.getLong(2) < 50)) → trả về sớm».
     */
    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    ApplicationRunner upgradeRegistrationStatus(DataSource source) {
        return args -> {
            try (var connection=source.getConnection()) {
                if (!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase("MySQL")) return;
                try (var query=connection.prepareStatement("SELECT DATA_TYPE, CHARACTER_MAXIMUM_LENGTH FROM information_schema.columns WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='property_registrations' AND COLUMN_NAME='status'");
                     var column=query.executeQuery()) {
                    if (!column.next()) return;
                    String type=column.getString(1);
                    if (!"enum".equalsIgnoreCase(type) && !("varchar".equalsIgnoreCase(type) && column.getLong(2)<50)) return;
                }
                try (var statement=connection.createStatement()) {
                    statement.executeUpdate("ALTER TABLE property_registrations MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING'");
                }
            }
        };
    }
}
