package org.hlrcs.payment.vietqr;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class DefaultVietQrGenerator implements VietQrGenerator {

    public static final int DEFAULT_QR_SIZE = 320;

    private final VietQrPayloadGenerator payloadGenerator;
    private final VietQrPayloadValidator payloadValidator;
    private final QrImageRenderer imageRenderer;

    @Override
    public Result generate(Request request) {
        return generate(request, DEFAULT_QR_SIZE);
    }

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
