/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho cộng đồng · bài đăng.
 * Được tham chiếu từ «CommunityController.java», «CommunityService.java», «CommunityContactValidationTests.java», «CommunityCreatePostFormValidationTest.java», «CommunityPostFormFieldTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityPostRequest», «clean».
 * CommunityPostRequest.java · F01444 · docs/modules/M08.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cộng đồng · bài đăng. */
/** The fields exposed by the existing community form; identity/status come from the server. */
public record CommunityPostRequest(
        /* Trường «type» · loại có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng chọn chuyên mục.")
        @Pattern(regexp = "ROOM_TRANSFER|ROOMMATE|SECOND_HAND", message = "Chuyên mục bài viết không hợp lệ.")
        String type,
        /* Trường «title» · tiêu đề có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập tiêu đề.")
        @Size(min = 10, max = 100, message = "Tiêu đề cần từ 10 đến 100 ký tự.")
        String title,
        /* Trường «content» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập nội dung.")
        @Size(min = 10, max = 2500, message = "Nội dung cần từ 10 đến 2500 ký tự.")
        String content,
        @DecimalMin(value = "0", message = "Giá không được âm.")
        @DecimalMax(value = "1000000000", message = "Giá không được vượt quá 1 tỷ đồng.")
        @Digits(integer = 10, fraction = 0, message = "Giá phải là số nguyên đồng.")
        BigDecimal price,
        /* Trường «location» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập khu vực.")
        @Size(min = 5, max = 255, message = "Khu vực cần từ 5 đến 255 ký tự.")
        String location,
        /* Trường «authorName» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập tên liên hệ.")
        @Size(min = 2, max = 50, message = "Tên liên hệ cần từ 2 đến 50 ký tự.")
        String authorName,
        /* Trường «authorPhone» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank(message = "Vui lòng nhập số điện thoại liên hệ.")
        @Pattern(regexp = "(?:0|\\+84)[35789]\\d{8}", message = "Số điện thoại Việt Nam không hợp lệ (ví dụ 0912345678 hoặc +84912345678).")
        String authorPhone,
        /* Trường «facebookUrl» có ràng buộc «@Size», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 500, message = "Link Facebook không được vượt quá 500 ký tự.")
        @Pattern(regexp = "(?:https://(?:(?:www\\.|m\\.)?facebook\\.com|(?:www\\.)?fb\\.com)/[^\\s\\\\]+)?", message = "Nhập link Facebook HTTPS hợp lệ, ví dụ https://www.facebook.com/tennguoidung.")
        String facebookUrl,
        /* Trường «zaloUrl» có ràng buộc «@Size», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 500, message = "Link Zalo không được vượt quá 500 ký tự.")
        @Pattern(regexp = "(?:https://(?:www\\.)?zalo\\.me/[^\\s\\\\]+)?", message = "Nhập link Zalo HTTPS hợp lệ, ví dụ https://zalo.me/0912345678.")
        String zaloUrl,
        /* Trường «retainedImageIds» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 6, message = "Mỗi bài viết được tối đa 6 ảnh.")
        List<@NotNull @Positive Integer> retainedImageIds,
        /* Trường «retainedVideoIds» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 1, message = "Mỗi bài viết được tối đa 1 video.")
        List<@NotNull @Positive Integer> retainedVideoIds,
        /* Trường «contentFormat» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
        @Size(max = 300000, message = "Nội dung có quá nhiều định dạng.")
        String contentFormat
) {
    /*
     * Khởi tạo «CommunityPostRequest» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «type» · loại (String @NotBlank(message = …) @Pattern(regexp = …, message = …)), «title» · tiêu đề (String @NotBlank(message = …) @Size(min = 10, max = 100, message = …)), «content» (String @NotBlank(message = …) @Size(min = 10, max = 2500, message = …)), «price» · đơn giá (kiểu khai báo), «location» (String @NotBlank(message = …) @Size(min = 5, max = 255, message = …)), «authorName» (String @NotBlank(message = …) @Size(min = 2, max = 50, message = …)), «authorPhone» (String @NotBlank(message = …) @Pattern(regexp = …, message = …)), «facebookUrl» (String @Size(max = 500, message = …) @Pattern(regexp = …, message = …)), «zaloUrl» (String @Size(max = 500, message = …) @Pattern(regexp = …, message = …)), «retainedImageIds» (List<@NotNull @Positive Integer> @Size(max = 6, message = …)), «retainedVideoIds» (List<@NotNull @Positive Integer> @Size(max = 1, message = …)), «contentFormat» (String @Size(max = 300000, message = …)).
     * Thao tác chính đi qua «clean», «authorPhone.trim».
     */
    public CommunityPostRequest {
        type = clean(type);
        title = clean(title);
        content = clean(content);
        location = clean(location);
        authorName = clean(authorName);
        authorPhone = authorPhone == null ? null : authorPhone.trim().replaceAll("[\\s.-]", "");
        facebookUrl = clean(facebookUrl);
        zaloUrl = clean(zaloUrl);
    }

    /*
     * Thao tác chính đi qua «value.strip».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityPostRequest.CommunityPostRequest».
     */
    private static String clean(String value) { return value == null ? null : value.strip(); }
}
