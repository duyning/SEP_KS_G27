/*
 * Module Hợp đồng, thuê phòng và định danh · Kiểm thử.
 * Bao phủ các hành vi của tài liệu qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «DocumentAiProperties.java», «DocumentSchemaValidator.java», «DocxContractReader.java», «ContractPdfExportService.java», «DocumentImageQualityChecker.java», «DocumentReconciliationEngine.java», «PiiMasker.java».
 * Điểm đọc đầu tiên gồm «DocumentIntelligenceUnitTests», «generateQrCardPng», «multiPassZxingDecodesUprightRotatedTopRightAndLowContrastCccdQr», «qualityCheckerDistinguishesSharpBlurryDarkAndGlaredImages», «docxContractReaderExtractsParagraphsAndTablesInOrder», «templateEngineHandlesSplitRunsTablesAndMissingPlaceholdersAndExportsPdf», «reconciliationDetectsMatchedConflictSingleSourceAndMissing».
 * DocumentIntelligenceUnitTests.java · F01945 · docs/modules/M03.md.
 */
package org.hlrcs.document;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.apache.poi.xwpf.usermodel.*;
import org.hlrcs.document.config.DocumentAiProperties;
import org.hlrcs.document.dto.DocumentDtos.*;
import org.hlrcs.document.extraction.DocxContractReader;
import org.hlrcs.document.extraction.DocumentSchemaValidator;
import org.hlrcs.document.generator.ContractPdfExportService;
import org.hlrcs.document.quality.DocumentImageQualityChecker;
import org.hlrcs.document.reconciliation.DocumentReconciliationEngine;
import org.hlrcs.document.reconciliation.DocumentReconciliationEngine.SourceCandidate;
import org.hlrcs.document.service.PiiMasker;
import org.hlrcs.document.template.ContractTemplateEngine;
import org.hlrcs.document.validation.DocumentBusinessValidator;
import org.hlrcs.repository.RentalContractRepository;
import org.hlrcs.service.CitizenIdentityQr;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import tools.jackson.databind.ObjectMapper;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

/* Kiểm thử các trường hợp của tài liệu. */
class DocumentIntelligenceUnitTests {

    private static final String SAMPLE_CCCD_QR =
            "001204012345|012345678|NGUYỄN VĂN AN|15082002|Nam|Thôn 3, Thạch Hòa, Thạch Thất, Hà Nội|20062021";

    /*
     * Thao tác chính đi qua «StandardCharsets.UTF_8.name», «MatrixToImageWriter.toBufferedImage», «canvas.createGraphics», «g.setColor», «g.fillRect».
     * Đầu vào gồm «payload» (String), «rotationDeg» (int), «embedTopRight» (boolean), «lowContrast» (boolean).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «DocumentIntelligenceUnitTests.multiPassZxingDecodesUprightRotatedTopRightAndLowContrastCccdQr».
     */
    static byte[] generateQrCardPng(String payload, int rotationDeg, boolean embedTopRight, boolean lowContrast) throws Exception {
        BitMatrix matrix = new QRCodeWriter().encode(
                payload, BarcodeFormat.QR_CODE, 260, 260,
                Map.of(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name(), EncodeHintType.MARGIN, 2));
        BufferedImage qr = MatrixToImageWriter.toBufferedImage(matrix);

        BufferedImage canvas;
        if (embedTopRight) {
            canvas = new BufferedImage(1200, 760, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = canvas.createGraphics();
            g.setColor(new Color(235, 240, 238));
            g.fillRect(0, 0, 1200, 760);
            g.setColor(new Color(30, 41, 59));
            g.setFont(new Font("SansSerif", Font.BOLD, 28));
            g.drawString("CĂN CƯỚC CÔNG DÂN", 120, 120);
            g.drawString("001204012345", 120, 260);
            g.drawImage(qr, 900, 40, null);
            g.dispose();
        } else {
            canvas = qr;
        }

        if (lowContrast) {
            int w = canvas.getWidth(), h = canvas.getHeight();
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int rgb = canvas.getRGB(x, y);
                    int v = (rgb & 0xFF) < 128 ? 115 : 175;
                    canvas.setRGB(x, y, (v << 16) | (v << 8) | v);
                }
            }
        }

