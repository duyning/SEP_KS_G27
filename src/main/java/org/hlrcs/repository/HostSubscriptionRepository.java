package org.hlrcs.repository;
import org.hlrcs.entity.HostSubscription;
import java.util.*;
public interface HostSubscriptionRepository extends org.springframework.data.jpa.repository.JpaRepository<HostSubscription,Long>{
 List<HostSubscription> findByHostIdAndRevokedAtIsNull(Integer host);
 boolean existsByHostIdAndStartsAtLessThanEqual(Integer host, java.time.Instant now);
 List<HostSubscription> findTop500ByOrderByIdDesc();
 @org.springframework.data.jpa.repository.Query("select s from HostSubscription s where s.hostId=:host and s.revokedAt is null and s.startsAt<=:now and (s.expiresAt is null or s.expiresAt>:now) and (s.supersededAt is null or s.supersededAt>:now) order by s.startsAt desc,s.id desc")
 List<HostSubscription> effective(Integer host,java.time.Instant now,org.springframework.data.domain.Pageable page);
 Optional<HostSubscription> findByActiveHostId(Integer hostId);
 List<HostSubscription> findTop50ByHostIdOrderByIdDesc(Integer hostId);
}
