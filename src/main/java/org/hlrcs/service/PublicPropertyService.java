/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ · dịch vụ.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java», «Service.java», «RegistrationStatus.java», «ResourceNotFoundException.java», «PropertyDocumentRepository.java», «PropertyRepository.java», «RoomRepository.java».
 * Được tham chiếu từ «PublicPropertyController.java», «CommunityImageService.java», «CommunityVideoService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PublicPropertyService», «Type», «Listing», «Image», «submission», «published», «amenities».
 * PublicPropertyService.java · F01821 · docs/modules/M05.md. Bảng liên quan gồm rooms, properties, property_documents, room_types.
 */
package org.hlrcs.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.util.*;

/* Cung cấp «PublicPropertyService» trong phạm vi nhà trọ · dịch vụ. */
/** Only approved, published listings. Identity documents and owner account data stay private. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly=true)
public class PublicPropertyService {
    // Campus center from OpenStreetMap way 800878327 (FPT University, Hòa Lạc).
    private static final double FPT_LATITUDE = 21.01354;
    private static final double FPT_LONGITUDE = 105.52522;

    private final PropertyRepository properties;
    private final PropertyDocumentRepository documents;
    private final RoomTypeRepository types;
    private final RoomRepository rooms;
    private final RoomTypeImageRepository images;
    private final ObjectMapper json;
    private final AdvertisementDeliveryService advertisementDelivery;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý loại. */
    public record Type(Integer roomTypeId,String name,BigDecimal price,Float area,Integer capacity,
                       BigDecimal electricityPrice,BigDecimal waterPrice,
                       org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod waterCalculationMethod,
                       List<String> amenities,int totalRooms,int vacantRooms,
                       java.time.Instant availabilityConfirmedAt,String availabilityConfirmationStatus,boolean availabilityStale) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Listing». */
    public record Listing(Integer propertyId,String name,String address,String commune,String propertyType,
                          String description,List<String> photos,List<String> amenities,
                          List<String> rules,List<Type> roomTypes,BigDecimal minPrice,int totalRooms,int vacantRooms,
                          Double distanceToFptMeters,
                          boolean sponsored,
                          @JsonProperty("isSponsored") boolean isSponsored,
                          Long adCampaignId,
                          String adLabel,
                          PropertyAdTierPolicy.PropertyAdView advertisement) {
        public Listing(Integer propertyId,String name,String address,String commune,String propertyType,
                       String description,List<String> photos,List<String> amenities,
                       List<String> rules,List<Type> roomTypes,BigDecimal minPrice,int totalRooms,int vacantRooms,
                       Double distanceToFptMeters) {
            this(propertyId, name, address, commune, propertyType, description, photos, amenities, rules,
                    roomTypes, minPrice, totalRooms, vacantRooms, distanceToFptMeters, false, false, null, null, null);
        }
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Image». */
    public record Image(byte[] bytes,String contentType) {}

    /*
     * Thao tác chính đi qua «property.getRegistration», «json.readValue».
     * Đầu vào gồm «property» (Property).
     * Trả về «PropertyRegistrationRequest» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(property.getRegistration() == null || property.getRegistration().getRegistrationDetails() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «PublicPropertyService.published», «PublicPropertyService.list».
     */
    private PropertyRegistrationRequest submission(Property property) {
        if(property.getRegistration()==null||property.getRegistration().getRegistrationDetails()==null)return null;
        try{return json.readValue(property.getRegistration().getRegistrationDetails(),PropertyRegistrationRequest.class);}
        catch(Exception ignored){return null;}
    }
    /*
     * Thao tác chính đi qua «property.getStatus», «property.isReverificationRequired», «property.getRegistration», «submission», «Boolean.TRUE.equals».
     * Đầu vào gồm «property» (Property).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «PublicPropertyService.photo», «PublicPropertyService.roomImage».
     * H08479 · rooms.
     */
    private boolean published(Property property) {
        if(!"ACTIVE".equals(property.getStatus())||property.isReverificationRequired()
                ||property.getRegistration()==null||property.getRegistration().getStatus()!=RegistrationStatus.APPROVED)return false;
        var form=submission(property);
        return form!=null&&Boolean.TRUE.equals(form.termsAccepted())&&rooms.existsByProperty_PropertyIdAndPublicVisibleTrue(property.getPropertyId());
    }
    /*
     * Thao tác chính đi qua «type.getAmenitiesJson», «Arrays.asList», «json.readValue».
     * Đầu vào gồm «type» · loại (RoomType).
     * Trả về «List<String>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(type.getAmenitiesJson() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «PublicPropertyService.list».
     */
    private List<String> amenities(RoomType type) {
        if(type.getAmenitiesJson()==null)return List.of();
        try{return Arrays.asList(json.readValue(type.getAmenitiesJson(),String[].class));}
        catch(Exception ignored){return List.of();}
    }
    /*
     * Thao tác chính đi qua «properties.findByStatusOrderByPropertyIdDesc», «submission», «documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc», «property.getRegistration», «file.getDocumentType».
     * Trả về «List<Listing>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(actual.isEmpty()) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «PublicPropertyController.list».
     * H08481 · properties, property_documents, room_types.
     */
    public List<Listing> list() {
        // Lấy tất cả chiến dịch quảng cáo Nhà trọ đang hiệu lực tại vị trí Trang chủ (startAt <= serverNow < endAt)
        var activeAds = advertisementDelivery != null
                ? advertisementDelivery.activePropertyCampaigns("HOME_PROPERTY")
                : List.<AdvertisementCampaign>of();
        var bestAdByProperty = PropertyAdTierPolicy.selectBestCampaignByProperty(activeAds);
        long rotationBucket = ServiceAdTierPolicy.currentRotationBucket(java.time.Instant.now());

        // Sắp xếp toàn bộ nhà trọ công khai theo priority quảng cáo giảm dần + luân phiên công bằng 30 phút
        var publishedProperties = properties.findByStatusOrderByPropertyIdDesc("ACTIVE").stream()
                .filter(this::published)
                .sorted(PropertyAdTierPolicy.buildHomePropertyComparator(
                        rotationBucket,
                        p -> {
                            var m = bestAdByProperty.get(p.getPropertyId());
                            return m != null ? m.priority() : 0;
                        },
                        Property::getPropertyId
                ))
                .toList();

        // Chỉ tối đa 1 nhà trọ Cao cấp đầu tiên (sau luân phiên 30 phút) được chọn làm Banner lớn
        Integer heroPropertyId = null;
        if (!publishedProperties.isEmpty()) {
            var firstProp = publishedProperties.get(0);
            var firstMatch = bestAdByProperty.get(firstProp.getPropertyId());
            if (firstMatch != null && firstMatch.isPremium()) {
                heroPropertyId = firstProp.getPropertyId();
            }
        }
        final Integer resolvedHeroId = heroPropertyId;

        return publishedProperties.stream().map(property -> {
            var form = submission(property);
            var matchedAd = bestAdByProperty.get(property.getPropertyId());
            Integer sponsoredRoomTypeId = matchedAd != null ? matchedAd.targetRoomTypeId() : null;

            var propertyPhotos = new LinkedHashSet<String>();
            documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(property.getRegistration().getRegistrationId()).stream()
                    .filter(file -> Objects.toString(file.getDocumentType(), "").matches("PHOTO_\\d+"))
                    .forEach(file -> propertyPhotos.add("/api/public/properties/photos/" + file.getDocumentId()));

            var values = new ArrayList<Type>();
            var prices = new ArrayList<BigDecimal>();
            var sponsoredTypePhotos = new LinkedHashSet<String>();
            var otherRoomPhotos = new LinkedHashSet<String>();
            for (var type : types.findByProperty_PropertyId(property.getPropertyId())) {
                var actual = rooms.findByRoomType_RoomTypeIdOrderByRoomNumberAsc(type.getRoomTypeId()).stream().filter(Room::isPublicVisible).toList();
                if (actual.isEmpty()) continue;
                int vacant = (int) actual.stream().filter(room -> "VACANT".equals(room.getStatus())).count();
                var freshness = AvailabilityFreshness.status(type.getAvailabilityConfirmedAt());
                values.add(new Type(type.getRoomTypeId(), type.getRoomType(), type.getPrice(), type.getAreaSqm(), type.getCapacity(), type.getElectricityPrice(), type.getWaterPrice(), type.getWaterCalculationMethod(), amenities(type), actual.size(), vacant, type.getAvailabilityConfirmedAt(), freshness, "STALE".equals(freshness)));
                actual.stream().filter(room -> "VACANT".equals(room.getStatus())).map(room -> room.getCustomPrice() != null ? room.getCustomPrice() : type.getPrice()).filter(Objects::nonNull).forEach(prices::add);
                boolean isTargetedRoom = sponsoredRoomTypeId != null && sponsoredRoomTypeId.equals(type.getRoomTypeId());
                images.findByRoomType_RoomTypeIdOrderByImageIdAsc(type.getRoomTypeId()).forEach(image -> {
                    String imgUrl = "/api/public/properties/room-images/" + image.getImageId();
                    if (isTargetedRoom) sponsoredTypePhotos.add(imgUrl);
                    else otherRoomPhotos.add(imgUrl);
                });
            }
            if (prices.isEmpty()) values.stream().map(Type::price).filter(Objects::nonNull).forEach(prices::add);

            // Ghép thư viện ảnh theo đúng đối tượng quảng cáo (không bao giờ nhân bản cùng 1 ảnh)
            var photos = new LinkedHashSet<String>();
            if (!sponsoredTypePhotos.isEmpty()) {
                photos.addAll(sponsoredTypePhotos);
                photos.addAll(propertyPhotos);
                photos.addAll(otherRoomPhotos);
            } else {
                photos.addAll(propertyPhotos);
                photos.addAll(otherRoomPhotos);
            }

            boolean isHero = matchedAd != null && matchedAd.isPremium() && Objects.equals(resolvedHeroId, property.getPropertyId());
            PropertyAdTierPolicy.PropertyAdView adView = matchedAd != null ? matchedAd.toView(isHero) : null;
            boolean isSponsored = adView != null;

            return new Listing(
                    property.getPropertyId(), property.getName(), property.getAddress(), form.commune(), form.propertyType(),
                    property.getDescription(), List.copyOf(photos), form.amenities() == null ? List.of() : form.amenities(),
                    form.selectedRules() == null ? List.of() : form.selectedRules(), values,
                    prices.stream().min(BigDecimal::compareTo).orElse(null),
                    values.stream().mapToInt(Type::totalRooms).sum(), values.stream().mapToInt(Type::vacantRooms).sum(),
                    distanceToFptMeters(form),
                    isSponsored,
                    isSponsored,
                    adView != null ? adView.campaignId() : null,
                    adView != null ? adView.badgeLabel() : null,
                    adView
            );
        }).toList();
    }
    /*
     * Thao tác chính đi qua «form.latitude», «form.longitude», «Double.parseDouble», «Double.isFinite».
     * Đầu vào gồm «form» (PropertyRegistrationRequest).
     * Trả về «Double» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(form.latitude() == null || form.longitude() == null) → trả về sớm», «(!Double.isFinite(latitude) || !Double.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) → trả về sớm».
     * Điểm gọi trong mã gồm «PublicPropertyService.list».
     */
    private static Double distanceToFptMeters(PropertyRegistrationRequest form) {
        if (form.latitude() == null || form.longitude() == null) return null;
        try {
            double latitude = Double.parseDouble(form.latitude());
            double longitude = Double.parseDouble(form.longitude());
            if (!Double.isFinite(latitude) || !Double.isFinite(longitude)
                    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;

            return new SearchOrigin(FPT_LATITUDE, FPT_LONGITUDE).distanceKm(latitude, longitude) * 1000;
        } catch (NumberFormatException ignored) {
            return null;
        }
    }
    /*
     * Thao tác chính đi qua «documents.findById», «file.getArchivedAt», «file.getDocumentType», «missing», «file.getRegistration».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Image».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(file.getArchivedAt() != null || !Objects.toString(file.getDocumentType(), …).matches(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PublicPropertyController.photo».
     * H08483 · property_documents, properties.
     */
    public Image photo(Integer id) {
        var file=documents.findById(id).orElseThrow(this::missing);
        // Never expose ownership, ID cards, fire-safety documents, or unapproved uploads.
        if(file.getArchivedAt()!=null||!Objects.toString(file.getDocumentType(),"").matches("PHOTO_\\d+"))throw missing();
        var registrationId=file.getRegistration().getRegistrationId();
        if(properties.findByStatusOrderByPropertyIdDesc("ACTIVE").stream().noneMatch(p->published(p)&&p.getRegistration().getRegistrationId().equals(registrationId)))throw missing();
        return image(file.getFileContent(),file.getContentType());
    }
    /*
     * Thao tác chính đi qua «images.findById», «published», «file.getRoomType», «rooms.existsByRoomType_RoomTypeIdAndPublicVisibleTrue», «missing».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Image».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «PublicPropertyController.roomImage».
     * H08484 · room_type_images, rooms.
     */
    public Image roomImage(Integer id) {
        var file=images.findById(id).orElseThrow(this::missing);
        if(!published(file.getRoomType().getProperty())||!rooms.existsByRoomType_RoomTypeIdAndPublicVisibleTrue(file.getRoomType().getRoomTypeId()))throw missing();
        return image(file.getFileContent(),file.getContentType());
    }
    /*
     * Thao tác chính đi qua «missing».
     * Đầu vào gồm «bytes» (byte[]), «contentType» (String).
     * Trả về «Image».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(bytes == null || !Set.of(…, …, …).contains(Objects.toString(contentType, …))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PublicPropertyService.photo», «PublicPropertyService.roomImage».
     */
    private Image image(byte[] bytes,String contentType) {
        if(bytes==null||!Set.of("image/jpeg","image/png","image/webp").contains(Objects.toString(contentType,"")))throw missing();
        return new Image(bytes,contentType);
    }
    /*
     * Xử lý «missing» trong phạm vi nhà trọ · dịch vụ.
     * Trả về «ResourceNotFoundException».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «PublicPropertyService.photo», «PublicPropertyService.roomImage», «PublicPropertyService.image».
     */
    private ResourceNotFoundException missing(){return new ResourceNotFoundException("Không tìm thấy hình ảnh công khai.");}
}
