package org.hlrcs.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.hlrcs.entity.RoomBill.InvoiceType;
import org.hlrcs.entity.RoomBill.Kind;
import org.hlrcs.entity.RoomBillPayment.Method;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class RoomBillingRequest {
    private RoomBillingRequest() {}

    public record Period(@NotNull @Positive Integer propertyId, @NotNull @Positive Integer roomId,
                         @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
                         @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month) {}

    public record Schedule(@NotNull @Valid Period period, @NotNull @Min(1) @Max(24) Integer cycleMonths,
                           @NotNull @Min(1) @Max(31) Integer dueDay, @NotNull LocalDate firstDueDate) {}

    public record Charge(@NotBlank @Size(max = 100) String label,
                         @NotNull @Positive @Digits(integer = 12, fraction = 0) BigDecimal amount) {}

    public record Draft(@NotNull @Valid Period period, @NotNull Kind kind, @PositiveOrZero Long revision,
                        @NotNull LocalDate dueDate, @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 0) BigDecimal rentAmount,
                        boolean includeUtilities,
                        @NotNull @Size(max = 20) List<@NotNull @Valid Charge> charges,
                        InvoiceType invoiceType) {
        public Draft(Period period, Kind kind, Long revision, LocalDate dueDate,
                     BigDecimal rentAmount, boolean includeUtilities, List<Charge> charges) {
            this(period, kind, revision, dueDate, rentAmount, includeUtilities, charges, null);
        }
    }

    public record Issue(@NotNull @PositiveOrZero Long revision) {}

    public record IssueAndSend(@NotNull @PositiveOrZero Long revision,
                               @NotEmpty @Size(max = 4) List<@NotBlank String> channels,
                               @NotBlank @Size(max = 64) String requestKey) {}

    public record Payment(@NotBlank @Pattern(regexp = "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}") String requestKey,
                          @NotNull @Positive @Digits(integer = 20, fraction = 0) BigDecimal amount,
                          @NotNull LocalDate paidOn, @NotNull Method method, @Size(max = 400) String note) {}

    public record BulkCreate(@NotNull @Positive Integer propertyId,
                             @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
                             @NotEmpty @Size(max = 100) List<@NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String> tenancyKeys,
                             boolean includeUtilities,
                             boolean issueImmediately,
                             Boolean requireCompleteUtilities,
                             Boolean sendEmail,
                             @Size(max = 64) String requestKey,
                             InvoiceType invoiceType) {
        public BulkCreate(Integer propertyId, String month, List<String> tenancyKeys,
                          boolean includeUtilities, boolean issueImmediately) {
            this(propertyId, month, tenancyKeys, includeUtilities, issueImmediately, null, null, null, null);
        }
        public BulkCreate(Integer propertyId, String month, List<String> tenancyKeys,
                          boolean includeUtilities, boolean issueImmediately,
                          Boolean requireCompleteUtilities, Boolean sendEmail, String requestKey) {
            this(propertyId, month, tenancyKeys, includeUtilities, issueImmediately,
                    requireCompleteUtilities, sendEmail, requestKey, null);
        }
    }

    public record CancelBill(@Size(max = 400) String reason) {}

    public record UpdateBillingEmail(@NotBlank @Size(max = 255) String email) {}

    public record EmailAction(@NotBlank @Size(max = 64) String requestKey) {}

    public record DispatchPreview(@NotEmpty @Size(max = 100) List<@NotNull @Positive Long> billIds) {}

    public record SendBill(@NotEmpty @Size(max = 4) List<@NotBlank String> channels,
                           @NotBlank @Size(max = 64) String requestKey) {}

    public record SendBatch(@NotEmpty @Size(max = 100) List<@NotNull @Positive Long> billIds,
                            @NotEmpty @Size(max = 4) List<@NotBlank String> channels,
                            @NotBlank @Size(max = 64) String requestKey) {}

    public record ProofSubmit(@NotNull @Positive @Digits(integer = 20, fraction = 0) BigDecimal amount,
                              @NotNull LocalDate paidOn,
                              @Size(max = 400) String note,
                              @Size(max = 7500000) String proofImageData,
                              Instant reportedPaymentAt,
                              @Size(max = 64) String idempotencyKey) {
        public ProofSubmit(BigDecimal amount, LocalDate paidOn, String note, String proofImageData) {
            this(amount, paidOn, note, proofImageData, null, null);
        }
    }

    public record ProofReview(@Size(max = 400) String reviewNote,
                              @Pattern(regexp = "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}") String requestKey,
                              @Positive @Digits(integer = 20, fraction = 0) BigDecimal confirmedAmount,
                              LocalDate receivedOn,
                              Method method) {
        public ProofReview(String reviewNote, String requestKey) {
            this(reviewNote, requestKey, null, null, null);
        }
    }
}
