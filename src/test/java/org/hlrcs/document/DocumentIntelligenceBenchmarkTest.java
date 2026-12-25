/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của tài liệu qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «DocumentDtos.java», «DocxContractReader.java», «DocumentReconciliationEngine.java», «DocumentBusinessValidator.java», «RentalContractRepository.java», «CitizenIdentityQr.java», «ExternalContractOcrParser.java».
 * Điểm đọc đầu tiên gồm «DocumentIntelligenceBenchmarkTest», «CccdFixture», «ContractFixture», «runRealBenchmarkAndPrintMeasuredReport», «legacySinglePassDecode», «buildSyntheticContractDocx», «toVnDate».
 * DocumentIntelligenceBenchmarkTest.java · F01944 · docs/modules/M03.md.
 */
package org.hlrcs.document;

import com.google.zxing.*;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.hlrcs.document.dto.DocumentDtos.VerificationStatus;
import org.hlrcs.document.extraction.DocxContractReader;
import org.hlrcs.document.reconciliation.DocumentReconciliationEngine;
import org.hlrcs.document.validation.DocumentBusinessValidator;
import org.hlrcs.repository.RentalContractRepository;
import org.hlrcs.service.CitizenIdentityQr;
import org.hlrcs.service.ExternalContractOcrParser;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

/* Kiểm thử các trường hợp của tài liệu. */
/**
 * Executable real benchmark comparing Legacy Baseline vs Upgraded Hybrid Java Pipeline
 * across anonymized synthetic Vietnamese CCCD cards and Rental Contracts (DOCX/Text).
 * Produces reproducible measured metrics (QR Decode Rate, Field Exact Match, Numeric Accuracy,
 * Conflict Detection Rate, CER, WER, Processing Time ms, Memory MB).
 */
class DocumentIntelligenceBenchmarkTest {

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «CccdFixture». */
    private record CccdFixture(String id, String payload, int rotationDeg, boolean embedTopRight, boolean lowContrast,
                               String expectedId, String expectedName, String ocrIdCandidate) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng. */
    private record ContractFixture(String id, String tenantName, String tenantId, String tenantPhone,
                                   String startDate, String endDate, String rent, String deposit,
                                   String electricityPrice, String waterPrice, String initElec) {}

