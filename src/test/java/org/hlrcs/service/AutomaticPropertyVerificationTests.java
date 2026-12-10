package org.hlrcs.service;

import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.entity.PropertyDocument;
import org.hlrcs.entity.PropertyRegistration;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.PropertyDocumentRepository;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.UserNoticeRepository;
import org.hlrcs.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:official-property-verification;MODE=MySQL;DB_CLOSE_DELAY=-1")
@ActiveProfiles("test")
class AutomaticPropertyVerificationTests {
    @Autowired AutomaticPropertyVerification verifier;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired PropertyDocumentRepository documents;
    @Autowired PropertyRepository properties;
    @Autowired UserRepository users;
    @Autowired UserNoticeRepository notices;
    @Autowired ObjectMapper json;
    @Autowired ApplicationEventPublisher events;
    @Autowired PlatformTransactionManager transactionManager;
    @MockitoBean PropertyVerificationPrecheck precheck;
    @MockitoBean OfficialPropertyVerificationClient official;

    @BeforeEach
    void configure() {
        when(official.configured()).thenReturn(true);
        when(precheck.available()).thenReturn(true);
        when(precheck.check(anyString(), anyString(), anyString(), any(), nullable(PropertyVerificationPrecheck.File.class), any(), any()))
                .thenReturn(Optional.of(new PropertyVerificationPrecheck.Identifiers("123456789012", "1234567890", "21/PCCC")));
    }

    @Test
    void approvesVerifiedSubmissionOnceWithoutActingAsStaff() {
        var row = registration(false);
        when(official.verify(any())).thenAnswer(call -> Optional.of(evidence(call.getArgument(0), true, false)));

        new TransactionTemplate(transactionManager).executeWithoutResult(status ->
                events.publishEvent(new AutomaticVerificationAssignment.Submitted(row.getRegistrationId())));
        assertTimeoutPreemptively(Duration.ofSeconds(10), () -> {
            while (registrations.findById(row.getRegistrationId()).orElseThrow().getStatus() != RegistrationStatus.APPROVED) {
                Thread.sleep(25);
            }
        });
        verifier.verify(row.getRegistrationId());

        var saved = registrations.findById(row.getRegistrationId()).orElseThrow();
        assertEquals(RegistrationStatus.APPROVED, saved.getStatus());
        assertEquals("evidence-fixture-001", saved.getOfficialVerificationReference());
        assertNull(saved.getReviewer());
        assertNotNull(saved.getReviewedAt());
        assertEquals("ACTIVE", properties.findByRegistration_RegistrationId(row.getRegistrationId()).orElseThrow().getStatus());
        assertEquals(1, notices.findByRecipient_UserId(row.getUser().getUserId()).size());
        assertTrue(documents.findByRegistration_RegistrationId(row.getRegistrationId()).stream()
                .filter(file -> !file.getDocumentType().startsWith("PHOTO_"))
                .allMatch(file -> "APPROVED".equals(file.getVerificationStatus())));
        verify(official, times(1)).verify(any());
    }

    @Test
    void requiresOfficialEvidenceAndLeavesUnverifiedOrMismatchedCasesPending() {
        var row = registration(false);
        when(official.configured()).thenReturn(false);
        verifier.verify(row.getRegistrationId());
        verifyNoInteractions(precheck);

        when(official.configured()).thenReturn(true);
        when(official.verify(any())).thenReturn(Optional.empty())
                .thenAnswer(call -> Optional.of(evidence(call.getArgument(0), false, false)))
                .thenAnswer(call -> Optional.of(evidence(call.getArgument(0), true, true)));
        verifier.verify(row.getRegistrationId());
        assertPending(row);

        verifier.verify(row.getRegistrationId());
        assertPending(row);

        verifier.verify(row.getRegistrationId());
        assertPending(row);
    }

    @Test
    void discardsEvidenceWhenAnAttachmentChangesWhileSearching() {
        var row = registration(false);
        when(official.verify(any())).thenAnswer(call -> {
            var file = documents.findByRegistration_RegistrationId(row.getRegistrationId()).stream()
                    .filter(doc -> "FIRE_SAFETY".equals(doc.getDocumentType())).findFirst().orElseThrow();
            file.setFileContent(new byte[]{9, 9, 9});
            documents.saveAndFlush(file);
            return Optional.of(evidence(call.getArgument(0), true, false));
        });

        verifier.verify(row.getRegistrationId());

        assertPending(row);
    }

    @Test
    void mergedOnboardingDoesNotAutomaticallyGrantTheHostRole() {
        var row = registration(true);

        verifier.verify(row.getRegistrationId());

        assertPending(row);
        assertEquals(UserRole.USER, users.findById(row.getUser().getUserId()).orElseThrow().getRole());
        verify(official, never()).verify(any());
    }

    private void assertPending(PropertyRegistration row) {
        assertEquals(RegistrationStatus.PENDING, registrations.findById(row.getRegistrationId()).orElseThrow().getStatus());
        assertTrue(properties.findByRegistration_RegistrationId(row.getRegistrationId()).isEmpty());
        assertTrue(notices.findByRecipient_UserId(row.getUser().getUserId()).isEmpty());
    }

    private PropertyRegistration registration(boolean onboarding) {
        var owner = users.saveAndFlush(User.builder().email(UUID.randomUUID() + "@test.invalid")
                .fullName("Nguyễn Văn Mẫu").passwordHash("test-fixture")
                .role(onboarding ? UserRole.USER : UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());
        var request = new PropertyRegistrationRequest("Nhà trọ Kiểm thử", "Chung cư mini",
                "Mô tả đủ dài cho hồ sơ nhà trọ kiểm thử.", "Nguyễn Văn Mẫu", "0987654321", null,
                "Hòa Lạc", "12 Đường Kiểm thử", null, null, null, List.of(), List.of(), null, true);
        var row = registrations.saveAndFlush(PropertyRegistration.builder().user(owner).name(request.name())
                .address(request.addressDetail() + ", " + request.commune()).registrationDetails(json.writeValueAsString(request))
                .status(RegistrationStatus.PENDING).hostOnboarding(onboarding).build());
        for (String kind : List.of("ID_CARD", "OWNERSHIP", "FIRE_SAFETY", "PHOTO_0")) {
            documents.saveAndFlush(PropertyDocument.builder().registration(row).documentType(kind)
                    .contentType("image/png").fileContent(kind.getBytes(java.nio.charset.StandardCharsets.UTF_8))
                    .verificationStatus("PENDING").build());
        }
        return row;
    }

    private OfficialPropertyVerificationClient.Evidence evidence(OfficialPropertyVerificationClient.Check check,
                                                                boolean fireValid, boolean mismatch) {
        return new OfficialPropertyVerificationClient.Evidence(check.fingerprint(), "evidence-fixture-001", Instant.now(), true,
                true, fireValid, check.applicantName(), check.applicantName(), check.propertyName(), check.propertyAddress(),
                mismatch ? "25 Đường Khác" : check.propertyAddress(),
                check.identityNumber(), check.businessNumber(), check.fireSafetyNumber(), Map.copyOf(check.documentHashes()));
    }
}
