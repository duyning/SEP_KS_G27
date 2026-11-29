package org.hlrcs.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;

public record RoomVisibilityRequest(
        @NotNull @Positive Integer propertyId,
        @NotEmpty @Size(max = 200) List<@NotNull @Positive Integer> roomIds,
        @NotNull Boolean publicVisible) {}
