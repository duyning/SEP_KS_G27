/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho mã QR.
 * Được tham chiếu từ «BankAccountService.java», «InvoicePaymentService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VietQrGenerator», «Request», «Result», «generate».
 * VietQrGenerator.java · F01618 · docs/modules/M02.md.
 */
package org.hlrcs.payment.vietqr;

import java.math.BigDecimal;

/* Định nghĩa giao diện mà các thành phần xử lý mã QR dùng chung. */
/**
 * Abstraction for generating offline NAPAS VietQR / EMVCo Merchant-Presented QR payloads and images.
 */
public interface VietQrGenerator {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Request». */
    record Request(
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            BigDecimal amount,
            String paymentCode
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Result». */
    record Result(
            String qrPayload,
            String qrPngDataUrl,
            byte[] qrPngBytes,
            String qrSvg,
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder,
            BigDecimal amount,
            String transferContent,
            boolean dynamicAmount
    ) {}

    /*
     * Xử lý «generate» trong phạm vi mã QR.
     * Đầu vào gồm «request» · yêu cầu (Request).
     * Trả về «Result».
     * Điểm gọi trong mã gồm «BankAccountService.generateStaticQrPreview», «BankAccountService.generateDraftStaticQrPreview», «InvoicePaymentService.renderQrForRecipient».
     */
    Result generate(Request request);

    /*
     * Xử lý «generate» trong phạm vi mã QR.
     * Đầu vào gồm «request» · yêu cầu (Request), «imageSize» (int).
     * Trả về «Result».
     * Điểm gọi trong mã gồm «BankAccountService.generateStaticQrPreview», «BankAccountService.generateDraftStaticQrPreview», «InvoicePaymentService.renderQrForRecipient».
     */
    Result generate(Request request, int imageSize);
}
