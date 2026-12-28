package org.hlrcs.repository;

import org.hlrcs.entity.RoomTypeImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RoomTypeImageRepository extends JpaRepository<RoomTypeImage,Integer> {
    interface GroupedMetadata { Integer getImageId(); Integer getRoomTypeId(); String getFileName(); }
    @org.springframework.data.jpa.repository.Query("select i.imageId as imageId, i.roomType.roomTypeId as roomTypeId, i.fileName as fileName from RoomTypeImage i where i.roomType.roomTypeId in :ids order by i.imageId")
    List<GroupedMetadata> metadataForTypes(@org.springframework.data.repository.query.Param("ids") List<Integer> ids);
    interface PublicImage { Integer getImageId(); Integer getRoomTypeId(); String getContentType(); String getImageUrl(); }
    // Trang tìm kiếm chỉ cần thông tin nhận diện ảnh để dựng URL, chưa cần đọc nội dung ảnh.
    @org.springframework.data.jpa.repository.Query("select i.imageId as imageId, i.roomType.roomTypeId as roomTypeId, i.contentType as contentType, i.imageUrl as imageUrl " +
            "from RoomTypeImage i where i.roomType.roomTypeId in :ids order by i.imageId")
    List<PublicImage> findPublicImageMetadata(@org.springframework.data.repository.query.Param("ids") List<Integer> ids);
    interface Metadata { Integer getImageId(); String getFileName(); }
    List<Metadata> findByRoomType_RoomTypeIdOrderByImageIdAsc(Integer id);
    java.util.Optional<RoomTypeImage> findFirstByRoomType_Property_PropertyIdOrderByImageIdAsc(Integer propertyId);
    void deleteByRoomType_RoomTypeId(Integer id);
}
