/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho bài đăng.
 * Phụ thuộc nội bộ gồm «HostPlanPurchaseService.java».
 * Điểm đọc đầu tiên gồm «PostStatusSchemaMigration», «run», «expandStatus».
 * PostStatusSchemaMigration.java · F01336 · docs/modules/M08.md.
 */
package org.hlrcs.configuration;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.SQLException;
import java.util.Locale;

/* Cung cấp «PostStatusSchemaMigration» trong phạm vi bài đăng. */
/** Upgrades older MySQL databases whose native ENUM lacks NEED_CHANGES. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
@Slf4j
public class PostStatusSchemaMigration implements CommandLineRunner {
    static final String STATUS_COLUMN = "SELECT DATA_TYPE, CHARACTER_MAXIMUM_LENGTH FROM information_schema.COLUMNS "
            + "WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='posts' AND COLUMN_NAME='status'";
    static final String EXPAND_STATUS = "ALTER TABLE posts MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING' "
            + "COMMENT 'PENDING, NEED_CHANGES, APPROVED, REJECTED, HIDDEN'";
    private final DataSource dataSource;

    /*
     * Thao tác chính đi qua «expandStatus».
     * Đầu vào gồm «args» (String[]).
     */
    @Override
    public void run(String... args) throws SQLException {
        expandStatus(dataSource, STATUS_COLUMN, EXPAND_STATUS);
    }

    /*
     * Thao tác chính đi qua «dataSource.getConnection», «connection.getMetaData», «product.contains», «connection.prepareStatement», «query.executeQuery».
     * Đầu vào gồm «dataSource» (DataSource), «columnQuery» (String), «alterColumn» (String).
     * Điểm dừng trong thân hàm gồm «(!product.contains(…) && !product.contains(…)) → trả về sớm», «(!result.next()) → trả về sớm».
     * Điểm gọi trong mã gồm «PostStatusSchemaMigration.run».
     */
    static void expandStatus(DataSource dataSource, String columnQuery, String alterColumn) throws SQLException {
        try (var connection = dataSource.getConnection()) {
            String product = connection.getMetaData().getDatabaseProductName().toLowerCase(Locale.ROOT);
            if (!product.contains("mysql") && !product.contains("mariadb")) return;
            boolean upgrade;
            try (var query = connection.prepareStatement(columnQuery); var result = query.executeQuery()) {
                if (!result.next()) return;
                String type = result.getString("DATA_TYPE");
                upgrade = "enum".equalsIgnoreCase(type) || (("varchar".equalsIgnoreCase(type) || "char".equalsIgnoreCase(type))
                        && result.getLong("CHARACTER_MAXIMUM_LENGTH") < 50);
            }
            if (upgrade) {
                try (var statement = connection.createStatement()) { statement.execute(alterColumn); }
                log.info("Expanded community status column: {}", alterColumn);
            }
        }
    }
}
