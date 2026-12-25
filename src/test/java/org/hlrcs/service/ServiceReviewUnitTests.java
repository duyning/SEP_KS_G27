/*
 * Module Dịch vụ và xét duyệt · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «Capability.java», «ModerationLog.java», «Service.java», «ServiceDocument.java», «ServiceRegistration.java», «User.java», «UserCapability.java».
 * Điểm đọc đầu tiên gồm «ServiceReviewUnitTests», «setUp», «reviewsApplication», «prepare», «attachTarget», «assertSuccess», «ExpectedFailure».
 * ServiceReviewUnitTests.java · F01991 · docs/modules/M12.md. Bảng liên quan gồm service_registrations, users, service_documents, capabilities.
 */
package org.hlrcs.service;

import org.hlrcs.entity.Capability;
import org.hlrcs.entity.ModerationLog;
import org.hlrcs.entity.Service;
import org.hlrcs.entity.ServiceDocument;
import org.hlrcs.entity.ServiceRegistration;
import org.hlrcs.entity.User;
import org.hlrcs.entity.UserCapability;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.CapabilityRepository;
import org.hlrcs.repository.ModerationLogRepository;
import org.hlrcs.repository.ServiceDocumentRepository;
import org.hlrcs.repository.ServiceRegistrationRepository;
import org.hlrcs.repository.ServiceRepository;
import org.hlrcs.repository.UserCapabilityRepository;
import org.hlrcs.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.function.Executable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvFileSource;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.hlrcs.entity.enums.RegistrationStatus.*;
import static org.hlrcs.entity.enums.UserRole.*;
import static org.hlrcs.entity.enums.UserStatus.ACTIVE;
import static org.hlrcs.entity.enums.UserStatus.INACTIVE;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.http.HttpStatus.*;

/* Kiểm thử các trường hợp của dịch vụ. */
class ServiceReviewUnitTests {
    private static final int ID = 30;
    private static final int OWNER_ID = 7;
    private static final String NAME = "Cleaning";
    private static final String ORIGINAL_NAME = "Original cleaning";
    private static final String DEFAULT_NOTE = "Đã kiểm tra và duyệt thành công.";

    private final NoticeService notices = mock(NoticeService.class);
    private final AuthService auth = mock(AuthService.class);
    private final UserRepository users = mock(UserRepository.class);
    private final ServiceRegistrationRepository registrations = mock(ServiceRegistrationRepository.class);
    private final ServiceDocumentRepository documents = mock(ServiceDocumentRepository.class);
    private final ServiceRepository listings = mock(ServiceRepository.class);
    private final UserCapabilityRepository capabilities = mock(UserCapabilityRepository.class);
    private final CapabilityRepository capabilityTypes = mock(CapabilityRepository.class);
    private final ModerationLogRepository logs = mock(ModerationLogRepository.class);
    private final ServiceRegistrationService submissions = mock(ServiceRegistrationService.class);
    private final ServiceReviewService service = spy(new ServiceReviewService(org.mockito.Mockito.mock(org.hlrcs.service.ServiceRealtime.class), notices, auth, users, registrations,
            documents, listings, capabilities, capabilityTypes, logs, submissions));
    private final ServiceReviewService.Detail detail = mock(ServiceReviewService.Detail.class);
    private final User owner = User.builder().userId(OWNER_ID).status(ACTIVE).role(USER).build();
    private final User reviewer = User.builder().userId(8).status(ACTIVE).role(STAFF).build();
    private final ServiceRegistration row = ServiceRegistration.builder().registrationId(ID).user(owner)
            .serviceName(NAME).description("Home cleaning").serviceArea("Tan Xa").contactInfo("0355550141")
            .pricingType("FIXED").price(BigDecimal.TEN).status(PENDING).revision(4).build();
    private final ServiceRegistration original = ServiceRegistration.builder().registrationId(29).build();
    private final Service target = Service.builder().serviceId(20).provider(owner).status("ACTIVE").revision(6)
            .serviceName(ORIGINAL_NAME).registration(original).build();
    private final ServiceDocument file = ServiceDocument.builder().fileContent(new byte[]{1})
            .verificationStatus("PENDING").build();
    private final Capability type = Capability.builder().code("MANAGE_SERVICE").build();
    private final UserCapability revoked = UserCapability.builder().capability(type).user(owner).status("REVOKED").build();

