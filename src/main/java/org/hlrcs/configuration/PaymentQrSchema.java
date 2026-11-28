package org.hlrcs.configuration;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.StringJoiner;

/** Aligns legacy MySQL columns with the optional bank fields for uploaded QR payments. */
@Configuration
public class PaymentQrSchema {
    private static final List<String> TABLES = List.of("bank_accounts", "invoice_payment_snapshots");
    private static final Map<String, Integer> OPTIONAL_FIELDS = Map.of(
            "bank_bin", 10,
            "bank_name", 200,
            "account_number", 32,
            "account_holder", 150
    );

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    ApplicationRunner upgradePaymentQrSchema(DataSource dataSource) {
        return args -> {
            try (var connection = dataSource.getConnection()) {
                upgradeExistingMysqlSchema(connection);
            }
        };
    }

    static void upgradeExistingMysqlSchema(Connection connection) throws SQLException {
        if (!"MySQL".equalsIgnoreCase(connection.getMetaData().getDatabaseProductName())) return;

        try (var columns = connection.prepareStatement("""
                SELECT COLUMN_NAME
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND IS_NULLABLE = 'NO'
                ORDER BY ORDINAL_POSITION
                """)) {
            for (String table : TABLES) {
                var changes = new StringJoiner(", ");
                columns.setString(1, table);
                try (var rows = columns.executeQuery()) {
                    while (rows.next()) {
                        String name = rows.getString(1);
                        Integer length = OPTIONAL_FIELDS.get(name);
                        if (length != null) {
                            changes.add("MODIFY COLUMN " + name + " VARCHAR(" + length + ") NULL");
                        }
                    }
                }
                if (changes.length() > 0) {
                    try (var statement = connection.createStatement()) {
                        statement.executeUpdate("ALTER TABLE " + table + " " + changes);
                    }
                }
            }
        }
    }
}
