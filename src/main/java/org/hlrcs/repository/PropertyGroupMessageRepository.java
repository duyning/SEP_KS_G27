package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PropertyGroupMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PropertyGroupMessageRepository extends JpaRepository<PropertyGroupMessage, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PropertyGroupMessage> findByGroup_IdAndSenderIdAndClientMessageId(
            Long groupId, Integer senderId, String clientMessageId);

    Optional<PropertyGroupMessage> findFirstByGroup_IdOrderBySequenceNumberDesc(Long groupId);

    @Query("select m from PropertyGroupMessage m where m.group.id = :groupId and m.sequenceNumber < :before order by m.sequenceNumber desc")
    List<PropertyGroupMessage> history(@Param("groupId") Long groupId, @Param("before") long before, Pageable page);

    @Query("""
            select m from PropertyGroupMessage m
            where m.group.id = :groupId and lower(m.content) like :term escape '!'
            order by m.sequenceNumber desc
            """)
    List<PropertyGroupMessage> search(@Param("groupId") Long groupId, @Param("term") String term, Pageable page);

    List<PropertyGroupMessage> findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc(Long groupId);

    @Query("""
            select count(m) from PropertyGroupMessage m
            where m.group.id = :groupId
              and (m.senderId is null or m.senderId <> :viewer)
              and m.sequenceNumber > :after
            """)
    long unreadIn(@Param("groupId") Long groupId, @Param("viewer") Integer viewer, @Param("after") long after);
}
