/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho phòng · loại trong tầng repository.
 * Phụ thuộc nội bộ gồm «RoomTypeImage.java».
 * Được tham chiếu từ «AccommodationService.java», «HostRoomTypeService.java», «PropertyPaymentSettingsService.java», «PublicPropertyService.java», «RoomDepositService.java», «HostDashboardTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTypeImageRepository», «GroupedMetadata», «getImageId», «getRoomTypeId», «getFileName», «metadataForTypes», «PublicImage».
 * RoomTypeImageRepository.java · F01689 · docs/modules/M05.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RoomTypeImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/* Cổng truy cập dữ liệu phòng · loại qua Spring Data. */
public interface RoomTypeImageRepository extends JpaRepository<RoomTypeImage,Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «GroupedMetadata» dùng chung. */
    interface GroupedMetadata { /* Đọc hoặc tra cứu «getImageId» trong phạm vi «GroupedMetadata». Trả về «Integer». */ Integer getImageId(); /* Đọc hoặc tra cứu «getRoomTypeId» trong phạm vi phòng · loại. Trả về «Integer». */ Integer getRoomTypeId(); /* Đọc hoặc tra cứu «getFileName» trong phạm vi «GroupedMetadata». Trả về «String». */ String getFileName(); }
    /*
     * Xử lý «metadataForTypes» trong phạm vi loại.
     * Đầu vào gồm «ids» (List<Integer> @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<GroupedMetadata>».
     * Điểm gọi trong mã gồm «HostRoomTypeService.getRoomTypes».
     */
    @org.springframework.data.jpa.repository.Query("select i.imageId as imageId, i.roomType.roomTypeId as roomTypeId, i.fileName as fileName from RoomTypeImage i where i.roomType.roomTypeId in :ids order by i.imageId")
    List<GroupedMetadata> metadataForTypes(@org.springframework.data.repository.query.Param("ids") List<Integer> ids);
    /* Định nghĩa giao diện mà các thành phần xử lý «PublicImage» dùng chung. */
    interface PublicImage { /* Đọc hoặc tra cứu «getImageId» trong phạm vi «PublicImage». Trả về «Integer». */ Integer getImageId(); /* Đọc hoặc tra cứu «getRoomTypeId» trong phạm vi phòng · loại. Trả về «Integer». */ Integer getRoomTypeId(); /* Đọc hoặc tra cứu «getContentType» trong phạm vi loại. Trả về «String». */ String getContentType(); /* Đọc hoặc tra cứu «getImageUrl» trong phạm vi «PublicImage». Trả về «String». */ String getImageUrl(); }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findPublicImageMetadata».
     * Đầu vào gồm «ids» (List<Integer> @org.springframework.data.repository.query.Param(…)).
     * Trả về «List<PublicImage>».
     * Điểm gọi trong mã gồm «AccommodationService.fullDetail», «AccommodationService.coverImages», «RoomDepositService.detail».
     */
    @org.springframework.data.jpa.repository.Query("select i.imageId as imageId, i.roomType.roomTypeId as roomTypeId, i.contentType as contentType, i.imageUrl as imageUrl " +
            "from RoomTypeImage i where i.roomType.roomTypeId in :ids order by i.imageId")
    List<PublicImage> findPublicImageMetadata(@org.springframework.data.repository.query.Param("ids") List<Integer> ids);
    /* Định nghĩa giao diện mà các thành phần xử lý «Metadata» dùng chung. H07319 được tham chiếu từ F.F. */
    interface Metadata { /* Đọc hoặc tra cứu «getImageId» trong phạm vi «Metadata». Trả về «Integer». */ Integer getImageId(); /* Đọc hoặc tra cứu «getFileName» trong phạm vi «Metadata». Trả về «String». Điểm gọi trong mã gồm «F.F». */ String getFileName(); }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByRoomType_RoomTypeIdOrderByImageIdAsc».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «List<Metadata>».
     * Điểm gọi trong mã gồm «HostRoomTypeService.summary», «HostRoomTypeService.save», «PublicPropertyService.list».
     */
    List<Metadata> findByRoomType_RoomTypeIdOrderByImageIdAsc(Integer id);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByRoomType_Property_PropertyIdOrderByImageIdAsc».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «java.util.Optional<RoomTypeImage>».
     * Điểm gọi trong mã gồm «PropertyPaymentSettingsService.resolveCoverImage».
     */
    java.util.Optional<RoomTypeImage> findFirstByRoomType_Property_PropertyIdOrderByImageIdAsc(Integer propertyId);
    /*
     * Gỡ hoặc kết thúc «deleteByRoomType_RoomTypeId» trong phạm vi phòng · loại.
     * Đầu vào gồm «id» · định danh (Integer).
     * Điểm gọi trong mã gồm «HostRoomTypeService.delete».
     */
    void deleteByRoomType_RoomTypeId(Integer id);
}