        if (rotationDeg != 0) {
            int w = canvas.getWidth(), h = canvas.getHeight();
            boolean swap = rotationDeg == 90 || rotationDeg == 270;
            BufferedImage rot = new BufferedImage(swap ? h : w, swap ? w : h, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = rot.createGraphics();
            if (rotationDeg == 90) { g.translate(h, 0); g.rotate(Math.toRadians(90)); }
            else if (rotationDeg == 180) { g.translate(w, h); g.rotate(Math.toRadians(180)); }
            else if (rotationDeg == 270) { g.translate(0, w); g.rotate(Math.toRadians(270)); }
            g.drawImage(canvas, 0, 0, null);
            g.dispose();
            canvas = rot;
        }

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(canvas, "png", out);
        return out.toByteArray();
    }

    /* Thao tác chính đi qua «generateQrCardPng», «CitizenIdentityQr.decodeExtended», «assertThat», «decoded.get», «CitizenIdentityQr.decode». T01164 đối chiếu qua assertThat. */
    @Test
    void multiPassZxingDecodesUprightRotatedTopRightAndLowContrastCccdQr() throws Exception {
        for (int deg : new int[]{0, 90, 180, 270}) {
            byte[] png = generateQrCardPng(SAMPLE_CCCD_QR, deg, true, false);
            var decoded = CitizenIdentityQr.decodeExtended(png);
            assertThat(decoded).as("rotation %d deg", deg).isPresent();
            assertThat(decoded.get().identity()).isEqualTo("001204012345");
            assertThat(decoded.get().oldIdentity()).isEqualTo("012345678");
            assertThat(decoded.get().name()).isEqualTo("NGUYỄN VĂN AN");
            assertThat(decoded.get().gender()).isEqualTo("Nam");
            assertThat(decoded.get().birthDate().toString()).isEqualTo("2002-08-15");
            assertThat(decoded.get().identityDate().toString()).isEqualTo("2021-06-20");
        }

        byte[] lowContrastPng = generateQrCardPng(SAMPLE_CCCD_QR, 0, true, true);
        assertThat(CitizenIdentityQr.decode(lowContrastPng)).isPresent();
    }

