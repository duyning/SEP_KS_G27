package org.hlrcs.repository;

import org.hlrcs.entity.PropertyPaymentSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PropertyPaymentSettingRepository extends JpaRepository<PropertyPaymentSetting, Long> {
    Optional<PropertyPaymentSetting> findByPropertyId(Integer propertyId);
    Optional<PropertyPaymentSetting> findByPropertyIdAndLandlordId(Integer propertyId, Integer landlordId);
    List<PropertyPaymentSetting> findByLandlordId(Integer landlordId);
    List<PropertyPaymentSetting> findByLandlordIdAndBankAccountId(Integer landlordId, Long bankAccountId);
    List<PropertyPaymentSetting> findByPropertyIdInAndLandlordId(Collection<Integer> propertyIds, Integer landlordId);
    long countByLandlordIdAndBankAccountIdAndUseDefaultAccountFalse(Integer landlordId, Long bankAccountId);
}
