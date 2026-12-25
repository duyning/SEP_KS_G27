/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «ServiceChangeRequest.java», «ServiceRegistrationRequest.java», «ModerationLog.java», «Service.java», «ServiceCategory.java», «ServiceDocument.java», «ServiceImage.java».
 * Điểm đọc đầu tiên gồm «ServiceUpdateUnitTests», «stubDependencies», «closeAreaMock», «utc01SubmitsPendingProposalAndCopiesOriginalAttachments», «utc02ReplacesImagesOnlyOnTheProposal», «utc03StopsWhenTheOwnerCannotBeLocked», «utc04RejectsAMissingService».
 * ServiceUpdateUnitTests.java · F01992 · docs/modules/M04.md. Bảng liên quan gồm users, services, service_categories, service_registrations.
 */
package org.hlrcs.service;

import org.hlrcs.dto.request.ServiceChangeRequest;
import org.hlrcs.dto.request.ServiceRegistrationRequest;
import org.hlrcs.entity.ModerationLog;
import org.hlrcs.entity.Service;
import org.hlrcs.entity.ServiceCategory;
import org.hlrcs.entity.ServiceDocument;
import org.hlrcs.entity.ServiceImage;
import org.hlrcs.entity.ServiceRegistration;
import org.hlrcs.entity.User;
import org.hlrcs.exception.AppException;
import org.hlrcs.repository.ModerationLogRepository;
import org.hlrcs.repository.ServiceCategoryRepository;
import org.hlrcs.repository.ServiceDocumentRepository;
import org.hlrcs.repository.ServiceRegistrationRepository;
import org.hlrcs.repository.ServiceRepository;
import org.hlrcs.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.MockedStatic;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.hlrcs.entity.enums.RegistrationStatus.APPROVED;
import static org.hlrcs.entity.enums.RegistrationStatus.NEEDS_SUPPLEMENT;
import static org.hlrcs.entity.enums.RegistrationStatus.PENDING;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của dịch vụ. */
class ServiceUpdateUnitTests {
    private static final int OWNER = 7;
    private static final int SERVICE = 20;
    private static final int ORIGINAL = 30;
    private static final int PROPOSAL = 31;
    private static final int REVISION = 4;
    private static final String NAME = "Updated cleaning";
    private static final String DESCRIPTION = "Cleaning and pickup for local residents.";
    private static final String NOTE = " 0123456789 ";
    private static final String AREA = "Tân Xã";
    private static final String MISSING = "Không tìm thấy dịch vụ của bạn.";
    private static final String STALE =
            "Dịch vụ đã thay đổi hoặc tài khoản không còn quyền quản lý. Vui lòng tải lại.";
    private static final byte[] JPEG = {(byte) 255, (byte) 216, (byte) 255, 1};
    private static final byte[] OLD_COVER = {5, 6};
    private static final byte[] OLD_EXTRA = {7, 8};

    private final AuthService auth = mock(AuthService.class);
    private final UserRepository users = mock(UserRepository.class);
    private final ServiceCategoryRepository categories = mock(ServiceCategoryRepository.class);
    private final ServiceRegistrationRepository registrations = mock(ServiceRegistrationRepository.class);
    private final ServiceDocumentRepository documents = mock(ServiceDocumentRepository.class);
    private final ServiceRepository listings = mock(ServiceRepository.class);
    private final ServicePublicationService publication = mock(ServicePublicationService.class);
    private final ModerationLogRepository logs = mock(ModerationLogRepository.class);
    private final ServiceRegistrationService service = spy(new ServiceRegistrationService(org.mockito.Mockito.mock(org.hlrcs.service.ServiceRealtime.class),
            auth, users, categories, registrations, documents, listings, publication, logs, null));
    private final ServiceRegistrationService.RegistrationInfo response = mock(ServiceRegistrationService.RegistrationInfo.class);
    private final User owner = User.builder().userId(OWNER).build();
    private final ServiceCategory category = ServiceCategory.builder().categoryId(10).name("Cleaning").build();
    private final ServiceRegistration original = ServiceRegistration.builder().registrationId(ORIGINAL)
            .user(owner).category(category).status(APPROVED).applicantName("Old applicant")
            .imageContent(OLD_COVER).imageContentType("image/png").build();
    private final Service listing = Service.builder().serviceId(SERVICE).provider(owner).category(category)
            .registration(original).revision(REVISION).status("ACTIVE").serviceName("Original service")
            .description("Original public description").build();
    private MockedStatic<ServiceAreaPolicy> areas;

