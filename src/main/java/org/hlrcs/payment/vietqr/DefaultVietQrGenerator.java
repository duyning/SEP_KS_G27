/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho mã QR.
 * Phụ thuộc nội bộ gồm «Service.java», «QrImageRenderer.java», «VietQrPayloadGenerator.java», «VietQrPayloadValidator.java».
 * Điểm đọc đầu tiên gồm «DefaultVietQrGenerator», «generate».
 * DefaultVietQrGenerator.java · F01615 · docs/modules/M02.md.
 */
package org.hlrcs.payment.vietqr;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Base64;

/* Cung cấp «DefaultVietQrGenerator» trong phạm vi mã QR. */
@Service
@RequiredArgsConstructor
public class DefaultVietQrGenerator implements VietQrGenerator {

    public static final int DEFAULT_QR_SIZE = 320;

    private final VietQrPayloadGenerator payloadGenerator;
    private final VietQrPayloadValidator payloadValidator;
    private final QrImageRenderer imageRenderer;

    /*
     * Thao tác chính đi qua «generate».
     * Đầu vào gồm «request» · yêu cầu (Request).
     * Trả về «Result».
     * Điểm gọi trong mã gồm «DefaultVietQrGenerator.generate».
     */
    @Override
    public Result generate(Request request) {
        return generate(request, DEFAULT_QR_SIZE);
    }

    /*
     * Thao tác chính đi qua «VietQrPayloadGenerator.normalizeBin», «request.bankBin», «VietQrPayloadGenerator.normalizeAccountNumber», «request.accountNumber», «VietQrPayloadGenerator.sanitizeTransferContent».
     * Đầu vào gồm «request» · yêu cầu (Request), «imageSize» (int).
     * Trả về «Result».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(request == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DefaultVietQrGenerator.generate».
     */
    @Override
    public Result generate(Request request, int imageSize) {
        if (request == null) {
            throw new IllegalArgumentException("Thiếu thông tin yêu cầu tạo VietQR.");
        }
        String cleanBin = VietQrPayloadGenerator.normalizeBin(request.bankBin());
        String cleanAcc = VietQrPayloadGenerator.normalizeAccountNumber(request.accountNumber());
        String cleanMemo = VietQrPayloadGenerator.sanitizeTransferContent(request.paymentCode());
        BigDecimal effectiveAmount = request.amount() != null && request.amount().signum() > 0
                ? request.amount().setScale(0)
                : null;

        String payload = payloadGenerator.buildPayload(cleanBin, cleanAcc, effectiveAmount, cleanMemo);
        // Self-verify TLV structure and CRC16 before rendering!
        payloadValidator.parseAndValidate(payload);

        byte[] pngBytes = imageRenderer.renderPngBytes(payload, imageSize);
        String pngDataUrl = "data:image/png;base64," + Base64.getEncoder().encodeToString(pngBytes);
        String svg = imageRenderer.renderSvg(payload, imageSize);

        return new Result(
                payload,
                pngDataUrl,
                pngBytes,
                svg,
                cleanBin,
                request.bankCode(),
                request.bankName(),
                request.bankShortName(),
                request.bankLogoUrl(),
                cleanAcc,
                request.accountHolder(),
                effectiveAmount != null ? effectiveAmount : BigDecimal.ZERO,
                cleanMemo,
                effectiveAmount != null
        );
    }
}