    /* Thao tác chính đi qua «when», «auth.getCurrentUser», «registrations.findForReview», «Optional.of», «users.findForRegistrationUpdate». H10410 · service_registrations, users, service_documents. */
    @BeforeEach
    void setUp() {
        when(auth.getCurrentUser()).thenReturn(reviewer);
        when(registrations.findForReview(ID)).thenReturn(Optional.of(row));
        when(users.findForRegistrationUpdate(OWNER_ID)).thenReturn(Optional.of(owner));
        var front = ServiceDocument.builder().documentType(ServiceIdentityPolicy.FRONT)
                .contentType("image/png").fileContent(new byte[]{2}).verificationStatus("PENDING").build();
        var back = ServiceDocument.builder().documentType(ServiceIdentityPolicy.BACK)
                .contentType("image/png").fileContent(new byte[]{3}).verificationStatus("PENDING").build();
        when(documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(ID)).thenReturn(List.of(front, back, file));
        when(capabilityTypes.findByCode("MANAGE_SERVICE")).thenReturn(Optional.of(type));
        when(submissions.canManage(OWNER_ID)).thenReturn(true);
        doReturn(detail).when(service).detail(ID);
    }

    /*
     * Thao tác chính đi qua «prepare», «row.getStatus», «reasonSize.equals», «Integer.parseInt», «expected.equals».
     * Đầu vào gồm «id» · định danh (int), «action» (String), «capability» (String), «listing» (String), «reasonSize» (String), «revision» (int), «fixture» (String), «expected» (String), «caseType» (String).
     * T01290 đối chiếu qua expected.equals, expectedFailure, assertThrowsExactly.
     */
    @ParameterizedTest(name = "UTCID{0}")
    @CsvFileSource(resources = "/service-review-cases.csv", numLinesToSkip = 1)
    void reviewsApplication(int id, String action, String capability, String listing, String reasonSize,
                            int revision, String fixture, String expected, String caseType) throws IOException {
        prepare(fixture);
        var originalStatus = row.getStatus();
        String reason = reasonSize.equals("Null") ? null : " " + "x".repeat(Integer.parseInt(reasonSize)) + " ";
        ExpectedFailure failure = expected.equals("OWNER_MISSING") ? null : expectedFailure(expected);
        if (expected.equals("OWNER_MISSING")) {
            assertThrowsExactly(NoSuchElementException.class, () -> service.review(ID, capability, listing, reason, revision));
        } else if (failure != null) {
            Executable review = action.equals("Supplement")
                    ? () -> service.requestSupplement(ID, reason, revision)
                    : () -> service.review(ID, capability, listing, reason, revision);
            AppException actual = assertThrows(AppException.class, review);
            recordMessage(id, actual);
            assertEquals(failure.type(), actual.getClass());
            assertEquals(failure.status(), actual.getStatus());
            assertEquals(failure.message(), actual.getMessage());
        } else {
            var result = action.equals("Supplement") ? service.requestSupplement(ID, reason, revision)
                    : service.review(ID, capability, listing, reason, revision);
            assertSame(detail, result);
            assertSuccess(expected, fixture, capability, listing, reason == null ? DEFAULT_NOTE : reason.trim());
            return;
        }
        assertEquals(originalStatus, row.getStatus());
        assertEquals(4, row.getRevision());
        assertEquals("PENDING", file.getVerificationStatus());
        verify(registrations, never()).saveAndFlush(any());
        verify(listings, never()).saveAndFlush(any());
        verifyNoInteractions(logs, notices);
    }

