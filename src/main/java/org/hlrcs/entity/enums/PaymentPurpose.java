/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Phân biệt mục đích thanh toán toàn hệ thống để tránh nhầm lẫn tiền quảng cáo với cọc/hóa đơn/gói chủ trọ.
 */
package org.hlrcs.entity.enums;

public enum PaymentPurpose {
    SUBSCRIPTION,
    ADVERTISEMENT,
    ROOM_DEPOSIT,
    INVOICE
}
