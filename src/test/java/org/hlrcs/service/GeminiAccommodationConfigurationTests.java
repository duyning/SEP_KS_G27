/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của tìm phòng qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «GeminiAccommodationConfigurationTests», «accommodationCanReuseThePropertyDescriptionKeyUnlessAnOverrideIsConfigured».
 * GeminiAccommodationConfigurationTests.java · F01972 · docs/modules/M05.md.
 */
package org.hlrcs.service;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.support.ResourcePropertySource;
import org.springframework.mock.env.MockEnvironment;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertEquals;

/* Kiểm thử các trường hợp của tìm phòng. */
class GeminiAccommodationConfigurationTests {
    /* Thao tác chính đi qua «environment.getPropertySources», «assertEquals», «environment.getRequiredProperty», «environment.setProperty». T01201 đối chiếu qua assertEquals. */
    @Test
    void accommodationCanReuseThePropertyDescriptionKeyUnlessAnOverrideIsConfigured() throws IOException {
        var environment = new MockEnvironment();
        environment.getPropertySources().addLast(new ResourcePropertySource("classpath:application.properties"));

        assertEquals("", environment.getRequiredProperty("accommodation.ai.key"));

        environment.setProperty("property.description.ai.key", "test-description-key");
        assertEquals("test-description-key", environment.getRequiredProperty("accommodation.ai.key"));

        environment.setProperty("GEMINI_API_KEY", "test-common-key");
        assertEquals("test-common-key", environment.getRequiredProperty("accommodation.ai.key"));

        environment.setProperty("ACCOMMODATION_AI_KEY", "test-accommodation-key");
        assertEquals("test-accommodation-key", environment.getRequiredProperty("accommodation.ai.key"));
    }
}
