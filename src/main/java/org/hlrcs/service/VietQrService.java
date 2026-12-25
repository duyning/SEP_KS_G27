/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho mã QR · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «QrImageRenderer.java», «VietQrPayloadGenerator.java».
 * Được tham chiếu từ «BillingNotificationService.java», «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VietQrService», «BankOption», «findBank», «buildVietQrPayload», «renderQrPngBytes», «renderQrPngDataUrl», «sanitizeTransferContent».
 * VietQrService.java · F01870 · docs/modules/M02.md.
 */
package org.hlrcs.service;

import org.hlrcs.payment.vietqr.QrImageRenderer;
import org.hlrcs.payment.vietqr.VietQrPayloadGenerator;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

/* Cung cấp «VietQrService» trong phạm vi mã QR · dịch vụ. */
/**
 * Generates standard EMVCo VietQR (NAPAS 247) payloads with CRC16-CCITT checksums
 * and renders crisp PNG QR data URLs using ZXing (no external CDN dependency).
 * Delegates payload building and rendering to VietQrPayloadGenerator and QrImageRenderer.
 */
@Service
public class VietQrService {

    private final VietQrPayloadGenerator payloadGenerator;
    private final QrImageRenderer imageRenderer;

    /*
     * Khởi tạo «VietQrService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «payloadGenerator» (VietQrPayloadGenerator), «imageRenderer» (QrImageRenderer).
     */
    public VietQrService(VietQrPayloadGenerator payloadGenerator, QrImageRenderer imageRenderer) {
        this.payloadGenerator = payloadGenerator;
        this.imageRenderer = imageRenderer;
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng. */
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

    /*
     * Thao tác chính đi qua «codeOrBin.isBlank», «Optional.empty», «codeOrBin.trim», «SUPPORTED_BANKS.stream», «b.code».
     * Đầu vào gồm «codeOrBin» (String).
     * Trả về «Optional<BankOption>».
     * Điểm dừng trong thân hàm gồm «(codeOrBin == null || codeOrBin.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyBillingConfigService.saveSettings».
     */
    public Optional<BankOption> findBank(String codeOrBin) {
        if (codeOrBin == null || codeOrBin.isBlank()) return Optional.empty();
        String needle = codeOrBin.trim();
        return SUPPORTED_BANKS.stream()
                .filter(b -> b.code().equalsIgnoreCase(needle) || b.bin().equals(needle))
                .findFirst();
    }

    /*
     * Thao tác chính đi qua «payloadGenerator.buildPayload».
     * Đầu vào gồm «bankBin» (String), «accountNumber» (String), «amount» · số tiền (BigDecimal), «transferContent» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingNotificationService.buildQrView», «PropertyBillingConfigService.getSettings», «PropertyBillingConfigService.buildPaymentQrForBill».
     */
    /**
     * Builds an EMVCo VietQR (NAPAS 247 IBFT to Account) string with valid CRC16-CCITT.
     */
    public String buildVietQrPayload(String bankBin, String accountNumber, BigDecimal amount, String transferContent) {
        return payloadGenerator.buildPayload(bankBin, accountNumber, amount, transferContent);
    }

    /*
     * Thao tác chính đi qua «imageRenderer.renderPngBytes».
     * Đầu vào gồm «payload» (String), «size» · kích thước (int).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «BillingNotificationService.dispatchBillInternal».
     */
    public byte[] renderQrPngBytes(String payload, int size) {
        return imageRenderer.renderPngBytes(payload, size);
    }

    /*
     * Thao tác chính đi qua «imageRenderer.renderPngDataUrl».
     * Đầu vào gồm «payload» (String), «size» · kích thước (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingNotificationService.buildQrView», «PropertyBillingConfigService.getSettings», «PropertyBillingConfigService.buildPaymentQrForBill».
     */
    public String renderQrPngDataUrl(String payload, int size) {
        return imageRenderer.renderPngDataUrl(payload, size);
    }

    /*
     * Thao tác chính đi qua «VietQrPayloadGenerator.sanitizeTransferContent».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     */
    public static String sanitizeTransferContent(String raw) {
        return VietQrPayloadGenerator.sanitizeTransferContent(raw);
    }

    /*
     * Thao tác chính đi qua «VietQrPayloadGenerator.crc16Ccitt».
     * Đầu vào gồm «input» (String).
     * Trả về «String».
     */
    static String crc16Ccitt(String input) {
        return VietQrPayloadGenerator.crc16Ccitt(input);
    }
}
