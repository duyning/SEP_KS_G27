/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan loại.
 * Được tham chiếu từ «RoommatePostDetail.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoommateType».
 * RoommateType.java · F01602 · docs/modules/M05.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho loại trong các phép so sánh hoặc chuyển trạng thái. */
public enum RoommateType {
    /* HAS_ROOM — đã có phòng. */
    HAS_ROOM,
    /* NO_ROOM — đang tìm phòng. */
    NO_ROOM
}
