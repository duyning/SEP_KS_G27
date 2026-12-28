package org.hlrcs.entity.enums;

// Lịch bắt đầu ở PENDING, sau đó có thể được duyệt, bị từ chối hoặc bị hủy bởi người thuê hay do hết hạn.
public enum BookingStatus {
    PENDING,
    APPROVED,
    REJECTED,
    CANCELLED
}
