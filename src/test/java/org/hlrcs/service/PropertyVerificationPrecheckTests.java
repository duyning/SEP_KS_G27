/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ · xác minh qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «DocumentAiServiceClient.java», «DocumentAiProperties.java».
 * Điểm đọc đầu tiên gồm «PropertyVerificationPrecheckTests», «extractsIdentifiersOnlyWhenOcrAndIdentityQrAgreeWithTheSubmittedFields», «skipsUncertainOrNonLocalOcr», «page», «identity», «dummy».
 * PropertyVerificationPrecheckTests.java · F01982 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.qrcode.QRCodeWriter;
import org.hlrcs.document.client.DocumentAiServiceClient;
import org.hlrcs.document.config.DocumentAiProperties;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của nhà trọ · xác minh. */
class PropertyVerificationPrecheckTests {
    private static final String OWNER = "Nguyễn Văn An";
    private static final String NAME = "Nhà trọ Kiểm thử";
    private static final String ADDRESS = "12 Đường Kiểm thử, Hòa Lạc";
    private static final String ID = "001204012345";
    private final DocumentAiServiceClient ocr = mock(DocumentAiServiceClient.class);
    private final ObjectMapper json = new ObjectMapper();
    private final DocumentAiProperties settings = new DocumentAiProperties();

    /* Thao tác chính đi qua «when», «ocr.isHybridEnabled», «ocr.analyzeContract», «anyList», «eq». T01238 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void extractsIdentifiersOnlyWhenOcrAndIdentityQrAgreeWithTheSubmittedFields() throws Exception {
        when(ocr.isHybridEnabled()).thenReturn(true);
        when(ocr.analyzeContract(anyList(), eq(false))).thenReturn(
                page(0.99, "Căn cước công dân", ID, OWNER),
                page(0.99, "Giấy chứng nhận đăng ký hộ kinh doanh", "Mã số hộ kinh doanh: 1234567890", OWNER, NAME, ADDRESS),
                page(0.99, "Chấp thuận kết quả nghiệm thu về phòng cháy và chữa cháy", "Số: 21/PCCC", ADDRESS));

        assertEquals(new PropertyVerificationPrecheck.Identifiers(ID, "1234567890", "21/PCCC"),
                new PropertyVerificationPrecheck(ocr, settings).check(OWNER, NAME, ADDRESS, identity(), null, dummy(), dummy()).orElseThrow());
    }

    /* Thao tác chính đi qua «when», «ocr.isHybridEnabled», «ocr.analyzeContract», «anyList», «eq». T01239 đối chiếu qua assertTrue, check.check, verify. Thiết lập phụ thuộc qua when. */
    @Test
    void skipsUncertainOrNonLocalOcr() throws Exception {
        when(ocr.isHybridEnabled()).thenReturn(true);
        when(ocr.analyzeContract(anyList(), eq(false))).thenReturn(page(0.7, "Căn cước công dân", ID, OWNER));
        var check = new PropertyVerificationPrecheck(ocr, settings);
        assertTrue(check.check(OWNER, NAME, ADDRESS, identity(), null, dummy(), dummy()).isEmpty());

        settings.getAi().getService().setUrl("https://ocr.example.invalid");
        assertTrue(check.check(OWNER, NAME, ADDRESS, identity(), null, dummy(), dummy()).isEmpty());
        verify(ocr, times(1)).analyzeContract(anyList(), eq(false));
    }

    /*
     * Thao tác chính đi qua «Optional.of», «json.valueToTree», «Arrays.stream».
     * Đầu vào gồm «confidence» (double), «lines» (String[]).
     * Trả về «Optional<JsonNode>».
     * Điểm gọi trong mã gồm «PropertyVerificationPrecheckTests.extractsIdentifiersOnlyWhenOcrAndIdentityQrAgreeWithTheSubmittedFields», «PropertyVerificationPrecheckTests.skipsUncertainOrNonLocalOcr».
     */
    private Optional<JsonNode> page(double confidence, String... lines) {
        return Optional.of(json.valueToTree(Map.of("pages", List.of(Map.of(
                "quality", Map.of("usableForOcr", true),
                "lines", Arrays.stream(lines).map(text -> Map.of("text", text, "confidence", confidence)).toList())))));
    }

    /*
     * Thao tác chính đi qua «StandardCharsets.UTF_8.name», «MatrixToImageWriter.writeToStream», «png.toByteArray».
     * Trả về «PropertyVerificationPrecheck.File».
     * Điểm gọi trong mã gồm «PropertyVerificationPrecheckTests.extractsIdentifiersOnlyWhenOcrAndIdentityQrAgreeWithTheSubmittedFields», «PropertyVerificationPrecheckTests.skipsUncertainOrNonLocalOcr».
     */
    private static PropertyVerificationPrecheck.File identity() throws Exception {
        String payload = ID + "|012345678|" + OWNER + "|15082002|Nam|Thôn 3, Thạch Hòa, Thạch Thất, Hà Nội|20062021";
        var matrix = new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, 320, 320,
                Map.of(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name()));
        var png = new ByteArrayOutputStream();
        MatrixToImageWriter.writeToStream(matrix, "PNG", png);
        return new PropertyVerificationPrecheck.File("image/png", png.toByteArray());
    }

    /*
     * Xử lý «dummy» trong phạm vi nhà trọ · xác minh.
     * Trả về «PropertyVerificationPrecheck.File».
     * Điểm gọi trong mã gồm «PropertyVerificationPrecheckTests.extractsIdentifiersOnlyWhenOcrAndIdentityQrAgreeWithTheSubmittedFields», «PropertyVerificationPrecheckTests.skipsUncertainOrNonLocalOcr».
     */
    private static PropertyVerificationPrecheck.File dummy() {
        return new PropertyVerificationPrecheck.File("application/pdf", new byte[]{1});
    }
}
