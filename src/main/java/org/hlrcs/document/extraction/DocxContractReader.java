/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho hợp đồng.
 * Phụ thuộc nội bộ gồm «BadRequestException.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java», «DocumentIntelligenceApiTests.java», «DocumentIntelligenceBenchmarkTest.java», «DocumentIntelligenceUnitTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DocxContractReader», «ExtractedDocx», «read», «formatTableRowForReading», «cleanLine».
 * DocxContractReader.java · F01423 · docs/modules/M03.md.
 */
package org.hlrcs.document.extraction;

import org.apache.poi.xwpf.usermodel.*;
import org.hlrcs.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.*;

/* Cung cấp «DocxContractReader» trong phạm vi hợp đồng. */
/**
 * Verbatim DOCX contract reader powered by Apache POI.
 * Preserves body element order (paragraphs + tables), headers, and footers without sending DOCX to VLM OCR.
 */
@Component
public class DocxContractReader {
    public static final String DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExtractedDocx». */
    public record ExtractedDocx(
            String fullText,
            List<String> paragraphs,
            List<Map<String, Object>> tables,
            int estimatedPages
    ) {}

    /*
     * Thao tác chính đi qua «doc.getHeaderList», «header.getParagraphs», «cleanLine», «p.getText», «t.isEmpty».
     * Đầu vào gồm «docxBytes» (byte[]).
     * Trả về «ExtractedDocx».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(docxBytes == null || docxBytes.length < 4 || docxBytes[0] != 'P' || docxBytes[1] != 'K') → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.runContractPipeline», «DocumentProcessingOrchestrator.validateUpload».
     */
    public ExtractedDocx read(byte[] docxBytes) {
        if (docxBytes == null || docxBytes.length < 4 || docxBytes[0] != 'P' || docxBytes[1] != 'K') {
            throw new BadRequestException("Tệp DOCX không hợp lệ (không đúng định dạng OOXML).");
        }
        try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(docxBytes))) {
            List<String> paragraphs = new ArrayList<>();
            List<Map<String, Object>> tables = new ArrayList<>();
            StringBuilder out = new StringBuilder();

            for (XWPFHeader header : doc.getHeaderList()) {
                for (XWPFParagraph p : header.getParagraphs()) {
                    String t = cleanLine(p.getText());
                    if (!t.isEmpty()) {
                        out.append(t).append('\n');
                    }
                }
            }

            int tableIndex = 0;
            for (IBodyElement element : doc.getBodyElements()) {
                if (element instanceof XWPFParagraph paragraph) {
                    String text = cleanLine(paragraph.getText());
                    if (!text.isEmpty()) {
                        paragraphs.add(text);
                        out.append(text).append('\n');
                    }
                } else if (element instanceof XWPFTable table) {
                    tableIndex++;
                    List<List<String>> rows = new ArrayList<>();
                    StringBuilder tableText = new StringBuilder();
                    for (XWPFTableRow row : table.getRows()) {
                        List<String> cells = new ArrayList<>();
                        for (XWPFTableCell cell : row.getTableCells()) {
                            String cellText = cleanLine(cell.getText());
                            cells.add(cellText);
                        }
                        if (cells.stream().anyMatch(c -> !c.isEmpty())) {
                            rows.add(cells);
                            String joined = formatTableRowForReading(cells);
                            tableText.append(joined).append('\n');
                            out.append(joined).append('\n');
                        }
                    }
                    if (!rows.isEmpty()) {
                        Map<String, Object> tableDto = new LinkedHashMap<>();
                        tableDto.put("tableIndex", tableIndex);
                        tableDto.put("rowCount", rows.size());
                        tableDto.put("rows", rows);
                        tableDto.put("text", tableText.toString().trim());
                        tables.add(tableDto);
                    }
                }
            }

            for (XWPFFooter footer : doc.getFooterList()) {
                for (XWPFParagraph p : footer.getParagraphs()) {
                    String t = cleanLine(p.getText());
                    if (!t.isEmpty()) {
                        out.append(t).append('\n');
                    }
                }
            }

            String fullText = out.toString().trim();
            int estimatedPages = Math.max(1, (int) Math.ceil(fullText.length() / 2400.0));
            return new ExtractedDocx(fullText, List.copyOf(paragraphs), List.copyOf(tables), estimatedPages);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (IOException | RuntimeException ex) {
            throw new BadRequestException("Không thể đọc nội dung tệp Word (.docx). Vui lòng kiểm tra tệp không bị hỏng hoặc đặt mật khẩu.");
        }
    }

    /*
     * Thao tác chính đi qua «cells.stream», «c.isEmpty», «nonEmpty.size», «nonEmpty.get», «left.endsWith».
     * Đầu vào gồm «cells» (List<String>).
     * Trả về «String».
     * Điểm gọi trong mã gồm «DocxContractReader.read».
     */
    private static String formatTableRowForReading(List<String> cells) {
        List<String> nonEmpty = cells.stream().filter(c -> c != null && !c.isEmpty()).toList();
        if (nonEmpty.size() == 2) {
            String left = nonEmpty.get(0);
            String right = nonEmpty.get(1);
            return left.endsWith(":") ? (left + " " + right) : (left + ": " + right);
        }
        return String.join(" | ", cells);
    }

    /*
     * Thao tác chính đi qua «raw.replace».
     * Đầu vào gồm «raw» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(raw == null) → trả về sớm».
     * Điểm gọi trong mã gồm «DocxContractReader.read».
     */
    private static String cleanLine(String raw) {
        if (raw == null) return "";
        return raw.replace("\r\n", "\n").replace("\r", "\n").replace('\u00A0', ' ').trim();
    }
}