    /* Thao tác chính đi qua «original.getAdditionalImages», «when», «auth.getCurrentUser», «users.findForRegistrationUpdate», «Optional.of». H10419 · users, services, service_categories. */
    @BeforeEach
    void stubDependencies() {
        original.getAdditionalImages().add(new ServiceImage(OLD_EXTRA, "image/webp"));
        when(auth.getCurrentUser()).thenReturn(owner);
        when(users.findForRegistrationUpdate(OWNER)).thenReturn(Optional.of(owner));
        when(listings.findById(SERVICE)).thenReturn(Optional.of(listing));
        when(publication.hasCapability(OWNER)).thenReturn(true);
        when(categories.findById(10)).thenReturn(Optional.of(category));
        when(registrations.save(any(ServiceRegistration.class))).thenAnswer(call -> {
            ServiceRegistration proposal = call.getArgument(0);
            proposal.setRegistrationId(PROPOSAL);
            return proposal;
        });
        var originals = List.of(ServiceDocument.builder().documentType(ServiceIdentityPolicy.FRONT)
                        .contentType("image/png").fileContent(new byte[]{1}).build(),
                ServiceDocument.builder().documentType(ServiceIdentityPolicy.BACK)
                        .contentType("image/png").fileContent(new byte[]{2}).build());
        when(documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(ORIGINAL)).thenReturn(originals);
        var copiedDocuments = new java.util.ArrayList<ServiceDocument>();
        when(documents.save(any(ServiceDocument.class))).thenAnswer(call -> {
            ServiceDocument document = call.getArgument(0);
            copiedDocuments.add(document);
            return document;
        });
        when(documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(PROPOSAL))
                .thenAnswer(call -> List.copyOf(copiedDocuments));
        doReturn(response).when(service).info(any(ServiceRegistration.class));
        areas = mockStatic(ServiceAreaPolicy.class);
        areas.when(() -> ServiceAreaPolicy.normalize(AREA, null, false)).thenReturn(new ServiceAreaPolicy.Areas(AREA, ""));
    }

    /* Thao tác chính đi qua «areas.close». */
    @AfterEach
    void closeAreaMock() {
        areas.close();
    }

