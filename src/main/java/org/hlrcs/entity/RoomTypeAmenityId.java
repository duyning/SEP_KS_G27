/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo dữ liệu và trạng thái liên quan phòng · loại.
 * Phụ thuộc nội bộ gồm «RoomSheetSyncService.java».
 * Được tham chiếu từ «RoomTypeAmenityRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeAmenityId», «equals», «hashCode».
 * RoomTypeAmenityId.java · F01567 · docs/modules/M05.md.
 */
package org.hlrcs.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;
import java.util.Objects;

/* Cung cấp «RoomTypeAmenityId» trong phạm vi phòng · loại. */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomTypeAmenityId implements Serializable {

    @Column(name = "room_type_id")
    private Integer roomTypeId;

    @Column(name = "amenity_id")
    private Integer amenityId;

    /*
     * Thao tác chính đi qua «getClass», «o.getClass».
     * Đầu vào gồm «o» (Object).
     * Trả về «boolean» với các giá trị trực tiếp như «true», «false».
     * Điểm dừng trong thân hàm gồm «(this == o) → trả về sớm», «(o == null || getClass() != o.getClass()) → trả về sớm».
     */
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        RoomTypeAmenityId that = (RoomTypeAmenityId) o;
        return Objects.equals(roomTypeId, that.roomTypeId) &&
               Objects.equals(amenityId, that.amenityId);
    }

    /*
     * Kiểm tra điều kiện «hashCode» trong phạm vi phòng · loại.
     * Trả về «int».
     */
    @Override
    public int hashCode() {
        return Objects.hash(roomTypeId, amenityId);
    }
}
