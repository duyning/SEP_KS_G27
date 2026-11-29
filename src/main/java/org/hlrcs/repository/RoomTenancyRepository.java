package org.hlrcs.repository;

import org.hlrcs.entity.RoomTenancy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RoomTenancyRepository extends JpaRepository<RoomTenancy, Long> {
    Optional<RoomTenancy> findByActiveRoomIdAndOwnerId(Integer roomId, Integer ownerId);
    boolean existsByRoomIdAndOwnerIdAndClosedDateGreaterThan(Integer roomId, Integer ownerId, java.time.LocalDate start);
    List<RoomTenancy> findByRoomIdAndOwnerIdOrderByIdDesc(Integer roomId, Integer ownerId);
    @EntityGraph(attributePaths = "occupants")
    List<RoomTenancy> findByOwnerIdAndRoomIdIn(Integer ownerId, Collection<Integer> roomIds);

    @EntityGraph(attributePaths = "occupants")
    Optional<RoomTenancy> findWithOccupantsById(Long id);

    @EntityGraph(attributePaths = "occupants")
    List<RoomTenancy> findWithOccupantsByIdIn(Collection<Long> ids);

    @org.springframework.data.jpa.repository.Query("select distinct t from RoomTenancy t join t.occupants o where o.primaryTenant = true and o.phone in :phones")
    List<RoomTenancy> findByPrimaryTenantPhoneIn(@org.springframework.data.repository.query.Param("phones") Collection<String> phones);
}