    /* Thao tác chính đi qua «ServiceDocument.builder», «documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc», «originalDocuments.add», «when», «clearInvocations». H10421 · service_documents, services. T01291 đối chiếu qua assertEquals, assertSame, assertArrayEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void utc01SubmitsPendingProposalAndCopiesOriginalAttachments() throws IOException {
        var proof = ServiceDocument.builder().registration(original).documentName("proof.pdf")
                .contentType("application/pdf").fileContent(new byte[]{1, 2}).verificationStatus("APPROVED").build();
        var originalDocuments = new java.util.ArrayList<>(documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(ORIGINAL));
        originalDocuments.add(proof);
        when(documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(ORIGINAL)).thenReturn(originalDocuments);
        clearInvocations(documents);
        when(listings.findByProvider_UserIdOrderByServiceIdDesc(OWNER)).thenReturn(List.of(
                listing, other(21, "DELETED", NAME), other(22, "ACTIVE", "Different service")));

        var proposal = submit(details(10, "0355-550-141"), null);

        assertEquals(NAME, proposal.getServiceName());
        assertEquals("New applicant", proposal.getApplicantName());
        assertEquals(DESCRIPTION, proposal.getDescription());
        assertEquals("0355550141", proposal.getContactInfo());
        assertEquals("owner@example.com", proposal.getContactEmail());
        assertEquals("FIXED", proposal.getPricingType());
        assertEquals(new BigDecimal("50000"), proposal.getPrice());
        assertEquals("giờ", proposal.getPriceUnit());
        assertEquals(AREA, proposal.getServiceArea());
        assertSame(category, proposal.getCategory());
        assertArrayEquals(OLD_COVER, proposal.getImageContent());
        var extra = proposal.getAdditionalImages().get(0);
        assertNotSame(original.getAdditionalImages().get(0), extra);
        assertArrayEquals(OLD_EXTRA, extra.getContent());

        var copied = ArgumentCaptor.forClass(ServiceDocument.class);
        verify(documents, times(3)).save(copied.capture());
        assertEquals(List.of(ServiceIdentityPolicy.FRONT, ServiceIdentityPolicy.BACK),
                copied.getAllValues().stream().map(ServiceDocument::getDocumentType).filter(java.util.Objects::nonNull).toList());
        var document = copied.getAllValues().stream().filter(doc -> "proof.pdf".equals(doc.getDocumentName())).findFirst().orElseThrow();
        assertNotSame(proof, document);
        assertSame(proposal, document.getRegistration());
        assertEquals("proof.pdf", document.getDocumentName());
        assertEquals("application/pdf", document.getContentType());
        assertArrayEquals(proof.getFileContent(), document.getFileContent());
        assertEquals("PENDING", document.getVerificationStatus());
        assertEquals("APPROVED", proof.getVerificationStatus());
        areas.verify(() -> ServiceAreaPolicy.normalize(AREA, null, false), times(2));
    }

    /* Thao tác chính đi qua «submit», «details», «jpeg», «assertEquals», «proposal.getImageContentType». T01292 đối chiếu qua assertEquals, assertArrayEquals, assertTrue. */
    @Test
    void utc02ReplacesImagesOnlyOnTheProposal() throws IOException {
        var proposal = submit(details(10, "0355-550-141"), List.of(jpeg()));

        assertEquals("image/jpeg", proposal.getImageContentType());
        assertArrayEquals(JPEG, proposal.getImageContent());
        assertTrue(proposal.getAdditionalImages().isEmpty());
        verify(documents, times(2)).save(any(ServiceDocument.class));
    }

    /* Thao tác chính đi qua «when», «users.findForRegistrationUpdate», «Optional.empty», «assertThrows», «service.change». H10423 · users. T01293 đối chiếu qua assertThrows, verifyNoInteractions, assertNothingWritten. Thiết lập phụ thuộc qua when. */
    @Test
    void utc03StopsWhenTheOwnerCannotBeLocked() {
        when(users.findForRegistrationUpdate(OWNER)).thenReturn(Optional.empty());
        assertThrows(NoSuchElementException.class, () -> service.change(SERVICE, request(), null, null, null));
        verifyNoInteractions(listings, publication);
        assertNothingWritten();
    }

    /* Thao tác chính đi qua «when», «listings.findById», «Optional.empty», «assertRejected», «request». H10424 · services. T01294 đối chiếu qua assertRejected. Thiết lập phụ thuộc qua when. */
    @Test
    void utc04RejectsAMissingService() throws IOException {
        when(listings.findById(SERVICE)).thenReturn(Optional.empty());
        assertRejected(4, HttpStatus.NOT_FOUND, MISSING, request(), null);
    }

    /* Thao tác chính đi qua «listing.setProvider», «User.builder», «assertRejected», «request», «verifyNoInteractions». T01295 đối chiếu qua assertRejected, verifyNoInteractions. */
    @Test
    void utc05RejectsAServiceOwnedBySomeoneElse() throws IOException {
        listing.setProvider(User.builder().userId(99).build());
        assertRejected(5, HttpStatus.NOT_FOUND, MISSING, request(), null);
        verifyNoInteractions(publication);
    }

    /* Thao tác chính đi qua «when», «publication.hasCapability», «assertRejected», «request». T01296 đối chiếu qua assertRejected. Thiết lập phụ thuộc qua when. */
    @Test
    void utc06RejectsAnOwnerWithoutActiveCapability() throws IOException {
        when(publication.hasCapability(OWNER)).thenReturn(false);
        assertRejected(6, HttpStatus.CONFLICT, STALE, request(), null);
    }

    /* Thao tác chính đi qua «listing.setStatus», «assertRejected», «request». T01297 đối chiếu qua assertRejected. */
    @Test
    void utc07RejectsADeletedListing() throws IOException {
        listing.setStatus("DELETED");
        assertRejected(7, HttpStatus.CONFLICT, STALE, request(), null);
    }

