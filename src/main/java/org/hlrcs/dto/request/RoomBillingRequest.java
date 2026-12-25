/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Định nghĩa dữ liệu đầu vào hoặc đầu ra cho phòng · hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «RoomBill.java», «RoomBillPayment.java», «RoomUtilityMeterBaseline.java».
 * Được tham chiếu từ «HostPaymentSubmissionController.java», «InvoicePaymentController.java», «RoomBillingController.java», «TenantBillingController.java», «BillingTestDataService.java», «BillingEmailService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillingRequest», «Period», «Schedule», «Charge», «Draft», «Issue», «IssueAndSend».
 * RoomBillingRequest.java · F01460 · docs/modules/M02.md.
 */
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

/* Cung cấp «RoomBillingRequest» trong phạm vi phòng · hóa đơn và công nợ. */
public final class RoomBillingRequest {
    /* Khởi tạo «RoomBillingRequest» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private RoomBillingRequest() {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Period». */
    public record Period(@NotNull @Positive Integer propertyId, @NotNull @Positive Integer roomId,
                         /* Trường «tenancyKey» có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                         @NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String tenancyKey,
                         /* Trường «month» · kỳ tháng có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                         @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Schedule». */
    public record Schedule(@NotNull @Valid Period period, @NotNull @Min(1) @Max(24) Integer cycleMonths,
                           /* Trường «dueDay» có ràng buộc «@NotNull», «@Min», «@Max» khi được kiểm tra bằng Bean Validation. */
                           @NotNull @Min(1) @Max(31) Integer dueDay, @NotNull LocalDate firstDueDate) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Charge». */
    public record Charge(@NotBlank @Size(max = 100) String label,
                         /* Trường «amount» · số tiền có ràng buộc «@NotNull», «@Positive», «@Digits» khi được kiểm tra bằng Bean Validation. */
                         @NotNull @Positive @Digits(integer = 12, fraction = 0) BigDecimal amount) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Draft». */
    public record Draft(@NotNull @Valid Period period, @NotNull Kind kind, @PositiveOrZero Long revision,
                        /* Trường «dueDate» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
                        @NotNull LocalDate dueDate, @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 0) BigDecimal rentAmount,
                        boolean includeUtilities,
                        /* Trường «charges» có ràng buộc «@NotNull», «@Size» khi được kiểm tra bằng Bean Validation. */
                        @NotNull @Size(max = 20) List<@NotNull @Valid Charge> charges,
                        InvoiceType invoiceType) {
        /*
         * Khởi tạo «Draft» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «period» (Period), «kind» (Kind), «revision» (Long), «dueDate» (LocalDate), «rentAmount» (BigDecimal), «includeUtilities» (boolean), «charges» (List<Charge>).
         * Thao tác chính đi qua «this».
         */
        public Draft(Period period, Kind kind, Long revision, LocalDate dueDate,
                     BigDecimal rentAmount, boolean includeUtilities, List<Charge> charges) {
            this(period, kind, revision, dueDate, rentAmount, includeUtilities, charges, null);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Issue». */
    public record Issue(@NotNull @PositiveOrZero Long revision) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «IssueAndSend». */
    public record IssueAndSend(@NotNull @PositiveOrZero Long revision,
                               /* Trường «channels» có ràng buộc «@NotEmpty», «@Size» khi được kiểm tra bằng Bean Validation. */
                               @NotEmpty @Size(max = 4) List<@NotBlank String> channels,
                               /* Trường «requestKey» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                               /* requestKey — định danh cho phép nhận biết lần gửi lại cùng yêu cầu. */
                               @NotBlank @Size(max = 64) String requestKey) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý thanh toán. */
    public record Payment(@NotBlank @Pattern(regexp = "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}") String requestKey,
                          /* Trường «amount» · số tiền có ràng buộc «@NotNull», «@Positive», «@Digits» khi được kiểm tra bằng Bean Validation. */
                          @NotNull @Positive @Digits(integer = 20, fraction = 0) BigDecimal amount,
                          /* Trường «paidOn» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
                          @NotNull LocalDate paidOn, @NotNull Method method, @Size(max = 400) String note) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BulkCreate». */
    public record BulkCreate(@NotNull @Positive Integer propertyId,
                             /* Trường «month» · kỳ tháng có ràng buộc «@NotBlank», «@Pattern» khi được kiểm tra bằng Bean Validation. */
                             @NotBlank @Pattern(regexp = "[0-9]{4}-(0[1-9]|1[0-2])") String month,
                             /* Trường «tenancyKeys» có ràng buộc «@NotEmpty», «@Size» khi được kiểm tra bằng Bean Validation. */
                             @NotEmpty @Size(max = 100) List<@NotBlank @Pattern(regexp = "[tc]-[0-9]{1,18}") String> tenancyKeys,
                             boolean includeUtilities,
                             boolean issueImmediately,
                             Boolean requireCompleteUtilities,
                             Boolean sendEmail,
                             /* Trường «requestKey» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
                             /* requestKey — định danh cho phép nhận biết lần gửi lại cùng yêu cầu. */
                             @Size(max = 64) String requestKey,
                             InvoiceType invoiceType) {
        /*
         * Khởi tạo «BulkCreate» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «propertyId» · nhà trọ (Integer), «month» · kỳ tháng (String), «tenancyKeys» (List<String>), «includeUtilities» (boolean), «issueImmediately» (boolean).
         * Thao tác chính đi qua «this».
         */
        public BulkCreate(Integer propertyId, String month, List<String> tenancyKeys,
                          boolean includeUtilities, boolean issueImmediately) {
            this(propertyId, month, tenancyKeys, includeUtilities, issueImmediately, null, null, null, null);
        }
        /*
         * Khởi tạo «BulkCreate» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «propertyId» · nhà trọ (Integer), «month» · kỳ tháng (String), «tenancyKeys» (List<String>), «includeUtilities» (boolean), «issueImmediately» (boolean), «requireCompleteUtilities» (Boolean), «sendEmail» (Boolean), «requestKey» (String).
         * Thao tác chính đi qua «this».
         */
        public BulkCreate(Integer propertyId, String month, List<String> tenancyKeys,
                          boolean includeUtilities, boolean issueImmediately,
                          Boolean requireCompleteUtilities, Boolean sendEmail, String requestKey) {
            this(propertyId, month, tenancyKeys, includeUtilities, issueImmediately,
                    requireCompleteUtilities, sendEmail, requestKey, null);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn. */
    public record CancelBill(@Size(max = 400) String reason) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn và công nợ · email. */
    public record UpdateBillingEmail(@NotBlank @Size(max = 255) String email) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý email. */
    public record EmailAction(@NotBlank @Size(max = 64) String requestKey) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «DispatchPreview». */
    public record DispatchPreview(@NotEmpty @Size(max = 100) List<@NotNull @Positive Long> billIds) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hóa đơn. */
    public record SendBill(@NotEmpty @Size(max = 4) List<@NotBlank String> channels,
                           /* Trường «requestKey» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                           /* requestKey — định danh cho phép nhận biết lần gửi lại cùng yêu cầu. */
                           @NotBlank @Size(max = 64) String requestKey) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SendBatch». */
    public record SendBatch(@NotEmpty @Size(max = 100) List<@NotNull @Positive Long> billIds,
                            /* Trường «channels» có ràng buộc «@NotEmpty», «@Size» khi được kiểm tra bằng Bean Validation. */
                            @NotEmpty @Size(max = 4) List<@NotBlank String> channels,
                            /* Trường «requestKey» có ràng buộc «@NotBlank», «@Size» khi được kiểm tra bằng Bean Validation. */
                            /* requestKey — định danh cho phép nhận biết lần gửi lại cùng yêu cầu. */
                            @NotBlank @Size(max = 64) String requestKey) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ProofSubmit». */
    public record ProofSubmit(@NotNull @Positive @Digits(integer = 20, fraction = 0) BigDecimal amount,
                              /* Trường «paidOn» có ràng buộc «@NotNull» khi được kiểm tra bằng Bean Validation. */
                              @NotNull LocalDate paidOn,
                              /* Trường «note» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
                              @Size(max = 400) String note,
                              /* Trường «proofImageData» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
                              @Size(max = 7500000) String proofImageData,
                              Instant reportedPaymentAt,
                              /* Trường «idempotencyKey» có ràng buộc «@Size» khi được kiểm tra bằng Bean Validation. */
                              @Size(max = 64) String idempotencyKey) {
        /*
         * Khởi tạo «ProofSubmit» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «amount» · số tiền (BigDecimal), «paidOn» (LocalDate), «note» (String), «proofImageData» (String).
         * Thao tác chính đi qua «this».
         */
        public ProofSubmit(BigDecimal amount, LocalDate paidOn, String note, String proofImageData) {
            this(amount, paidOn, note, proofImageData, null, null);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ProofReview». */
    public record ProofReview(@Size(max = 400) String reviewNote,
                              /* Trường «requestKey» có ràng buộc «@Pattern» khi được kiểm tra bằng Bean Validation. */
                              /* requestKey — định danh cho phép nhận biết lần gửi lại cùng yêu cầu. */
                              @Pattern(regexp = "[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}") String requestKey,
                              /* Trường «confirmedAmount» có ràng buộc «@Positive», «@Digits» khi được kiểm tra bằng Bean Validation. */
                              @Positive @Digits(integer = 20, fraction = 0) BigDecimal confirmedAmount,
                              LocalDate receivedOn,
                              Method method) {
        /*
         * Khởi tạo «ProofReview» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «reviewNote» (String), «requestKey» (String).
         * Thao tác chính đi qua «this».
         */
        public ProofReview(String reviewNote, String requestKey) {
            this(reviewNote, requestKey, null, null, null);
        }
    }
}
