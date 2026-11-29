package org.hlrcs.repository;

import org.hlrcs.entity.ViewingSmsReminder;
import org.springframework.data.jpa.repository.*;
import jakarta.persistence.LockModeType;
import java.util.*;

public interface ViewingSmsReminderRepository extends JpaRepository<ViewingSmsReminder, Integer> {
    List<ViewingSmsReminder> findTop20ByStateOrderByBookingId(ViewingSmsReminder.State state);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ViewingSmsReminder r where r.bookingId = :id")
    Optional<ViewingSmsReminder> findLocked(Integer id);
}
