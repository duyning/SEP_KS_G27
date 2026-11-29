package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateStaffAccountRequest(
        @NotBlank(message = "Vui lòng nhập email hoặc số điện thoại.")
        @Size(max = 254, message = "Email hoặc số điện thoại quá dài.")
        String identifier,
        @Size(max = 100, message = "Họ và tên tối đa 100 ký tự.")
        String fullName) {}
