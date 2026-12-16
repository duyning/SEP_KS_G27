package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PropertyGroupChat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PropertyGroupChatRepository extends JpaRepository<PropertyGroupChat, Long> {
    Optional<PropertyGroupChat> findByPropertyId(Integer propertyId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from PropertyGroupChat g where g.id = :id")
    Optional<PropertyGroupChat> lock(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select g from PropertyGroupChat g where g.propertyId = :propertyId")
    Optional<PropertyGroupChat> lockByPropertyId(@Param("propertyId") Integer propertyId);

    List<PropertyGroupChat> findByOwnerIdOrderByUpdatedAtDescIdDesc(Integer ownerId);

    List<PropertyGroupChat> findByPropertyIdIn(Collection<Integer> propertyIds);
}
