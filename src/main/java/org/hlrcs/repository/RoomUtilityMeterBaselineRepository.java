/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · điện nước trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomUtilityMeterBaseline.java».
 * Được tham chiếu từ «UtilityModuleService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomUtilityMeterBaselineRepository», «findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc», «findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc», «findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc».
 * RoomUtilityMeterBaselineRepository.java · F01692 · docs/modules/M01.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomUtilityMeterBaseline;
import org.hlrcs.entity.RoomUtilityMeterBaseline.UtilityType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

/* Cổng truy cập dữ liệu phòng · điện nước qua Spring Data. */
public interface RoomUtilityMeterBaselineRepository extends JpaRepository<RoomUtilityMeterBaseline, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomIds» (Collection<Integer>), «utilityType» (UtilityType).
     * Trả về «List<RoomUtilityMeterBaseline>».
     * Điểm gọi trong mã gồm «UtilityModuleService.loadScope».
     */
    List<RoomUtilityMeterBaseline> findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Collection<Integer> roomIds, UtilityType utilityType);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «roomId» · phòng cần xử lý (Integer), «utilityType» (UtilityType).
     * Trả về «List<RoomUtilityMeterBaseline>».
     * Điểm gọi trong mã gồm «UtilityModuleService.history».
     */
    List<RoomUtilityMeterBaseline> findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Integer roomId, UtilityType utilityType);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer), «propertyId» · nhà trọ (Integer), «utilityType» (UtilityType).
     * Trả về «List<RoomUtilityMeterBaseline>».
     * Điểm gọi trong mã gồm «UtilityModuleService.history».
     */
    List<RoomUtilityMeterBaseline> findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc(
            Integer ownerId, Integer propertyId, UtilityType utilityType);
}
