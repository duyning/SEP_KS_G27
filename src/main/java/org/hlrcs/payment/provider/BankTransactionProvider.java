/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho ngân hàng.
 * Điểm đọc đầu tiên gồm «BankTransactionProvider», «ExternalTransaction», «providerCode», «fetchRecentTransactions».
 * BankTransactionProvider.java · F01612 · docs/modules/M02.md.
 */
package org.hlrcs.payment.provider;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/* Định nghĩa giao diện mà các thành phần xử lý ngân hàng dùng chung. */
/**
 * Phase 2 extension contract for fetching or receiving bank transactions from an external provider (e.g. SePay Bank Hub).
 */
public interface BankTransactionProvider {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExternalTransaction». */
    record ExternalTransaction(
            String externalTransactionId,
            String providerAccountId,
            BigDecimal amount,
            String currency,
            String transferContent,
            Instant occurredAt
    ) {}

    /*
     * Xử lý «providerCode» trong phạm vi ngân hàng.
     * Trả về «String».
     */
    String providerCode();

    /*
     * Đọc hoặc tra cứu «fetchRecentTransactions» trong phạm vi ngân hàng.
     * Đầu vào gồm «providerAccountId» (String), «since» (Instant).
     * Trả về «List<ExternalTransaction>».
     */
    List<ExternalTransaction> fetchRecentTransactions(String providerAccountId, Instant since);
}
