/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng · kiểm tra dữ liệu qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «CommunityPostRequest.java».
 * Điểm đọc đầu tiên gồm «CommunityContactValidationTests», «request», «socialLinksAreOptionalAndRestrictedToTrustedHttpsHosts».
 * CommunityContactValidationTests.java · F01896 · docs/modules/M08.md.
 */
package org.hlrcs;

import jakarta.validation.Validation;
import org.hlrcs.dto.request.CommunityPostRequest;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của cộng đồng · kiểm tra dữ liệu. */
class CommunityContactValidationTests {
    /*
     * Xử lý «request» trong phạm vi yêu cầu.
     * Đầu vào gồm «facebook» (String), «zalo» (String).
     * Trả về «CommunityPostRequest».
     * Điểm gọi trong mã gồm «CommunityContactValidationTests.socialLinksAreOptionalAndRestrictedToTrustedHttpsHosts».
     */
    private CommunityPostRequest request(String facebook, String zalo) {
        return new CommunityPostRequest("ROOMMATE", "Tìm bạn ở ghép", "Phòng sạch sẽ thoáng mát", null,
                "Tân Xã", "Nguyễn Văn An", "0912345678", facebook, zalo, null, null, null);
    }

    /* Thao tác chính đi qua «Validation.buildDefaultValidatorFactory», «factory.getValidator», «assertTrue», «validator.validate», «request». T00798 đối chiếu qua assertTrue, assertFalse. */
    @Test
    void socialLinksAreOptionalAndRestrictedToTrustedHttpsHosts() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertTrue(validator.validate(request(null, null)).isEmpty());
            assertTrue(validator.validate(request("  ", "")).isEmpty());
            assertTrue(validator.validate(request(" https://www.facebook.com/nguyenvanan ", "https://zalo.me/0912345678")).isEmpty());
            for (String url : new String[]{"javascript:alert(1)", "http://facebook.com/name", "https://facebook.com.evil.test/name",
                    "https://facebook.com@evil.test/name", "https://facebook.com/", "https://facebook.com/a b", "https://facebook.com/" + "x".repeat(500)}) {
                assertFalse(validator.validate(request(url, null)).isEmpty(), url);
            }
            assertFalse(validator.validate(request(null, "https://evil.test/0912345678")).isEmpty());
        }
    }
}