    /* Thao tác chính đi qua «assertRejected», «details». T01298 đối chiếu qua assertRejected. */
    @Test
    void utc08RejectsAStaleRevision() throws IOException {
        assertRejected(8, HttpStatus.CONFLICT, STALE,
                new ServiceChangeRequest("UPDATE", REVISION - 1, details(10, "0355-550-141"), NOTE), null);
    }

    /* Thao tác chính đi qua «when», «registrations.existsByTargetService_ServiceIdAndStatusIn», «assertRejected», «request». H10429 · service_registrations. T01299 đối chiếu qua assertRejected. Thiết lập phụ thuộc qua when. */
    @Test
    void utc09RejectsASecondOpenProposal() throws IOException {
        when(registrations.existsByTargetService_ServiceIdAndStatusIn(SERVICE, List.of(PENDING, NEEDS_SUPPLEMENT)))
                .thenReturn(true);
        assertRejected(9, HttpStatus.CONFLICT, "Dịch vụ đang có yêu cầu chờ xử lý. Hãy xem hồ sơ hiện tại.", request(), null);
    }

    /* Thao tác chính đi qua «assertRejected», «details». T01300 đối chiếu qua assertRejected. */
    @Test
    void utc10RejectsANineCharacterReasonAfterTrimming() throws IOException {
        assertRejected(10, HttpStatus.BAD_REQUEST, "Lý do thay đổi cần ít nhất 10 ký tự.",
                new ServiceChangeRequest("UPDATE", REVISION, details(10, "0355-550-141"), " 012345678 "), null);
    }

    /* Thao tác chính đi qua «listing.setRegistration», «assertRejected», «request». T01301 đối chiếu qua assertRejected. */
    @Test
    void utc11RejectsAListingWithoutAnOriginalProposal() throws IOException {
        listing.setRegistration(null);
        assertRejected(11, HttpStatus.CONFLICT, "Dịch vụ thiếu hồ sơ gốc.", request(), null);
    }

    /* Thao tác chính đi qua «assertRejected». T01302 đối chiếu qua assertRejected. */
    @Test
    void utc12RejectsAnUpdateWithNoDetails() throws IOException {
        assertRejected(12, HttpStatus.BAD_REQUEST, "Thiếu thông tin cập nhật.",
                new ServiceChangeRequest("UPDATE", REVISION, null, NOTE), null);
    }

    /* Thao tác chính đi qua «assertRejected», «details». T01303 đối chiếu qua assertRejected. */
    @Test
    void utc13RejectsAnInvalidContactPhone() throws IOException {
        assertRejected(13, HttpStatus.BAD_REQUEST, "Số điện thoại Việt Nam không hợp lệ.",
                new ServiceChangeRequest("UPDATE", REVISION, details(10, "123"), NOTE), null);
    }

    /* Thao tác chính đi qua «when», «listings.findByProvider_UserIdOrderByServiceIdDesc», «other», «assertRejected», «request». H10434 · services. T01304 đối chiếu qua assertRejected. Thiết lập phụ thuộc qua when. */
    @Test
    void utc14RejectsACaseInsensitiveNameConflictWithAnotherService() throws IOException {
        when(listings.findByProvider_UserIdOrderByServiceIdDesc(OWNER))
                .thenReturn(List.of(other(21, "ACTIVE", "UPDATED CLEANING")));
        assertRejected(14, HttpStatus.CONFLICT, "Bạn đã có dịch vụ khác trùng tên.", request(), null);
    }

    /* Thao tác chính đi qua «assertRejected», «details». T01305 đối chiếu qua assertRejected. */
    @Test
    void utc15RejectsAnUnknownCategory() throws IOException {
        assertRejected(15, HttpStatus.BAD_REQUEST, "Danh mục không hợp lệ.",
                new ServiceChangeRequest("UPDATE", REVISION, details(99, "0355-550-141"), NOTE), null);
    }

