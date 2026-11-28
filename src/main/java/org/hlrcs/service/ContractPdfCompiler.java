package org.hlrcs.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.io.RandomAccessReadBuffer;
import org.apache.pdfbox.multipdf.PDFMergerUtility;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDDocumentInformation;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.graphics.image.LosslessFactory;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.hlrcs.exception.BadRequestException;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.List;

/**
 * Compiles uploaded contract images (JPG/PNG) and/or PDFs in exact page order into a single
 * clean, archive-ready A4 PDF document using Apache PDFBox.
 */
public final class ContractPdfCompiler {
    private static final float PAGE_MARGIN_PT = 18f;
    private static final int MAX_OCR_IMAGE_DIMENSION = 1600;
    private static final int MAX_OCR_IMAGE_BYTES = 750_000;

    private ContractPdfCompiler() {
    }

    public record CompiledPdf(String fileName, byte[] bytes, int totalPages) {
    }

    public static CompiledPdf compile(String roomNumber, List<RentalContractScanService.ValidatedFile> files) {
        if (files == null || files.isEmpty()) {
            throw new BadRequestException("Cần ít nhất 1 tệp ảnh hoặc PDF để tạo bản PDF hợp đồng.");
        }

        String safeRoom = (roomNumber == null || roomNumber.isBlank())
                ? "hop-dong"
                : roomNumber.trim().replaceAll("[^A-Za-z0-9_-]", "_");
        String fileName = "hop-dong-scan-phong-" + safeRoom + ".pdf";

        try (PDDocument output = new PDDocument()) {
            PDDocumentInformation info = output.getDocumentInformation();
            info.setTitle("Hợp đồng thuê phòng " + (roomNumber == null ? "" : roomNumber.trim()));
            info.setCreator("NestHub HL-RCS");
            info.setProducer("NestHub Contract Archive");

            PDFMergerUtility merger = new PDFMergerUtility();

            for (RentalContractScanService.ValidatedFile vf : files) {
                if ("application/pdf".equals(vf.mime())) {
                    try (PDDocument sourcePdf = Loader.loadPDF(vf.bytes())) {
                        merger.appendDocument(output, sourcePdf);
                    }
                } else if (org.hlrcs.document.extraction.DocxContractReader.DOCX_MIME.equals(vf.mime())) {
                    var docx = new org.hlrcs.document.extraction.DocxContractReader().read(vf.bytes());
                    byte[] docxPdf = new org.hlrcs.document.generator.ContractPdfExportService(
                            new org.hlrcs.document.config.DocumentAiProperties()).renderPdfWithPdfBox(docx.fullText());
                    try (PDDocument sourcePdf = Loader.loadPDF(docxPdf)) {
                        merger.appendDocument(output, sourcePdf);
                    }
                } else {
                    appendImagePage(output, vf);
                }
            }

            if (output.getNumberOfPages() < 1) {
                throw new BadRequestException("Không tạo được trang PDF nào từ tài liệu đã chọn.");
            }
            if (output.getNumberOfPages() > RentalContractScanService.MAX_TOTAL_PAGES) {
                throw new BadRequestException("Tổng số trang PDF vượt quá giới hạn " + RentalContractScanService.MAX_TOTAL_PAGES + " trang.");
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            output.save(baos);
            return new CompiledPdf(fileName, baos.toByteArray(), output.getNumberOfPages());
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException("Không thể ghép tài liệu thành tệp PDF. Vui lòng kiểm tra lại định dạng ảnh/PDF đã chọn.");
        }
    }

    private static void appendImagePage(PDDocument output, RentalContractScanService.ValidatedFile vf) throws IOException {
        BufferedImage img = ImageIO.read(new ByteArrayInputStream(vf.bytes()));
        if (img == null || img.getWidth() <= 0 || img.getHeight() <= 0) {
            throw new BadRequestException("Không thể đọc dữ liệu ảnh của tệp " + vf.name() + ".");
        }

        boolean landscape = img.getWidth() > img.getHeight() * 1.15;
        PDRectangle pageSize = landscape
                ? new PDRectangle(PDRectangle.A4.getHeight(), PDRectangle.A4.getWidth())
                : PDRectangle.A4;

        PDPage page = new PDPage(pageSize);
        output.addPage(page);

        PDImageXObject pdImage;
        try {
            pdImage = PDImageXObject.createFromByteArray(output, vf.bytes(), vf.name());
        } catch (Exception fallback) {
            pdImage = LosslessFactory.createFromImage(output, img);
        }

        float availW = pageSize.getWidth() - (PAGE_MARGIN_PT * 2);
        float availH = pageSize.getHeight() - (PAGE_MARGIN_PT * 2);
        float scale = Math.min(availW / img.getWidth(), availH / img.getHeight());
        float drawW = img.getWidth() * scale;
        float drawH = img.getHeight() * scale;
        float x = (pageSize.getWidth() - drawW) / 2f;
        float y = (pageSize.getHeight() - drawH) / 2f;

        try (PDPageContentStream cs = new PDPageContentStream(output, page)) {
            cs.drawImage(pdImage, x, y, drawW, drawH);
        }
    }

    /**
     * Downscales very large phone camera images (>2000px) to speed up OCR and prevent Gemini timeouts/failures,
     * while preserving text crispness and NEVER mutating the original archived bytes.
     */
    public static OptimizedImage optimizeForOcr(String mimeType, byte[] originalBytes) {
        if (originalBytes == null || originalBytes.length == 0 || "application/pdf".equals(mimeType)) {
            return new OptimizedImage(mimeType, originalBytes);
        }
        try {
            BufferedImage src = ImageIO.read(new ByteArrayInputStream(originalBytes));
            if (src == null) return new OptimizedImage(mimeType, originalBytes);
            int maxDim = Math.max(src.getWidth(), src.getHeight());
            if (maxDim <= MAX_OCR_IMAGE_DIMENSION && originalBytes.length <= MAX_OCR_IMAGE_BYTES) {
                return new OptimizedImage(mimeType, originalBytes);
            }
            double ratio = maxDim > MAX_OCR_IMAGE_DIMENSION ? (double) MAX_OCR_IMAGE_DIMENSION / maxDim : 1.0;
            int targetW = Math.max(1, (int) Math.round(src.getWidth() * ratio));
            int targetH = Math.max(1, (int) Math.round(src.getHeight() * ratio));

            BufferedImage scaled = new BufferedImage(targetW, targetH, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = scaled.createGraphics();
            g.setColor(Color.WHITE);
            g.fillRect(0, 0, targetW, targetH);
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            g.drawImage(src, 0, 0, targetW, targetH, null);
            g.dispose();

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpeg");
            if (writers.hasNext()) {
                ImageWriter writer = writers.next();
                try (ImageOutputStream ios = ImageIO.createImageOutputStream(out)) {
                    writer.setOutput(ios);
                    ImageWriteParam param = writer.getDefaultWriteParam();
                    param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                    param.setCompressionQuality(0.88f);
                    writer.write(null, new IIOImage(scaled, null, null), param);
                } finally {
                    writer.dispose();
                }
            } else {
                ImageIO.write(scaled, "jpg", out);
            }
            byte[] compressed = out.toByteArray();
            if (compressed.length > 0 && compressed.length < originalBytes.length) {
                return new OptimizedImage("image/jpeg", compressed);
            }
            return new OptimizedImage(mimeType, originalBytes);
        } catch (Exception ignored) {
            return new OptimizedImage(mimeType, originalBytes);
        }
    }

    public record OptimizedImage(String mimeType, byte[] bytes) {
    }
}
