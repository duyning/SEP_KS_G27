/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho tìm phòng rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «MediaType.java», «BadRequestException.java», «AccommodationRecommendationService.java», «AccommodationService.java», «PropertyLocationService.java», «SearchOrigin.java».
 * Điểm đọc đầu tiên gồm «AccommodationController», «RecommendationRequest», «recommend», «nearby», «searchLocation», «resolveLocation», «reverseLocation».
 * AccommodationController.java · F01344 · docs/modules/M05.md. Tra chính sách và kiểu dữ liệu từ A00001 đến A00009 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.*;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.service.AccommodationService;
import org.hlrcs.service.AccommodationRecommendationService;
import org.hlrcs.service.PropertyReportService;
import org.hlrcs.service.SearchOrigin;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/* Tiếp nhận HTTP cho tìm phòng và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class AccommodationController {
    private final AccommodationService service;
    private final AccommodationRecommendationService recommendations;
    private final org.hlrcs.service.PropertyLocationService locations;
    private final PropertyReportService propertyReports;

    /* Định nghĩa payload báo cáo thông tin nhà trọ từ người dùng. */
    public record PropertyReportRequest(
            Integer roomTypeId,
            @NotBlank @Size(max = 40) String reasonCode,
            @NotBlank @Size(max = 1000) String note
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «RecommendationRequest». */
    public record RecommendationRequest(@NotBlank @Size(max = 1200) String description,
                                        /* Trường «clarification» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
                                        @Size(max = 1200) String clarification) {}

    /*
     * Xử lý POST /api/properties/recommendations.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RecommendationRequest @Valid @RequestBody).
     * Trả về «ApiResponse<AccommodationRecommendationService.Result>».
     * Thao tác chính đi qua «ApiResponse.success», «recommendations.recommend», «request.description», «request.clarification».
     * Lời gọi cùng phương thức và đường dẫn gồm «accommodations.js · recommend».
     * H06076 · A00001.
     */
    @PostMapping("/recommendations")
    public ApiResponse<AccommodationRecommendationService.Result> recommend(@Valid @RequestBody RecommendationRequest request) {
        return ApiResponse.success(recommendations.recommend(request.description(), request.clarification()));
    }

    /*
     * Xử lý GET /api/properties/location/nearby.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «latitude» (double @RequestParam), «longitude» (double @RequestParam).
     * Trả về «ApiResponse<org.hlrcs.service.PropertyLocationService.Nearby>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.nearby».
     * Lời gọi cùng phương thức và đường dẫn gồm «property-location.js · nearbyPlaces».
     * H06077 · A00002.
     */
    @GetMapping("/location/nearby")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.Nearby> nearby(@RequestParam double latitude, @RequestParam double longitude) {
        return ApiResponse.success(locations.nearby(latitude, longitude));
    }

    /*
     * Xử lý GET /api/properties/location/search.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «q» (String @RequestParam(defaultValue = …)), «latitude» (Double @RequestParam(required = false)), «longitude» (Double @RequestParam(required = false)).
     * Trả về «ApiResponse<java.util.List<org.hlrcs.service.PropertyLocationService.SearchSuggestion>>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.searchPublic».
     * H06078 · A00003.
     */
    @GetMapping("/location/search")
    public ApiResponse<java.util.List<org.hlrcs.service.PropertyLocationService.SearchSuggestion>> searchLocation(
            @RequestParam(defaultValue = "") String q,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude) {
        return ApiResponse.success(locations.searchPublic(q, latitude, longitude));
    }

    /*
     * Xử lý GET /api/properties/location/place.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «refId» (String @RequestParam).
     * Trả về «ApiResponse<org.hlrcs.service.PropertyLocationService.ResolvedPlace>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.resolvePublicPlace».
     * H06079 · A00004.
     */
    @GetMapping("/location/place")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.ResolvedPlace> resolveLocation(@RequestParam String refId) {
        return ApiResponse.success(locations.resolvePublicPlace(refId));
    }

    /*
     * Xử lý GET /api/properties/location/reverse.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «latitude» (double @RequestParam), «longitude» (double @RequestParam).
     * Trả về «ApiResponse<org.hlrcs.service.PropertyLocationService.ResolvedPlace>».
     * Thao tác chính đi qua «ApiResponse.success», «locations.reversePublic».
     * H06080 · A00005.
     */
    @GetMapping("/location/reverse")
    public ApiResponse<org.hlrcs.service.PropertyLocationService.ResolvedPlace> reverseLocation(
            @RequestParam double latitude, @RequestParam double longitude) {
        return ApiResponse.success(locations.reversePublic(latitude, longitude));
    }

    /*
     * Xử lý GET /api/properties/search.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «page» · trang kết quả (String @RequestParam(defaultValue = …)), «size» · kích thước (String @RequestParam(defaultValue = …)), «q» (String @RequestParam(defaultValue = …)), «location» (String @RequestParam(defaultValue = …)), «price» · đơn giá (String @RequestParam(defaultValue = …)), «sort» (String @RequestParam(defaultValue = …)), «type» · loại (String @RequestParam(defaultValue = …)), «amenities» (String @RequestParam(defaultValue = …)), «availableOnly» (String @RequestParam(defaultValue = …)), «originLat» (String @RequestParam(required = false)), «originLng» (String @RequestParam(required = false)), «latitude» (String @RequestParam(required = false)), «longitude» (String @RequestParam(required = false)), «radiusKm» (String @RequestParam(required = false)).
     * Trả về «ApiResponse<AccommodationPage>».
     * Thao tác chính đi qua «SearchOrigin.parse», «ApiResponse.success», «service.list», «Integer.parseInt», «Boolean.parseBoolean».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!….equals(availableOnly) && !….equals(availableOnly)) → dừng bằng ngoại lệ».
     * H06081 · A00006.
     */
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
            if (!"true".equals(availableOnly) && !"false".equals(availableOnly))
                throw new BadRequestException("Trạng thái phòng trống phải là true hoặc false.");
            String effectiveLat = originLat != null ? originLat : latitude;
            String effectiveLng = originLng != null ? originLng : longitude;
            var origin = SearchOrigin.parse(effectiveLat, effectiveLng);
            return ApiResponse.success(service.list(Integer.parseInt(page), Integer.parseInt(size), q, location, price,
                    sort, type, amenities, Boolean.parseBoolean(availableOnly), origin, SearchOrigin.radius(radiusKm, origin)));
        } catch (NumberFormatException exception) {
            throw new BadRequestException("Trang và kích thước trang phải là số nguyên hợp lệ.");
        }
    }

    /*
     * Xử lý GET /api/properties/{propertyId}/room-types/{roomTypeId}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «roomTypeId» (Integer @PathVariable), «originLat» (String @RequestParam(required = false)), «originLng» (String @RequestParam(required = false)).
     * Trả về «ApiResponse<AccommodationSummary>».
     * Thao tác chính đi qua «ApiResponse.success», «service.detail», «SearchOrigin.parse».
     * H06082 · A00007.
     */
    @GetMapping("/{propertyId}/room-types/{roomTypeId}")
    public ApiResponse<AccommodationSummary> detail(@PathVariable Integer propertyId, @PathVariable Integer roomTypeId,
            @RequestParam(required = false) String originLat, @RequestParam(required = false) String originLng) {
        return ApiResponse.success(service.detail(propertyId, roomTypeId, SearchOrigin.parse(originLat, originLng)));
    }

    /*
     * Xử lý GET /api/properties/{propertyId}/room-types/{roomTypeId}/images/{imageId}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «roomTypeId» (Integer @PathVariable), «imageId» (Integer @PathVariable).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.image», «ResponseEntity.ok», «MediaType.parseMediaType», «image.contentType», «image.bytes».
     * H06083 · A00008.
     */
    @GetMapping("/{propertyId}/room-types/{roomTypeId}/images/{imageId}")
    public ResponseEntity<byte[]> image(@PathVariable Integer propertyId, @PathVariable Integer roomTypeId, @PathVariable Integer imageId) {
        var image = service.image(propertyId, roomTypeId, imageId);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType()))
                .header("Cache-Control", "no-store").header("X-Content-Type-Options", "nosniff").body(image.bytes());
    }

    /*
     * Xử lý GET /api/properties/{propertyId}/room-types/{roomTypeId}/details.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @PathVariable), «roomTypeId» (Integer @PathVariable), «originLat» (String @RequestParam(required = false)), «originLng» (String @RequestParam(required = false)).
     * Trả về «ApiResponse<AccommodationDetail>».
     * Thao tác chính đi qua «ApiResponse.success», «service.fullDetail», «SearchOrigin.parse».
     * H06084 · A00009.
     */
    @GetMapping("/{propertyId}/room-types/{roomTypeId}/details")
    public ApiResponse<AccommodationDetail> fullDetail(@PathVariable Integer propertyId, @PathVariable Integer roomTypeId,
            @RequestParam(required = false) String originLat, @RequestParam(required = false) String originLng) {
        return ApiResponse.success(service.fullDetail(propertyId, roomTypeId, SearchOrigin.parse(originLat, originLng)));
    }

    /*
     * Xử lý POST /api/properties/{propertyId}/reports.
     * Yêu cầu người dùng đã xác thực theo SecurityConfig (anyRequest().authenticated()).
     * Lưu báo cáo vào bảng reports (target_type = PROPERTY) để đội ngũ Staff kiểm duyệt.
     */
    @PostMapping("/{propertyId}/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PropertyReportService.SubmittedReport> reportProperty(
            @PathVariable Integer propertyId,
            @Valid @RequestBody PropertyReportRequest request) {
        return ApiResponse.success(
                "Đã gửi báo cáo thông tin nhà trọ.",
                propertyReports.submit(propertyId, request.roomTypeId(), request.reasonCode(), request.note())
        );
    }
}
