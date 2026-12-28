package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record RoomStatusRequest(
        @NotNull @Positive Integer propertyId,
        @NotNull @Size(min=1,max=200) List<@NotNull @Positive Integer> roomIds,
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
