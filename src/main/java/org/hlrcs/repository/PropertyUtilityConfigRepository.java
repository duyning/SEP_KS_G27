package org.hlrcs.repository;

import org.hlrcs.entity.PropertyUtilityConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PropertyUtilityConfigRepository extends JpaRepository<PropertyUtilityConfig, Long> {
    List<PropertyUtilityConfig> findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc(Integer propertyId, Integer ownerId);
    Optional<PropertyUtilityConfig> findByPropertyIdAndOwnerIdAndEffectiveFrom(Integer propertyId, Integer ownerId, LocalDate effectiveFrom);
    Optional<PropertyUtilityConfig> findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc(
            Integer propertyId, Integer ownerId, LocalDate billingMonth);
}
