/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Vòng đời trạng thái của chiến dịch quảng cáo (có kiểm soát state transition chặt chẽ tại Service).
 */
package org.hlrcs.entity.enums;

public enum AdCampaignStatus {
    DRAFT,
    PENDING_REVIEW,
    REJECTED,
    PENDING_PAYMENT,
    ACTIVE,
    PAUSED,
    EXPIRED,
    CANCELLED,
    SUSPENDED
}
