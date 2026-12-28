/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository truy vấn gói quảng cáo từ bảng «advertisement_packages».
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementPackage;
import org.hlrcs.entity.enums.AdTargetType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdvertisementPackageRepository extends JpaRepository<AdvertisementPackage, Long> {
    Optional<AdvertisementPackage> findByCode(String code);
    List<AdvertisementPackage> findByTargetTypeAndActiveTrueOrderByDisplayOrderAscDurationDaysAsc(AdTargetType targetType);
    List<AdvertisementPackage> findByActiveTrueOrderByTargetTypeAscDisplayOrderAscDurationDaysAsc();
    List<AdvertisementPackage> findAllByOrderByTargetTypeAscDisplayOrderAscDurationDaysAsc();
}
