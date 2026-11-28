package org.hlrcs.service;

import org.hlrcs.payment.vietqr.QrImageRenderer;
import org.hlrcs.payment.vietqr.VietQrPayloadGenerator;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

/**
 * Generates standard EMVCo VietQR (NAPAS 247) payloads with CRC16-CCITT checksums
 * and renders crisp PNG QR data URLs using ZXing (no external CDN dependency).
 * Delegates payload building and rendering to VietQrPayloadGenerator and QrImageRenderer.
 */
@Service
public class VietQrService {

    private final VietQrPayloadGenerator payloadGenerator;
    private final QrImageRenderer imageRenderer;

    public VietQrService(VietQrPayloadGenerator payloadGenerator, QrImageRenderer imageRenderer) {
        this.payloadGenerator = payloadGenerator;
        this.imageRenderer = imageRenderer;
    }

    public record BankOption(String code, String bin, String name) {}

    public static final List<BankOption> SUPPORTED_BANKS = List.of(
            new BankOption("VCB", "970436", "Vietcombank — Ngân hàng TMCP Ngoại thương Việt Nam"),
            new BankOption("MB", "970422", "MBBank — Ngân hàng TMCP Quân đội"),
            new BankOption("TCB", "970407", "Techcombank — Ngân hàng TMCP Kỹ thương Việt Nam"),
            new BankOption("BIDV", "970418", "BIDV — Ngân hàng TMCP Đầu tư và Phát triển Việt Nam"),
            new BankOption("ICB", "970415", "VietinBank — Ngân hàng TMCP Công thương Việt Nam"),
            new BankOption("ACB", "970416", "ACB — Ngân hàng TMCP Á Châu"),
            new BankOption("VPB", "970432", "VPBank — Ngân hàng TMCP Việt Nam Thịnh Vượng"),
            new BankOption("TPB", "970423", "TPBank — Ngân hàng TMCP Tiên Phong"),
            new BankOption("STB", "970403", "Sacombank — Ngân hàng TMCP Sài Gòn Thương Tín"),
            new BankOption("VIB", "970441", "VIB — Ngân hàng TMCP Quốc tế Việt Nam"),
            new BankOption("HDB", "970437", "HDBank — Ngân hàng TMCP Phát triển TP.HCM"),
            new BankOption("SHB", "970443", "SHB — Ngân hàng TMCP Sài Gòn - Hà Nội"),
            new BankOption("MSB", "970426", "MSB — Ngân hàng TMCP Hàng Hải Việt Nam"),
            new BankOption("OCB", "970448", "OCB — Ngân hàng TMCP Phương Đông"),
            new BankOption("LPB", "970449", "LPBank — Ngân hàng TMCP Lộc Phát Việt Nam"),
            new BankOption("VBA", "970405", "Agribank — Ngân hàng Nông nghiệp và Phát triển Nông thôn")
    );

    public Optional<BankOption> findBank(String codeOrBin) {
        if (codeOrBin == null || codeOrBin.isBlank()) return Optional.empty();
        String needle = codeOrBin.trim();
        return SUPPORTED_BANKS.stream()
                .filter(b -> b.code().equalsIgnoreCase(needle) || b.bin().equals(needle))
                .findFirst();
    }

    /**
     * Builds an EMVCo VietQR (NAPAS 247 IBFT to Account) string with valid CRC16-CCITT.
     */
    public String buildVietQrPayload(String bankBin, String accountNumber, BigDecimal amount, String transferContent) {
        return payloadGenerator.buildPayload(bankBin, accountNumber, amount, transferContent);
    }

    public byte[] renderQrPngBytes(String payload, int size) {
        return imageRenderer.renderPngBytes(payload, size);
    }

    public String renderQrPngDataUrl(String payload, int size) {
        return imageRenderer.renderPngDataUrl(payload, size);
    }

    public static String sanitizeTransferContent(String raw) {
        return VietQrPayloadGenerator.sanitizeTransferContent(raw);
    }

    static String crc16Ccitt(String input) {
        return VietQrPayloadGenerator.crc16Ccitt(input);
    }
}
