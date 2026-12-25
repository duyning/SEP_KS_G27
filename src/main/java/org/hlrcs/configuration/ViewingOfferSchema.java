/*
 * Module Xem phòng và lịch hẹn · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho lịch xem phòng.
 * Phụ thuộc nội bộ gồm «HostPlanPurchaseService.java».
 * Điểm đọc đầu tiên gồm «ViewingOfferSchema», «upgradeViewingNotificationOccurrence».
 * ViewingOfferSchema.java · F01342 · docs/modules/M11.md.
 */
package org.hlrcs.configuration;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import javax.sql.DataSource;

/*
 * Cung cấp «ViewingOfferSchema» trong phạm vi lịch xem phòng.
 * Spring đọc cấu hình này khi dựng application context.
 */
/** Hibernate update creates the new index but does not remove the obsolete two-column unique index. */
@Configuration
public class ViewingOfferSchema {
    /*
     * Thao tác chính đi qua «source.getConnection», «connection.getMetaData», «connection.prepareStatement», «query.executeQuery», «rows.next».
     * Đầu vào gồm «source» (DataSource).
     * Trả về «ApplicationRunner».
     * Điểm dừng trong thân hàm gồm «(!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase(…)) → trả về sớm».
     */
    @Bean @Order(Ordered.HIGHEST_PRECEDENCE)
    ApplicationRunner upgradeViewingNotificationOccurrence(DataSource source) {
        return args -> {
            try (var connection = source.getConnection()) {
                if (!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase("MySQL")) return;
                boolean oldIndex = false, replacement = false;
                try (var query = connection.prepareStatement("SELECT INDEX_NAME FROM information_schema.statistics WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='viewing_notifications'");
                     var rows = query.executeQuery()) {
                    while (rows.next()) {
                        oldIndex |= rows.getString(1).equals("uk_viewing_notification_event");
                        replacement |= rows.getString(1).equals("uk_viewing_notification_occurrence");
                    }
                }
                if (oldIndex && replacement) try (var statement = connection.createStatement()) {
                    statement.executeUpdate("ALTER TABLE viewing_notifications DROP INDEX uk_viewing_notification_event");
                }
            }
        };
    }
}
