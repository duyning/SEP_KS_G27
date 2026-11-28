package org.hlrcs.payment.provider;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Phase 2 extension contract for fetching or receiving bank transactions from an external provider (e.g. SePay Bank Hub).
 */
public interface BankTransactionProvider {

    record ExternalTransaction(
            String externalTransactionId,
            String providerAccountId,
            BigDecimal amount,
            String currency,
            String transferContent,
            Instant occurredAt
    ) {}

    String providerCode();

    List<ExternalTransaction> fetchRecentTransactions(String providerAccountId, Instant since);
}
