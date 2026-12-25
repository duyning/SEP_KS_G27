/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho dịch vụ · đăng ký rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «ServiceRegistrationRequest.java», «ServiceResubmissionRequest.java», «ApiResponse.java», «ServiceCategoryRepository.java», «ServiceRegistrationService.java».
 * Điểm đọc đầu tiên gồm «ServiceRegistrationController», «Category», «CancellationRequest», «remove», «cancel», «categories», «current».
 * ServiceRegistrationController.java · F01399 · docs/modules/M12.md. Bảng liên quan gồm service_categories. Tra chính sách và kiểu dữ liệu từ A00363 đến A00373 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ServiceRegistrationRequest;
import org.hlrcs.dto.request.ServiceResubmissionRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.repository.ServiceCategoryRepository;
import org.hlrcs.service.ServiceRegistrationService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/* Tiếp nhận HTTP cho dịch vụ · đăng ký và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/service-registrations")
public class ServiceRegistrationController {
    private final ServiceRegistrationService service;
    private final ServiceCategoryRepository categories;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Category». */
    public record Category(Integer categoryId, String name) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «CancellationRequest». */
    public record CancellationRequest(@jakarta.validation.constraints.NotNull @jakarta.validation.constraints.Min(0) Integer revision) {}

    /*
     * Xử lý POST /api/service-registrations/services/{id}/remove.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (CancellationRequest @Valid @RequestBody).
     * Trả về «ApiResponse<ServiceRegistrationService.RegistrationInfo>».
     * Thao tác chính đi qua «ApiResponse.success», «service.remove», «request.revision».
     * H06446 · A00363.
     */
    @PostMapping("/services/{id}/remove")
    public ApiResponse<ServiceRegistrationService.RegistrationInfo> remove(@PathVariable Integer id,
            @Valid @RequestBody CancellationRequest request) {
        return ApiResponse.success(service.remove(id, request.revision()));
    }

    /*
     * Xử lý POST /api/service-registrations/{id}/cancel.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «request» · yêu cầu (CancellationRequest @Valid @RequestBody).
     * Trả về «ApiResponse<ServiceRegistrationService.RegistrationInfo>».
     * Thao tác chính đi qua «ApiResponse.success», «service.cancel», «request.revision».
     * Lời gọi cùng phương thức và đường dẫn gồm «services-api.ts · cancelRegistration».
     * H06447 · A00364.
     */
    @PostMapping("/{id}/cancel")
    public ApiResponse<ServiceRegistrationService.RegistrationInfo> cancel(@PathVariable Integer id,
            @Valid @RequestBody CancellationRequest request) {
        return ApiResponse.success(service.cancel(id, request.revision()));
    }

    /*
     * Xử lý GET /api/service-registrations/categories.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<Category>>».
     * Thao tác chính đi qua «ApiResponse.success», «categories.findAll», «org.springframework.data.domain.Sort.by», «c.getCategoryId», «c.getName».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-registration.js · categories».
     * H06448 · A00365 · service_categories.
     */
    @GetMapping("/categories")
    public ApiResponse<List<Category>> categories() {
        return ApiResponse.success(categories.findAll(org.springframework.data.domain.Sort.by("categoryId")).stream()
                .map(c -> new Category(c.getCategoryId(), c.getName())).toList());
    }

    /*
     * Xử lý GET /api/service-registrations/current.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<ServiceRegistrationService.State>».
     * Thao tác chính đi qua «ApiResponse.success», «service.current».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-registration.js · current», «services-api.ts · currentRegistration».
     * H06449 · A00366.
     */
    @GetMapping("/current")
    public ApiResponse<ServiceRegistrationService.State> current() { return ApiResponse.success(service.current()); }

    /*
     * Xử lý GET /api/service-registrations/mine.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<ServiceRegistrationService.RegistrationInfo>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.mine».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-registration.js · mine», «services-api.ts · myRegistrations».
     * H06450 · A00367.
     */
    @GetMapping("/mine")
    public ApiResponse<List<ServiceRegistrationService.RegistrationInfo>> mine() { return ApiResponse.success(service.mine()); }

    /*
     * Xử lý GET /api/service-registrations/services.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Trả về «ApiResponse<List<ServiceRegistrationService.RegistrationInfo>>».
     * Thao tác chính đi qua «ApiResponse.success», «service.myServices».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-registration.js · services».
     * H06451 · A00368.
     */
    @GetMapping("/services")
    public ApiResponse<List<ServiceRegistrationService.RegistrationInfo>> myServices() { return ApiResponse.success(service.myServices()); }

    /*
     * Xử lý POST /api/service-registrations/services/{id}/changes.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «details» (org.hlrcs.dto.request.ServiceChangeRequest @Valid @RequestPart(…)), «image» (List<MultipartFile> @RequestPart(value = …, required = false)), «idCardFront» (MultipartFile @RequestPart(value = …, required = false)), «idCardBack» (MultipartFile @RequestPart(value = …, required = false)).
     * Trả về «ApiResponse<ServiceRegistrationService.RegistrationInfo>».
     * Thao tác chính đi qua «ApiResponse.success», «service.change».
     * H06452 · A00369.
     */
    @PostMapping(value = "/services/{id}/changes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<ServiceRegistrationService.RegistrationInfo> change(@PathVariable Integer id,
            @Valid @RequestPart("details") org.hlrcs.dto.request.ServiceChangeRequest details,
            @RequestPart(value = "image", required = false) List<MultipartFile> image,
            @RequestPart(value = "idCardFront", required = false) MultipartFile idCardFront,
            @RequestPart(value = "idCardBack", required = false) MultipartFile idCardBack,
            @RequestPart(value = "documents", required = false) List<MultipartFile> documents) throws IOException {
        return ApiResponse.success(service.change(id, details, image, idCardFront, idCardBack, documents));
    }

    /*
     * Xử lý GET /api/service-registrations/{id}/image.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «index» (int @RequestParam(defaultValue = …)).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.image», «ResponseEntity.ok», «MediaType.parseMediaType», «image.contentType», «CacheControl.noStore».
     * H06453 · A00370.
     */
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> image(@PathVariable Integer id, @RequestParam(defaultValue = "0") int index) {
        var image = service.image(id, index);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(image.contentType())).header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore()).body(image.bytes());
    }

    /*
     * Xử lý POST /api/service-registrations.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «details» (ServiceRegistrationRequest @Valid @RequestPart(…)), «documents» (List<MultipartFile> @RequestPart(value = …, required = false)), «image» (List<MultipartFile> @RequestPart(value = …, required = false)), «idCardFront» (MultipartFile @RequestPart(value = …, required = false)), «idCardBack» (MultipartFile @RequestPart(value = …, required = false)).
     * Trả về «ResponseEntity<ApiResponse<ServiceRegistrationService.RegistrationInfo>>».
     * Thao tác chính đi qua «ResponseEntity.status», «ApiResponse.success», «service.submit».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-registration.js · submit».
     * H06454 · A00371.
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ServiceRegistrationService.RegistrationInfo>> submit(
            @Valid @RequestPart("details") ServiceRegistrationRequest details,
            @RequestPart(value = "documents", required = false) List<MultipartFile> documents,
            @RequestPart(value = "image", required = false) List<MultipartFile> image,
            @RequestPart(value = "idCardFront", required = false) MultipartFile idCardFront,
            @RequestPart(value = "idCardBack", required = false) MultipartFile idCardBack) throws IOException {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(service.submit(details, documents, image, idCardFront, idCardBack)));
    }

    /*
     * Xử lý GET /api/service-registrations/documents/{id}.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable).
     * Trả về «ResponseEntity<byte[]>».
     * Thao tác chính đi qua «service.document», «ResponseEntity.ok», «MediaType.parseMediaType», «file.getContentType», «ContentDisposition.attachment».
     * Lời gọi cùng phương thức và đường dẫn gồm «service-registration.js · document».
     * H06455 · A00372.
     */
    @GetMapping("/documents/{id}")
    public ResponseEntity<byte[]> document(@PathVariable Integer id) {
        var file = service.document(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(file.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(file.getDocumentName(), StandardCharsets.UTF_8).build().toString())
                .header("X-Content-Type-Options", "nosniff").cacheControl(CacheControl.noStore()).body(file.getFileContent());
    }
    /*
     * Xử lý POST /api/service-registrations/{id}/resubmit.
     * Quy tắc HTTP theo SecurityConfig — Đã xác thực. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Integer @PathVariable), «details» (ServiceResubmissionRequest @Valid @RequestPart(…)), «documents» (List<MultipartFile> @RequestPart(value = …, required = false)), «image» (List<MultipartFile> @RequestPart(value = …, required = false)), «idCardFront» (MultipartFile @RequestPart(value = …, required = false)), «idCardBack» (MultipartFile @RequestPart(value = …, required = false)).
     * Trả về «ApiResponse<ServiceRegistrationService.RegistrationInfo>».
     * Thao tác chính đi qua «ApiResponse.success», «service.resubmit».
     * H06456 · A00373.
     */
    @PostMapping(value = "/{id}/resubmit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<ServiceRegistrationService.RegistrationInfo> resubmit(@PathVariable Integer id,
            @Valid @RequestPart("details") ServiceResubmissionRequest details,
            @RequestPart(value = "documents", required = false) List<MultipartFile> documents,
            @RequestPart(value = "image", required = false) List<MultipartFile> image,
            @RequestPart(value = "idCardFront", required = false) MultipartFile idCardFront,
            @RequestPart(value = "idCardBack", required = false) MultipartFile idCardBack) throws IOException {
        return ApiResponse.success(service.resubmit(id, details, documents, image, idCardFront, idCardBack));
    }
}
