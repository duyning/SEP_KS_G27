/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho hợp đồng · dịch vụ.
 * Phụ thuộc nội bộ gồm «DocumentAiProperties.java», «Service.java», «AppException.java», «PropertyVerificationPrecheck.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractPdfExportService», «PdfExportResult», «exportToPdf», «tryLibreOffice», «resolveLibreOfficeBinary», «renderPdfWithPdfBox», «LoadedFont».
 * ContractPdfExportService.java · F01424 · docs/modules/M03.md.
 */
package org.hlrcs.document.generator;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.hlrcs.document.config.DocumentAiProperties;
import org.hlrcs.exception.AppException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

/* Cung cấp «ContractPdfExportService» trong phạm vi hợp đồng · dịch vụ. */
/**
 * Converts rendered DOCX contracts to PDF.
 * Prefers LibreOffice headless when configured/available for pixel-perfect Word layout,
 * and falls back cleanly to pure-Java Apache PDFBox with Vietnamese TrueType font loading.
 */
@Service
public class ContractPdfExportService {
    private static final Logger log = LoggerFactory.getLogger(ContractPdfExportService.class);

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «PdfExportResult». */
    public record PdfExportResult(byte[] pdfBytes, String renderer) {}

    private static final List<String> CANDIDATE_UNICODE_FONTS = List.of(
            "C:\\Windows\\Fonts\\times.ttf",
            "C:\\Windows\\Fonts\\arial.ttf",
            "C:\\Windows\\Fonts\\segoeui.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
            "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
    );

    private final DocumentAiProperties properties;

    /*
     * Khởi tạo «ContractPdfExportService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «properties» (DocumentAiProperties).
     */
    public ContractPdfExportService(DocumentAiProperties properties) {
        this.properties = properties;
    }

    /*
     * Thao tác chính đi qua «tryLibreOffice», «renderPdfWithPdfBox».
     * Đầu vào gồm «docxBytes» (byte[]), «renderedTextPreview» (String).
     * Trả về «PdfExportResult».
     * Điểm dừng trong thân hàm gồm «(libreOfficePdf != null && libreOfficePdf.length > 0) → trả về sớm».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.generateContractDocument».
     */
    public PdfExportResult exportToPdf(byte[] docxBytes, String renderedTextPreview) {
        byte[] libreOfficePdf = tryLibreOffice(docxBytes);
        if (libreOfficePdf != null && libreOfficePdf.length > 0) {
            return new PdfExportResult(libreOfficePdf, "LIBREOFFICE_HEADLESS");
        }
        return new PdfExportResult(renderPdfWithPdfBox(renderedTextPreview), "PDFBOX_FALLBACK");
    }

