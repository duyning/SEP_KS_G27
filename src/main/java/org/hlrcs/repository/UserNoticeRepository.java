package org.hlrcs.repository;
import org.hlrcs.entity.UserNotice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface UserNoticeRepository extends JpaRepository<UserNotice,Long> {
 @org.springframework.data.jpa.repository.Modifying @org.springframework.data.jpa.repository.Query("update UserNotice n set n.read=true where n.recipient.userId=:user and n.read=false")
 int markAllRead(@org.springframework.data.repository.query.Param("user") Integer user);
 List<UserNotice> findByRecipient_UserId(Integer userId);
 Optional<UserNotice> findByIdAndRecipient_UserId(Long id,Integer userId);
}
