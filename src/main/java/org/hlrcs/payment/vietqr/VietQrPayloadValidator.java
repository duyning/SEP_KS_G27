/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho mã QR.
 * Được tham chiếu từ «DefaultVietQrGenerator.java», «PaymentQrAssetService.java», «DynamicVietQrAndEmailRedesignTests.java», «PaymentSettingsAndVietQrTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VietQrPayloadValidator», «DecodedVietQr», «parseAndValidate», «parseTlv».
 * VietQrPayloadValidator.java · F01620 · docs/modules/M02.md.
 */
package org.hlrcs.payment.vietqr;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/* Cung cấp «VietQrPayloadValidator» trong phạm vi mã QR. */
/**
 * Independent EMVCo / NAPAS VietQR TLV parser and validator.
 * Verifies payload format, TLV structure, NAPAS GUID, BIN, account number, currency, amount, transfer content, and CRC16.
 */
@Component
public class VietQrPayloadValidator {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý mã QR. */
    public record DecodedVietQr(
            String payloadFormatIndicator,
            String pointOfInitiation,
            String guid,
            String bankBin,
            String accountNumber,
            String merchantName,
            String serviceCode,
            String currencyCode,
            BigDecimal amount,
            String countryCode,
            String transferContent,
            String crc,
            boolean crcValid
    ) {}

    /*
     * Thao tác chính đi qua «payload.length», «parseTlv», «root.get», «VietQrPayloadGenerator.PAYLOAD_FORMAT_INDICATOR.equals», «VietQrPayloadGenerator.INITIATION_STATIC.equals».
     * Đầu vào gồm «payload» (String).
     * Trả về «DecodedVietQr».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(payload == null || payload.length() < 20) → dừng bằng ngoại lệ», «(!VietQrPayloadGenerator.PAYLOAD_FORMAT_INDICATOR.equals(pfi)) → dừng bằng ngoại lệ», «(!VietQrPayloadGenerator.INITIATION_STATIC.equals(poi) && !VietQrPayloadGenerator.INITIATION_DYNAMIC.equals(poi)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DefaultVietQrGenerator.generate», «PaymentQrAssetService.parseRecipient», «DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts».
     */
    public DecodedVietQr parseAndValidate(String payload) {
        if (payload == null || payload.length() < 20) {
            throw new IllegalArgumentException("Chuỗi VietQR không hợp lệ hoặc quá ngắn.");
        }
        Map<String, String> root = parseTlv(payload);

        String pfi = root.get("00");
        if (!VietQrPayloadGenerator.PAYLOAD_FORMAT_INDICATOR.equals(pfi)) {
            throw new IllegalArgumentException("Payload Format Indicator phải là 01.");
        }

        String poi = root.get("01");
        if (!VietQrPayloadGenerator.INITIATION_STATIC.equals(poi)
                && !VietQrPayloadGenerator.INITIATION_DYNAMIC.equals(poi)) {
            throw new IllegalArgumentException("Point of Initiation Method phải là 11 (tĩnh) hoặc 12 (động).");
        }

        String tag38 = root.get("38");
        if (tag38 == null || tag38.isBlank()) {
            throw new IllegalArgumentException("Thiếu trường 38 (Consumer Account Information).");
        }
        Map<String, String> merchant = parseTlv(tag38);
        String guid = merchant.get("00");
        if (!VietQrPayloadGenerator.NAPAS_GUID.equals(guid)) {
            throw new IllegalArgumentException("GUID VietQR phải là A000000727.");
        }
        String serviceCode = merchant.get("02");
        if (!VietQrPayloadGenerator.SERVICE_ACCOUNT_TRANSFER.equals(serviceCode)) {
            throw new IllegalArgumentException("Service Code phải là QRIBFTTA.");
        }
        String beneficiaryRaw = merchant.get("01");
        if (beneficiaryRaw == null || beneficiaryRaw.isBlank()) {
            throw new IllegalArgumentException("Thiếu thông tin người thụ hưởng (38.01).");
        }
        Map<String, String> beneficiary = parseTlv(beneficiaryRaw);
        String bankBin = beneficiary.get("00");
        String accountNumber = beneficiary.get("01");
        if (bankBin == null || !bankBin.matches("\\d{6}")) {
            throw new IllegalArgumentException("Mã BIN trong VietQR phải gồm 6 chữ số.");
        }
        if (accountNumber == null || accountNumber.isBlank()) {
            throw new IllegalArgumentException("Thiếu số tài khoản nhận tiền trong VietQR.");
        }

        String currency = root.get("53");
        if (!VietQrPayloadGenerator.CURRENCY_VND.equals(currency)) {
            throw new IllegalArgumentException("Mã tiền tệ phải là 704 (VND).");
        }

        BigDecimal amount = null;
        if (root.containsKey("54")) {
            String rawAmount = root.get("54");
            if (rawAmount == null || !rawAmount.matches("\\d{1,13}")) {
                throw new IllegalArgumentException("Số tiền trong tag 54 không hợp lệ.");
            }
            amount = new BigDecimal(rawAmount);
        }

        String country = root.get("58");
        if (!VietQrPayloadGenerator.COUNTRY_VN.equals(country)) {
            throw new IllegalArgumentException("Mã quốc gia phải là VN.");
        }

        String transferContent = null;
        if (root.containsKey("62")) {
            Map<String, String> additional = parseTlv(root.get("62"));
            transferContent = additional.get("08");
        }

        String crc = root.get("63");
        if (crc == null || crc.length() != 4) {
            throw new IllegalArgumentException("Thiếu hoặc sai độ dài mã kiểm tra CRC16 (tag 63).");
        }
        int crcIdx = payload.length() - 4;
        if (!payload.substring(crcIdx - 4, crcIdx).equals("6304")) {
            throw new IllegalArgumentException("Tag CRC16 phải nằm ở cuối chuỗi VietQR.");
        }
        String expectedCrc = VietQrPayloadGenerator.crc16Ccitt(payload.substring(0, crcIdx));
        boolean crcValid = expectedCrc.equalsIgnoreCase(crc);
        if (!crcValid) {
            throw new IllegalArgumentException("Sai checksum CRC16: kỳ vọng " + expectedCrc + ", nhận được " + crc);
        }

        return new DecodedVietQr(pfi, poi, guid, bankBin, accountNumber, root.get("59"), serviceCode,
                currency, amount, country, transferContent, crc, true);
    }

