/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · loại trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomType.java», «CommunityReportService.java».
 * Được tham chiếu từ «AccommodationService.java», «HostPropertyService.java», «HostRoomTypeService.java», «HostRoomsService.java», «PropertyUtilityConfigService.java», «PublicPropertyService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeRepository», «findManagedTypes», «findByProperty_PropertyId», «findAll», «findByProperty_Owner_UserId», «existsByProperty_PropertyIdAndRoomTypeIgnoreCase», «existsByProperty_PropertyIdAndRoomTypeIgnoreCaseAndRoomTypeIdNot».
 * RoomTypeRepository.java · F01690 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/* Cổng truy cập dữ liệu phòng · loại qua Spring Data. */
public interface RoomTypeRepository extends JpaRepository<RoomType, Integer>, JpaSpecificationExecutor<RoomType> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findManagedTypes».
     * Đầu vào gồm «owner» (Integer @org.springframework.data.repository.query.Param(…)), «property» (Integer @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<RoomType>».
     * Điểm gọi trong mã gồm «HostRoomTypeService.getRoomTypes».
     */
    @EntityGraph(attributePaths={"property"})
    @org.springframework.data.jpa.repository.Query("select t from RoomType t where t.property.owner.userId=:owner and (:property is null or t.property.propertyId=:property) order by t.roomTypeId")
    List<RoomType> findManagedTypes(@org.springframework.data.repository.query.Param("owner") Integer owner,@org.springframework.data.repository.query.Param("property") Integer property);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProperty_PropertyId».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «List<RoomType>».
     * Điểm gọi trong mã gồm «HostRoomsService.layout», «PropertyUtilityConfigService.buildLegacyHint», «PublicPropertyService.list».
     */
    List<RoomType> findByProperty_PropertyId(Integer propertyId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findAll».
     * Đầu vào gồm «specification» (Specification<RoomType>), «pageable» (Pageable).
     * Trả về «Page<RoomType>».
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.recommendationMatches», «AccommodationService.fullDetail».
     */
    @Override
    @EntityGraph(attributePaths = {"property", "property.registration"})
    Page<RoomType> findAll(Specification<RoomType> specification, Pageable pageable);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByProperty_Owner_UserId».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<RoomType>».
     * Điểm gọi trong mã gồm «HostPropertyService.getProperties», «HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner», «HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData».
     */
    List<RoomType> findByProperty_Owner_UserId(Integer ownerId);
    /*
     * Xử lý «existsByProperty_PropertyIdAndRoomTypeIgnoreCase» trong phạm vi nhà trọ · phòng · loại.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomType» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostRoomTypeService.save».
     */
    boolean existsByProperty_PropertyIdAndRoomTypeIgnoreCase(Integer propertyId, String roomType);
    /*
     * Xử lý «existsByProperty_PropertyIdAndRoomTypeIgnoreCaseAndRoomTypeIdNot» trong phạm vi nhà trọ · phòng · loại.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomType» (String), «id» · định danh (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostRoomTypeService.save».
     */
    boolean existsByProperty_PropertyIdAndRoomTypeIgnoreCaseAndRoomTypeIdNot(Integer propertyId, String roomType, Integer id);
}