    /* Thao tác chính đi qua «sharp.createGraphics», «g.setColor», «g.fillRect», «g.setFont», «g.drawString». T01165 đối chiếu qua checker.evaluate, assertThat. */
    @Test
    void qualityCheckerDistinguishesSharpBlurryDarkAndGlaredImages() throws Exception {
        var checker = new DocumentImageQualityChecker(new DocumentAiProperties());

        // Sharp document image with crisp high-contrast lines
        BufferedImage sharp = new BufferedImage(1000, 700, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = sharp.createGraphics();
        g.setColor(new Color(230, 230, 230));
        g.fillRect(0, 0, 1000, 700);
        g.setColor(Color.BLACK);
        g.setFont(new Font("SansSerif", Font.BOLD, 32));
        for (int y = 60; y < 650; y += 50) {
            g.drawString("HOP DONG THUE PHONG TRO 001204012345 - 3.500.000 VND", 40, y);
        }
        g.dispose();
        ImageQualityReport sharpRep = checker.evaluate(sharp);
        assertThat(sharpRep.isLowResolution()).isFalse();
        assertThat(sharpRep.isBlurry()).isFalse();
        assertThat(sharpRep.usableForOcr()).isTrue();

        // Flat solid gray image -> zero variance -> blurry
        BufferedImage flat = new BufferedImage(1000, 700, BufferedImage.TYPE_INT_RGB);
        Graphics2D gf = flat.createGraphics();
        gf.setColor(new Color(140, 140, 140));
        gf.fillRect(0, 0, 1000, 700);
        gf.dispose();
        ImageQualityReport blurRep = checker.evaluate(flat);
        assertThat(blurRep.isBlurry()).isTrue();
        assertThat(blurRep.warnings()).isNotEmpty();

        // Overexposed glare image
        BufferedImage bright = new BufferedImage(1000, 700, BufferedImage.TYPE_INT_RGB);
        Graphics2D gb = bright.createGraphics();
        gb.setColor(Color.WHITE);
        gb.fillRect(0, 0, 1000, 700);
        gb.dispose();
        ImageQualityReport glareRep = checker.evaluate(bright);
        assertThat(glareRep.hasGlare()).isTrue();
        assertThat(glareRep.isTooBright()).isTrue();
    }

    /* Thao tác chính đi qua «doc.createParagraph», «doc.createTable», «table.getRow», «doc.write», «out.toByteArray». T01166 đối chiếu qua assertThat. */
    @Test
    void docxContractReaderExtractsParagraphsAndTablesInOrder() throws Exception {
        byte[] docx;
        try (XWPFDocument doc = new XWPFDocument()) {
            doc.createParagraph().createRun().setText("HỢP ĐỒNG THUÊ PHÒNG TRỌ SỐ HĐ-2026-01");
            doc.createParagraph().createRun().setText("Bên thuê: LÊ THỊ HƯƠNG - CCCD: 036201009988");
            XWPFTable table = doc.createTable(2, 2);
            table.getRow(0).getCell(0).setText("Giá thuê");
            table.getRow(0).getCell(1).setText("3.500.000 VNĐ/tháng");
            table.getRow(1).getCell(0).setText("Tiền cọc");
            table.getRow(1).getCell(1).setText("3.500.000 VNĐ");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.write(out);
            docx = out.toByteArray();
        }

        var reader = new DocxContractReader();
        var extracted = reader.read(docx);
        assertThat(extracted.fullText()).contains("HĐ-2026-01", "LÊ THỊ HƯƠNG", "036201009988", "3.500.000 VNĐ/tháng");
        assertThat(extracted.tables()).hasSize(1);
    }

    /* Thao tác chính đi qua «doc.createParagraph», «p.createRun», «doc.createTable», «t.getRow», «doc.write». T01167 đối chiếu qua assertThat. */
    @Test
    void templateEngineHandlesSplitRunsTablesAndMissingPlaceholdersAndExportsPdf() throws Exception {
        // Create a Word template where {{tenant.fullName}} is split across 3 XWPFRuns (common Word XML behavior!)
        byte[] customTemplate;
        try (XWPFDocument doc = new XWPFDocument()) {
            XWPFParagraph p = doc.createParagraph();
            p.createRun().setText("Người thuê: {{ten");
            p.createRun().setText("ant.full");
            p.createRun().setText("Name}} - CCCD: {{tenant.idNumber}} - Thiếu: {{custom.unsetField}}");
            XWPFTable t = doc.createTable(1, 2);
            t.getRow(0).getCell(0).setText("Giá thuê");
            t.getRow(0).getCell(1).setText("{{contract.rentAmount}} VNĐ");
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.write(out);
            customTemplate = out.toByteArray();
        }

        var engine = new ContractTemplateEngine();
        var rendered = engine.render(customTemplate, Map.of(
                "tenantName", "NGUYỄN VĂN AN",
                "tenantIdentity", "001204012345",
                "rent", "3500000"
        ));

        assertThat(rendered.detectedPlaceholders()).containsExactly("tenant.fullName", "tenant.idNumber", "custom.unsetField", "contract.rentAmount");
        assertThat(rendered.missingPlaceholders()).containsExactly("custom.unsetField");
        assertThat(rendered.renderedTextPreview()).contains("NGUYỄN VĂN AN", "001204012345", "3.500.000");

        var pdfExporter = new ContractPdfExportService(new DocumentAiProperties());
        var pdf = pdfExporter.exportToPdf(rendered.docxBytes(), rendered.renderedTextPreview());
        assertThat(pdf.pdfBytes().length).isGreaterThan(500);
        assertThat(new String(pdf.pdfBytes(), 0, 5, StandardCharsets.US_ASCII)).isEqualTo("%PDF-");
    }

    /* Thao tác chính đi qua «recon.reconcileField», «assertThat», «matched.verificationStatus», «matched.requiresReview», «conflict.verificationStatus». T01168 đối chiếu qua assertThat. */
    @Test
    void reconciliationDetectsMatchedConflictSingleSourceAndMissing() {
        var recon = new DocumentReconciliationEngine();

        ExtractedField matched = recon.reconcileField("idNumber", List.of(
                new SourceCandidate("ZXING_QR", "001204012345", "001204012345", 1.0, 1),
                new SourceCandidate("PADDLE_OCR", "001204012345", "001204012345", 0.96, 1)
        ));
        assertThat(matched.verificationStatus()).isEqualTo(VerificationStatus.MATCHED);
        assertThat(matched.requiresReview()).isFalse();

        ExtractedField conflict = recon.reconcileField("idNumber", List.of(
                new SourceCandidate("ZXING_QR", "001204012345", "001204012345", 1.0, 1),
                new SourceCandidate("VLM", "001204012348", "001204012348", 0.85, 1)
        ));
        assertThat(conflict.verificationStatus()).isEqualTo(VerificationStatus.CONFLICT);
        assertThat(conflict.requiresReview()).isTrue();
        assertThat(conflict.sourceValues()).containsKeys("ZXING_QR", "VLM");

        ExtractedField single = recon.reconcileField("fullName", List.of(
                new SourceCandidate("VLM", "LÊ THỊ HƯƠNG", "LÊ THỊ HƯƠNG", 0.88, 1)
        ));
        assertThat(single.verificationStatus()).isEqualTo(VerificationStatus.SINGLE_SOURCE);
        assertThat(single.requiresReview()).isTrue();

        ExtractedField missing = recon.reconcileField("expiryDate", List.of());
        assertThat(missing.verificationStatus()).isEqualTo(VerificationStatus.MISSING);
    }

    /* Thao tác chính đi qua «schemaValidator.validateIdentityJson», «assertThat», «okSchema.valid», «badSchema.valid», «badSchema.errorCount». T01169 đối chiếu qua assertThat. Thiết lập phụ thuộc qua Mockito.mock, when. */
    @Test
    void schemaValidatorBusinessValidatorAndPiiMaskerEnforceStrictRules() {
        var schemaValidator = new DocumentSchemaValidator(new ObjectMapper());
        var okSchema = schemaValidator.validateIdentityJson("""
                {"documentType":"CCCD_CHIP","idNumber":"001204012345","fullName":"NGUYEN VAN AN","dateOfBirth":"2002-08-15"}
                """);
        assertThat(okSchema.valid()).isTrue();

        var badSchema = schemaValidator.validateIdentityJson("""
                {"idNumber":"12345","dateOfBirth":"15/08/2002","hallucinatedKey":"xyz"}
                """);
        assertThat(badSchema.valid()).isFalse();
        assertThat(badSchema.errorCount()).isGreaterThanOrEqualTo(2);

        RentalContractRepository mockRepo = Mockito.mock(RentalContractRepository.class);
        when(mockRepo.findByRoomIdOrderByCreatedAtDesc(anyInt())).thenReturn(List.of());
        var validator = new DocumentBusinessValidator(mockRepo);
        var recon = new DocumentReconciliationEngine();

        var conflictMap = recon.reconcileIdentity(
                Map.of("idNumber", "001204012345", "fullName", "NGUYỄN VĂN AN", "dateOfBirth", "2002-08-15", "issueDate", "2021-06-20"),
                Map.of("idNumber", "001204012349"),
                Map.of()
        );
        var idReport = validator.validateIdentityFields(conflictMap);
        assertThat(idReport.canConfirm()).isFalse();
        assertThat(idReport.issues()).anyMatch(i -> "SOURCE_CONFLICT".equals(i.code()));

        assertThat(PiiMasker.maskIdentityNumber("001204012345")).isEqualTo("********2345");
        assertThat(PiiMasker.maskPhone("0987654321")).isEqualTo("*******321");
        Map<String, Object> sanitized = PiiMasker.sanitizeAuditMetadata(Map.of(
                "tenantIdentity", "001204012345",
                "qrPayload", "SECRET_QR",
                "rawTranscript", "FULL CONTRACT BODY"
        ));
        assertThat(sanitized.get("tenantIdentity")).isEqualTo("********2345");
        assertThat(sanitized.get("qrPayload")).isEqualTo("[REDACTED]");
        assertThat(String.valueOf(sanitized.get("rawTranscript"))).startsWith("[OMITTED:");
    }
}
