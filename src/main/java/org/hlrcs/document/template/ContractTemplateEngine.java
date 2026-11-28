package org.hlrcs.document.template;

import org.apache.poi.xwpf.usermodel.*;
import org.hlrcs.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Apache POI DOCX Contract Template Engine.
 * Safely replaces {{placeholder}} tokens across split XWPFRun nodes, tables, headers, and footers,
 * detects unresolved placeholders, and builds a clean default Vietnamese NestHub rental contract DOCX.
 */
@Component
public class ContractTemplateEngine {
    private static final Pattern PLACEHOLDER_PATTERN = Pattern.compile("\\{\\{\\s*([a-zA-Z0-9_.-]+)\\s*}}");
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    public record RenderResult(
            byte[] docxBytes,
            List<String> detectedPlaceholders,
            List<String> missingPlaceholders,
            List<String> resolvedKeys,
            String renderedTextPreview
    ) {}

    public List<String> inspectPlaceholders(byte[] templateDocxBytes) {
        Set<String> found = new LinkedHashSet<>();
        try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(templateDocxBytes))) {
            for (XWPFHeader h : doc.getHeaderList()) {
                collectFromParagraphs(h.getParagraphs(), found);
                collectFromTables(h.getTables(), found);
            }
            collectFromParagraphs(doc.getParagraphs(), found);
            collectFromTables(doc.getTables(), found);
            for (XWPFFooter f : doc.getFooterList()) {
                collectFromParagraphs(f.getParagraphs(), found);
                collectFromTables(f.getTables(), found);
            }
            return List.copyOf(found);
        } catch (IOException | RuntimeException ex) {
            throw new BadRequestException("Không thể phân tích mẫu hợp đồng Word (.docx).");
        }
    }

    public RenderResult render(byte[] templateDocxBytes, Map<String, Object> rawVariables) {
        byte[] source = (templateDocxBytes == null || templateDocxBytes.length == 0)
                ? buildDefaultVietnameseTemplate()
                : templateDocxBytes;

        Map<String, String> values = buildNormalizedVariableMap(rawVariables);
        Set<String> detected = new LinkedHashSet<>();
        Set<String> missing = new LinkedHashSet<>();
        Set<String> resolved = new LinkedHashSet<>();
        StringBuilder preview = new StringBuilder();

        try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(source))) {
            for (XWPFHeader h : doc.getHeaderList()) {
                processParagraphs(h.getParagraphs(), values, detected, missing, resolved, preview);
                processTables(h.getTables(), values, detected, missing, resolved, preview);
            }
            for (IBodyElement el : doc.getBodyElements()) {
                if (el instanceof XWPFParagraph p) {
                    processParagraph(p, values, detected, missing, resolved, preview);
                } else if (el instanceof XWPFTable t) {
                    processTable(t, values, detected, missing, resolved, preview);
                }
            }
            for (XWPFFooter f : doc.getFooterList()) {
                processParagraphs(f.getParagraphs(), values, detected, missing, resolved, preview);
                processTables(f.getTables(), values, detected, missing, resolved, preview);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.write(out);
            return new RenderResult(
                    out.toByteArray(),
                    List.copyOf(detected),
                    List.copyOf(missing),
                    List.copyOf(resolved),
                    preview.toString().trim()
            );
        } catch (IOException | RuntimeException ex) {
            throw new BadRequestException("Không thể kết xuất hợp đồng từ mẫu Word (.docx).");
        }
    }

    public byte[] buildDefaultVietnameseTemplate() {
        try (XWPFDocument doc = new XWPFDocument()) {
            addParagraph(doc, "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", ParagraphAlignment.CENTER, true, 12);
            addParagraph(doc, "Độc lập - Tự do - Hạnh phúc", ParagraphAlignment.CENTER, true, 11);
            addParagraph(doc, "HỢP ĐỒNG THUÊ PHÒNG TRỌ", ParagraphAlignment.CENTER, true, 15);
            addParagraph(doc, "Số: {{contract.number}} — Ngày lập: {{contract.date}}", ParagraphAlignment.CENTER, false, 10);
            addParagraph(doc, "", ParagraphAlignment.LEFT, false, 10);

            addParagraph(doc, "BÊN A (BÊN CHO THUÊ):", ParagraphAlignment.LEFT, true, 11);
            addParagraph(doc, "Họ và tên: {{landlord.fullName}} | Số CCCD/CMND: {{landlord.idNumber}}", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "Số điện thoại: {{landlord.phone}} | Địa chỉ: {{landlord.address}}", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "", ParagraphAlignment.LEFT, false, 10);

            addParagraph(doc, "BÊN B (BÊN THUÊ):", ParagraphAlignment.LEFT, true, 11);
            addParagraph(doc, "Họ và tên: {{tenant.fullName}} | Ngày sinh: {{tenant.dob}}", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "Số CCCD/CMND: {{tenant.idNumber}} | Ngày cấp: {{tenant.idIssueDate}} | Nơi cấp: {{tenant.idIssuePlace}}", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "Số điện thoại: {{tenant.phone}} | Thường trú: {{tenant.address}}", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "", ParagraphAlignment.LEFT, false, 10);

            addParagraph(doc, "ĐIỀU 1: ĐỐI TƯỢNG VÀ THỜI HẠN THUÊ", ParagraphAlignment.LEFT, true, 11);
            addParagraph(doc, "Bên A đồng ý cho Bên B thuê phòng số {{room.name}} tại {{property.name}} ({{property.address}}).", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "Thời hạn thuê từ ngày {{contract.startDate}} đến ngày {{contract.endDate}}.", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "", ParagraphAlignment.LEFT, false, 10);

            addParagraph(doc, "ĐIỀU 2: GIÁ THUÊ, ĐẶT CỌC VÀ CHI PHÍ DỊCH VỤ", ParagraphAlignment.LEFT, true, 11);
            XWPFTable table = doc.createTable(5, 2);
            setCell(table.getRow(0), "Khoản mục", "Thông tin thỏa thuận");
            setCell(table.getRow(1), "Giá thuê hàng tháng", "{{contract.rentAmount}} VNĐ (Chu kỳ: {{contract.paymentCycle}}, thanh toán ngày {{contract.paymentDay}})");
            setCell(table.getRow(2), "Tiền đặt cọc", "{{contract.depositAmount}} VNĐ");
            setCell(table.getRow(3), "Đơn giá điện / Chỉ số bàn giao", "{{contract.electricityPrice}} VNĐ/kWh | Chỉ số đầu: {{contract.initialElectricityReading}}");
            setCell(table.getRow(4), "Đơn giá nước / Dịch vụ khác", "{{contract.waterPrice}} VNĐ ({{contract.waterUnit}}) | Dịch vụ: {{services}}");
            addParagraph(doc, "", ParagraphAlignment.LEFT, false, 10);

            addParagraph(doc, "ĐIỀU 3: ĐIỀU KHOẢN THỎA THUẬN CHUNG", ParagraphAlignment.LEFT, true, 11);
            addParagraph(doc, "{{contract.terms}}", ParagraphAlignment.LEFT, false, 11);
            addParagraph(doc, "", ParagraphAlignment.LEFT, false, 10);

            XWPFTable sigTable = doc.createTable(2, 2);
            setCell(sigTable.getRow(0), "ĐẠI DIỆN BÊN A (Ký, ghi rõ họ tên)", "ĐẠI DIỆN BÊN B (Ký, ghi rõ họ tên)");
            setCell(sigTable.getRow(1), "{{landlord.fullName}}", "{{tenant.fullName}}");

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            doc.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to build default Vietnamese contract DOCX template", ex);
        }
    }

    private static void addParagraph(XWPFDocument doc, String text, ParagraphAlignment align, boolean bold, int fontSize) {
        XWPFParagraph p = doc.createParagraph();
        p.setAlignment(align);
        XWPFRun run = p.createRun();
        run.setFontFamily("Times New Roman");
        run.setFontSize(fontSize);
        run.setBold(bold);
        run.setText(text);
    }

    private static void setCell(XWPFTableRow row, String col0, String col1) {
        row.getCell(0).setText(col0);
        row.getCell(1).setText(col1);
    }

    private static void collectFromParagraphs(List<XWPFParagraph> paragraphs, Set<String> out) {
        for (XWPFParagraph p : paragraphs) {
            Matcher m = PLACEHOLDER_PATTERN.matcher(Objects.toString(p.getText(), ""));
            while (m.find()) out.add(m.group(1));
        }
    }

    private static void collectFromTables(List<XWPFTable> tables, Set<String> out) {
        for (XWPFTable t : tables) {
            for (XWPFTableRow r : t.getRows()) {
                for (XWPFTableCell c : r.getTableCells()) {
                    collectFromParagraphs(c.getParagraphs(), out);
                    collectFromTables(c.getTables(), out);
                }
            }
        }
    }

    private static void processParagraphs(List<XWPFParagraph> paragraphs, Map<String, String> values,
                                          Set<String> detected, Set<String> missing, Set<String> resolved,
                                          StringBuilder preview) {
        for (XWPFParagraph p : paragraphs) {
            processParagraph(p, values, detected, missing, resolved, preview);
        }
    }

    private static void processTables(List<XWPFTable> tables, Map<String, String> values,
                                      Set<String> detected, Set<String> missing, Set<String> resolved,
                                      StringBuilder preview) {
        for (XWPFTable t : tables) {
            processTable(t, values, detected, missing, resolved, preview);
        }
    }

    private static void processTable(XWPFTable table, Map<String, String> values,
                                     Set<String> detected, Set<String> missing, Set<String> resolved,
                                     StringBuilder preview) {
        for (XWPFTableRow row : table.getRows()) {
            List<String> rowPreview = new ArrayList<>();
            for (XWPFTableCell cell : row.getTableCells()) {
                StringBuilder cellBuf = new StringBuilder();
                processParagraphs(cell.getParagraphs(), values, detected, missing, resolved, cellBuf);
                processTables(cell.getTables(), values, detected, missing, resolved, cellBuf);
                rowPreview.add(cellBuf.toString().trim());
            }
            if (rowPreview.stream().anyMatch(s -> !s.isEmpty())) {
                preview.append(String.join(" | ", rowPreview)).append('\n');
            }
        }
    }

    /**
     * Merges fragmented runs safely when a paragraph contains {{...}} placeholders so Word run-splitting
     * never leaves partial tokens unreplaced, while preserving the first run's styling.
     */
    private static void processParagraph(XWPFParagraph paragraph, Map<String, String> values,
                                         Set<String> detected, Set<String> missing, Set<String> resolved,
                                         StringBuilder preview) {
        String fullText = Objects.toString(paragraph.getText(), "");
        if (!fullText.contains("{{")) {
            if (!fullText.isBlank()) preview.append(fullText).append('\n');
            return;
        }

        Matcher matcher = PLACEHOLDER_PATTERN.matcher(fullText);
        StringBuilder replaced = new StringBuilder();
        while (matcher.find()) {
            String key = matcher.group(1);
            detected.add(key);
            String val = values.get(key);
            if (val != null && !val.isBlank()) {
                resolved.add(key);
                matcher.appendReplacement(replaced, Matcher.quoteReplacement(val));
            } else {
                missing.add(key);
                matcher.appendReplacement(replaced, Matcher.quoteReplacement("................"));
            }
        }
        matcher.appendTail(replaced);
        String finalText = replaced.toString();

        List<XWPFRun> runs = paragraph.getRuns();
        if (runs == null || runs.isEmpty()) {
            paragraph.createRun().setText(finalText);
        } else {
            XWPFRun first = runs.get(0);
            for (int i = runs.size() - 1; i >= 1; i--) {
                paragraph.removeRun(i);
            }
            String[] lines = finalText.split("\n", -1);
            first.setText(lines[0], 0);
            for (int i = 1; i < lines.length; i++) {
                first.addBreak();
                first.setText(lines[i]);
            }
        }
        if (!finalText.isBlank()) preview.append(finalText).append('\n');
    }

    public static Map<String, String> buildNormalizedVariableMap(Map<String, Object> raw) {
        Map<String, String> out = new LinkedHashMap<>();
        if (raw == null) return out;

        // Pass through explicit dot-keys first
        for (var e : raw.entrySet()) {
            if (e.getKey() != null && e.getValue() != null) {
                if (e.getValue() instanceof List<?> list && "services".equals(e.getKey())) {
                    List<String> parts = new ArrayList<>();
                    for (Object item : list) {
                        if (item != null && !String.valueOf(item).isBlank()) parts.add(String.valueOf(item));
                    }
                    out.put("services", String.join("; ", parts));
                } else {
                    String s = String.valueOf(e.getValue()).strip();
                    if (!s.isEmpty()) out.put(e.getKey(), s);
                }
            }
        }

        // Alias flat NestHub contract keys to canonical {{entity.field}} placeholders
        alias(out, "contract.number", "contractNumber");
        aliasDate(out, "contract.date", "contractDate");
        aliasDate(out, "contract.startDate", "startDate");
        aliasDate(out, "contract.endDate", "endDate");
        aliasMoney(out, "contract.rentAmount", "rent");
        aliasMoney(out, "contract.depositAmount", "deposit");
        aliasMoney(out, "contract.electricityPrice", "electricityPrice");
        aliasMoney(out, "contract.waterPrice", "waterPrice");
        alias(out, "contract.waterUnit", "waterUnit");
        alias(out, "contract.initialElectricityReading", "initialElectricityReading");
        alias(out, "contract.initialWaterReading", "initialWaterReading");
        alias(out, "contract.paymentDay", "paymentDay");
        alias(out, "contract.paymentCycle", "paymentCycle");
        alias(out, "contract.terms", "terms");

        alias(out, "landlord.fullName", "landlordName");
        alias(out, "landlord.idNumber", "landlordIdentity");
        alias(out, "landlord.phone", "landlordPhone");
        alias(out, "landlord.address", "landlordAddress");

        alias(out, "tenant.fullName", "tenantName");
        aliasDate(out, "tenant.dob", "tenantBirthDate");
        alias(out, "tenant.idNumber", "tenantIdentity");
        aliasDate(out, "tenant.idIssueDate", "tenantIdentityDate");
        alias(out, "tenant.idIssuePlace", "tenantIdentityPlace");
        alias(out, "tenant.phone", "tenantPhone");
        alias(out, "tenant.address", "tenantAddress");

        alias(out, "room.name", "roomNumber");
        alias(out, "property.name", "propertyName");
        alias(out, "property.address", "propertyAddress");

        out.putIfAbsent("contract.date", LocalDate.now().format(VN_DATE));
        out.putIfAbsent("contract.paymentCycle", "1 tháng/lần");
        out.putIfAbsent("contract.waterUnit", "người");
        out.putIfAbsent("services", buildDefaultServicesSummary(out));
        return out;
    }

    private static String buildDefaultServicesSummary(Map<String, String> out) {
        List<String> items = new ArrayList<>();
        String net = out.get("internetPrice");
        if (net != null && !net.isBlank()) items.add("Internet: " + formatMoney(net) + " VNĐ/tháng");
        String svc = out.get("servicePrice");
        if (svc != null && !svc.isBlank()) items.add("Dịch vụ chung: " + formatMoney(svc) + " VNĐ/tháng");
        return items.isEmpty() ? "Theo thỏa thuận thực tế" : String.join("; ", items);
    }

    private static void alias(Map<String, String> map, String target, String flatKey) {
        if (!map.containsKey(target) && map.containsKey(flatKey)) {
            map.put(target, map.get(flatKey));
        }
    }

    private static void aliasDate(Map<String, String> map, String target, String flatKey) {
        String raw = map.containsKey(target) ? map.get(target) : map.get(flatKey);
        if (raw == null || raw.isBlank()) return;
        try {
            map.put(target, LocalDate.parse(raw.strip()).format(VN_DATE));
        } catch (Exception ignored) {
            map.put(target, raw.strip());
        }
    }

    private static void aliasMoney(Map<String, String> map, String target, String flatKey) {
        String raw = map.containsKey(target) ? map.get(target) : map.get(flatKey);
        if (raw == null || raw.isBlank()) return;
        map.put(target, formatMoney(raw));
    }

    private static String formatMoney(String raw) {
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.isEmpty()) return raw.strip();
        try {
            long val = Long.parseLong(digits);
            return NumberFormat.getInstance(Locale.forLanguageTag("vi-VN")).format(val);
        } catch (NumberFormatException ex) {
            return raw.strip();
        }
    }
}
