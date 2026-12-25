/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Điểm đọc đầu tiên gồm «RoomStatusRequest».
 * RoomStatusRequest.java · F01465 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
public record RoomStatusRequest(
        /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
        @NotNull @Positive Integer propertyId,
        /* Trường «roomIds» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(min=1,max=200) List<@NotNull @Positive Integer> roomIds,
        /* Trường «status» · trạng thái có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="VACANT|OCCUPIED") String status,
        LocalDate leaseStartDate,
        LocalDate leaseEndDate,
        /* Trường «contracts» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max=200) List<@jakarta.validation.Valid @NotNull RentalContractRequest> contracts) {
    /*
     * Khởi tạo «RoomStatusRequest» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomIds» (List<Integer>), «status» · trạng thái (String), «leaseStartDate» (LocalDate), «leaseEndDate» (LocalDate).
     * Thao tác chính đi qua «this».
     */
    public RoomStatusRequest(Integer propertyId,List<Integer> roomIds,String status,LocalDate leaseStartDate,LocalDate leaseEndDate){this(propertyId,roomIds,status,leaseStartDate,leaseEndDate,null);}
}
