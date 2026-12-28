/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hợp đồng · nhận dạng ký tự.
 * Được tham chiếu từ «ContractHandoverElectricitySyncTests.java», «MandatoryContractWorkflowTests.java», «DocumentIntelligenceBenchmarkTest.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ExternalContractOcrParser», «ExtractedResult», «parse», «mergeWithAi», «sanitizeAiField», «finalizeResult», «putIfClean».
 * ExternalContractOcrParser.java · F01767 · docs/modules/M03.md.
 */
package org.hlrcs.service;

import java.time.LocalDate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/* Cung cấp «ExternalContractOcrParser» trong phạm vi hợp đồng · nhận dạng ký tự. */
/**
 * Deterministic read-only extractor for Vietnamese rental contract OCR transcripts.
 * Never fabricates missing tenant names, IDs, dates, or money values.
 * Flags fields that could not be reliably extracted or sit next to uncertain OCR markers.
 */
public final class ExternalContractOcrParser {
    private static final Pattern CONTRACT_NO = Pattern.compile(
            "(?:Số\\s*(?:hợp\\s*đồng|HĐ)|Mã\\s*(?:hợp\\s*đồng|HĐ))\\s*[:#]?\\s*([A-Za-z0-9/_-]{2,60})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern ROOM_CODE = Pattern.compile(
            "(?:Phòng\\s*(?:số|trọ)?|Mã\\s*phòng|P\\.)\\s*[:#]?\\s*((?:P\\.\\h+(?=\\d))?[A-Za-z0-9][A-Za-z0-9._-]{0,19})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern PROPERTY_ADDR = Pattern.compile(
            "(?:tại\\s*địa\\s*chỉ|Địa\\s*chỉ\\s*(?:nhà\\s*trọ|cho\\s*thuê|phòng))\\s*[:]\\s*([^\\n]{5,240})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern LEASE_RANGE = Pattern.compile(
            "(?:từ\\s*(?:ngày)?|kể\\s*từ\\s*(?:ngày)?)\\s*(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|ngày\\s+\\d{1,2}\\s+tháng\\s+\\d{1,2}\\s+năm\\s+\\d{4})\\s*(?:đến|tới|\\-)\\s*(?:hết\\s*)?(?:ngày\\s*)?(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|ngày\\s+\\d{1,2}\\s+tháng\\s+\\d{1,2}\\s+năm\\s+\\d{4})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern LEASE_DURATION_AND_START = Pattern.compile(
            "(?:Thời\\s*hạn\\s*(?:cho\\s*)?thuê[^\\n]{0,30}?(\\d{1,2})\\s*(?:tháng|năm)[^\\n]{0,40}?(?:từ|kể\\s*từ)\\s*(?:ngày)?\\s*(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|ngày\\s+\\d{1,2}\\s+tháng\\s+\\d{1,2}\\s+năm\\s+\\d{4}))",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern RENT_LINE = Pattern.compile(
            "(?:Giá\\s*(?:cho\\s*)?thuê|Tiền\\s*(?:thuê\\s*(?:nhà|phòng)|phòng|nhà|thuê))[^\\n:]{0,30}[:]?\\s*([0-9][0-9.,\\s]{0,16}(?:\\s*triệu(?:\\s*[0-9]{1,3})?)?)(?:\\s*(?:đ|đồng|vnđ|vnd))?",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern DEPOSIT_LINE = Pattern.compile(
            "(?:Tiền\\s*(?:đặt\\s*cọc|cọc)|Đặt\\s*cọc)[^\\n:]{0,30}[:]?\\s*([0-9][0-9.,\\s]{0,16}(?:\\s*triệu(?:\\s*[0-9]{1,3})?)?)(?:\\s*(?:đ|đồng|vnđ|vnd))?",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern ELECTRICITY_LINE = Pattern.compile(
            "(?:Tiền\\s*điện|Giá\\s*điện|Điện)[^\\n:]{0,20}[:]?\\s*([0-9][0-9.,\\s]{2,10})\\s*(?:đ|vnđ|vnd)?\\s*/?\\s*(?:kwh|số|kw)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern INITIAL_ELECTRICITY_LINE = Pattern.compile(
            "(?:Chỉ\\s*số\\s*(?:công\\s*tơ\\s*)?điện(?:\\s*(?:khi\\s*)?(?:bàn\\s*giao|ban\\s*đầu|đầu\\s*kỳ|nhận\\s*phòng|hiện\\s*tại|lúc\\s*giao))?|Công\\s*tơ\\s*điện\\s*(?:bàn\\s*giao|ban\\s*đầu))\\s*[:]?[._…\\s]*([0-9][0-9.,]{0,11})(?:\\s*(?:kwh|kw|số))?",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern WATER_LINE = Pattern.compile(
            "(?:Tiền\\s*nước|Giá\\s*nước|Nước)[^\\n:]{0,20}[:]?\\s*([0-9][0-9.,\\s]{2,10})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern INITIAL_WATER_LINE = Pattern.compile(
            "(?:Chỉ\\s*số\\s*(?:đồng\\s*hồ\\s*)?nước(?:\\s*(?:khi\\s*)?(?:bàn\\s*giao|ban\\s*đầu|đầu\\s*kỳ|nhận\\s*phòng|hiện\\s*tại|lúc\\s*giao))?|Đồng\\s*hồ\\s*nước\\s*(?:bàn\\s*giao|ban\\s*đầu))\\s*[:]?[._…\\s]*([0-9][0-9.,]{0,11})(?:\\s*(?:m3|m³|khối|số))?",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern INTERNET_LINE = Pattern.compile(
            "(?:Internet|Wifi|Mạng)[^\\n:]{0,20}[:]?\\s*([0-9][0-9.,\\s]{2,10})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern SERVICE_LINE = Pattern.compile(
            "(?:Dịch\\s*vụ|Phí\\s*(?:dịch\\s*vụ|vệ\\s*sinh|chung))[^\\n:]{0,20}[:]?\\s*([0-9][0-9.,\\s]{2,10})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern PAYMENT_DAY = Pattern.compile(
            "(?:thanh\\s*toán|đóng\\s*tiền|hạn\\s*trả|trả\\s*tiền)[^\\n]{0,45}ngày\\s*([0-2]?\\d)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern PAYMENT_CYCLE = Pattern.compile(
            "([1-9]|1[0-2])\\s*tháng\\s*(?:/\\s*lần|một\\s*lần|1\\s*lần)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern CONTRACT_DATE_VN = Pattern.compile(
            "(?:Hôm\\s*nay|Ngày\\s*lập(?:\\s*hợp\\s*đồng)?|Hà\\s*Nội,)[^\\n]{0,20}?(ngày\\s+\\d{1,2}\\s+tháng\\s+\\d{1,2}\\s+năm\\s+\\d{4}|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{4})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private static final Pattern PARTY_A_HEADING = Pattern.compile(
            "(?m)^\\s*(?:I\\.|1\\.|\\*|-)?\\s*(?:BÊN\\s*CHO\\s*THUÊ|BÊN\\s*A\\b|Đại\\s*diện\\s*bên\\s*cho\\s*thuê)[^\\n]*",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern PARTY_B_HEADING = Pattern.compile(
            "(?m)^\\s*(?:II\\.|2\\.|\\*|-)?\\s*(?:BÊN\\s*THUÊ(?:\\s*(?:NHÀ|PHÒNG))?|BÊN\\s*B\\b|Đại\\s*diện\\s*bên\\s*thuê)[^\\n]*",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern AGREEMENT_START = Pattern.compile(
            "(?m)^\\s*(?:ĐIỀU\\s*1\\b|Sau\\s+khi\\s+bàn\\s+bạc|Hai\\s+bên\\s+(?:cùng\\s+)?thống\\s+nhất|Cùng\\s+thỏa\\s+thuận)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern NAME_LINE = Pattern.compile(
            "(?:Ông\\s*/\\s*bà|Ông/Bà|Ông|Bà|Họ\\s*(?:và\\s*)?tên|Đại\\s*diện)\\s*[:]?[._…\\s]*([^\\n|]{2,120})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern BIRTH_DATE_LINE = Pattern.compile(
            "(?:Sinh\\s*ngày|Ngày\\s*sinh|Năm\\s*sinh)\\s*[:]?[._…\\s]*(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{4}-\\d{2}-\\d{2})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern PHONE_LINE = Pattern.compile(
            "(?:Số\\s*điện\\s*thoại|Điện\\s*thoại(?:\\s*liên\\s*hệ)?|Số\\s*ĐT|SĐT|SDT|ĐT|Di\\s*động|Tel|Mobile|LH|Liên\\s*hệ)\\s*[:]?[._…\\s]*((?:\\+?84|0)[0-9 ._-]{7,18})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern EMAIL_LINE = Pattern.compile(
            "\\b(?:E-?mail|Thư điện tử)\\h*(?:liên hệ\\h*)?[:：]?\\h*([a-z0-9._%+\\-]+@[a-z0-9.\\-]+\\.[a-z]{2,})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern IDENTITY_LINE = Pattern.compile(
            "(?:Số\\s*(?:thẻ\\s*)?(?:CMND|CCCD|căn\\s*cước)|CMND\\s*/\\s*CCCD|CCCD\\s*/\\s*CMND|Căn\\s*cước\\s*công\\s*dân|Thẻ\\s*căn\\s*cước|CCCD|CMND|Định\\s*danh(?:\\s*cá\\s*nhân)?)[^\\n:0-9]{0,20}[:]?[._…\\s]*([0-9][0-9 ._-]{8,16})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern ISSUED_DATE_LINE = Pattern.compile(
            "(?:Cấp\\s*ngày|Ngày\\s*cấp)\\s*[:]?[._…\\s]*(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{4}-\\d{2}-\\d{2})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern ISSUED_PLACE_LINE = Pattern.compile(
            "(?:Nơi\\s*cấp|(?:Cấp\\s*ngày[^\\n]{0,24})?\\btại)\\s*[:]?[._…\\s]*([^\\n;]{3,140})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern ADDRESS_LINE = Pattern.compile(
            "(?:Nơi\\s*đăng\\s*ký\\s*(?:HKTT|HK|hộ\\s*khẩu)[^:\\n]{0,25}|Đăng\\s*ký\\s*(?:HKTT|thường\\s*trú)|HKTT|Hộ\\s*khẩu(?:\\s*thường\\s*trú)?|Địa\\s*chỉ(?:\\s*(?:thường\\s*trú|liên\\s*hệ|hiện\\s*tại))?|Nơi\\s*(?:thường\\s*trú|cư\\s*trú|ở\\s*hiện\\s*(?:tại|nay))|Chỗ\\s*ở\\s*hiện\\s*(?:tại|nay)|Thường\\s*trú(?:\\s*tại)?)\\s*[:]?[._…\\s]*([^\\n]{5,260})",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    /* Khởi tạo «ExternalContractOcrParser» và nhận cấu hình hoặc phụ thuộc qua tham số. */
    private ExternalContractOcrParser() {
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExtractedResult». */
    public record ExtractedResult(
            Map<String, String> fields,
            List<String> lowConfidenceFields,
            String detectedRoomNumber,
            String detectedPropertyAddress,
            List<String> warnings
    ) {}

    /*
     * Thao tác chính đi qua «transcript.replace», «text.isBlank», «lowConfidence.addAll», «warnings.add», «putIfClean».
     * Đầu vào gồm «transcript» (String), «expectedRoomNumber» (String), «expectedPropertyName» (String), «expectedPropertyAddress» (String).
     * Trả về «ExtractedResult».
     * Điểm gọi trong mã gồm «ContractHandoverElectricitySyncTests.ocrParserExtractsHandoverElectricityReadingAndNeverFabricatesWhenAbsent», «MandatoryContractWorkflowTests.ocrParserExtractsVietnameseFieldsDetectsRoomMismatchAndNeverFabricatesMissingData», «DocumentIntelligenceBenchmarkTest.runRealBenchmarkAndPrintMeasuredReport».
     */
    public static ExtractedResult parse(String transcript, String expectedRoomNumber, String expectedPropertyName, String expectedPropertyAddress) {
        Map<String, String> fields = new LinkedHashMap<>();
        List<String> lowConfidence = new ArrayList<>();
        List<String> warnings = new ArrayList<>();

        String text = transcript == null ? "" : transcript.replace("\r\n", "\n").replace("\r", "\n");
        if (text.isBlank()) {
            lowConfidence.addAll(List.of("tenantName", "tenantPhone", "startDate", "endDate", "rent", "deposit"));
            warnings.add("Chưa có văn bản OCR để trích xuất tự động. Bạn có thể nhập thủ công dựa trên tài liệu gốc.");
            return new ExtractedResult(fields, lowConfidence, null, null, warnings);
        }

        putIfClean(fields, lowConfidence, "contractNumber", findGroup(CONTRACT_NO, text, 1));
        putIfClean(fields, lowConfidence, "contractDate", parseIsoDate(findGroup(CONTRACT_DATE_VN, text, 1)));

        String detectedRoom = cleanRoomCode(findGroup(ROOM_CODE, text, 1));
        String detectedAddress = cleanToken(findGroup(PROPERTY_ADDR, text, 1));

        // Party A and Party B slices using line-anchored headings first
        Matcher mA = PARTY_A_HEADING.matcher(text);
        int posA = mA.find() ? mA.start() : -1;
        Matcher mB = PARTY_B_HEADING.matcher(text);
        int posB = -1;
        while (mB.find()) {
            if (posA < 0 || mB.start() > posA) {
                posB = mB.start();
                break;
            }
        }
        int agreementPos = text.length();
        if (posB >= 0) {
            Matcher mAgree = AGREEMENT_START.matcher(text);
            if (mAgree.find(posB)) {
                agreementPos = mAgree.start();
            }
        }

        String partyASection = posA >= 0
                ? text.substring(posA, posB > posA ? Math.min(posB, posA + 1000) : Math.min(text.length(), posA + 800))
                : "";
        String partyBSection = posB >= 0
                ? text.substring(posB, Math.min(agreementPos, Math.min(text.length(), posB + 1100)))
                : "";

        if (!partyASection.isEmpty()) {
            putIfClean(fields, lowConfidence, "landlordName", cleanPersonName(findGroup(NAME_LINE, partyASection, 1)));
            putIfClean(fields, lowConfidence, "landlordBirthDate", parseIsoDate(findGroup(BIRTH_DATE_LINE, partyASection, 1)));
            putIfClean(fields, lowConfidence, "landlordPhone", cleanPhone(findGroup(PHONE_LINE, partyASection, 1)));
            putIfClean(fields, lowConfidence, "landlordIdentity", cleanIdentity(findGroup(IDENTITY_LINE, partyASection, 1)));
            putIfClean(fields, lowConfidence, "landlordIdentityDate", parseIsoDate(findGroup(ISSUED_DATE_LINE, partyASection, 1)));
            putIfClean(fields, lowConfidence, "landlordIdentityPlace", cleanToken(findGroup(ISSUED_PLACE_LINE, partyASection, 1)));
            putIfClean(fields, lowConfidence, "landlordAddress", cleanToken(findGroup(ADDRESS_LINE, partyASection, 1)));
        }
        if (!partyBSection.isEmpty()) {
            putIfClean(fields, lowConfidence, "tenantName", cleanPersonName(findGroup(NAME_LINE, partyBSection, 1)));
            putIfClean(fields, lowConfidence, "tenantBirthDate", parseIsoDate(findGroup(BIRTH_DATE_LINE, partyBSection, 1)));
            putIfClean(fields, lowConfidence, "tenantPhone", cleanPhone(findGroup(PHONE_LINE, partyBSection, 1)));
            String tenantEmail = findGroup(EMAIL_LINE, partyBSection, 1);
            if (tenantEmail != null && tenantEmail.length() <= 255) fields.put("tenantEmail", tenantEmail);
            putIfClean(fields, lowConfidence, "tenantIdentity", cleanIdentity(findGroup(IDENTITY_LINE, partyBSection, 1)));
            putIfClean(fields, lowConfidence, "tenantIdentityDate", parseIsoDate(findGroup(ISSUED_DATE_LINE, partyBSection, 1)));
            putIfClean(fields, lowConfidence, "tenantIdentityPlace", cleanToken(findGroup(ISSUED_PLACE_LINE, partyBSection, 1)));
            putIfClean(fields, lowConfidence, "tenantAddress", cleanToken(findGroup(ADDRESS_LINE, partyBSection, 1)));
        }

        Matcher range = LEASE_RANGE.matcher(text);
        if (range.find()) {
            putIfClean(fields, lowConfidence, "startDate", parseIsoDate(range.group(1)));
            putIfClean(fields, lowConfidence, "endDate", parseIsoDate(range.group(2)));
        } else {
            Matcher dur = LEASE_DURATION_AND_START.matcher(text);
            if (dur.find()) {
                String startIso = parseIsoDate(dur.group(2));
                if (startIso != null) {
                    putIfClean(fields, lowConfidence, "startDate", startIso);
                    try {
                        int n = Integer.parseInt(dur.group(1));
                        boolean isYear = dur.group(0).toLowerCase(Locale.ROOT).contains("năm");
                        LocalDate computedEnd = isYear ? LocalDate.parse(startIso).plusYears(n) : LocalDate.parse(startIso).plusMonths(n);
                        putIfClean(fields, lowConfidence, "endDate", computedEnd.toString());
                    } catch (Exception ignored) {}
                }
            }
        }

        putIfClean(fields, lowConfidence, "rent", parseVndDigits(findGroup(RENT_LINE, text, 1), true));
        putIfClean(fields, lowConfidence, "deposit", parseVndDigits(findGroup(DEPOSIT_LINE, text, 1), false));
        putIfClean(fields, lowConfidence, "electricityPrice", parseVndDigits(findGroup(ELECTRICITY_LINE, text, 1), false));
        putIfClean(fields, lowConfidence, "initialElectricityReading", parseMeterReading(findGroup(INITIAL_ELECTRICITY_LINE, text, 1)));
        putIfClean(fields, lowConfidence, "waterPrice", parseVndDigits(findGroup(WATER_LINE, text, 1), false));
        putIfClean(fields, lowConfidence, "initialWaterReading", parseMeterReading(findGroup(INITIAL_WATER_LINE, text, 1)));
        putIfClean(fields, lowConfidence, "internetPrice", parseVndDigits(findGroup(INTERNET_LINE, text, 1), false));
        putIfClean(fields, lowConfidence, "servicePrice", parseVndDigits(findGroup(SERVICE_LINE, text, 1), false));

        String payDay = findGroup(PAYMENT_DAY, text, 1);
        if (payDay != null) {
            try {
                int day = Integer.parseInt(payDay.trim());
                if (day >= 1 && day <= 28) fields.put("paymentDay", String.valueOf(day));
            } catch (NumberFormatException ignored) {}
        }
        String cycle = findGroup(PAYMENT_CYCLE, text, 1);
        if (cycle != null) {
            fields.put("paymentCycle", cycle.trim() + " tháng/lần");
        }

        finalizeResult(fields, lowConfidence, warnings, detectedRoom, expectedRoomNumber, text);
        return new ExtractedResult(fields, List.copyOf(lowConfidence), detectedRoom, detectedAddress, List.copyOf(warnings));
    }

    /*
     * Thao tác chính đi qua «regexResult.fields», «aiFields.entrySet», «entry.getKey», «sanitizeAiField», «entry.getValue».
     * Đầu vào gồm «regexResult» (ExtractedResult), «aiFields» (Map<String, String>), «aiDetectedRoom» (String), «aiDetectedAddress» (String), «expectedRoomNumber» (String), «rawTranscript» (String).
     * Trả về «ExtractedResult».
     */
    public static ExtractedResult mergeWithAi(
            ExtractedResult regexResult,
            Map<String, String> aiFields,
            String aiDetectedRoom,
            String aiDetectedAddress,
            String expectedRoomNumber,
            String rawTranscript) {
        Map<String, String> merged = new LinkedHashMap<>(regexResult.fields());
        List<String> lowConfidence = new ArrayList<>();
        List<String> warnings = new ArrayList<>();

        if (aiFields != null) {
            for (var entry : aiFields.entrySet()) {
                String k = entry.getKey();
                String v = sanitizeAiField(k, entry.getValue());
                if (v != null && !v.isBlank()) {
                    merged.put(k, v);
                }
            }
        }

        String detectedRoom = (aiDetectedRoom != null && !aiDetectedRoom.isBlank())
                ? cleanRoomCode(aiDetectedRoom)
                : regexResult.detectedRoomNumber();
        String detectedAddress = (aiDetectedAddress != null && !aiDetectedAddress.isBlank())
                ? cleanToken(aiDetectedAddress)
                : regexResult.detectedPropertyAddress();

        finalizeResult(merged, lowConfidence, warnings, detectedRoom, expectedRoomNumber, rawTranscript == null ? "" : rawTranscript);
        return new ExtractedResult(merged, List.copyOf(lowConfidence), detectedRoom, detectedAddress, List.copyOf(warnings));
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «stripFormDots», «val.equalsIgnoreCase», «val.contains», «parseIsoDate».
     * Đầu vào gồm «key» (String), «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm», «(val == null || val.equalsIgnoreCase(…) || val.equalsIgnoreCase(…) || val.contains(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.mergeWithAi».
     */
    private static String sanitizeAiField(String key, String raw) {
        if (raw == null || raw.isBlank()) return null;
        String val = stripFormDots(raw);
        if (val == null || val.equalsIgnoreCase("null") || val.equalsIgnoreCase("N/A") || val.contains("⟦KHÔNG ĐỌC RÕ:")) {
            return null;
        }
        return switch (key) {
            case "contractDate", "startDate", "endDate",
                 "landlordBirthDate", "landlordIdentityDate",
                 "tenantBirthDate", "tenantIdentityDate" -> parseIsoDate(val);
            case "rent" -> parseVndDigits(val, true);
            case "deposit", "electricityPrice", "waterPrice", "internetPrice", "servicePrice" -> parseVndDigits(val, false);
            case "initialElectricityReading", "initialWaterReading" -> parseMeterReading(val);
            case "landlordPhone", "tenantPhone" -> cleanPhone(val);
            case "landlordIdentity", "tenantIdentity" -> cleanIdentity(val);
            case "paymentDay" -> {
                String digits = val.replaceAll("\\D", "");
                if (digits.isEmpty()) yield null;
                try {
                    int day = Integer.parseInt(digits);
                    yield (day >= 1 && day <= 28) ? String.valueOf(day) : null;
                } catch (NumberFormatException ex) {
                    yield null;
                }
            }
            case "landlordName", "tenantName" -> cleanPersonName(val);
            default -> val.length() <= 300 ? val : val.substring(0, 300);
        };
    }

    /*
     * Thao tác chính đi qua «fields.containsKey», «lowConfidence.contains», «lowConfidence.add», «expectedRoomNumber.isBlank», «normalizeRoomCode».
     * Đầu vào gồm «fields» (Map<String, String>), «lowConfidence» (List<String>), «warnings» (List<String>), «detectedRoom» (String), «expectedRoomNumber» (String), «text» (String).
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.mergeWithAi».
     */
    private static void finalizeResult(
            Map<String, String> fields,
            List<String> lowConfidence,
            List<String> warnings,
            String detectedRoom,
            String expectedRoomNumber,
            String text) {
        for (String req : List.of("tenantName", "tenantPhone", "startDate", "endDate", "rent", "deposit")) {
            if (!fields.containsKey(req) && !lowConfidence.contains(req)) {
                lowConfidence.add(req);
            }
        }
        if (detectedRoom != null && expectedRoomNumber != null && !expectedRoomNumber.isBlank()) {
            String normDetected = normalizeRoomCode(detectedRoom);
            String normExpected = normalizeRoomCode(expectedRoomNumber);
            if (!normDetected.isEmpty() && !normExpected.isEmpty() && !normDetected.equals(normExpected)) {
                warnings.add("Mã phòng đọc được trên hợp đồng (" + detectedRoom + ") khác với phòng đang cập nhật (" + expectedRoomNumber + "). Hãy đối chiếu kỹ hợp đồng gốc.");
            }
        }
        if (text.contains("⟦KHÔNG ĐỌC RÕ:")) {
            warnings.add("Văn bản OCR vẫn còn vùng ký tự chưa đọc rõ. Hãy đối chiếu với ảnh gốc trước khi lưu.");
        }
    }

    /*
     * Thao tác chính đi qua «value.isBlank», «value.contains», «lowConfidence.contains», «lowConfidence.add», «stripFormDots».
     * Đầu vào gồm «out» (Map<String, String>), «lowConfidence» (List<String>), «key» (String), «value» (String).
     * Điểm dừng trong thân hàm gồm «(value == null || value.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse».
     */
    private static void putIfClean(Map<String, String> out, List<String> lowConfidence, String key, String value) {
        if (value == null || value.isBlank()) return;
        if (value.contains("⟦KHÔNG ĐỌC RÕ:")) {
            if (!lowConfidence.contains(key)) lowConfidence.add(key);
            return;
        }
        String cleaned = stripFormDots(value);
        if (cleaned == null) {
            if (!lowConfidence.contains(key)) lowConfidence.add(key);
            return;
        }
        out.put(key, cleaned);
    }

    /*
     * Thao tác chính đi qua «raw.strip», «s.isEmpty», «s.matches».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «s».
     * Điểm dừng trong thân hàm gồm «(raw == null) → trả về sớm», «(s.isEmpty() || s.matches(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.sanitizeAiField», «ExternalContractOcrParser.putIfClean», «ExternalContractOcrParser.cleanToken».
     */
    private static String stripFormDots(String raw) {
        if (raw == null) return null;
        String s = raw.strip()
                .replaceAll("^[._…•\\s:;-]+", "")
                .replaceAll("[._…•\\s;,-]+$", "")
                .replaceAll("\\.{3,}|…+", " ")
                .replaceAll("\\s{2,}", " ")
                .strip();
        if (s.isEmpty() || s.matches("^[._…\\s-]+$")) return null;
        return s;
    }

    /*
     * Thao tác chính đi qua «pattern.matcher», «m.find», «m.group».
     * Đầu vào gồm «pattern» (Pattern), «text» (String), «group» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse».
     */
    private static String findGroup(Pattern pattern, String text, int group) {
        Matcher m = pattern.matcher(text);
        return m.find() ? m.group(group) : null;
    }

    /*
     * Thao tác chính đi qua «stripFormDots».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.mergeWithAi», «ExternalContractOcrParser.cleanRoomCode».
     */
    private static String cleanToken(String raw) {
        return stripFormDots(raw);
    }

    /*
     * Thao tác chính đi qua «cleanToken», «code.replaceFirst».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.mergeWithAi».
     */
    private static String cleanRoomCode(String raw) {
        String code = cleanToken(raw);
        return code == null ? null : code.replaceFirst("(?i)^P\\.\\h+(?=\\d)", "P.");
    }

    /*
     * Thao tác chính đi qua «cleanToken», «token.replaceAll», «token.length».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «token».
     * Điểm dừng trong thân hàm gồm «(token == null) → trả về sớm», «(token == null || token.length() < 2 || token.length() > 150) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.sanitizeAiField».
     */
    private static String cleanPersonName(String raw) {
        String token = cleanToken(raw);
        if (token == null) return null;
        token = token.replaceAll("\\s+(?:Sinh\\s*ngày|Ngày\\s*sinh|CMND|CCCD|SĐT|Điện\\s*thoại).*$", "").strip();
        token = cleanToken(token);
        if (token == null || token.length() < 2 || token.length() > 150) return null;
        return token;
    }

    /*
     * Thao tác chính đi qua «stripFormDots», «token.replaceAll», «digits.length», «Pattern.compile», «m.find».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «digits».
     * Điểm dừng trong thân hàm gồm «(token == null) → trả về sớm», «(digits.length() == 9 || digits.length() == 12) → trả về sớm», «(m.find()) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.sanitizeAiField».
     */
    private static String cleanIdentity(String raw) {
        String token = stripFormDots(raw);
        if (token == null) return null;
        String digits = token.replaceAll("[^0-9]", "");
        if (digits.length() == 9 || digits.length() == 12) {
            return digits;
        }
        Matcher m = Pattern.compile("\\d{12}|\\d{9}").matcher(digits);
        if (m.find()) {
            return m.group();
        }
        return token.length() <= 30 ? token : token.substring(0, 30);
    }

    /*
     * Thao tác chính đi qua «raw.strip», «Pattern.compile», «cleaned.replaceAll», «vnPhone.find», «vnPhone.group».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null», «digits».
     * Điểm dừng trong thân hàm gồm «(raw == null) → trả về sớm», «(vnPhone.find()) → trả về sớm», «(digits.length() < 8 || digits.length() > 12) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.sanitizeAiField».
     */
    private static String cleanPhone(String raw) {
        if (raw == null) return null;
        String cleaned = raw.strip().replaceAll("[^+0-9 ()-]", " ").replaceAll("\\s{2,}", " ").strip();
        Matcher vnPhone = Pattern.compile("(?:\\+84|84|0)[0-9]{8,10}").matcher(cleaned.replaceAll("[ ()-]", ""));
        if (vnPhone.find()) {
            return vnPhone.group();
        }
        String digits = cleaned.replaceAll("\\D", "");
        if (digits.length() < 8 || digits.length() > 12) return null;
        return digits;
    }

    /*
     * Thao tác chính đi qua «raw.contains», «raw.replaceAll», «s.isEmpty», «s.matches», «s.replace».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.contains(…)) → trả về sớm», «(s.isEmpty()) → trả về sớm», «(!s.matches(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.sanitizeAiField».
     */
    private static String parseMeterReading(String raw) {
        if (raw == null || raw.contains("⟦KHÔNG ĐỌC RÕ:")) return null;
        String s = raw.replaceAll("(?i)(?:kwh|kw|m3|m³|khối|số|\\s)", "").trim();
        if (s.isEmpty()) return null;
        // Vietnamese meter thousands format e.g. 1.250 or 12.345 -> 1250 / 12345; 1.250,5 -> 1250.5
        if (s.matches("^\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,3})?$")) {
            s = s.replace(".", "").replace(",", ".");
        } else if (s.matches("^\\d{1,9},\\d{1,3}$")) {
            s = s.replace(",", ".");
        } else if (s.matches("^\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,3})?$")) {
            s = s.replace(",", "");
        }
        if (!s.matches("^\\d{1,9}(?:\\.\\d{1,3})?$")) return null;
        try {
            var bd = new java.math.BigDecimal(s);
            if (bd.signum() < 0) return null;
            return bd.stripTrailingZeros().toPlainString();
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «raw.contains», «raw.toLowerCase», «Pattern.compile», «trieu.find», «Double.parseDouble».
     * Đầu vào gồm «raw» (String), «requirePositive» (boolean).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.contains(…)) → trả về sớm», «(requirePositive && total <= 0) → trả về sớm», «(digits.isEmpty() || digits.length() > 10) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.sanitizeAiField».
     */
    private static String parseVndDigits(String raw, boolean requirePositive) {
        if (raw == null || raw.contains("⟦KHÔNG ĐỌC RÕ:")) return null;
        String lower = raw.toLowerCase(Locale.ROOT).trim();
        Matcher trieu = Pattern.compile("(\\d+(?:[.,]\\d{1,2})?)\\s*triệu(?:\\s*(\\d{1,3}))?").matcher(lower);
        if (trieu.find()) {
            try {
                double base = Double.parseDouble(trieu.group(1).replace(',', '.'));
                long total = Math.round(base * 1_000_000L);
                if (trieu.group(2) != null) {
                    String extra = trieu.group(2);
                    long extraVal = Long.parseLong(extra);
                    total += extra.length() == 1 ? extraVal * 100_000L : extra.length() == 2 ? extraVal * 10_000L : extraVal * 1_000L;
                }
                if (requirePositive && total <= 0) return null;
                return String.valueOf(total);
            } catch (NumberFormatException ignored) {}
        }
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.isEmpty() || digits.length() > 10) return null;
        try {
            long val = Long.parseLong(digits);
            if (requirePositive && val <= 0) return null;
            return String.valueOf(val);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.contains», «raw.strip», «Pattern.compile», «vn.find».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank() || raw.contains(…)) → trả về sớm», «(vn.find()) → trả về sớm», «(ymd.find()) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parse», «ExternalContractOcrParser.sanitizeAiField».
     */
    private static String parseIsoDate(String raw) {
        if (raw == null || raw.isBlank() || raw.contains("⟦KHÔNG ĐỌC RÕ:")) return null;
        String s = raw.strip();
        Matcher vn = Pattern.compile("ngày\\s+(\\d{1,2})\\s+tháng\\s+(\\d{1,2})\\s+năm\\s+(\\d{4})", Pattern.CASE_INSENSITIVE).matcher(s);
        if (vn.find()) {
            return toSafeIso(vn.group(3), vn.group(2), vn.group(1));
        }
        Matcher dmy = Pattern.compile("^(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{2,4})$").matcher(s);
        if (dmy.find()) {
            String y = dmy.group(3);
            if (y.length() == 2) y = "20" + y;
            return toSafeIso(y, dmy.group(2), dmy.group(1));
        }
        Matcher ymd = Pattern.compile("^(\\d{4})-(\\d{2})-(\\d{2})$").matcher(s);
        if (ymd.find()) {
            return toSafeIso(ymd.group(1), ymd.group(2), ymd.group(3));
        }
        return null;
    }

    /*
     * Thao tác chính đi qua «Integer.parseInt», «LocalDate.of».
     * Đầu vào gồm «y» (String), «m» (String), «d» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(year < 1900 || year > 2100) → trả về sớm».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.parseIsoDate».
     */
    private static String toSafeIso(String y, String m, String d) {
        try {
            int year = Integer.parseInt(y);
            int month = Integer.parseInt(m);
            int day = Integer.parseInt(d);
            if (year < 1900 || year > 2100) return null;
            return LocalDate.of(year, month, day).toString();
        } catch (Exception ex) {
            return null;
        }
    }

    /*
     * Thao tác chính đi qua «code.toUpperCase».
     * Đầu vào gồm «code» · mã (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ExternalContractOcrParser.finalizeResult».
     */
    private static String normalizeRoomCode(String code) {
        return code.toUpperCase(Locale.ROOT)
                .replaceFirst("^(?:PHÒNG|PHONG|P|R)\\.?\\s*", "")
                .replaceAll("[^A-Z0-9]", "");
    }
}
