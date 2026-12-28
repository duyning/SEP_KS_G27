package org.hlrcs.repository;

import org.hlrcs.entity.RoomUtilityMeterBaseline;
import org.hlrcs.entity.RoomUtilityMeterBaseline.UtilityType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface RoomUtilityMeterBaselineRepository extends JpaRepository<RoomUtilityMeterBaseline, Long> {
    List<RoomUtilityMeterBaseline> findByOwnerIdAndRoomIdInOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Collection<Integer> roomIds);

    List<RoomUtilityMeterBaseline> findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Collection<Integer> roomIds, UtilityType utilityType);

    List<RoomUtilityMeterBaseline> findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Integer roomId, UtilityType utilityType);

    List<RoomUtilityMeterBaseline> findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Integer propertyId, UtilityType utilityType);
}