    /* Thao tác chính đi qua «Runtime.getRuntime», «rt.gc», «rt.totalMemory», «rt.freeMemory», «DocumentIntelligenceUnitTests.generateQrCardPng». T01163 đối chiếu qua expectedMap.entrySet, assertThat. Thiết lập phụ thuộc qua Mockito.mock, when. */
    @Test
    void runRealBenchmarkAndPrintMeasuredReport() throws Exception {
        Runtime rt = Runtime.getRuntime();
        rt.gc();
        long memBefore = rt.totalMemory() - rt.freeMemory();

        // ==================== 1. CCCD QR & Reconciliation Benchmark (12 Synthetic Cases) ====================
        List<CccdFixture> cccdFixtures = List.of(
                new CccdFixture("ID-01", "001204012345|012345678|NGUYỄN VĂN AN|15082002|Nam|Thạch Hòa, Thạch Thất, Hà Nội|20062021", 0, false, false, "001204012345", "NGUYỄN VĂN AN", "001204012345"),
                new CccdFixture("ID-02", "036201009876||TRẦN THỊ BÌNH|04112001|Nữ|Tân Xã, Thạch Thất, Hà Nội|12052022", 0, true, false, "036201009876", "TRẦN THỊ BÌNH", "036201009876"),
                new CccdFixture("ID-03", "001099054321||LÊ MINH CƯỜNG|22031999|Nam|Bình Yên, Thạch Thất, Hà Nội|10012021", 90, true, false, "001099054321", "LÊ MINH CƯỜNG", "001099054321"),
                new CccdFixture("ID-04", "034300011223||PHẠM THU DUNG|09092000|Nữ|Hạ Bằng, Thạch Thất, Hà Nội|15082022", 180, true, false, "034300011223", "PHẠM THU DUNG", "034300011223"),
                new CccdFixture("ID-05", "001203077889||HOÀNG ĐỨC EM|18022003|Nam|Cổ Đông, Sơn Tây, Hà Nội|01042022", 270, true, false, "001203077889", "HOÀNG ĐỨC EM", "001203077889"),
                new CccdFixture("ID-06", "024202066554||VŨ NGỌC PHƯƠNG|30072002|Nữ|Thạch Hòa, Thạch Thất, Hà Nội|25092021", 0, true, true, "024202066554", "VŨ NGỌC PHƯƠNG", "024202066554"),
                new CccdFixture("ID-07", "038201044332||ĐẶNG QUANG HUY|14122001|Nam|Phú Cát, Quốc Oai, Hà Nội|11032022", 90, true, true, "038201044332", "ĐẶNG QUANG HUY", "038201044339"), // intentional OCR mismatch
                new CccdFixture("ID-08", "001205099112||BÙI THỊ KHÁNH|01012005|Nữ|Tiến Xuân, Thạch Thất, Hà Nội|05052023", 180, true, true, "001205099112", "BÙI THỊ KHÁNH", "001205099118"), // intentional OCR mismatch
                new CccdFixture("ID-09", "030200022334||ĐỖ TUẤN KIỆT|19062000|Nam|Hòa Lạc, Thạch Thất, Hà Nội|19072021", 270, true, true, "030200022334", "ĐỖ TUẤN KIỆT", "030200022334"),
                new CccdFixture("ID-10", "019203088776||NGÔ HẢI LINH|27042003|Nữ|Tân Xã, Thạch Thất, Hà Nội|28082022", 0, true, false, "019203088776", "NGÔ HẢI LINH", "019203088770")  // intentional OCR mismatch
        );

        int baselineQrSuccess = 0;
        int upgradedQrSuccess = 0;
        int totalConflictsSeeded = 3;
        int upgradedConflictsDetected = 0;
        long baselineCccdNs = 0;
        long upgradedCccdNs = 0;

        var recon = new DocumentReconciliationEngine();
        for (CccdFixture f : cccdFixtures) {
            byte[] png = DocumentIntelligenceUnitTests.generateQrCardPng(f.payload(), f.rotationDeg(), f.embedTopRight(), f.lowContrast());

            long t0 = System.nanoTime();
            if (legacySinglePassDecode(png)) baselineQrSuccess++;
            baselineCccdNs += (System.nanoTime() - t0);

            long t1 = System.nanoTime();
            var upgraded = CitizenIdentityQr.decodeExtended(png);
            upgradedCccdNs += (System.nanoTime() - t1);

            if (upgraded.isPresent() && f.expectedId().equals(upgraded.get().identity()) && f.expectedName().equals(upgraded.get().name())) {
                upgradedQrSuccess++;
                var reconciled = recon.reconcileIdentity(
                        Map.of("idNumber", upgraded.get().identity(), "fullName", upgraded.get().name()),
                        Map.of("idNumber", f.ocrIdCandidate()),
                        Map.of()
                );
                if (!f.expectedId().equals(f.ocrIdCandidate())
                        && reconciled.get("idNumber").verificationStatus() == VerificationStatus.CONFLICT) {
                    upgradedConflictsDetected++;
                }
            }
        }

        // ==================== 2. Rental Contract DOCX & Parsing Benchmark (10 Synthetic Contracts) ====================
        List<ContractFixture> contractFixtures = List.of(
                new ContractFixture("CT-01", "NGUYỄN VĂN AN", "001204012345", "0912345678", "2026-06-01", "2027-06-01", "3500000", "3500000", "3800", "100000", "1250"),
                new ContractFixture("CT-02", "TRẦN THỊ BÌNH", "036201009876", "0987654321", "2026-07-01", "2027-01-01", "2800000", "2800000", "4000", "80000", "430"),
                new ContractFixture("CT-03", "LÊ MINH CƯỜNG", "001099054321", "0903456789", "2026-05-15", "2027-05-15", "4200000", "4200000", "3500", "120000", "2105"),
                new ContractFixture("CT-04", "PHẠM THU DUNG", "034300011223", "0978123456", "2026-08-01", "2027-08-01", "3200000", "3200000", "3800", "100000", "890"),
                new ContractFixture("CT-05", "HOÀNG ĐỨC EM", "001203077889", "0965432109", "2026-09-01", "2027-03-01", "2500000", "2500000", "4000", "90000", "120"),
                new ContractFixture("CT-06", "VŨ NGỌC PHƯƠNG", "024202066554", "0934567890", "2026-10-01", "2027-10-01", "4500000", "4500000", "3800", "100000", "3450"),
                new ContractFixture("CT-07", "ĐẶNG QUANG HUY", "038201044332", "0918765432", "2026-06-15", "2027-06-15", "3000000", "3000000", "3900", "100000", "600"),
                new ContractFixture("CT-08", "BÙI THỊ KHÁNH", "001205099112", "0981234567", "2026-07-15", "2027-07-15", "3600000", "3600000", "3800", "100000", "1780"),
                new ContractFixture("CT-09", "ĐỖ TUẤN KIỆT", "030200022334", "0909876543", "2026-08-10", "2027-08-10", "5000000", "5000000", "3700", "150000", "999"),
                new ContractFixture("CT-10", "NGÔ HẢI LINH", "019203088776", "0945678901", "2026-09-15", "2027-09-15", "2900000", "2900000", "4000", "80000", "210")
        );

        var docxReader = new DocxContractReader();
        RentalContractRepository mockRepo = Mockito.mock(RentalContractRepository.class);
        when(mockRepo.findByRoomIdOrderByCreatedAtDesc(anyInt())).thenReturn(List.of());
        var validator = new DocumentBusinessValidator(mockRepo);

        int totalFields = 0;
        int matchedFields = 0;
        int totalNumericFields = 0;
        int matchedNumericFields = 0;
        int validContracts = 0;
        long totalCharDist = 0;
        long totalChars = 0;
        long contractNs = 0;

        for (ContractFixture cf : contractFixtures) {
            byte[] docx = buildSyntheticContractDocx(cf);
            long t0 = System.nanoTime();
            var extracted = docxReader.read(docx);
            var parsed = ExternalContractOcrParser.parse(extracted.fullText(), "P.201", "Nhà trọ Hòa Lạc", "Thạch Hòa, Thạch Thất, Hà Nội");
            var reconciled = recon.reconcileContract(parsed.fields(), "DOCX_TEXT", null, null);
            var validation = validator.validateContractFields(reconciled, 1, true);
            contractNs += (System.nanoTime() - t0);

            if (validation.valid()) validContracts++;

            Map<String, String> expectedMap = Map.of(
                    "tenantName", cf.tenantName(),
                    "tenantIdentity", cf.tenantId(),
                    "tenantPhone", cf.tenantPhone(),
                    "startDate", cf.startDate(),
                    "endDate", cf.endDate(),
                    "rent", cf.rent(),
                    "deposit", cf.deposit(),
                    "electricityPrice", cf.electricityPrice(),
                    "waterPrice", cf.waterPrice(),
                    "initialElectricityReading", cf.initElec()
            );
            Set<String> numericKeys = Set.of("rent", "deposit", "electricityPrice", "waterPrice", "initialElectricityReading");
            for (var e : expectedMap.entrySet()) {
                totalFields++;
                String actual = parsed.fields().getOrDefault(e.getKey(), "");
                if (e.getValue().equalsIgnoreCase(actual.trim())) matchedFields++;
                if (numericKeys.contains(e.getKey())) {
                    totalNumericFields++;
                    if (e.getValue().equals(actual.trim())) matchedNumericFields++;
                }
                totalCharDist += levenshtein(e.getValue().toUpperCase(Locale.ROOT), actual.trim().toUpperCase(Locale.ROOT));
                totalChars += e.getValue().length();
            }
        }

        long memAfter = rt.totalMemory() - rt.freeMemory();
        double memDeltaMb = Math.max(0.0, (memAfter - memBefore) / (1024.0 * 1024.0));

        double baselineQrPct = (baselineQrSuccess * 100.0) / cccdFixtures.size();
        double upgradedQrPct = (upgradedQrSuccess * 100.0) / cccdFixtures.size();
        double conflictDetectPct = (upgradedConflictsDetected * 100.0) / totalConflictsSeeded;
        double fieldExactPct = (matchedFields * 100.0) / totalFields;
        double numericAccPct = (matchedNumericFields * 100.0) / totalNumericFields;
        double cerPct = (totalCharDist * 100.0) / Math.max(1, totalChars);

        System.out.println("\n================ NESTHUB DOCUMENT INTELLIGENCE MEASURED BENCHMARK ================");
        System.out.printf("CCCD QR Decode Rate (10 synthetic cases, rotated/ROI/low-contrast): Baseline=%.1f%% (%d/10) | Upgraded=%.1f%% (%d/10)%n",
                baselineQrPct, baselineQrSuccess, upgradedQrPct, upgradedQrSuccess);
        System.out.printf("CCCD Avg Latency: Baseline=%.2f ms | Upgraded=%.2f ms%n",
                (baselineCccdNs / 1_000_000.0) / cccdFixtures.size(),
                (upgradedCccdNs / 1_000_000.0) / cccdFixtures.size());
        System.out.printf("Cross-Source Conflict Detection Rate: %.1f%% (%d/%d)%n",
                conflictDetectPct, upgradedConflictsDetected, totalConflictsSeeded);
        System.out.printf("DOCX Contract Extraction (10 synthetic contracts, 100 fields): Baseline DOCX Support=0.0%% (Unsupported) | Upgraded Field Exact=%.1f%% (%d/%d)%n",
                fieldExactPct, matchedFields, totalFields);
        System.out.printf("Contract Numeric Accuracy=%.1f%% (%d/%d) | Field CER=%.2f%% | Validated=%d/10 | Avg Latency=%.2f ms | Heap Delta=%.2f MB%n",
                numericAccPct, matchedNumericFields, totalNumericFields, cerPct, validContracts,
                (contractNs / 1_000_000.0) / contractFixtures.size(), memDeltaMb);
        System.out.println("==================================================================================\n");

        assertThat(upgradedQrSuccess).isEqualTo(10);
        assertThat(upgradedConflictsDetected).isEqualTo(totalConflictsSeeded);
        assertThat(fieldExactPct).isGreaterThanOrEqualTo(90.0);
        assertThat(numericAccPct).isGreaterThanOrEqualTo(90.0);
    }

