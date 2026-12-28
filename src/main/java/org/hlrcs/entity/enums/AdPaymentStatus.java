/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Trạng thái thanh toán của chiến dịch và đơn hàng quảng cáo qua SePay.
 */
package org.hlrcs.entity.enums;

public enum AdPaymentStatus {
    UNPAID,
    PENDING,
    PAID,
    FAILED,
    EXPIRED,
    PARTIALLY_PAID,
    OVERPAID,
    REFUND_REQUESTED,
    REFUNDED
}
