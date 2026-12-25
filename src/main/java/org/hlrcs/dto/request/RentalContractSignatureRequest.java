/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho thuê phòng · hợp đồng.
 * Được tham chiếu từ «RentalContractController.java», «RentalContractSigningController.java», «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractSignatureRequest», «OtpRequest», «SignaturePoint».
 * RentalContractSignatureRequest.java · F01458 · docs/modules/M03.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thuê phòng · hợp đồng. */
public record RentalContractSignatureRequest(
        /* Trường «documentHash» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="[a-f0-9]{64}") String documentHash,
        @AssertTrue(message="Vui lòng xác nhận đồng ý ký hợp đồng.") boolean confirmed,
        /* Trường «code» · mã có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
        @NotBlank @Pattern(regexp="[0-9]{6}") String code
) {
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý OTP. */
    public record OtpRequest(@NotBlank @Pattern(regexp="[a-f0-9]{64}") String documentHash) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SignaturePoint». */
    public record SignaturePoint(@NotNull @Min(0) @Max(600) Integer x,
                                 /* Trường «y» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                                 @NotNull @Min(0) @Max(200) Integer y) {}
}
