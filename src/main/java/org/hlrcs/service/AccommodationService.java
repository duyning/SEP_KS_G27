/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho tìm phòng · dịch vụ.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java», «AccommodationDetail.java», «AccommodationPage.java», «AccommodationSummary.java», «HostPostTemplateProperty.java», «Property.java», «RoomType.java».
 * Được tham chiếu từ «AccommodationController.java», «AccommodationRecommendationService.java», «FavoriteService.java», «HostDashboardService.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AccommodationService», «list», «recommendationMatches», «RankedRoom», «RecommendationProperty», «recommendationMatch», «normalized».
 * AccommodationService.java · F01723 · docs/modules/M05.md. Bảng liên quan gồm properties, room_types, room_type_images, property_documents.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.AccommodationPage;
import org.hlrcs.dto.response.AccommodationSummary;
import org.hlrcs.dto.response.AccommodationDetail;
import org.hlrcs.dto.response.HostPostTemplateProperty;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.RoomType;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.RoomRepository;
import org.hlrcs.repository.RoomTypeImageRepository;
import org.hlrcs.repository.RoomTypeRepository;
import org.hlrcs.repository.FeedbackRepository;
import org.hlrcs.repository.PropertyDocumentRepository;
import org.hlrcs.repository.PropertyRepository;
import tools.jackson.databind.ObjectMapper;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.text.Normalizer;
import java.util.*;
import java.util.stream.Collectors;