    /*
     * Thao tác chính đi qua «resolveLibreOfficeBinary», «Files.createTempDirectory», «tempDir.resolve», «Files.write», «tempDir.toAbsolutePath».
     * Đầu vào gồm «docxBytes» (byte[]).
     * Trả về «byte[]» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(docxBytes == null || docxBytes.length == 0) → trả về sớm», «(binary == null) → trả về sớm», «(process.exitValue() == 0 && Files.exists(pdfPath)) → trả về sớm».
     * Điểm gọi trong mã gồm «ContractPdfExportService.exportToPdf».
     */
    private byte[] tryLibreOffice(byte[] docxBytes) {
        if (docxBytes == null || docxBytes.length == 0) return null;
        String binary = resolveLibreOfficeBinary();
        if (binary == null) return null;

        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("nesthub-docx2pdf-");
            Path docxPath = tempDir.resolve("contract.docx");
            Files.write(docxPath, docxBytes);

            ProcessBuilder pb = new ProcessBuilder(
                    binary,
                    "--headless",
                    "--nologo",
                    "--nofirststartwizard",
                    "--convert-to", "pdf",
                    "--outdir", tempDir.toAbsolutePath().toString(),
                    docxPath.toAbsolutePath().toString()
            );
            pb.redirectErrorStream(true);
            Process process = pb.start();
            int timeout = Math.max(5, properties.getPdf().getConversionTimeoutSeconds());
            boolean finished = process.waitFor(timeout, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                log.warn("LibreOffice PDF conversion timed out after {}s; falling back to PDFBox", timeout);
                return null;
            }
            Path pdfPath = tempDir.resolve("contract.pdf");
            if (process.exitValue() == 0 && Files.exists(pdfPath)) {
                return Files.readAllBytes(pdfPath);
            }
            return null;
        } catch (Exception ex) {
            log.debug("LibreOffice conversion unavailable ({}); falling back to PDFBox", ex.getMessage());
            return null;
        } finally {
            if (tempDir != null) {
                try (var stream = Files.walk(tempDir)) {
                    stream.sorted((a, b) -> b.compareTo(a)).forEach(p -> {
                        try { Files.deleteIfExists(p); } catch (IOException ignored) {}
                    });
                } catch (IOException ignored) {}
            }
        }
    }

    /*
     * Thao tác chính đi qua «properties.getPdf», «configured.isBlank», «configured.strip».
     * Trả về «String» với các giá trị trực tiếp như «candidate», «null».
     * Điểm dừng trong thân hàm gồm «(configured != null && !configured.isBlank() && new File(configured.strip()).isFile()) → trả về sớm», «(new File(candidate).isFile()) → trả về sớm».
     * Điểm gọi trong mã gồm «ContractPdfExportService.tryLibreOffice».
     */
    private String resolveLibreOfficeBinary() {
        String configured = properties.getPdf().getLibreofficePath();
        if (configured != null && !configured.isBlank() && new File(configured.strip()).isFile()) {
            return configured.strip();
        }
        for (String candidate : List.of(
                "C:\\Program Files\\LibreOffice\\program\\soffice.exe",
                "C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe",
                "/usr/bin/soffice",
                "/usr/bin/libreoffice"
        )) {
            if (new File(candidate).isFile()) {
                return candidate;
            }
        }
        return null;
    }

    /*
     * Thao tác chính đi qua «textContent.isBlank», «loadBestFont», «loaded.font», «loaded.unicodeSupported», «pageSize.getWidth».
     * Đầu vào gồm «textContent» (String).
     * Trả về «byte[]».
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «ContractPdfExportService.exportToPdf».
     */
    public byte[] renderPdfWithPdfBox(String textContent) {
        String safeBody = (textContent == null || textContent.isBlank())
                ? "HỢP ĐỒNG THUÊ PHÒNG TRỌ - NESTHUB"
                : textContent;
        try (PDDocument doc = new PDDocument()) {
            LoadedFont loaded = loadBestFont(doc);
            PDFont font = loaded.font();
            boolean unicodeSupported = loaded.unicodeSupported();

            float fontSize = 11f;
            float leading = 16f;
            float margin = 48f;
            PDRectangle pageSize = PDRectangle.A4;
            float maxWidth = pageSize.getWidth() - (margin * 2);

            List<String> wrappedLines = new ArrayList<>();
            for (String rawLine : safeBody.replace("\r\n", "\n").split("\n", -1)) {
                String clean = unicodeSupported ? rawLine.replace("\t", "    ") : stripVietnameseDiacritics(rawLine.replace("\t", "    "));
                wrapLine(clean, font, fontSize, maxWidth, wrappedLines);
            }

            int lineIdx = 0;
            while (lineIdx < wrappedLines.size()) {
                PDPage page = new PDPage(pageSize);
                doc.addPage(page);
                float y = pageSize.getHeight() - margin;

                try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                    cs.beginText();
                    cs.setFont(font, fontSize);
                    cs.newLineAtOffset(margin, y);
                    while (lineIdx < wrappedLines.size() && y > margin + leading) {
                        cs.showText(sanitizeForFont(wrappedLines.get(lineIdx), font));
                        cs.newLineAtOffset(0, -leading);
                        y -= leading;
                        lineIdx++;
                    }
                    cs.endText();
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.save(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new AppException("Không thể kết xuất tệp PDF hợp đồng.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «LoadedFont». */
    private record LoadedFont(PDFont font, boolean unicodeSupported) {}

    /*
     * Thao tác chính đi qua «file.isFile», «PDType0Font.load».
     * Đầu vào gồm «doc» (PDDocument).
     * Trả về «LoadedFont».
     * Điểm gọi trong mã gồm «ContractPdfExportService.renderPdfWithPdfBox».
     */
    private static LoadedFont loadBestFont(PDDocument doc) {
        for (String path : CANDIDATE_UNICODE_FONTS) {
            File file = new File(path);
            if (file.isFile()) {
                try {
                    return new LoadedFont(PDType0Font.load(doc, file), true);
                } catch (IOException ignored) {}
            }
        }
        return new LoadedFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), false);
    }

    /*
     * Thao tác chính đi qua «line.isBlank», «out.add», «line.split», «current.isEmpty», «safeStringWidth».
     * Đầu vào gồm «line» (String), «font» (PDFont), «fontSize» (float), «maxWidth» (float), «out» (List<String>).
     * Điểm gọi trong mã gồm «ContractPdfExportService.renderPdfWithPdfBox».
     */
    private static void wrapLine(String line, PDFont font, float fontSize, float maxWidth, List<String> out) throws IOException {
        if (line.isBlank()) {
            out.add("");
            return;
        }
        String[] words = line.split("\\s+");
        StringBuilder current = new StringBuilder();
        for (String word : words) {
            String candidate = current.isEmpty() ? word : current + " " + word;
            float width = safeStringWidth(candidate, font, fontSize);
            if (width > maxWidth && !current.isEmpty()) {
                out.add(current.toString());
                current = new StringBuilder(word);
            } else {
                current = new StringBuilder(candidate);
            }
        }
        if (!current.isEmpty()) out.add(current.toString());
    }

    /*
     * Thao tác chính đi qua «font.getStringWidth», «sanitizeForFont», «text.length».
     * Đầu vào gồm «text» (String), «font» (PDFont), «fontSize» (float).
     * Trả về «float».
     * Điểm gọi trong mã gồm «ContractPdfExportService.wrapLine».
     */
    private static float safeStringWidth(String text, PDFont font, float fontSize) {
        try {
            return font.getStringWidth(sanitizeForFont(text, font)) / 1000f * fontSize;
        } catch (Exception ex) {
            return text.length() * fontSize * 0.55f;
        }
    }

    /*
     * Thao tác chính đi qua «text.length», «text.charAt», «Character.isISOControl», «font.encode», «sb.append».
     * Đầu vào gồm «text» (String), «font» (PDFont).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(Character.isISOControl(ch)) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «ContractPdfExportService.renderPdfWithPdfBox», «ContractPdfExportService.safeStringWidth».
     */
    private static String sanitizeForFont(String text, PDFont font) {
        StringBuilder sb = new StringBuilder(text.length());
        for (int i = 0; i < text.length(); i++) {
            char ch = text.charAt(i);
            if (Character.isISOControl(ch)) continue;
            try {
                font.encode(String.valueOf(ch));
                sb.append(ch);
            } catch (Exception ignored) {
                sb.append(' ');
            }
        }
        return sb.toString();
    }

    /*
     * Thao tác chính đi qua «Normalizer.normalize».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ContractPdfExportService.renderPdfWithPdfBox».
     */
    private static String stripVietnameseDiacritics(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace('đ', 'd')
                .replace('Đ', 'D');
    }
}