    /*
     * Thao tác chính đi qua «UserCapability.builder», «Capability.builder», «when», «capabilities.findByUser_UserId», «attachTarget».
     * Đầu vào gồm «fixture» (String).
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.reviewsApplication».
     * H10412 · user_capabilities, services, service_registrations.
     */
    private void prepare(String fixture) {
        switch (fixture) {
            case "New application" -> { }
            case "Existing active capability" -> {
                var unrelated = UserCapability.builder().capability(Capability.builder().code("OTHER").build()).build();
                var active = UserCapability.builder().capability(type).user(owner).status("ACTIVE").build();
                when(capabilities.findByUser_UserId(OWNER_ID)).thenReturn(List.of(unrelated, active));
            }
            case "Existing revoked capability" ->
                    when(capabilities.findByUser_UserId(OWNER_ID)).thenReturn(List.of(revoked));
            case "Update with existing snapshot" -> {
                attachTarget("UPDATE");
                var deleted = Service.builder().serviceId(21).status("DELETED").serviceName(NAME).build();
                var other = Service.builder().serviceId(22).status("ACTIVE").serviceName("Delivery").build();
                when(listings.findByProvider_UserIdOrderByServiceIdDesc(OWNER_ID)).thenReturn(List.of(target, deleted, other));
            }
            case "Delete with no prior registration link" -> {
                attachTarget("DELETE");
                target.setRegistration(null);
            }
            case "Custom area and negotiable price" -> {
                row.setServiceArea(" ");
                row.setCustomServiceAreas("Hoa Lac");
                row.setPricingType("NEGOTIABLE");
                row.setPrice(null);
            }
            case "Application missing" -> when(registrations.findForReview(ID)).thenReturn(Optional.empty());
            case "Reviewer is a regular user" -> reviewer.setRole(USER);
            case "Reviewer is inactive staff" -> reviewer.setStatus(INACTIVE);
            case "Reviewer is applicant" -> reviewer.setUserId(OWNER_ID);
            case "Application already approved" -> row.setStatus(APPROVED);
            case "Applicant lock lookup empty" -> when(users.findForRegistrationUpdate(OWNER_ID)).thenReturn(Optional.empty());
            case "Applicant inactive" -> owner.setStatus(INACTIVE);
            case "Target owned by another provider" -> {
                attachTarget("UPDATE");
                target.setProvider(User.builder().userId(99).build());
            }
            case "Update with revoked capability" -> {
                attachTarget("UPDATE");
                when(submissions.canManage(OWNER_ID)).thenReturn(false);
            }
            case "Target deleted" -> {
                attachTarget("UPDATE");
                target.setStatus("DELETED");
            }
            case "Target revision changed" -> {
                attachTarget("UPDATE");
                target.setRevision(7);
            }
            case "Document bytes null" -> file.setFileContent(null);
            case "Document bytes empty" -> file.setFileContent(new byte[0]);
            case "Capability type missing" -> when(capabilityTypes.findByCode("MANAGE_SERVICE")).thenReturn(Optional.empty());
            case "Other active listing has same name" ->
                    when(listings.findByProvider_UserIdOrderByServiceIdDesc(OWNER_ID)).thenReturn(List.of(
                            Service.builder().serviceId(21).status("ACTIVE").serviceName("cLeAnInG").build()));
            case "Service name null" -> row.setServiceName(null);
            case "Service name blank" -> row.setServiceName(" ");
            case "Description null" -> row.setDescription(null);
            case "Description blank" -> row.setDescription(" ");
            case "Both service areas null" -> row.setServiceArea(null);
            case "Both service areas blank" -> {
                row.setServiceArea(" ");
                row.setCustomServiceAreas(" ");
            }
            case "Contact null" -> row.setContactInfo(null);
            case "Contact blank" -> row.setContactInfo(" ");
            case "Pricing type invalid" -> row.setPricingType("UNKNOWN");
            case "Fixed price null" -> row.setPrice(null);
            case "Fixed price zero" -> row.setPrice(BigDecimal.ZERO);
            case "Listing already linked to application" -> when(listings.existsByRegistration_RegistrationId(ID)).thenReturn(true);
            case "Admin with legacy assignment elsewhere" -> {
                reviewer.setRole(ADMIN);
                row.setAssignedStaff(User.builder().userId(99).build());
            }
            case "Legacy delete without target" -> {
                row.setOperation("DELETE");
                file.setFileContent(null);
            }
            default -> fail("Unknown fixture: " + fixture);
        }
    }

    /*
     * Thao tác chính đi qua «row.setOperation», «row.setTargetService», «row.setServiceRevision», «target.getRevision».
     * Đầu vào gồm «operation» (String).
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.prepare».
     */
    private void attachTarget(String operation) {
        row.setOperation(operation);
        row.setTargetService(target);
        row.setServiceRevision(target.getRevision());
    }

