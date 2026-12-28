package org.hlrcs.service;

import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.net.http.HttpResponse;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class HostPlanDescriptionServiceTests {
    private final ContractVisionGateway gateway = mock(ContractVisionGateway.class);
    private final ObjectMapper json = new ObjectMapper();
    private final AuthService auth = mock(AuthService.class);
    private final HostPlanDescriptionService service = new HostPlanDescriptionService(gateway, json, auth);
    private final HostPlanDescriptionService.Facts facts = new HostPlanDescriptionService.Facts(
            "Plus", new BigDecimal("199000"), 30, Set.of(HostPlanService.Feature.UTILITY_BILLING), null, 200, null);

    @BeforeEach
    void activeAccount() {
        var user = new User();
        user.setUserId(1);
        user.setStatus(UserStatus.ACTIVE);
        when(auth.getCurrentUser()).thenReturn(user);
        when(gateway.enabled()).thenReturn(true);
    }

    @Test
    void usesHhTechWithOnlyPlanFactsAndLimitsRepeatCalls() throws Exception {
        var description = "Gói Plus hỗ trợ đồng bộ Google Sheets với giá 199.000 VND mỗi kỳ 30 ngày.";
        respond(200, json.writeValueAsString(Map.of("description", description)));

        assertEquals(description, service.generate(facts).description());
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, assertThrows(AppException.class, () -> service.generate(facts)).getStatus());

        var input = ArgumentCaptor.forClass(String.class);
        verify(gateway).describePlan(anyString(), input.capture(), any());
        var sent = json.readTree(input.getValue());
        assertEquals(199000, sent.path("price").asInt());
        assertEquals("UTILITY_BILLING", sent.path("features").path(0).asText());
        assertFalse(sent.has("description"));
    }

    @Test
    void rejectsDescriptionsThatCannotBeSaved() throws Exception {
        respond(200, json.writeValueAsString(Map.of("description", "a".repeat(1001))));
        assertEquals(HttpStatus.BAD_GATEWAY, assertThrows(AppException.class, () -> service.generate(facts)).getStatus());
    }

    @Test
    void reportsMissingConfigurationWithoutSendingARequest() throws Exception {
        when(gateway.enabled()).thenReturn(false);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(AppException.class, () -> service.generate(facts)).getStatus());
        verify(gateway, never()).describePlan(anyString(), anyString(), any());
    }

    @SuppressWarnings("unchecked")
    private void respond(int status, String answer) throws Exception {
        HttpResponse<byte[]> response = mock(HttpResponse.class);
        var body = new byte[0];
        when(response.statusCode()).thenReturn(status);
        when(response.body()).thenReturn(body);
        when(gateway.describePlan(anyString(), anyString(), any())).thenReturn(response);
        when(gateway.answer(body)).thenReturn(answer);
    }
}
