package org.hlrcs.repository;

import org.hlrcs.entity.RoomBillNotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomBillNotificationLogRepository extends JpaRepository<RoomBillNotificationLog, Long> {
    List<RoomBillNotificationLog> findByBillIdOrderBySentAtDescIdDesc(Long billId);
    Optional<RoomBillNotificationLog> findByBillIdAndChannelAndRequestKey(
            Long billId, RoomBillNotificationLog.Channel channel, String requestKey);
}
