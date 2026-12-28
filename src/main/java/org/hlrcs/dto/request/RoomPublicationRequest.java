/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng.
 * Điểm đọc đầu tiên gồm «RoomPublicationRequest».
 * RoomPublicationRequest.java · F01462 · docs/modules/M05.md.
 */
package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;
import java.util.List;

/* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý phòng. */
public record RoomPublicationRequest(@NotNull @Positive Integer propertyId,
        /* Trường «roomIds» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
        @NotNull @Size(max=5000) List<@NotNull @Positive Integer> roomIds) {}
