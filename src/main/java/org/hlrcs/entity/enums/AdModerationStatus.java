/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Trạng thái kiểm duyệt nội dung quảng cáo do Staff hoặc chính sách hệ thống quyết định.
 */
package org.hlrcs.entity.enums;

public enum AdModerationStatus {
    NOT_REQUIRED,
    PENDING,
    APPROVED,
    REJECTED,
    SUSPENDED
}