    /* Thao tác chính đi qua «assertRejected», «request», «Collections.nCopies», «jpeg». T01306 đối chiếu qua assertRejected. */
    @Test
    void utc16RejectsSixImagesBeforeWritingTheProposal() throws IOException {
        assertRejected(16, HttpStatus.BAD_REQUEST, "Chọn tối đa 5 ảnh dịch vụ.", request(), Collections.nCopies(6, jpeg()));
    }

    /* Thao tác chính đi qua «assertRejected», «request». T01307 đối chiếu qua assertRejected. */
    @Test
    void utc17RejectsAnImageWhoseContentDoesNotMatchItsMimeType() throws IOException {
        var corrupt = new MockMultipartFile("images", "bad.jpg", "image/jpeg", new byte[]{1, 2, 3, 4});
        assertRejected(17, HttpStatus.BAD_REQUEST, "Ảnh chỉ nhận JPG, PNG, WEBP đúng định dạng.", request(), List.of(corrupt));
    }

    /* Thao tác chính đi qua «areas.when», «ServiceAreaPolicy.normalize», «assertSame», «assertThrows», «service.change». T01308 đối chiếu qua assertSame, assertThrows, assertNothingWritten. Thiết lập phụ thuộc qua areas.when. */
    @Test
    void utc18PropagatesAnAreaPolicyFailureWithoutWriting() {
        var failure = new IllegalStateException();
        areas.when(() -> ServiceAreaPolicy.normalize(AREA, null, false)).thenThrow(failure);

        assertSame(failure, assertThrows(IllegalStateException.class, () -> service.change(SERVICE, request(), null, null, null)));
        assertNothingWritten();
    }

    /*
     * Thao tác chính đi qua «assertSame», «service.change», «ArgumentCaptor.forClass», «verify», «row.capture».
     * Đầu vào gồm «details» (ServiceRegistrationRequest), «images» (List<MultipartFile>).
     * Trả về «ServiceRegistration» với các giá trị trực tiếp như «proposal».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc01SubmitsPendingProposalAndCopiesOriginalAttachments», «ServiceUpdateUnitTests.utc02ReplacesImagesOnlyOnTheProposal».
     */
    private ServiceRegistration submit(ServiceRegistrationRequest details, List<MultipartFile> images) throws IOException {
        assertSame(response, service.change(SERVICE, new ServiceChangeRequest("UPDATE", REVISION, details, NOTE), images, null, null));
        var row = ArgumentCaptor.forClass(ServiceRegistration.class);
        verify(registrations).save(row.capture());
        var proposal = row.getValue();
        assertEquals(PROPOSAL, proposal.getRegistrationId());
        assertEquals(PENDING, proposal.getStatus());
        assertEquals("UPDATE", proposal.getOperation());
        assertEquals(REVISION, proposal.getServiceRevision());
        assertEquals("0123456789", proposal.getResubmissionNote());
        assertSame(listing, proposal.getTargetService());
        assertSame(owner, proposal.getUser());
        verify(service).info(proposal);
        var entry = ArgumentCaptor.forClass(ModerationLog.class);
        verify(logs).save(entry.capture());
        assertEquals("SERVICE_REGISTRATION", entry.getValue().getTargetType());
        assertEquals(PROPOSAL, entry.getValue().getTargetId());
        assertEquals("CHANGE_REQUESTED", entry.getValue().getAction());
        assertEquals("UPDATE: 0123456789", entry.getValue().getNote());
        assertSame(owner, entry.getValue().getStaff());
        assertOriginalSnapshot();
        return proposal;
    }

    /*
     * Thao tác chính đi qua «assertThrows», «service.change», «assertEquals», «error.getStatus», «error.getMessage».
     * Đầu vào gồm «utc» (int), «status» · trạng thái (HttpStatus), «message» (String), «input» (ServiceChangeRequest), «images» (List<MultipartFile>).
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc04RejectsAMissingService», «ServiceUpdateUnitTests.utc05RejectsAServiceOwnedBySomeoneElse», «ServiceUpdateUnitTests.utc06RejectsAnOwnerWithoutActiveCapability».
     */
    private void assertRejected(int utc, HttpStatus status, String message, ServiceChangeRequest input,
                                List<MultipartFile> images) throws IOException {
        var error = assertThrows(AppException.class, () -> service.change(SERVICE, input, images, null, null));
        assertEquals(status, error.getStatus());
        assertEquals(message, error.getMessage());
        assertNothingWritten();
        String evidence = System.getProperty("test.messageEvidenceDir");
        if (evidence != null) {
            Path out = Path.of(evidence, "service update");
            Files.createDirectories(out);
            Files.writeString(out.resolve("UTCID%02d.txt".formatted(utc)), error.getMessage());
        }
    }

