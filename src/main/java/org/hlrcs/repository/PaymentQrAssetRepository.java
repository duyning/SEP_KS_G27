package org.hlrcs.repository;

import org.hlrcs.entity.PaymentQrAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentQrAssetRepository extends JpaRepository<PaymentQrAsset, String> {
    Optional<PaymentQrAsset> findByIdAndLandlordId(String id, Integer landlordId);
}
