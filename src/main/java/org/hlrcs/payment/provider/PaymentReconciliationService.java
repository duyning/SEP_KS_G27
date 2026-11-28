package org.hlrcs.payment.provider;

/**
 * Phase 2 extension contract for matching incoming bank transactions to issued invoices via immutable payment codes.
 */
public interface PaymentReconciliationService {

    record ReconciliationOutcome(boolean matched, Long invoiceId, String paymentCode, String status, String note) {}

    ReconciliationOutcome reconcile(BankTransactionProvider.ExternalTransaction transaction);
}
