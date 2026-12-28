/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho dịch vụ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ApiResponse.java», «ServiceRatingService.java», «StaffService.java».
 * Điểm đọc đầu tiên gồm «ServiceRatingController», «Input», «Reply», «list», «submit», «reply», «image».
 * ServiceRatingController.java · F01398 · docs/modules/M12.md. Tra chính sách và kiểu dữ liệu từ A00359 đến A00362 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.ServiceRatingService;
import org.hlrcs.service.StaffService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

/* Tiếp nhận HTTP cho dịch vụ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController @RequiredArgsConstructor
public class ServiceRatingController {
    private final ServiceRatingService service;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Input». */
    public record Input(@NotNull @DecimalMin("0") @DecimalMax("5") @Digits(integer = 1, fraction = 0) java.math.BigDecimal stars,
                        /* Trường «content» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                        @NotBlank @Size(max = 3000) String content) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Reply». */
    public record Reply(@NotBlank @Size(max = 3000) String content) {}
    /*
     * Xử lý GET /api/services/{id}/ratings.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «stars» (Integer @RequestParam(required = false)), «page» · trang kết quả (int @RequestParam(defaultValue = …)).
     * Trả về «ApiResponse<ServiceRatingService.Results>».
     * Thao tác chính đi qua «ApiResponse.success», «service.list».
     * H06441 · A00359.
     */
    @GetMapping("/api/services/{id}/ratings")
    public ApiResponse<ServiceRatingService.Results> list(@PathVariable Integer id, @RequestParam(required = false) Integer stars, @RequestParam(defaultValue = "0") int page) {
        return ApiResponse.success(service.list(id, stars, page));
    }
    /*
     * Xử lý POST /api/services/{id}/ratings.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «input» (Input @Valid @RequestPart(…)), «images» (List<MultipartFile> @RequestPart(value = …, required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ResponseEntity<ApiResponse<ServiceRatingService.Rating>>».
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.success», «service.submit», «input.stars», «input.content».
     * H06442 · A00360.
     */
    @PostMapping(value = "/api/services/{id}/ratings", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ServiceRatingService.Rating>> submit(@PathVariable Integer id, @Valid @RequestPart("details") Input input,
            @RequestPart(value = "image", required = false) List<MultipartFile> images) throws IOException {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(service.submit(id, input.stars().intValueExact(), input.content(), images)));
    }
    /*
     * Xử lý POST /api/service-ratings/{id}/reply.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «input» (Reply @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("isAuthenticated()").
     * Trả về «ApiResponse<ServiceRatingService.Rating>».
     * Thao tác chính đi qua «ApiResponse.success», «service.reply», «input.content».
     * Lời gọi cùng phương thức và đường dẫn gồm «services-api.ts · replyRating».
     * H06443 · A00361.
     */
    @PostMapping("/api/service-ratings/{id}/reply")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<ServiceRatingService.Rating> reply(@PathVariable Integer id, @Valid @RequestBody Reply input) {
        return ApiResponse.success(service.reply(id, input.content()));
    }
    /*
     * Xử lý GET /api/services/{id}/ratings/{ratingId}/images/{index}.
     * Quy tắc HTTP theo SecurityConfig — Công khai ở bộ lọc. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «ratingId» (Integer @PathVariable), «index» (int @PathVariable).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «imageResponse», «service.image».
     * H06444 · A00362.
     */
    @GetMapping("/api/services/{id}/ratings/{ratingId}/images/{index}")
    public ResponseEntity<byte[]> image(@PathVariable Integer id, @PathVariable Integer ratingId, @PathVariable int index) {
        return imageResponse(service.image(id, ratingId, index));
    }
    /*
     * Thao tác chính đi qua «ResponseEntity.ok», «MediaType.parseMediaType», «file.contentType», «CacheControl.noStore», «file.bytes».
     * Đầu vào gồm «file» · tệp (StaffService.FileContent).
     * Trả về «ResponseEntity<byte[]>».
     * Điểm gọi trong mã gồm «ServiceRatingController.image».
     */
    static ResponseEntity<byte[]> imageResponse(StaffService.FileContent file) {
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(file.contentType())).cacheControl(CacheControl.noStore())
                .header("X-Content-Type-Options", "nosniff").body(file.bytes());
    }
}
