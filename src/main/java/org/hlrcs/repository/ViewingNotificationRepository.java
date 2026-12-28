package org.hlrcs.repository;

import org.hlrcs.entity.ViewingNotification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ViewingNotificationRepository extends JpaRepository<ViewingNotification, Integer> {
    @org.springframework.data.jpa.repository.Modifying @org.springframework.data.jpa.repository.Query("update ViewingNotification n set n.read=true where n.recipient.userId=:user and n.read=false")
    int markAllRead(@org.springframework.data.repository.query.Param("user") Integer user);
    java.util.List<ViewingNotification> findAllByRecipient_UserId(Integer userId);
    Slice<ViewingNotification> findByRecipient_UserId(Integer userId, Pageable page);
    Slice<ViewingNotification> findByRecipient_UserIdAndReadFalse(Integer userId, Pageable page);
    long countByRecipient_UserIdAndReadFalse(Integer userId);
    // Đánh dấu đã đọc theo cả mã thông báo và người nhận để cập nhật đúng hộp thư.
    Optional<ViewingNotification> findByNotificationIdAndRecipient_UserId(Integer id, Integer userId);
}
