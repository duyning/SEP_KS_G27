package org.hlrcs.repository;

import org.hlrcs.entity.UserPushToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserPushTokenRepository extends JpaRepository<UserPushToken, Long> {
    List<UserPushToken> findByUserIdAndActiveTrue(Integer userId);
    Optional<UserPushToken> findByToken(String token);
    void deleteByUserIdAndToken(Integer userId, String token);
}