    /*
     * Thao tác chính đi qua «assertEquals», «row.getStatus», «assertSame», «row.getReviewer», «assertNotNull».
     * Đầu vào gồm «expected» (String), «fixture» (String), «capability» (String), «listing» (String), «note» (String).
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.reviewsApplication».
     */
    private void assertSuccess(String expected, String fixture, String capability, String listing, String note) {
        var status = switch (expected) {
            case "REJECT" -> REJECTED;
            case "SUPPLEMENT" -> NEEDS_SUPPLEMENT;
            default -> APPROVED;
        };
        assertEquals(status, row.getStatus());
        assertSame(reviewer, row.getReviewer());
        assertNotNull(row.getReviewedAt());
        assertEquals(note, row.getReasonNote());
        assertEquals(5, row.getRevision());
        assertEquals(USER, owner.getRole());
        verify(registrations).saveAndFlush(row);
        verify(service).detail(ID);
        String noticeKind = status == NEEDS_SUPPLEMENT ? "NEEDS_SUPPLEMENT" : "REJECT".equals(listing) ? "REJECTED" : status.name();
        verify(notices).send(eq(owner), eq("APPLICATION"), eq(noticeKind),
                argThat(title -> title.contains(NAME)), argThat(content -> content.contains(note) && content.contains("#" + ID)),
                eq("Hồ sơ dịch vụ #" + ID), eq("/services?applicationId=" + ID), eq(ID), isNull(), isNull());

        var audit = ArgumentCaptor.forClass(ModerationLog.class);
        verify(logs).saveAndFlush(audit.capture());
        assertSame(reviewer, audit.getValue().getStaff());
        assertEquals(ID, audit.getValue().getTargetId());
        assertEquals("SERVICE_REGISTRATION", audit.getValue().getTargetType());
        if (status == NEEDS_SUPPLEMENT) {
            assertEquals(note, row.getRequestedChanges());
            assertNotNull(row.getSupplementRequestedAt());
            assertNull(row.getCapabilityDecision());
            assertNull(row.getListingDecision());
            assertEquals("PENDING", file.getVerificationStatus());
            assertEquals("REQUESTED_SUPPLEMENT", audit.getValue().getAction());
            assertEquals("Revision 5: " + note, audit.getValue().getNote());
            verifyNoInteractions(capabilities, listings);
            return;
        }
        assertEquals(capability, row.getCapabilityDecision());
        assertEquals(listing, row.getListingDecision());
        assertEquals(status.name(), file.getVerificationStatus());
        assertEquals(status.name(), audit.getValue().getAction());
        assertEquals("Capability: " + capability + "; Listing: " + listing + ". " + note, audit.getValue().getNote());
        switch (expected) {
            case "CREATE", "UPDATE", "DELETE" -> {
                Service published = row.getTargetService();
                verify(listings).saveAndFlush(same(published));
                assertSame(owner, published.getProvider());
                assertSame(row, published.getRegistration());
                assertEquals(expected.equals("DELETE") ? "DELETED" : "ACTIVE", published.getStatus());
                assertEquals(expected.equals("CREATE") ? 1 : 7, published.getRevision());
                assertEquals(expected.equals("DELETE") ? ORIGINAL_NAME : NAME, published.getServiceName());
                if (expected.equals("UPDATE")) {
                    assertSame(target, published);
                    assertSame(target, original.getTargetService());
                }
                if (expected.equals("DELETE")) {
                    assertSame(target, published);
                    verify(listings, never()).findByProvider_UserIdOrderByServiceIdDesc(OWNER_ID);
                }
            }
            case "CAPABILITY_ONLY" -> {
                assertNull(row.getTargetService());
                verifyNoInteractions(listings);
            }
            case "REJECT" -> {
                assertSame(target, row.getTargetService());
                assertSame(original, target.getRegistration());
                assertEquals("ACTIVE", target.getStatus());
                assertEquals(6, target.getRevision());
                assertEquals(ORIGINAL_NAME, target.getServiceName());
                verifyNoInteractions(submissions, listings);
            }
            default -> fail("Unexpected successful outcome: " + expected);
        }
        if ((expected.equals("CREATE") || expected.equals("CAPABILITY_ONLY")) && !fixture.equals("Existing active capability")) {
            var granted = ArgumentCaptor.forClass(UserCapability.class);
            verify(capabilities).save(granted.capture());
            assertSame(owner, granted.getValue().getUser());
            assertSame(type, granted.getValue().getCapability());
            assertEquals("ACTIVE", granted.getValue().getStatus());
            assertNotNull(granted.getValue().getGrantedAt());
            if (fixture.equals("Existing revoked capability")) assertSame(revoked, granted.getValue());
        } else {
            verify(capabilities, never()).save(any());
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExpectedFailure». */
    private record ExpectedFailure(Class<? extends AppException> type, HttpStatus status, String message) {}

    /*
     * Thao tác chính đi qua «badRequest», «conflict».
     * Đầu vào gồm «expected» (String).
     * Trả về «ExpectedFailure».
     * Có nhánh phát sinh «AssertionError».
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.reviewsApplication».
     */
    private static ExpectedFailure expectedFailure(String expected) {
        return switch (expected) {
            case "DECISIONS" -> badRequest("Cần quyết định duyệt hoặc từ chối cho capability và nội dung dịch vụ.");
            case "INCOMPATIBLE" -> badRequest("Không thể công khai dịch vụ khi từ chối capability.");
            case "REVIEW_REASON" -> badRequest("Lý do từ chối phải có từ 10 đến 2000 ký tự.");
            case "MISSING" -> new ExpectedFailure(ResourceNotFoundException.class, NOT_FOUND, "Không tìm thấy hồ sơ.");
            case "FORBIDDEN" -> new ExpectedFailure(AppException.class, FORBIDDEN,
                    "Chỉ Staff hoặc Admin đang hoạt động được xét duyệt hồ sơ dịch vụ.");
            case "SELF" -> new ExpectedFailure(AppException.class, FORBIDDEN, "Không được tự xét duyệt hồ sơ của mình.");
            case "PROCESSED" -> conflict("Hồ sơ đã được xử lý. Vui lòng tải lại.");
            case "STALE" -> conflict("Hồ sơ đã có phiên bản mới. Vui lòng tải lại trước khi duyệt.");
            case "STALE_SUPPLEMENT" -> conflict("Hồ sơ đã có phiên bản mới. Vui lòng tải lại.");
            case "OWNER_INACTIVE" -> conflict("Tài khoản người đăng ký không còn hoạt động.");
            case "WRONG_OWNER" -> conflict("Dịch vụ không thuộc người gửi yêu cầu.");
            case "STALE_TARGET" -> conflict("Dịch vụ gốc đã thay đổi hoặc quyền quản lý đã ngừng. Không thể áp dụng yêu cầu cũ.");
            case "DOCUMENT" -> badRequest("Hồ sơ thiếu tài liệu xác minh, chưa thể cấp capability.");
            case "CAPABILITY" -> badRequest("Chưa cấu hình capability MANAGE_SERVICE.");
            case "DUPLICATE_NAME" -> conflict("Tên dịch vụ trùng với dịch vụ khác của nhà cung cấp.");
            case "DETAILS" -> badRequest("Thông tin dịch vụ chưa đầy đủ để công khai.");
            case "DUPLICATE_LISTING" -> conflict("Hồ sơ đã có dịch vụ.");
            case "SUPPLEMENT_REASON" -> badRequest("Yêu cầu bổ sung cần từ 10 đến 2000 ký tự.");
            case "CREATE", "UPDATE", "DELETE", "CAPABILITY_ONLY", "REJECT", "SUPPLEMENT" -> null;
            default -> throw new AssertionError("Unknown expected outcome: " + expected);
        };
    }

    /*
     * Xử lý «badRequest» trong phạm vi dịch vụ.
     * Đầu vào gồm «message» (String).
     * Trả về «ExpectedFailure».
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.expectedFailure».
     */
    private static ExpectedFailure badRequest(String message) {
        return new ExpectedFailure(BadRequestException.class, BAD_REQUEST, message);
    }

    /*
     * Xử lý «conflict» trong phạm vi dịch vụ.
     * Đầu vào gồm «message» (String).
     * Trả về «ExpectedFailure».
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.expectedFailure».
     */
    private static ExpectedFailure conflict(String message) {
        return new ExpectedFailure(AppException.class, CONFLICT, message);
    }

    /*
     * Thao tác chính đi qua «System.getProperty», «Files.createDirectories», «Path.of», «Files.writeString», «output.resolve».
     * Đầu vào gồm «id» · định danh (int), «actual» (AppException).
     * Điểm gọi trong mã gồm «ServiceReviewUnitTests.reviewsApplication».
     */
    private static void recordMessage(int id, AppException actual) throws IOException {
        String evidence = System.getProperty("test.messageEvidenceDir");
        if (evidence != null) {
            Path output = Files.createDirectories(Path.of(evidence, "service review"));
            Files.writeString(output.resolve("UTCID%02d.txt".formatted(id)), actual.getMessage());
        }
    }
}
