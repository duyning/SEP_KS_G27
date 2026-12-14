package org.hlrcs.repository;

import org.hlrcs.entity.PropertyBillingConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PropertyBillingConfigRepository extends JpaRepository<PropertyBillingConfig, Long> {
    boolean existsByOwnerIdAndAccountNumberIsNotNull(Integer ownerId);
    Optional<PropertyBillingConfig> findByPropertyId(Integer propertyId);
    Optional<PropertyBillingConfig> findByPropertyIdAndOwnerId(Integer propertyId, Integer ownerId);
}
