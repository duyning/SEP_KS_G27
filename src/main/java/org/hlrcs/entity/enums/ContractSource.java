/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan hợp đồng.
 * Được tham chiếu từ «RentalContract.java», «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractSource».
 * ContractSource.java · F01595 · docs/modules/M03.md.
 */
package org.hlrcs.entity.enums;

/* Tập giá trị được dùng cho hợp đồng trong các phép so sánh hoặc chuyển trạng thái. */
public enum ContractSource {
    /* SYSTEM_CREATED — lập trên hệ thống. */
    SYSTEM_CREATED,
    /* EXTERNAL_UPLOADED — tải lên hợp đồng có sẵn. */
    EXTERNAL_UPLOADED
}
