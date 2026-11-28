package org.hlrcs.repository;

import org.hlrcs.entity.InvoicePaymentSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InvoicePaymentSettingRepository extends JpaRepository<InvoicePaymentSetting, Long> {
    Optional<InvoicePaymentSetting> findByLandlordId(Integer landlordId);
}
