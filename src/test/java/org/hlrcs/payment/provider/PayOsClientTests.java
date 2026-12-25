/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của «PayOsClientTests» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «AppException.java», «PayOsClient.java».
 * Điểm đọc đầu tiên gồm «PayOsClientTests», «readsInlineVietQrFromCreationResponseAndToleratesMissingDetails», «verifiesHmacOverSortedWebhookDataAndRejectsChangedAmounts».
 * PayOsClientTests.java · F01946 · docs/modules/M02.md.
 */
package org.hlrcs.payment.provider;

import org.hlrcs.exception.AppException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của «PayOsClientTests». */
class PayOsClientTests {
    private final ObjectMapper json = new ObjectMapper();
    private final PayOsClient client = new PayOsClient(json, "test-client", "test-api-key", "test-checksum",
            "http://127.0.0.1:5173");

    /* Thao tác chính đi qua «json.createObjectNode», «PayOsClient.checkoutUrl», «PayOsClient.readCreated», «assertEquals», «created.link». T01170 đối chiếu qua assertEquals, assertNull. */
    @Test
    void readsInlineVietQrFromCreationResponseAndToleratesMissingDetails() {
        var data = json.createObjectNode().put("paymentLinkId", "test-link").put("orderCode", 123)
                .put("amount", 2000).put("status", "PENDING")
                .put("checkoutUrl", PayOsClient.checkoutUrl("test-link") + "/").put("currency", "VND")
                .put("bin", "970422").put("accountNumber", "00012345").put("accountName", "TEST ACCOUNT")
                .put("description", "GOI 00123").put("qrCode", "000201-test-vietqr");
        var created = PayOsClient.readCreated(data);
        assertEquals(2000, created.link().amount());
        assertEquals(PayOsClient.checkoutUrl("test-link"), created.link().checkoutUrl());
        assertEquals(new PayOsClient.BankTransfer("970422", "00012345", "TEST ACCOUNT",
                "GOI 00123", "000201-test-vietqr"), created.bankTransfer());
        data.remove("qrCode");
        assertNull(PayOsClient.readCreated(data).bankTransfer());
    }

    /* Thao tác chính đi qua «json.valueToTree», «assertEquals», «client.verifyWebhook», «assertThrows». T01171 đối chiếu qua assertEquals, assertThrows. */
    @Test
    void verifiesHmacOverSortedWebhookDataAndRejectsChangedAmounts() {
        String signature = "1b29b18ef097d4be89b5c7f71ec63cab8252b8a7b4c0bad9de9f9027c986c1de";
        var data = Map.of("paymentLinkId", "link-test", "orderCode", 123, "amount", 199_000);
        var payload = json.valueToTree(Map.of("data", data, "signature", signature));
        assertEquals(123, client.verifyWebhook(payload));

        var tampered = json.valueToTree(Map.of("data", Map.of("orderCode", 123, "amount", 1,
                "paymentLinkId", "link-test"), "signature", signature));
        assertEquals(HttpStatus.BAD_REQUEST,
                assertThrows(AppException.class, () -> client.verifyWebhook(tampered)).getStatus());
    }
}
