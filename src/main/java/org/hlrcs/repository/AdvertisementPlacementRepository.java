/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Repository truy vấn cấu hình vị trí hiển thị quảng cáo từ bảng «advertisement_placements».
 */
package org.hlrcs.repository;

import org.hlrcs.entity.AdvertisementPlacement;
import org.hlrcs.entity.enums.AdTargetType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdvertisementPlacementRepository extends JpaRepository<AdvertisementPlacement, Long> {
    Optional<AdvertisementPlacement> findByCode(String code);
    List<AdvertisementPlacement> findByTargetTypeOrderByPlacementIdAsc(AdTargetType targetType);
    List<AdvertisementPlacement> findAllByOrderByTargetTypeAscPlacementIdAsc();
}
