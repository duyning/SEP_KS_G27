/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho thanh toán · đối soát · dịch vụ.
 * Điểm đọc đầu tiên gồm «PaymentReconciliationService», «ReconciliationOutcome», «reconcile».
 * PaymentReconciliationService.java · F01614 · docs/modules/M02.md.
 */
package org.hlrcs.payment.provider;

/* Định nghĩa giao diện mà các thành phần xử lý thanh toán · đối soát · dịch vụ dùng chung. */
/**
 * Phase 2 extension contract for matching incoming bank transactions to issued invoices via immutable payment codes.
 */
public interface PaymentReconciliationService {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý đối soát. */
    record ReconciliationOutcome(boolean matched, Long invoiceId, String paymentCode, String status, String note) {}

    /*
     * Xử lý «reconcile» trong phạm vi thanh toán · đối soát · dịch vụ.
     * Đầu vào gồm «transaction» (BankTransactionProvider.ExternalTransaction).
     * Trả về «ReconciliationOutcome».
     */
    ReconciliationOutcome reconcile(BankTransactionProvider.ExternalTransaction transaction);
}
