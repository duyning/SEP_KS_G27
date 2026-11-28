package org.hlrcs.dto.request;

import jakarta.validation.constraints.*;

public record RentalContractSignatureRequest(
        @NotBlank @Pattern(regexp="[a-f0-9]{64}") String documentHash,
        @AssertTrue(message="Vui lòng xác nhận đồng ý ký hợp đồng.") boolean confirmed,
        @NotBlank @Pattern(regexp="[0-9]{6}") String code
) {
    public record OtpRequest(@NotBlank @Pattern(regexp="[a-f0-9]{64}") String documentHash) {}

    public record SignaturePoint(@NotNull @Min(0) @Max(600) Integer x,
                                 @NotNull @Min(0) @Max(200) Integer y) {}
}