    /*
     * Thao tác chính đi qua «verify», «never», «any», «verifyNoInteractions».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc03StopsWhenTheOwnerCannotBeLocked», «ServiceUpdateUnitTests.utc18PropagatesAnAreaPolicyFailureWithoutWriting», «ServiceUpdateUnitTests.assertRejected».
     */
    private void assertNothingWritten() {
        verify(registrations, never()).save(any(ServiceRegistration.class));
        verifyNoInteractions(documents, logs);
        verify(listings, never()).save(any(Service.class));
    }

    /*
     * Thao tác chính đi qua «assertSame», «listing.getRegistration», «assertEquals», «listing.getServiceName», «listing.getDescription».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.submit».
     */
    private void assertOriginalSnapshot() {
        assertSame(original, listing.getRegistration());
        assertEquals("Original service", listing.getServiceName());
        assertEquals("Original public description", listing.getDescription());
        assertEquals(REVISION, listing.getRevision());
        assertEquals("ACTIVE", listing.getStatus());
        assertEquals(APPROVED, original.getStatus());
        assertArrayEquals(OLD_COVER, original.getImageContent());
        assertEquals(1, original.getAdditionalImages().size());
        assertArrayEquals(OLD_EXTRA, original.getAdditionalImages().get(0).getContent());
        verify(listings, never()).save(any(Service.class));
    }

    /*
     * Thao tác chính đi qua «details».
     * Trả về «ServiceChangeRequest».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc03StopsWhenTheOwnerCannotBeLocked», «ServiceUpdateUnitTests.utc04RejectsAMissingService», «ServiceUpdateUnitTests.utc05RejectsAServiceOwnedBySomeoneElse».
     */
    private static ServiceChangeRequest request() {
        return new ServiceChangeRequest("UPDATE", REVISION, details(10, "0355-550-141"), NOTE);
    }

    /*
     * Xử lý «details» trong phạm vi dịch vụ.
     * Đầu vào gồm «categoryId» (int), «phone» · điện thoại (String).
     * Trả về «ServiceRegistrationRequest».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc01SubmitsPendingProposalAndCopiesOriginalAttachments», «ServiceUpdateUnitTests.utc02ReplacesImagesOnlyOnTheProposal», «ServiceUpdateUnitTests.utc08RejectsAStaleRevision».
     */
    private static ServiceRegistrationRequest details(int categoryId, String phone) {
        return new ServiceRegistrationRequest(" New applicant ", categoryId, " " + NAME + " ", " " + DESCRIPTION + " ",
                "FIXED", new BigDecimal("50000"), AREA, phone, "owner@example.com", null, false, " GIỜ ");
    }

    /*
     * Thao tác chính đi qua «Service.builder».
     * Đầu vào gồm «id» · định danh (int), «state» (String), «name» · tên (String).
     * Trả về «Service».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc01SubmitsPendingProposalAndCopiesOriginalAttachments», «ServiceUpdateUnitTests.utc14RejectsACaseInsensitiveNameConflictWithAnotherService».
     */
    private static Service other(int id, String state, String name) {
        return Service.builder().serviceId(id).status(state).serviceName(name).build();
    }

    /*
     * Xử lý «jpeg» trong phạm vi dịch vụ.
     * Trả về «MockMultipartFile».
     * Điểm gọi trong mã gồm «ServiceUpdateUnitTests.utc02ReplacesImagesOnlyOnTheProposal», «ServiceUpdateUnitTests.utc16RejectsSixImagesBeforeWritingTheProposal».
     */
    private static MockMultipartFile jpeg() {
        return new MockMultipartFile("images", "cover.jpg", "image/jpeg", JPEG);
    }
}
