/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Được tham chiếu từ «HostRoomsController.java», «HostRoomsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomVisibilityRequest».
 * RoomVisibilityRequest.java · F01469 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
public record RoomVisibilityRequest(
        /* Trường «propertyId» · nhà trọ có ràng buộc «@NotNull», «@Positive» khi được kiểm tra bằng Bean Validation. */
        /* propertyId — khóa nhà trọ dùng để giới hạn phạm vi tra cứu. */
        @NotNull @Positive Integer propertyId,
        /* Trường «roomIds» có ràng buộc «@NotEmpty», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotEmpty @Size(max = 200) List<@NotNull @Positive Integer> roomIds,
        /* Trường «publicVisible» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
        /* publicVisible — true cho phép hiển thị công khai khi đạt các điều kiện khác, false giữ phòng riêng tư. */
        @NotNull Boolean publicVisible) {}
