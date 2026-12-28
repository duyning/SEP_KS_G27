/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Điểm đọc đầu tiên gồm «RoomStatusRequest».
 * RoomStatusRequest.java · F01465 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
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
        @Size(max=200) List<@jakarta.validation.Valid @NotNull RentalContractRequest> contracts,
        @Size(max=200) List<@jakarta.validation.Valid @NotNull Handover> handovers) {
    public record Handover(
            @NotNull @Positive Integer roomId,
            @NotNull @PositiveOrZero @Digits(integer=9,fraction=3) BigDecimal finalElectricityReading,
            @PositiveOrZero @Digits(integer=9,fraction=3) BigDecimal finalWaterReading,
            @PositiveOrZero @Digits(integer=9,fraction=3) BigDecimal previousElectricityReading,
            @PositiveOrZero @Digits(integer=9,fraction=3) BigDecimal previousWaterReading) {
        public Handover(Integer roomId,BigDecimal electricity,BigDecimal water) {
            this(roomId,electricity,water,null,null);
        }
    }

    public RoomStatusRequest(Integer propertyId,List<Integer> roomIds,String status,LocalDate leaseStartDate,LocalDate leaseEndDate,List<RentalContractRequest> contracts){
        this(propertyId,roomIds,status,leaseStartDate,leaseEndDate,contracts,null);
    }
    public RoomStatusRequest(Integer propertyId,List<Integer> roomIds,String status,LocalDate leaseStartDate,LocalDate leaseEndDate){this(propertyId,roomIds,status,leaseStartDate,leaseEndDate,null);}
}
