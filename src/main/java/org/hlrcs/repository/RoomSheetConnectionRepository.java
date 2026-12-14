package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.RoomSheetConnection;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface RoomSheetConnectionRepository extends JpaRepository<RoomSheetConnection, Integer> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from RoomSheetConnection c where c.propertyId = :propertyId")
    Optional<RoomSheetConnection> lock(Integer propertyId);

    @Query("select c.propertyId from RoomSheetConnection c where c.nextSyncAt <= :now order by c.nextSyncAt")
    List<Integer> due(Instant now, Pageable limit);

    @Modifying
    @Query("update RoomSheetConnection c set c.nextSyncAt = :now where c.channelId = :channelId and c.channelToken = :token "
            + "and c.resourceId = :resourceId and c.channelExpiresAt > :now and c.nextSyncAt > :now")
    int wake(String channelId, String token, String resourceId, Instant now);

    @Modifying(clearAutomatically=true)
    @Query("update RoomSheetConnection c set c.nextSyncAt=case when c.nextSyncAt>:now then :now else c.nextSyncAt end,c.lastMessageNumber=:message where c.channelId=:channelId and c.channelToken=:token and c.resourceId=:resourceId and c.channelExpiresAt>:now and c.nextSyncAt is not null and (c.lastMessageNumber is null or c.lastMessageNumber<:message)")
    int wakeNumbered(String channelId,String token,String resourceId,java.math.BigInteger message,Instant now);

    @Modifying
    @Query("update RoomSheetConnection c set c.nextSyncAt = :retry, c.error = :error where c.propertyId = :id and c.nextSyncAt <= :now")
    int defer(Integer id, Instant now, Instant retry, String error);
}