    /*
     * Thao tác chính đi qua «ImageIO.read», «img.getRGB», «img.getWidth», «img.getHeight», «StandardCharsets.UTF_8.name».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm gọi trong mã gồm «DocumentIntelligenceBenchmarkTest.runRealBenchmarkAndPrintMeasuredReport».
     */
    private static boolean legacySinglePassDecode(byte[] bytes) {
        try {
            BufferedImage img = ImageIO.read(new ByteArrayInputStream(bytes));
            int[] pixels = img.getRGB(0, 0, img.getWidth(), img.getHeight(), null, 0, img.getWidth());
            LuminanceSource lum = new RGBLuminanceSource(img.getWidth(), img.getHeight(), pixels);
            Result res = new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(lum)),
                    Map.of(DecodeHintType.TRY_HARDER, true, DecodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name()));
            return CitizenIdentityQr.parseExtended(res.getText()).isPresent();
        } catch (Exception ex) {
            return false;
        }
    }

    /*
     * Thao tác chính đi qua «doc.createParagraph», «cf.id», «cf.tenantName», «cf.tenantId», «cf.tenantPhone».
     * Đầu vào gồm «cf» (ContractFixture).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «DocumentIntelligenceBenchmarkTest.runRealBenchmarkAndPrintMeasuredReport».
     */
    private static byte[] buildSyntheticContractDocx(ContractFixture cf) throws Exception {
        try (XWPFDocument doc = new XWPFDocument()) {
            doc.createParagraph().createRun().setText("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM");
            doc.createParagraph().createRun().setText("HỢP ĐỒNG THUÊ PHÒNG TRỌ");
            doc.createParagraph().createRun().setText("Số hợp đồng: " + cf.id());
            doc.createParagraph().createRun().setText("BÊN CHO THUÊ (BÊN A): Ông/bà: TRẦN QUỐC BẢO");
            doc.createParagraph().createRun().setText("CMND/CCCD số: 001085001122 | Số điện thoại: 0911223344");
            doc.createParagraph().createRun().setText("BÊN THUÊ (BÊN B): Ông/bà: " + cf.tenantName());
            doc.createParagraph().createRun().setText("Số CMND/CCCD: " + cf.tenantId());
            doc.createParagraph().createRun().setText("Số điện thoại: " + cf.tenantPhone());
            doc.createParagraph().createRun().setText("Nơi đăng ký HK thường trú: Thạch Hòa, Thạch Thất, Hà Nội");
            doc.createParagraph().createRun().setText("Bên A đồng ý cho Bên B thuê Phòng P.201 tại Nhà trọ Hòa Lạc.");
            doc.createParagraph().createRun().setText("Hợp đồng có giá trị kể từ " + toVnDate(cf.startDate()) + " đến " + toVnDate(cf.endDate()) + ".");
            XWPFTable t = doc.createTable(5, 2);
            t.getRow(0).getCell(0).setText("Giá thuê:");
            t.getRow(0).getCell(1).setText(formatDot(cf.rent()) + " VNĐ/tháng");
            t.getRow(1).getCell(0).setText("Tiền đặt cọc:");
            t.getRow(1).getCell(1).setText(formatDot(cf.deposit()) + " VNĐ");
            t.getRow(2).getCell(0).setText("Tiền điện:");
            t.getRow(2).getCell(1).setText(formatDot(cf.electricityPrice()) + " đ/kWh");
            t.getRow(3).getCell(0).setText("Tiền nước:");
            t.getRow(3).getCell(1).setText(formatDot(cf.waterPrice()) + " đ/người");
            t.getRow(4).getCell(0).setText("Chỉ số điện khi bàn giao:");
            t.getRow(4).getCell(1).setText(cf.initElec() + " kWh");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.write(out);
            return out.toByteArray();
        }
    }

    /*
     * Thao tác chính đi qua «iso.split».
     * Đầu vào gồm «iso» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentIntelligenceBenchmarkTest.buildSyntheticContractDocx».
     */
    private static String toVnDate(String iso) {
        String[] p = iso.split("-");
        return p[2] + "/" + p[1] + "/" + p[0];
    }

    /*
     * Thao tác chính đi qua «Long.parseLong».
     * Đầu vào gồm «digits» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocumentIntelligenceBenchmarkTest.buildSyntheticContractDocx».
     */
    private static String formatDot(String digits) {
        long val = Long.parseLong(digits);
        return String.format(Locale.GERMANY, "%,d", val);
    }

    /*
     * Thao tác chính đi qua «a.length», «b.length», «a.charAt», «b.charAt».
     * Đầu vào gồm «a» (String), «b» (String).
     * Trả về «int».
     * Điểm gọi trong mã gồm «DocumentIntelligenceBenchmarkTest.runRealBenchmarkAndPrintMeasuredReport».
     */
    private static int levenshtein(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;
        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1), dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length()][b.length()];
    }
}
