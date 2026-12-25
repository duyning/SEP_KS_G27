/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho mã QR.
 * Được tham chiếu từ «DefaultVietQrGenerator.java», «BankAccountService.java», «VietQrService.java», «DynamicVietQrAndEmailRedesignTests.java», «InvoiceAndDebtRedesignE2ETests.java», «ManualPaymentConfirmationE2ETests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VietQrPayloadGenerator», «buildPayload», «normalizeBin», «normalizeAccountNumber», «sanitizeTransferContent», «tlv», «crc16Ccitt».
 * VietQrPayloadGenerator.java · F01619 · docs/modules/M02.md.
 */
package org.hlrcs.payment.vietqr;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;

/* Cung cấp «VietQrPayloadGenerator» trong phạm vi mã QR. */
/**
 * Pure offline EMVCo / NAPAS 247 VietQR (QRIBFTTA) payload builder.
 * Does NOT call the deprecated POST https://api.vietqr.io/v2/generate API.
 */
@Component
public class VietQrPayloadGenerator {

    public static final String PAYLOAD_FORMAT_INDICATOR = "01";
    public static final String INITIATION_STATIC = "11";
    public static final String INITIATION_DYNAMIC = "12";
    public static final String NAPAS_GUID = "A000000727";
    public static final String SERVICE_ACCOUNT_TRANSFER = "QRIBFTTA";
    public static final String CURRENCY_VND = "704";
    public static final String COUNTRY_VN = "VN";
    public static final int MAX_TRANSFER_CONTENT_LENGTH = 50;

    /*
     * Thao tác chính đi qua «normalizeBin», «normalizeAccountNumber», «cleanBin.matches», «cleanAcc.matches», «amount.signum».
     * Đầu vào gồm «bankBin» (String), «accountNumber» (String), «amount» · số tiền (BigDecimal), «transferContent» (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(!cleanBin.matches(…)) → dừng bằng ngoại lệ», «(!cleanAcc.matches(…)) → dừng bằng ngoại lệ», «(amount != null && amount.signum() < 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DefaultVietQrGenerator.generate», «VietQrService.buildVietQrPayload», «DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts».
     */
    public String buildPayload(String bankBin, String accountNumber, BigDecimal amount, String transferContent) {
        String cleanBin = normalizeBin(bankBin);
        String cleanAcc = normalizeAccountNumber(accountNumber);
        if (!cleanBin.matches("\\d{6}")) {
            throw new IllegalArgumentException("Mã BIN ngân hàng VietQR phải gồm đúng 6 chữ số.");
        }
        if (!cleanAcc.matches("[A-Za-z0-9]{1,32}")) {
            throw new IllegalArgumentException("Số tài khoản nhận tiền không hợp lệ cho chuẩn VietQR.");
        }
        if (amount != null && amount.signum() < 0) {
            throw new IllegalArgumentException("Số tiền VietQR không được âm.");
        }
        if (amount != null && amount.stripTrailingZeros().scale() > 0) {
            throw new IllegalArgumentException("Số tiền VND phải là số nguyên.");
        }

        String beneficiary = tlv("00", cleanBin) + tlv("01", cleanAcc);
        String merchantAccount = tlv("00", NAPAS_GUID)
                + tlv("01", beneficiary)
                + tlv("02", SERVICE_ACCOUNT_TRANSFER);

        boolean hasAmount = amount != null && amount.signum() > 0;
        StringBuilder sb = new StringBuilder();
        sb.append(tlv("00", PAYLOAD_FORMAT_INDICATOR));
        sb.append(tlv("01", hasAmount ? INITIATION_DYNAMIC : INITIATION_STATIC));
        sb.append(tlv("38", merchantAccount));
        sb.append(tlv("53", CURRENCY_VND));
        if (hasAmount) {
            String amtStr = amount.setScale(0).toPlainString();
            if (amtStr.length() > 13) {
                throw new IllegalArgumentException("Số tiền vượt quá giới hạn 13 chữ số của chuẩn EMVCo.");
            }
            sb.append(tlv("54", amtStr));
        }
        sb.append(tlv("58", COUNTRY_VN));

        String cleanMemo = sanitizeTransferContent(transferContent);
        if (!cleanMemo.isBlank()) {
            sb.append(tlv("62", tlv("08", cleanMemo)));
        }

        sb.append("6304");
        sb.append(crc16Ccitt(sb.toString()));
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «raw.replaceAll».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietQrPayloadGenerator.buildPayload», «BankAccountService.createAccount», «BankAccountService.updateAccount».
     */
    public static String normalizeBin(String raw) {
        return raw == null ? "" : raw.replaceAll("[^0-9]", "");
    }

    /*
     * Thao tác chính đi qua «raw.replaceAll».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietQrPayloadGenerator.buildPayload», «BankAccountService.validateAccountNumber».
     */
    /**
     * Preserves leading zeros (String) while stripping whitespace.
     */
    public static String normalizeAccountNumber(String raw) {
        return raw == null ? "" : raw.replaceAll("\\s+", "");
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «Normalizer.normalize», «normalized.length», «normalized.substring».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «VietQrPayloadGenerator.buildPayload», «VietQrService.sanitizeTransferContent».
     */
    public static String sanitizeTransferContent(String raw) {
        if (raw == null || raw.isBlank()) return "";
        String normalized = Normalizer.normalize(raw, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'D')
                .replaceAll("[^A-Za-z0-9 ]", " ")
                .replaceAll("\\s+", " ")
                .trim();
        return normalized.length() > MAX_TRANSFER_CONTENT_LENGTH
                ? normalized.substring(0, MAX_TRANSFER_CONTENT_LENGTH).trim()
                : normalized;
    }

    /*
     * Thao tác chính đi qua «v.getBytes».
     * Đầu vào gồm «id» · định danh (String), «value» (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(bytes.length > 99) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «VietQrPayloadGenerator.buildPayload», «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    public static String tlv(String id, String value) {
        String v = value == null ? "" : value;
        byte[] bytes = v.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > 99) {
            throw new IllegalArgumentException("Độ dài trường TLV vượt quá 99 bytes cho tag " + id);
        }
        return id + String.format("%02d", bytes.length) + v;
    }

    /*
     * Thao tác chính đi qua «input.getBytes».
     * Đầu vào gồm «input» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «VietQrPayloadGenerator.buildPayload», «VietQrService.crc16Ccitt», «ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E».
     */
    /**
     * EMVCo CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF, no reflect, xorOut 0x0000).
     */
    public static String crc16Ccitt(String input) {
        int crc = 0xFFFF;
        byte[] bytes = input.getBytes(StandardCharsets.UTF_8);
        for (byte b : bytes) {
            crc ^= (b & 0xFF) << 8;
            for (int i = 0; i < 8; i++) {
                if ((crc & 0x8000) != 0) {
                    crc = (crc << 1) ^ 0x1021;
                } else {
                    crc <<= 1;
                }
                crc &= 0xFFFF;
            }
        }
        return String.format("%04X", crc);
    }
}