    /*
     * Thao tác chính đi qua «raw.getBytes», «lengthStr.matches», «Integer.parseInt», «fields.put».
     * Đầu vào gồm «raw» (String).
     * Trả về «Map<String, String>» với các giá trị trực tiếp như «fields».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm dừng trong thân hàm gồm «(index + 4 > len) → dừng bằng ngoại lệ», «(!lengthStr.matches(…)) → dừng bằng ngoại lệ», «(valueEnd > len) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «VietQrPayloadValidator.parseAndValidate».
     */
    public Map<String, String> parseTlv(String raw) {
        Map<String, String> fields = new LinkedHashMap<>();
        int index = 0;
        byte[] bytes = raw.getBytes(StandardCharsets.UTF_8);
        int len = bytes.length;
        while (index < len) {
            if (index + 4 > len) {
                throw new IllegalArgumentException("Cấu trúc TLV bị cắt cụt tại vị trí " + index);
            }
            String tag = new String(bytes, index, 2, StandardCharsets.US_ASCII);
            String lengthStr = new String(bytes, index + 2, 2, StandardCharsets.US_ASCII);
            if (!lengthStr.matches("\\d{2}")) {
                throw new IllegalArgumentException("Độ dài TLV không phải chữ số cho tag " + tag);
            }
            int valueLength = Integer.parseInt(lengthStr);
            int valueStart = index + 4;
            int valueEnd = valueStart + valueLength;
            if (valueEnd > len) {
                throw new IllegalArgumentException("Giá trị TLV vượt quá độ dài chuỗi cho tag " + tag);
            }
            String value = new String(bytes, valueStart, valueLength, StandardCharsets.UTF_8);
            fields.put(tag, value);
            index = valueEnd;
        }
        return fields;
    }
}
