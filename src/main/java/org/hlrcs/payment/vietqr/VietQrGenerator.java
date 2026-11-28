package org.hlrcs.payment.vietqr;

import java.math.BigDecimal;

/**
 * Abstraction for generating offline NAPAS VietQR / EMVCo Merchant-Presented QR payloads and images.
 */
public interface VietQrGenerator {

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

    Result generate(Request request);

    Result generate(Request request, int imageSize);
}