/* Cung cấp «AccommodationService» trong phạm vi tìm phòng · dịch vụ. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccommodationService {
    private final RoomTypeRepository roomTypes;
    private final RoomRepository rooms;
    private final RoomTypeImageRepository images;
    private final FeedbackRepository feedbacks;
    private final ObjectMapper json;
    private final PropertyDocumentRepository documents;
    private final PropertyRepository properties;
    private final AdvertisementDeliveryService advertisementDelivery;
    private static final Set<String> IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Map<String, String> LOCATIONS = Map.of(
            "tan-xa", "Tân Xã", "thach-hoa", "Thạch Hòa", "binh-yen", "Bình Yên", "cnc", "công nghệ cao");
    private static final Map<String, String> TYPES = Map.of(
            "khep-kin", "khép kín", "gac-lung", "gác", "chung-cu-mini", "chung cư mini");
    private static final Set<String> COMMON_AMENITIES = Set.of("elevator", "fingerprint", "camera",
            "flexibleHours", "fireSafety", "separateOwner");
    private static final int RECOMMENDATION_BATCH_SIZE = 100;

    /*
     * Thao tác chính đi qua «searchFilters», «properties.findPublicProfiles», «distance», «publishedCoordinates», «profile.getDetails».
     * Đầu vào gồm «page» · trang kết quả (int), «size» · kích thước (int), «q» (String), «location» (String), «price» · đơn giá (String), «sort» (String), «type» · loại (String), «amenities» (String), «availableOnly» (boolean), «origin» (SearchOrigin), «radiusKm» (Double).
     * Trả về «AccommodationPage».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || size < 1 || size > 50) → dừng bằng ngoại lệ», «(origin == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AccommodationController.list».
     * H07482 · properties, room_types.
     */
    public AccommodationPage list(int page, int size, String q, String location, String price, String sort, String type,
                                  String amenities, boolean availableOnly, SearchOrigin origin, Double radiusKm) {
        if (page < 0 || size < 1 || size > 50) throw new BadRequestException("Trang phải từ 0; kích thước trang từ 1 đến 50.");
        var filter = searchFilters(q, location, price, type, amenities, availableOnly);
        if (radiusKm != null) {
            // Coordinates live in the approved registration JSON. Calculate each public property once.
            var included = properties.findPublicProfiles().stream().filter(profile -> {
                var distance = distance(origin, publishedCoordinates(profile.getDetails()));
                return distance != null && distance <= radiusKm + 1e-9;
            }).map(PropertyRepository.PublicProfile::getPropertyId).toList();
            filter = filter.and((root, query, cb) -> included.isEmpty() ? cb.disjunction()
                    : root.get("property").get("propertyId").in(included));
        }
        if ("nearest".equals(sort) && origin == null) {
            throw new BadRequestException("Cần chọn điểm gốc để sắp xếp gần nhất.");
        }
        if (!Set.of("recommended", "newest", "price-asc", "price-desc", "area-desc", "rating-desc", "nearest").contains(sort)) {
            throw new BadRequestException("Cách sắp xếp không hợp lệ.");
        }

        // Bước 1 & 2: Lấy toàn bộ loại phòng công khai khớp điều kiện tìm kiếm & bộ lọc TRƯỚC KHI PHÂN TRANG
        var matches = roomTypes.findAll(filter, Pageable.unpaged()).getContent();
        if (matches.isEmpty()) {
            return new AccommodationPage(List.of(), page, size, 0L, 0);
        }

        // Bước 3: Tính trước dữ liệu sắp xếp phụ theo batch (không gây N+1)
        var vacancies = publicVacancies(matches);
        Map<Integer, Double> distances = new HashMap<>();
        if ("nearest".equals(sort)) {
            for (RoomType room : matches) {
                var property = room.getProperty();
                distances.computeIfAbsent(property.getPropertyId(), id -> Optional
                        .ofNullable(distance(origin, publishedCoordinates(property.getRegistration().getRegistrationDetails())))
                        .orElse(Double.POSITIVE_INFINITY));
            }
        }
        Map<Integer, Double> avgRatings = new HashMap<>();
        if ("rating-desc".equals(sort)) {
            Set<Integer> propIds = matches.stream()
                    .map(rt -> rt.getProperty().getPropertyId())
                    .collect(Collectors.toSet());
            for (var row : feedbacks.publicAverageRatingsByPropertyIds(propIds)) {
                avgRatings.put(row.getPropertyId(), row.getAverageRating() == null ? 0.0 : row.getAverageRating());
            }
        }

        Comparator<RoomType> secondaryComparator = switch (sort) {
            case "recommended", "newest" -> Comparator.comparing(RoomType::getRoomTypeId, Comparator.reverseOrder());
            case "price-asc" -> Comparator.comparing(RoomType::getPrice, Comparator.nullsLast(Comparator.naturalOrder()))
                    .thenComparing(RoomType::getRoomTypeId);
            case "price-desc" -> Comparator.comparing(RoomType::getPrice, Comparator.nullsLast(Comparator.reverseOrder()))
                    .thenComparing(RoomType::getRoomTypeId, Comparator.reverseOrder());
            case "area-desc" -> Comparator.comparing(RoomType::getAreaSqm, Comparator.nullsLast(Comparator.reverseOrder()))
                    .thenComparing(RoomType::getRoomTypeId, Comparator.reverseOrder());
            case "rating-desc" -> Comparator
                    .comparing((RoomType rt) -> avgRatings.getOrDefault(rt.getProperty().getPropertyId(), 0.0), Comparator.reverseOrder())
                    .thenComparing(RoomType::getRoomTypeId, Comparator.reverseOrder());
            case "nearest" -> Comparator
                    .comparing((RoomType rt) -> distances.getOrDefault(rt.getProperty().getPropertyId(), Double.POSITIVE_INFINITY))
                    .thenComparing(RoomType::getRoomTypeId);
            default -> Comparator.comparing(RoomType::getRoomTypeId, Comparator.reverseOrder());
        };

        // Bước 4 & 5: Xác định chiến dịch quảng cáo còn hiệu lực (startAt <= now < endAt) và ánh xạ nhà trọ <-> loại phòng
        var activeAds = advertisementDelivery.activePropertyCampaigns("SEARCH_PROPERTY");
        var adByRoomType = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(
                matches, activeAds, secondaryComparator, vacancies);

        // Bước 6 & 7: Sắp xếp TOÀN BỘ danh sách theo priority giảm dần (PREMIUM > FEATURED > BASIC > NORMAL) + luân phiên 30 phút
        long rotationBucket = ServiceAdTierPolicy.currentRotationBucket(java.time.Instant.now());
        var ordered = matches.stream()
                .sorted(PropertyAdTierPolicy.buildSearchComparator(
                        sort, rotationBucket, rt -> adByRoomType.get(rt.getRoomTypeId()), secondaryComparator))
                .toList();

        // Chọn tối đa 1 kết quả Cao cấp đứng đầu (index 0 toàn cục) làm Hero Banner trên trang 0 (không lặp ở các trang sau)
        Integer heroRoomTypeId = null;
        if (!ordered.isEmpty()) {
            RoomType first = ordered.get(0);
            var firstMatch = adByRoomType.get(first.getRoomTypeId());
            if (firstMatch != null && firstMatch.isPremium()) {
                heroRoomTypeId = first.getRoomTypeId();
            }
        }

        // Bước 8 & 9: Phân trang sau khi đã sắp xếp ưu tiên toàn cục
        int totalElements = ordered.size();
        int totalPages = (int) ((totalElements + (long) size - 1) / size);
        int start = (int) Math.min((long) page * size, totalElements);
        int end = start + Math.min(size, totalElements - start);
        List<RoomType> pageSlice = ordered.subList(start, end);
        Integer effectiveHeroId = page == 0 ? heroRoomTypeId : null;

        var items = summaries(pageSlice, origin, adByRoomType, effectiveHeroId, vacancies);
        return new AccommodationPage(items, page, size, totalElements, totalPages);
    }

    /*
     * Thao tác chính đi qua «searchFilters», «PageRequest.of», «Sort.by», «criteria.hasLocation», «criteria.amenities».
     * Đầu vào gồm «criteria» (AccommodationRecommendationService.Criteria).
     * Trả về «List<AccommodationRecommendationService.Item>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(batch.size() < RECOMMENDATION_BATCH_SIZE) → thoát khối».
     * Điểm gọi trong mã gồm «AccommodationRecommendationService.search».
     * H07483 · room_types.
     */
    public List<AccommodationRecommendationService.Item> recommendationMatches(AccommodationRecommendationService.Criteria criteria) {
        var eligible = searchFilters("", "all", "all", "all", "", true);
        var page = PageRequest.of(0, RECOMMENDATION_BATCH_SIZE, Sort.by("roomTypeId"));
        var profiles = new HashMap<Integer, RecommendationProperty>();
        boolean needsProfile = criteria.hasLocation() || criteria.amenities().stream().anyMatch(AccommodationService::sharedAmenity);
        var now = java.time.Instant.now();
        var order = Comparator.comparingInt((RankedRoom room) -> room.match().matchedCriteria().size()).reversed()
                .thenComparing(room -> !"CURRENT".equals(AvailabilityFreshness.status(room.type().getAvailabilityConfirmedAt(), now)))
                .thenComparing(room -> room.type().getPrice()).thenComparing(room -> room.type().getRoomTypeId());
        var best = new ArrayList<RankedRoom>();
        int previousId = 0;
        while (true) {
            int cursor = previousId;
            var batch = roomTypes.findAll(eligible.and((root, query, cb) -> cb.gt(root.get("roomTypeId"), cursor)), page).getContent();
            for (var type : batch) {
                var property = type.getProperty();
                var profile = needsProfile ? profiles.computeIfAbsent(property.getPropertyId(), id -> {
                    var approved = publishedProfile(property.getRegistration().getRegistrationDetails());
                    var commune = approved == null ? null : approved.commune();
                    return new RecommendationProperty(
                            normalized(commune == null || commune.isBlank() ? property.getAddress() : commune),
                            approved == null || approved.amenities() == null ? List.of() : approved.amenities());
                }) : null;
                var match = recommendationMatch(type, criteria, profile);
                if (!match.matchedCriteria().isEmpty()) best.add(new RankedRoom(type, match));
            }
            best.sort(order);
            if (best.size() > AccommodationRecommendationService.MAX_RESULTS) {
                best.subList(AccommodationRecommendationService.MAX_RESULTS, best.size()).clear();
            }
            if (batch.size() < RECOMMENDATION_BATCH_SIZE) break;
            previousId = batch.get(batch.size() - 1).getRoomTypeId();
        }
        var matches = best.stream().collect(Collectors.toMap(room -> room.type().getRoomTypeId(), RankedRoom::match));
        return summaries(best.stream().map(RankedRoom::type).toList()).stream()
                .filter(room -> room.availableRooms() > 0)
                .map(room -> new AccommodationRecommendationService.Item(room, matches.get(room.roomTypeId()))).toList();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
    private record RankedRoom(RoomType type, AccommodationRecommendationService.Match match) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhà trọ. */
    private record RecommendationProperty(String area, List<String> amenities) {}

    /*
     * Thao tác chính đi qua «criteria.hasLocation», «checks.put», «profile.area», «normalized», «LOCATIONS.get».
     * Đầu vào gồm «type» · loại (RoomType), «criteria» (AccommodationRecommendationService.Criteria), «profile» (RecommendationProperty).
     * Trả về «AccommodationRecommendationService.Match».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.recommendationMatches».
     */
    private AccommodationRecommendationService.Match recommendationMatch(RoomType type,
            AccommodationRecommendationService.Criteria criteria, RecommendationProperty profile) {
        var checks = new LinkedHashMap<String, Boolean>();
        if (criteria.hasLocation()) checks.put("location", profile.area().contains(normalized(LOCATIONS.get(criteria.location()))));
        if (criteria.hasBudget()) checks.put("budget", (criteria.minBudget() == null || type.getPrice().compareTo(criteria.minBudget()) >= 0)
                && (criteria.maxBudget() == null || type.getPrice().compareTo(criteria.maxBudget()) <= 0));
        var roomAmenities = criteria.amenities().isEmpty() && !criteria.hasRoomType() ? List.<String>of() : roomAmenities(type);
        if (criteria.hasRoomType()) {
            var name = normalized(type.getRoomType());
            checks.put("roomType", switch (criteria.roomType()) {
                case "gac-lung" -> (" " + name + " ").contains(" gac ") || roomAmenities.contains("loft");
                case "chung-cu-mini" -> name.contains("chung cu mini") || name.contains("studio");
                default -> name.contains("khep kin") || roomAmenities.contains("privateBathroom");
            });
        }
        if (criteria.minCapacity() != null) checks.put("capacity", type.getCapacity() != null && type.getCapacity() >= criteria.minCapacity());
        if (criteria.minAreaSqm() != null) checks.put("area", Float.isFinite(type.getAreaSqm())
                && new BigDecimal(type.getAreaSqm().toString()).compareTo(criteria.minAreaSqm()) >= 0);
        for (String key : criteria.amenities()) {
            checks.put(key, roomAmenities.contains(key) || sharedAmenity(key)
                    && profile.amenities().contains("washingMachine".equals(key) ? "laundry" : key));
        }
        var matched = checks.keySet().stream().filter(checks::get).toList();
        var unmatched = checks.keySet().stream().filter(key -> !checks.get(key)).toList();
        var score = BigDecimal.valueOf(10L * matched.size()).divide(BigDecimal.valueOf(checks.size()), 1, RoundingMode.HALF_UP);
        return new AccommodationRecommendationService.Match(score, matched, unmatched);
    }

    /*
     * Thao tác chính đi qua «Normalizer.normalize».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.recommendationMatches», «AccommodationService.recommendationMatch».
     */
    static String normalized(String value) {
        return Normalizer.normalize(Objects.toString(value, ""), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT).replace('đ', 'd');
    }

    /*
     * Thao tác chính đi qua «COMMON_AMENITIES.contains».
     * Đầu vào gồm «key» (String).
     * Trả về «boolean».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.recommendationMatch».
     */
    private static boolean sharedAmenity(String key) {
        return COMMON_AMENITIES.contains(key) || "washingMachine".equals(key);
    }

    /*
     * Thao tác chính đi qua «json.readValue».
     * Đầu vào gồm «details» (String).
     * Trả về «PropertyRegistrationRequest» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(details == null) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.recommendationMatches», «AccommodationService.amenityFilter».
     */
    private PropertyRegistrationRequest publishedProfile(String details) {
        if (details == null) return null;
        try {
            return json.readValue(details, PropertyRegistrationRequest.class);
        } catch (tools.jackson.core.JacksonException ignored) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «q.length», «PublicAccommodationPolicy.visible», «q.isBlank», «filter.and», «root.get».
     * Đầu vào gồm «q» (String), «location» (String), «price» · đơn giá (String), «type» · loại (String), «amenities» (String), «availableOnly» (boolean).
     * Trả về «Specification<RoomType>» với các giá trị trực tiếp như «filter».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(q.length() > 200) → dừng bằng ngoại lệ», «(value == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.recommendationMatches».
     */
    private Specification<RoomType> searchFilters(String q, String location, String price, String type,
                                                   String amenities, boolean availableOnly) {
        if (q.length() > 200) throw new BadRequestException("Từ khóa tối đa 200 ký tự.");
        Specification<RoomType> filter = PublicAccommodationPolicy.visible();
        if (!q.isBlank()) filter = filter.and((root, query, cb) -> {
            var property = root.get("property");
            String pattern = contains(q.trim());
            return cb.or(cb.like(cb.lower(property.get("name")), pattern, '\\'),
                    cb.like(cb.lower(property.get("address")), pattern, '\\'),
                    cb.like(cb.lower(root.get("roomType")), pattern, '\\'));
        });
        if (!"all".equals(location)) {
            String value = LOCATIONS.get(location);
            if (value == null) throw new BadRequestException("Khu vực không hợp lệ.");
            filter = filter.and((root, query, cb) -> cb.like(cb.lower(root.get("property").get("address")), contains(value), '\\'));
        }
        if (!"all".equals(type)) {
            String value = TYPES.get(type);
            if (value == null) throw new BadRequestException("Loại phòng không hợp lệ.");
            filter = filter.and((root, query, cb) -> {
                var name = cb.lower(root.<String>get("roomType"));
                var matches = cb.like(name, contains(value), '\\');
                return "gac-lung".equals(type) ? cb.or(matches, cb.like(name, contains("xép"), '\\')) : matches;
            });
        }
        filter = filter.and(priceFilter(price));
        filter = filter.and(amenityFilter(amenities));
        if (availableOnly) filter = filter.and((root, query, cb) -> {
            var vacant = query.subquery(Integer.class);
            var room = vacant.from(org.hlrcs.entity.Room.class);
            vacant.select(cb.literal(1)).where(cb.equal(room.get("roomType"), root),
                    cb.equal(room.get("property"), root.get("property")), cb.equal(room.get("status"), "VACANT"),
                    cb.isTrue(room.get("publicVisible")));
            return cb.exists(vacant);
        });
        return filter;
    }

    /*
     * Thao tác chính đi qua «type.getAmenitiesJson», «json.readValue», «Arrays.asList».
     * Đầu vào gồm «type» · loại (RoomType).
     * Trả về «List<String>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(type.getAmenitiesJson() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.recommendationMatch», «AccommodationService.shareableProperties», «AccommodationService.summaries».
     */
    private List<String> roomAmenities(RoomType type) {
        if (type.getAmenitiesJson() == null) return List.of();
        try {
            var amenities = json.readValue(type.getAmenitiesJson(), String[].class);
            return amenities == null ? List.of() : Arrays.asList(amenities);
        }
        catch (tools.jackson.core.JacksonException ignored) { return List.of(); }
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «Arrays.asList», «value.split», «keys.size», «keys.stream».
     * Đầu vào gồm «value» (String).
     * Trả về «Specification<RoomType>».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(keys.size() > 12 || keys.stream().anyMatch((key)->!roomKeys.contains(key) && !commonKeys.contains(key))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «AccommodationService.searchFilters».
     * H07490 · properties.
     */
    private Specification<RoomType> amenityFilter(String value) {
        Set<String> roomKeys = Set.of("airConditioner","waterHeater","washingMachine","balcony","refrigerator","kitchen");
        var commonKeys = COMMON_AMENITIES;
        var keys = value.isBlank() ? List.<String>of() : Arrays.asList(value.split(",",-1));
        if(keys.size()>12 || keys.stream().anyMatch(key -> !roomKeys.contains(key) && !commonKeys.contains(key)))
            throw new BadRequestException("Tiện nghi tìm kiếm không hợp lệ.");
        var commonMatches = new HashMap<String,List<Integer>>();
        if(keys.stream().anyMatch(AccommodationService::sharedAmenity)) {
            for(var profile:properties.findPublicProfiles()) {
                var approved = publishedProfile(profile.getDetails());
                var declared = approved == null || approved.amenities() == null ? List.<String>of() : approved.amenities();
                for(var key:keys) if(declared.contains("washingMachine".equals(key)?"laundry":key))
                    commonMatches.computeIfAbsent(key,ignored -> new ArrayList<>()).add(profile.getPropertyId());
            }
        }
        return (root,query,cb) -> {
            var predicates=new ArrayList<jakarta.persistence.criteria.Predicate>();
            for(var key:keys) {
                var room=roomKeys.contains(key)?cb.like(root.get("amenitiesJson"),"%\""+key+"\"%"):cb.disjunction();
                var ids=commonMatches.getOrDefault(key,List.of());
                predicates.add(ids.isEmpty()?room:cb.or(room,root.get("property").get("propertyId").in(ids)));
            }
            return cb.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
    }

    /*
     * Thao tác chính đi qua «cb.conjunction», «cb.lessThan», «root.get», «cb.between», «cb.and».
     * Đầu vào gồm «price» · đơn giá (String).
     * Trả về «Specification<RoomType>».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm gọi trong mã gồm «AccommodationService.searchFilters».
     */
    private Specification<RoomType> priceFilter(String price) {
        return switch (price) {
            case "all" -> (root, query, cb) -> cb.conjunction();
            case "under-15" -> (root, query, cb) -> cb.lessThan(root.get("price"), new BigDecimal("1500000"));
            case "15-25" -> (root, query, cb) -> cb.between(root.get("price"), new BigDecimal("1500000"), new BigDecimal("2500000"));
            case "25-35" -> (root, query, cb) -> cb.and(cb.greaterThan(root.get("price"), new BigDecimal("2500000")), cb.lessThanOrEqualTo(root.get("price"), new BigDecimal("3500000")));
            case "above-35" -> (root, query, cb) -> cb.greaterThan(root.get("price"), new BigDecimal("3500000"));
            default -> throw new BadRequestException("Khoảng giá không hợp lệ.");
        };
    }

    /*
     * Thao tác chính đi qua «value.toLowerCase».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.searchFilters».
     */
    private static String contains(String value) {
        return "%" + value.toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
    }

    /*
     * Thao tác chính đi qua «roomTypes.findOne», «PublicAccommodationPolicy.visible», «cb.and», «cb.equal», «root.get».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomTypeId» (Integer).
     * Trả về «RoomType».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.detail», «AccommodationService.fullDetail», «AccommodationService.image».
     * H07493 · room_types.
     */
    private RoomType publicType(Integer propertyId, Integer roomTypeId) {
        return roomTypes.findOne(PublicAccommodationPolicy.visible().and((root, query, cb) -> cb.and(
                cb.equal(root.get("roomTypeId"), roomTypeId), cb.equal(root.get("property").get("propertyId"), propertyId))))
                .orElseThrow(() -> new ResourceNotFoundException("Nhà trọ hoặc loại phòng không còn được công khai."));
    }

    /*
     * Thao tác chính đi qua «summaries», «publicType».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomTypeId» (Integer), «origin» (SearchOrigin).
     * Trả về «AccommodationSummary».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationController.detail».
     */
    public AccommodationSummary detail(Integer propertyId, Integer roomTypeId, SearchOrigin origin) {
        return summaries(List.of(publicType(propertyId, roomTypeId)), origin).get(0);
    }

    /*
     * Thao tác chính đi qua «publicType», «type.getProperty», «property.getRegistration», «approvedProfile», «summaries».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomTypeId» (Integer), «origin» (SearchOrigin).
     * Trả về «AccommodationDetail».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationController.fullDetail».
     * H07495 · room_type_images, room_types, property_documents.
     */
    public AccommodationDetail fullDetail(Integer propertyId, Integer roomTypeId, SearchOrigin origin) {
        var type = publicType(propertyId, roomTypeId);
        var property = type.getProperty();
        var registration = property.getRegistration();
        var profile = approvedProfile(property);
        var summary = summaries(List.of(type), origin).get(0);
        Map<String, AccommodationDetail.Photo> gallery = new LinkedHashMap<>();
        for (var image : images.findPublicImageMetadata(List.of(roomTypeId))) {
            String url = IMAGE_TYPES.contains(Objects.toString(image.getContentType(), ""))
                    ? "/api/properties/" + propertyId + "/room-types/" + roomTypeId + "/images/" + image.getImageId()
                    : safeImageUrl(image.getImageUrl());
            if (url != null) gallery.putIfAbsent(url, new AccommodationDetail.Photo(url, type.getRoomType()));
        }
        if (gallery.isEmpty() && summary.imageUrl() != null) {
            gallery.put(summary.imageUrl(), new AccommodationDetail.Photo(summary.imageUrl(), type.getRoomType()));
        }
        List<String> amenities = List.of();
        if (type.getAmenitiesJson() != null) {
            try { amenities = Arrays.asList(json.readValue(type.getAmenitiesJson(), String[].class)); }
            catch (tools.jackson.core.JacksonException ignored) { /* Missing legacy amenities are not invented. */ }
        }
        String address = Objects.toString(property.getAddress(), "");
        String mapUrl = address.isBlank() ? null : "https://www.google.com/maps/search/?api=1&query="
                + java.net.URLEncoder.encode(address, java.nio.charset.StandardCharsets.UTF_8);
        if (summary.latitude() != null && summary.longitude() != null)
            mapUrl = "https://www.google.com/maps/dir/?api=1&destination="
                    + summary.latitude().toPlainString() + "," + summary.longitude().toPlainString();
        var similar = roomTypes.findAll(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                cb.notEqual(root.get("property").get("propertyId"), propertyId)), PageRequest.of(0, 3, Sort.by(Sort.Direction.DESC, "roomTypeId")));
        return new AccommodationDetail(summary, gallery.values().stream().limit(10).toList(), type.getCapacity(), type.getDeposit(),
                type.getElectricityPrice(), type.getWaterPrice(), type.getInternetPrice(), type.getServicePrice(),
                type.getDescription(), profile != null && profile.description() != null ? profile.description() : property.getDescription(),
                amenities, profile == null || profile.amenities() == null ? List.of() : profile.amenities(),
                profile == null || profile.selectedRules() == null ? List.of() : profile.selectedRules(), profile == null ? null : profile.rules(),
                registration.getReviewedAt(), mapUrl, profile == null ? null : profile.nearby(),
                reviews(propertyId), summaries(similar.getContent()), publicContact(profile),
                documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(registration.getRegistrationId()).stream()
                        .filter(file -> Objects.toString(file.getDocumentType(), "").matches("PHOTO_\\d+")
                                && IMAGE_TYPES.contains(Objects.toString(file.getContentType(), "")))
                        .map(file -> new AccommodationDetail.Photo("/api/public/properties/photos/" + file.getDocumentId(), property.getName()))
                        .toList(),
                summaries(roomTypes.findAll(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                        cb.equal(root.get("property").get("propertyId"), propertyId)), Sort.by("price", "roomTypeId"))));
    }

    /*
     * Thao tác chính đi qua «roomTypes.findAll», «PublicAccommodationPolicy.visible», «cb.equal», «root.get», «Sort.by».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «List<HostPostTemplateProperty>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(available == 0) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «HostDashboardService.getPostTemplateProperties».
     * H07496 · room_types.
     */
    public List<HostPostTemplateProperty> shareableProperties(Integer ownerId) {
        var types = roomTypes.findAll(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                cb.equal(root.get("property").get("owner").get("userId"), ownerId)),
                Sort.by("property.propertyId", "price", "roomTypeId"));
        var vacancies = publicVacancies(types);
        var grouped = new LinkedHashMap<Property, List<HostPostTemplateProperty.RoomType>>();
        for (var type : types) {
            long available = vacancies.getOrDefault(type.getRoomTypeId(), 0L);
            if (available == 0) continue;
            grouped.computeIfAbsent(type.getProperty(), key -> new ArrayList<>())
                    .add(new HostPostTemplateProperty.RoomType(type.getRoomTypeId(), type.getRoomType(),
                            type.getPrice(), type.getAreaSqm(), type.getCapacity(), roomAmenities(type), available));
        }
        return grouped.entrySet().stream().map(entry -> {
            var property = entry.getKey();
            return new HostPostTemplateProperty(property.getPropertyId(), property.getName(), property.getAddress(),
                    publicContact(approvedProfile(property)), entry.getValue());
        }).toList();
    }

    /*
     * Thao tác chính đi qua «property.getRegistration», «json.readValue».
     * Đầu vào gồm «property» (Property).
     * Trả về «PropertyRegistrationRequest» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(details == null) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.fullDetail», «AccommodationService.shareableProperties».
     */
    private PropertyRegistrationRequest approvedProfile(Property property) {
        String details = property.getRegistration().getRegistrationDetails();
        if (details == null) return null;
        try {
            return json.readValue(details, PropertyRegistrationRequest.class);
        } catch (tools.jackson.core.JacksonException ignored) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «publicPhone», «profile.contactPhone», «profile.zaloPhone», «profile.managerName».
     * Đầu vào gồm «profile» (PropertyRegistrationRequest).
     * Trả về «AccommodationDetail.PublicContact» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(profile == null) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.fullDetail», «AccommodationService.shareableProperties».
     */
    /** Only the property registration's contact fields are approved for public use; never fall back to User.phoneNumber. */
    private AccommodationDetail.PublicContact publicContact(PropertyRegistrationRequest profile) {
        if (profile == null) return null;
        String phone = publicPhone(profile.contactPhone());
        String zalo = publicPhone(profile.zaloPhone());
        return phone == null && zalo == null ? null : new AccommodationDetail.PublicContact(phone, zalo, profile.managerName());
    }

    /*
     * Thao tác chính đi qua «value.replaceAll», «normalized.matches».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.publicContact».
     */
    private String publicPhone(String value) {
        if (value == null) return null;
        String normalized = value.replaceAll("[\\s.()-]", "");
        return normalized.matches("(?:0|\\+84)[35789]\\d{8}") ? normalized : null;
    }

    /*
     * Thao tác chính đi qua «Collections.nCopies», «feedbacks.publicRatingCounts», «counts.set», «count.getRating», «count.getTotal».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «AccommodationDetail.ReviewSummary».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.fullDetail».
     * H07500 · feedbacks.
     */
    private AccommodationDetail.ReviewSummary reviews(Integer propertyId) {
        var counts = new ArrayList<>(Collections.nCopies(5, 0L));
        long total = 0, weighted = 0;
        for (var count : feedbacks.publicRatingCounts(propertyId)) {
            counts.set(count.getRating() - 1, count.getTotal());
            total += count.getTotal(); weighted += count.getRating() * count.getTotal();
        }
        var latest = feedbacks.publicLatest(propertyId, PageRequest.of(0, 3, Sort.by(Sort.Direction.DESC, "createdAt", "feedbackId")))
                .stream().map(review -> new AccommodationDetail.Review(review.getFeedbackId(),
                        review.getUser().getFullName() == null ? "Người dùng" : review.getUser().getFullName(),
                        review.getRating(), review.getContent(), review.getCreatedAt())).toList();
        return new AccommodationDetail.ReviewSummary(total == 0 ? null : Math.round(10.0 * weighted / total) / 10.0, total, counts, latest);
    }

    /*
     * Thao tác chính đi qua «ids.isEmpty», «summaries», «roomTypes.findAll», «PublicAccommodationPolicy.visible», «root.get».
     * Đầu vào gồm «ids» (Collection<Integer>).
     * Trả về «List<AccommodationSummary>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(ids.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «FavoriteService.responses».
     * H07501 · room_types.
     */
    public List<AccommodationSummary> publicSummaries(Collection<Integer> ids) {
        if (ids.isEmpty()) return List.of();
        return summaries(roomTypes.findAll(PublicAccommodationPolicy.visible().and((root, query, cb) -> root.get("roomTypeId").in(ids))));
    }

    /*
     * Thao tác chính đi qua «summaries».
     * Đầu vào gồm «types» (List<RoomType>).
     * Trả về «List<AccommodationSummary>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.recommendationMatches», «AccommodationService.detail».
     */
    private List<AccommodationSummary> summaries(List<RoomType> types) {
        return summaries(types, null);
    }

    /*
     * Thao tác chính đi qua «types.isEmpty», «publicVacancies», «java.time.Instant.now», «coverImages», «types.stream».
     * Đầu vào gồm «types» (List<RoomType>), «origin» (SearchOrigin).
     * Trả về «List<AccommodationSummary>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(types.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.recommendationMatches», «AccommodationService.detail».
     */
    private List<AccommodationSummary> summaries(List<RoomType> types, SearchOrigin origin) {
        if (types.isEmpty()) return List.of();
        var vacancies = publicVacancies(types);
        var activeAds = advertisementDelivery.activePropertyCampaigns("SEARCH_PROPERTY");
        var adByRoomType = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(
                types, activeAds, Comparator.comparing(RoomType::getRoomTypeId, Comparator.reverseOrder()), vacancies);
        return summaries(types, origin, adByRoomType, null, vacancies);
    }

    /**
     * Dựng danh sách AccommodationSummary cho trang hiện tại kèm toàn bộ ảnh loại phòng (không N+1)
     * và metadata quảng cáo 4 cấp độ (PREMIUM / FEATURED / BASIC / NORMAL).
     */
    private List<AccommodationSummary> summaries(
            List<RoomType> types,
            SearchOrigin origin,
            Map<Integer, PropertyAdTierPolicy.MatchedCampaign> adByRoomType,
            Integer heroRoomTypeId,
            Map<Integer, Long> precomputedVacancies
    ) {
        if (types.isEmpty()) return List.of();
        var vacancies = precomputedVacancies != null ? precomputedVacancies : publicVacancies(types);
        var now = java.time.Instant.now();
        var galleries = galleryImagesByRoomType(types);
        return types.stream().map(type -> {
            var property = type.getProperty();
            List<String> photoUrls = galleries.getOrDefault(type.getRoomTypeId(), List.of());
            String imageUrl = photoUrls.isEmpty() ? null : photoUrls.get(0);
            var coordinates = publishedCoordinates(property.getRegistration().getRegistrationDetails());
            var confirmedAt = type.getAvailabilityConfirmedAt();
            var freshness = AvailabilityFreshness.status(confirmedAt, now);
            var matched = adByRoomType != null ? adByRoomType.get(type.getRoomTypeId()) : null;
            boolean isHero = matched != null && matched.isPremium() && Objects.equals(heroRoomTypeId, type.getRoomTypeId());
            PropertyAdTierPolicy.PropertyAdView adView = matched != null ? matched.toView(isHero) : null;
            boolean isSponsored = adView != null;
            return new AccommodationSummary(
                    property.getPropertyId(), type.getRoomTypeId(), property.getName(), type.getRoomType(),
                    property.getAddress(), imageUrl, photoUrls, type.getPrice(), type.getAreaSqm(), "APPROVED",
                    vacancies.getOrDefault(type.getRoomTypeId(), 0L), type.getCapacity(), roomAmenities(type),
                    type.getElectricityPrice(), type.getWaterPrice(), coordinates[0], coordinates[1],
                    confirmedAt, freshness, "STALE".equals(freshness), distance(origin, coordinates),
                    type.getWaterCalculationMethod(),
                    isSponsored,
                    isSponsored,
                    adView != null ? adView.campaignId() : null,
                    adView != null ? adView.badgeLabel() : null,
                    adView
            );
        }).toList();
    }

    /**
     * Truy vấn batch danh sách URL ảnh công khai cho từng loại phòng (tối đa 10 ảnh/loại phòng, không lặp ảnh, tránh N+1).
     */
    private Map<Integer, List<String>> galleryImagesByRoomType(List<RoomType> types) {
        if (types.isEmpty()) return Map.of();
        var ids = types.stream().map(RoomType::getRoomTypeId).toList();
        Map<Integer, Integer> propByRoomType = new HashMap<>();
        for (var type : types) {
            propByRoomType.put(type.getRoomTypeId(), type.getProperty().getPropertyId());
        }
        Map<Integer, LinkedHashSet<String>> grouped = new HashMap<>();
        for (var image : images.findPublicImageMetadata(ids)) {
            Integer rtId = image.getRoomTypeId();
            Integer propId = propByRoomType.get(rtId);
            if (propId == null) continue;
            String url = IMAGE_TYPES.contains(Objects.toString(image.getContentType(), ""))
                    ? "/api/properties/" + propId + "/room-types/" + rtId + "/images/" + image.getImageId()
                    : safeImageUrl(image.getImageUrl());
            if (url != null) {
                var set = grouped.computeIfAbsent(rtId, k -> new LinkedHashSet<>());
                if (set.size() < 10) set.add(url);
            }
        }
        Map<Integer, List<String>> result = new HashMap<>();
        for (var type : types) {
            int id = type.getRoomTypeId();
            var set = grouped.get(id);
            if (set != null && !set.isEmpty()) {
                result.put(id, List.copyOf(set));
            } else {
                String fallback = safeImageUrl(type.getImageUrl());
                result.put(id, fallback != null ? List.of(fallback) : List.of());
            }
        }
        return result;
    }

    /*
     * Thao tác chính đi qua «types.isEmpty», «types.stream», «rooms.countPublicVacancies», «Collectors.toMap».
     * Đầu vào gồm «types» (List<RoomType>).
     * Trả về «Map<Integer, Long>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(types.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.shareableProperties», «AccommodationService.summaries».
     * H07504 · rooms.
     */
    private Map<Integer, Long> publicVacancies(List<RoomType> types) {
        if (types.isEmpty()) return Map.of();
        var ids = types.stream().map(RoomType::getRoomTypeId).toList();
        return rooms.countPublicVacancies(ids).stream().collect(Collectors.toMap(
                RoomRepository.VacancyCount::getRoomTypeId, RoomRepository.VacancyCount::getAvailableRooms));
    }

    /*
     * Thao tác chính đi qua «json.readValue», «profile.latitude», «profile.longitude», «latitude.abs», «BigDecimal.valueOf».
     * Đầu vào gồm «details» (String).
     * Trả về «BigDecimal[]».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(latitude.abs().compareTo(BigDecimal.valueOf(90)) <= 0 && longitude.abs().compareTo(BigDecimal.valueOf(180)) <= 0) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.summaries».
     */
    /** Read only the approved registration, never a pending location change. */
    private BigDecimal[] publishedCoordinates(String details) {
        try {
            if (details != null) {
                var profile = json.readValue(details, PropertyRegistrationRequest.class);
                var latitude = new BigDecimal(profile.latitude().trim());
                var longitude = new BigDecimal(profile.longitude().trim());
                if (latitude.abs().compareTo(BigDecimal.valueOf(90)) <= 0
                        && longitude.abs().compareTo(BigDecimal.valueOf(180)) <= 0)
                    return new BigDecimal[]{latitude, longitude};
            }
        } catch (tools.jackson.core.JacksonException | IllegalArgumentException | NullPointerException ignored) {
            // Legacy profiles remain public without an invented marker.
        }
        return new BigDecimal[]{null, null};
    }

    /*
     * Thao tác chính đi qua «ids.isEmpty», «coverImages», «roomTypes.findAll», «PublicAccommodationPolicy.visible», «root.get».
     * Đầu vào gồm «ids» (List<Integer>).
     * Trả về «Map<Integer, String>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(ids.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «ViewingService.list».
     * H07506 · room_types.
     */
    public Map<Integer, String> publicCoverImages(List<Integer> ids) {
        if (ids.isEmpty()) return Map.of();
        return coverImages(roomTypes.findAll(PublicAccommodationPolicy.visible().and(
                (root, query, cb) -> root.get("roomTypeId").in(ids))));
    }

    /*
     * Thao tác chính đi qua «types.isEmpty», «types.stream», «images.findPublicImageMetadata», «IMAGE_TYPES.contains», «image.getContentType».
     * Đầu vào gồm «types» (List<RoomType>).
     * Trả về «Map<Integer, String>» với các giá trị trực tiếp như «covers».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(types.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.summaries», «AccommodationService.publicCoverImages».
     * H07507 · room_type_images.
     */
    private Map<Integer, String> coverImages(List<RoomType> types) {
        if (types.isEmpty()) return Map.of();
        var ids = types.stream().map(RoomType::getRoomTypeId).toList();
        Map<Integer, Integer> coverIds = new HashMap<>();
        for (var image : images.findPublicImageMetadata(ids)) {
            if (IMAGE_TYPES.contains(Objects.toString(image.getContentType(), ""))) coverIds.putIfAbsent(image.getRoomTypeId(), image.getImageId());
        }
        Map<Integer, String> covers = new HashMap<>();
        for (var type : types) {
            int id = type.getRoomTypeId();
            var coverId = coverIds.get(id);
            String url = coverId == null ? safeImageUrl(type.getImageUrl())
                    : "/api/properties/" + type.getProperty().getPropertyId()
                            + "/room-types/" + id + "/images/" + coverId;
            if (url != null) covers.put(id, url);
        }
        return covers;
    }

    /*
     * Thao tác chính đi qua «origin.distanceKm».
     * Đầu vào gồm «origin» (SearchOrigin), «coordinates» (BigDecimal[]).
     * Trả về «Double».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «AccommodationService.list», «AccommodationService.summaries».
     */
    private static Double distance(SearchOrigin origin, BigDecimal[] coordinates) {
        return origin == null || coordinates[0] == null ? null
                : origin.distanceKm(coordinates[0].doubleValue(), coordinates[1].doubleValue());
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «URI.create», «uri.getScheme», «uri.getHost», «uri.getUserInfo».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «AccommodationService.fullDetail», «AccommodationService.coverImages».
     */
    private String safeImageUrl(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            var uri = URI.create(value);
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null ? value : null;
        } catch (IllegalArgumentException ignored) { return null; }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «PublicImage». */
    public record PublicImage(byte[] bytes, String contentType) { }

    /*
     * Thao tác chính đi qua «publicType», «images.findById», «image.getRoomType», «image.getFileContent», «IMAGE_TYPES.contains».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomTypeId» (Integer), «imageId» (Integer).
     * Trả về «PublicImage».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm gọi trong mã gồm «AccommodationController.image».
     * H07510 · room_type_images.
     */
    public PublicImage image(Integer propertyId, Integer roomTypeId, Integer imageId) {
        publicType(propertyId, roomTypeId);
        var image = images.findById(imageId).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh."));
        if (!image.getRoomType().getRoomTypeId().equals(roomTypeId) || image.getFileContent() == null
                || !IMAGE_TYPES.contains(Objects.toString(image.getContentType(), ""))) {
            throw new ResourceNotFoundException("Không tìm thấy ảnh.");
        }
        return new PublicImage(image.getFileContent(), image.getContentType());
    }
}
