package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.HostRoomsResponse.RoomSummary;
import org.hlrcs.entity.RentalContract;
import org.hlrcs.entity.Room;
import org.hlrcs.repository.RentalContractRepository;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.*;

@Component
public class RoomMapping {
    private static final List<String> OPEN_CONTRACT_STATUSES = List.of("ACTIVE", "SCHEDULED");
    private final ObjectMapper json;
    private final RentalContractRepository contracts;
    @org.springframework.beans.factory.annotation.Autowired private org.hlrcs.repository.DepositLogRepository deposits;

    @org.springframework.beans.factory.annotation.Autowired
    public RoomMapping(ObjectMapper json, RentalContractRepository contracts) {
        this.json = json;
        this.contracts = contracts;
    }

    public RoomMapping(ObjectMapper json) {
        this(json, null);
    }

    public RoomSummary summary(Room room) {
        if (room.getRoomId() == null || contracts == null) {
            return buildSummary(room, List.of());
        }
        var open = contracts.summariesForRooms(room.getProperty().getOwner().getUserId(), List.of(room.getRoomId()));
        boolean paid=deposits!=null&&!deposits.paidReservationRooms(room.getProperty().getOwner().getUserId(),List.of(room.getRoomId())).isEmpty();
        return buildSummary(room, open,paid);
    }

    public List<RoomSummary> summaries(Integer ownerId, List<Room> roomList) {
        if (roomList == null || roomList.isEmpty()) return List.of();
        var ids = roomList.stream().map(Room::getRoomId).filter(Objects::nonNull).toList();
        Map<Integer, List<RentalContractRepository.RoomSummary>> byRoom = new HashMap<>();
        if (!ids.isEmpty() && contracts != null) {
            for (var c : contracts.summariesForRooms(ownerId, ids)) {
                byRoom.computeIfAbsent(c.getRoomId(), ignored -> new ArrayList<>()).add(c);
            }
        }
        var reserved=deposits==null||ids.isEmpty()?Set.<Integer>of():new HashSet<>(deposits.paidReservationRooms(ownerId,ids));
        return roomList.stream()
                .map(room -> buildSummary(room, byRoom.getOrDefault(room.getRoomId(), List.of()),reserved.contains(room.getRoomId())))
                .toList();
    }

    private RoomSummary buildSummary(Room room, List<RentalContractRepository.RoomSummary> openContracts) {
        return buildSummary(room,openContracts,false);
    }
    private RoomSummary buildSummary(Room room, List<RentalContractRepository.RoomSummary> openContracts,boolean depositPaid) {
        var type = room.getRoomType();
        List<String> amenities = List.of();
        var confirmed = room.getConfirmedAt() == null ? null : room.getConfirmedAt().atZone(java.time.ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
        var freshness = AvailabilityFreshness.status(confirmed);
        if (type.getAmenitiesJson() != null) {
            try {
                amenities = java.util.Arrays.asList(json.readValue(type.getAmenitiesJson(), String[].class));
            } catch (tools.jackson.core.JacksonException ignored) {
                /* Legacy type without structured amenities. */
            }
        }
        var activeContract = openContracts.stream()
                .filter(c -> "ACTIVE".equals(c.getStatus()))
                .max(Comparator.comparing(RentalContractRepository.RoomSummary::getId))
                .orElse(null);
        var scheduledContract = openContracts.stream()
                .filter(c -> "SCHEDULED".equals(c.getStatus()))
                .min(Comparator.comparing(RentalContractRepository.RoomSummary::getStartDate))
                .orElse(null);
        var effectiveContract = activeContract != null ? activeContract : scheduledContract;
        boolean hasActiveContract = activeContract != null;
        boolean missingContract = "OCCUPIED".equals(room.getStatus()) && !hasActiveContract;
        LocalDate scheduledStartDate = scheduledContract != null ? scheduledContract.getStartDate() : null;

        return new RoomSummary(
                room.getRoomId(),
                room.getProperty().getPropertyId(),
                type.getRoomTypeId(),
                type.getRoomType(),
                room.getRoomNumber(),
                room.getFloor(),
                room.getStatus(),
                room.getCustomPrice() == null ? type.getPrice() : room.getCustomPrice(),
                room.getCustomPrice(),
                type.getAreaSqm(),
                type.getCapacity(),
                type.getDeposit(),
                amenities,
                room.getConfirmedAt(),
                freshness,
                "STALE".equals(freshness),
                room.getLeaseStartDate(),
                room.getLeaseEndDate(),
                room.isPublicVisible(),
                hasActiveContract,
                effectiveContract == null ? null : effectiveContract.getId(),
                effectiveContract == null ? null : (effectiveContract.getSourceType() == null ? org.hlrcs.entity.enums.ContractSource.SYSTEM_CREATED : effectiveContract.getSourceType()).name(),
                missingContract,
                scheduledStartDate,depositPaid||"DEPOSITED".equals(room.getStatus())
        );
    }
}
