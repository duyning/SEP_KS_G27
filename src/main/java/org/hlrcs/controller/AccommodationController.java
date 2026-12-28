package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.*;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.service.AccommodationService;
import org.hlrcs.service.AccommodationRecommendationService;
import org.hlrcs.service.SearchOrigin;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Nhận yêu cầu tìm phòng, chọn địa điểm trên bản đồ và xem chi tiết loại phòng từ giao diện. */
@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class AccommodationController {
    private final AccommodationService service;
    private final AccommodationRecommendationService recommendations;
    private final org.hlrcs.service.PropertyLocationService locations;

    public record RecommendationRequest(@NotBlank @Size(max = 1200) String description,
                                        @Size(max = 1200) String clarification) {}

    // Nhận mô tả nhu cầu và phần làm rõ (nếu có) để gợi ý loại phòng phù hợp.
    @PostMapping("/recommendations")
    public ApiResponse<AccommodationRecommendationService.Result> recommend(@Valid @RequestBody RecommendationRequest request) {
        return ApiResponse.success(recommendations.recommend(request.description(), request.clarification()));
    }

    // Lấy các địa điểm lân cận quanh tọa độ đã chọn trên bản đồ.
    @GetMapping("/location/nearby")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.Nearby> nearby(@RequestParam double latitude, @RequestParam double longitude) {
        return ApiResponse.success(locations.nearby(latitude, longitude));
    }

    // Khi khách gõ tên địa điểm, trả danh sách gợi ý để chọn làm mốc tìm phòng.
    @GetMapping("/location/search")
    public ApiResponse<java.util.List<org.hlrcs.service.PropertyLocationService.SearchSuggestion>> searchLocation(
            @RequestParam(defaultValue = "") String q,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude) {
        return ApiResponse.success(locations.searchPublic(q, latitude, longitude));
    }

    // Khi khách chọn một gợi ý, dùng refId để lấy vị trí cụ thể của địa điểm đó.
    @GetMapping("/location/place")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.ResolvedPlace> resolveLocation(@RequestParam String refId) {
        return ApiResponse.success(locations.resolvePublicPlace(refId));
    }

    // Khi khách bấm trực tiếp lên bản đồ, tra thông tin địa điểm từ tọa độ ghim.
    @GetMapping("/location/reverse")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.ResolvedPlace> reverseLocation(
            @RequestParam double latitude, @RequestParam double longitude) {
        return ApiResponse.success(locations.reversePublic(latitude, longitude));
    }

    // Spring chuyển GET /api/properties/search vào hàm list bên dưới.
    // @RequestParam đọc bộ lọc từ URL, ví dụ ?availableOnly=true&page=0 để lấy trang đầu các loại phòng còn trống.
    @GetMapping("/search")
    public ApiResponse<AccommodationPage> list(
            @RequestParam(defaultValue = "0") String page, @RequestParam(defaultValue = "6") String size,
            @RequestParam(defaultValue = "") String q, @RequestParam(defaultValue = "all") String location,
            @RequestParam(defaultValue = "all") String price, @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "all") String type,
            @RequestParam(defaultValue = "") String amenities,
            @RequestParam(defaultValue = "false") String availableOnly,
            @RequestParam(required = false) String originLat, @RequestParam(required = false) String originLng,
            @RequestParam(required = false) String latitude, @RequestParam(required = false) String longitude,
            @RequestParam(required = false) String radiusKm) {
        try {
            // Báo lỗi nếu giá trị sai để tránh vô tình bỏ bộ lọc “chỉ phòng còn trống”.
            if (!"true".equals(availableOnly) && !"false".equals(availableOnly))
                throw new BadRequestException("Trạng thái phòng trống phải là true hoặc false.");
            // Ưu tiên originLat và originLng. Với từng giá trị bị thiếu, đọc latitude hoặc longitude tương ứng.
            String effectiveLat = originLat != null ? originLat : latitude;
            String effectiveLng = originLng != null ? originLng : longitude;
            var origin = SearchOrigin.parse(effectiveLat, effectiveLng);
            // Giao cho service lọc và sắp xếp loại phòng công khai, rồi trả trang kết quả về giao diện.
            return ApiResponse.success(service.list(Integer.parseInt(page), Integer.parseInt(size), q, location, price,
                    sort, type, amenities, Boolean.parseBoolean(availableOnly), origin, SearchOrigin.radius(radiusKm, origin)));
        } catch (NumberFormatException exception) {
            throw new BadRequestException("Trang và kích thước trang phải là số nguyên hợp lệ.");
        }
    }

    // Dùng cả mã nhà trọ và mã loại phòng để trả đúng bản tóm tắt người thuê đã chọn.
    @GetMapping("/{propertyId}/room-types/{roomTypeId}")
    public ApiResponse<AccommodationSummary> detail(@PathVariable Integer propertyId, @PathVariable Integer roomTypeId,
            @RequestParam(required = false) String originLat, @RequestParam(required = false) String originLng) {
        return ApiResponse.success(service.detail(propertyId, roomTypeId, SearchOrigin.parse(originLat, originLng)));
    }

    // Lấy ảnh theo đúng nhà trọ và loại phòng, rồi trả nội dung ảnh với kiểu dữ liệu tương ứng.
    @GetMapping("/{propertyId}/room-types/{roomTypeId}/images/{imageId}")
    public ResponseEntity<byte[]> image(@PathVariable Integer propertyId, @PathVariable Integer roomTypeId, @PathVariable Integer imageId) {
        var image = service.image(propertyId, roomTypeId, imageId);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType()))
                .header("Cache-Control", "no-store").header("X-Content-Type-Options", "nosniff").body(image.bytes());
    }

    // Khi người thuê mở trang chi tiết, trả thông tin loại phòng, bộ ảnh, chi phí và liên hệ công khai.
    @GetMapping("/{propertyId}/room-types/{roomTypeId}/details")
    public ApiResponse<AccommodationDetail> fullDetail(@PathVariable Integer propertyId, @PathVariable Integer roomTypeId,
            @RequestParam(required = false) String originLat, @RequestParam(required = false) String originLng) {
        return ApiResponse.success(service.fullDetail(propertyId, roomTypeId, SearchOrigin.parse(originLat, originLng)));
    }
}
