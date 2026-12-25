/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho nhà trọ · điện nước trong tầng repository.
 * Phụ thuộc nội bộ gồm «PropertyUtilityConfig.java».
 * Được tham chiếu từ «PropertyUtilityConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyUtilityConfigRepository», «findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc», «findByPropertyIdAndOwnerIdAndEffectiveFrom», «findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc».
 * PropertyUtilityConfigRepository.java · F01672 · docs/modules/M01.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PropertyUtilityConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu nhà trọ · điện nước qua Spring Data. */
public interface PropertyUtilityConfigRepository extends JpaRepository<PropertyUtilityConfig, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<PropertyUtilityConfig>».
     * Điểm gọi trong mã gồm «PropertyUtilityConfigService.saveConfig», «PropertyUtilityConfigService.buildView».
     */
    List<PropertyUtilityConfig> findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc(Integer propertyId, Integer ownerId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPropertyIdAndOwnerIdAndEffectiveFrom».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer), «effectiveFrom» (LocalDate).
     * Trả về «Optional<PropertyUtilityConfig>».
     * Điểm gọi trong mã gồm «PropertyUtilityConfigService.saveConfig».
     */
    Optional<PropertyUtilityConfig> findByPropertyIdAndOwnerIdAndEffectiveFrom(Integer propertyId, Integer ownerId, LocalDate effectiveFrom);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer), «billingMonth» (LocalDate).
     * Trả về «Optional<PropertyUtilityConfig>».
     */
    Optional<PropertyUtilityConfig> findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc(
            Integer propertyId, Integer ownerId, LocalDate billingMonth);
}
