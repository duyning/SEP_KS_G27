/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ · xác minh.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java», «PropertyRegistration.java», «Service.java», «RegistrationStatus.java», «UserRole.java», «UserStatus.java», «PropertyDocumentRepository.java».
 * Được tham chiếu từ «AutomaticPropertyVerificationTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AutomaticPropertyVerification», «Snapshot», «submitted», «verify», «eligible», «snapshot», «sha256».
 * AutomaticPropertyVerification.java · F01726 · docs/modules/M05.md. Bảng liên quan gồm property_registrations, users, property_documents. Điểm kích hoạt ngoài HTTP gồm AutomaticPropertyVerification.submitted.
 */
package org.hlrcs.service;

import lombok.extern.slf4j.Slf4j;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.entity.PropertyRegistration;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.PropertyDocumentRepository;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.hlrcs.repository.UserRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;

import static org.hlrcs.service.OfficialPropertyVerificationClient.Check;
import static org.hlrcs.service.OfficialPropertyVerificationClient.Evidence;
import static org.hlrcs.service.PropertyVerificationPrecheck.File;
import static org.hlrcs.service.PropertyVerificationPrecheck.matches;

/* Cung cấp «AutomaticPropertyVerification» trong phạm vi nhà trọ · xác minh. */
@Service
@Slf4j
public class AutomaticPropertyVerification {
    private static final Set<String> REQUIRED = Set.of("ID_CARD", "OWNERSHIP", "FIRE_SAFETY", "PHOTO_0");
    private static final Set<String> CHECKED_DOCUMENTS = Set.of("ID_CARD", "ID_CARD_BACK", "OWNERSHIP", "FIRE_SAFETY", "PHOTO_0");
    private static final long MAX_FILE_BYTES = 10L * 1024 * 1024;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Snapshot». */
    private record Snapshot(int ownerId, String applicantName, String propertyName,
                            String address, String fingerprint, Map<String, String> documentHashes, Map<String, File> files) {}

    private final PropertyRegistrationRepository registrations;
    private final PropertyDocumentRepository documents;
    private final UserRepository users;
    private final StaffService staff;
    private final PropertyVerificationPrecheck precheck;
    private final OfficialPropertyVerificationClient official;
    private final ObjectMapper json;
    private final TransactionTemplate transaction;

    /*
     * Khởi tạo «AutomaticPropertyVerification» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «registrations» (PropertyRegistrationRepository), «documents» (PropertyDocumentRepository), «users» (UserRepository), «staff» (StaffService), «precheck» (PropertyVerificationPrecheck), «official» (OfficialPropertyVerificationClient), «json» (ObjectMapper), «manager» (PlatformTransactionManager).
     * Thao tác chính đi qua «transaction.setPropagationBehavior», «transaction.setIsolationLevel», «transaction.setTimeout».
     */
    AutomaticPropertyVerification(PropertyRegistrationRepository registrations, PropertyDocumentRepository documents,
            UserRepository users, StaffService staff, PropertyVerificationPrecheck precheck,
            OfficialPropertyVerificationClient official, ObjectMapper json, PlatformTransactionManager manager) {
        this.registrations = registrations;
        this.documents = documents;
        this.users = users;
        this.staff = staff;
        this.precheck = precheck;
        this.official = official;
        this.json = json;
        transaction = new TransactionTemplate(manager);
        transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        transaction.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
        transaction.setTimeout(20);
    }

    /*
     * Thao tác chính đi qua «verify», «event.registrationId», «failure.getClass».
     * Đầu vào gồm «event» · sự kiện (AutomaticVerificationAssignment.Submitted).
     * Thực thi trong transaction do Spring quản lý.
     */
    @Async("documentAiExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void submitted(AutomaticVerificationAssignment.Submitted event) {
        try {
            verify(event.registrationId());
        } catch (RuntimeException failure) {
            log.warn("Official verification deferred for property registration {} ({})",
                    event.registrationId(), failure.getClass().getSimpleName());
        }
    }

    /*
     * Thao tác chính đi qua «official.configured», «precheck.available», «transaction.execute», «registrations.findById», «snapshot.files».
     * Đầu vào gồm «id» · định danh (Integer).
     * Điểm dừng trong thân hàm gồm «(!official.configured() || !precheck.available()) → trả về sớm», «(snapshot == null) → trả về sớm», «(identifiers.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.submitted», «AutomaticPropertyVerificationTests.approvesVerifiedSubmissionOnceWithoutActingAsStaff», «AutomaticPropertyVerificationTests.requiresOfficialEvidenceAndLeavesUnverifiedOrMismatchedCasesPending».
     * H07534 · property_registrations, users.
     */
    void verify(Integer id) {
        if (!official.configured() || !precheck.available()) return;
        var snapshot = transaction.execute(status -> registrations.findById(id).map(this::snapshot).orElse(null));
        if (snapshot == null) return;

        var files = snapshot.files();
        var identifiers = precheck.check(snapshot.applicantName(), snapshot.propertyName(), snapshot.address(),
                files.get("ID_CARD"), files.get("ID_CARD_BACK"), files.get("OWNERSHIP"), files.get("FIRE_SAFETY"));
        if (identifiers.isEmpty()) return;
        var refs = identifiers.get();
        var check = new Check(id, snapshot.fingerprint(), snapshot.applicantName(), snapshot.propertyName(), snapshot.address(),
                refs.identityNumber(), refs.businessNumber(), refs.fireSafetyNumber(), snapshot.documentHashes());
        var evidence = official.verify(check).filter(result -> eligible(check, result, Instant.now())).orElse(null);
        if (evidence == null) return;

        transaction.executeWithoutResult(status -> {
            var owner = users.findForRegistrationUpdate(snapshot.ownerId()).orElse(null);
            if (owner == null || owner.getStatus() != UserStatus.ACTIVE || owner.getRole() != UserRole.ROOM_HOST) return;
            var locked = registrations.findForReview(id).orElse(null);
            if (locked == null || !locked.getUser().getUserId().equals(snapshot.ownerId())) return;
            var current = snapshot(locked);
            if (current == null || !current.fingerprint().equals(snapshot.fingerprint())
                    || !eligible(check, evidence, Instant.now())) return;
            staff.approveVerifiedRegistration(locked, owner, evidence.reference());
        });
    }

    /*
     * Thao tác chính đi qua «result.identityVerified», «result.businessActive», «result.fireSafetyValid», «result.reference», «result.checkedAt».
     * Đầu vào gồm «check» (Check), «result» (Evidence), «now» (Instant).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.verify».
     */
    static boolean eligible(Check check, Evidence result, Instant now) {
        return result.identityVerified() && result.businessActive() && result.fireSafetyValid()
                && result.reference() != null && result.reference().matches("[A-Za-z0-9._:-]{1,128}")
                && result.checkedAt() != null && !result.checkedAt().isBefore(now.minusSeconds(300))
                && !result.checkedAt().isAfter(now.plusSeconds(30))
                && check.fingerprint().equals(result.fingerprint()) && check.documentHashes().equals(result.documentHashes())
                && check.identityNumber().equals(result.identityNumber()) && check.businessNumber().equals(result.businessNumber())
                && check.fireSafetyNumber().equals(result.fireSafetyNumber())
                && matches(check.applicantName(), result.applicantName()) && matches(check.applicantName(), result.registeredOwnerName())
                && matches(check.propertyName(), result.propertyName())
                && matches(check.propertyAddress(), result.businessAddress()) && matches(check.propertyAddress(), result.fireSafetyAddress());
    }

    /*
     * Thao tác chính đi qua «row.getUser», «row.getStatus», «row.isHostOnboarding», «row.getTargetPropertyId», «row.getBaseRegistrationId».
     * Đầu vào gồm «row» (PropertyRegistration).
     * Trả về «Snapshot» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(!hashes.keySet().containsAll(REQUIRED) || !files.get(…).contentType().startsWith(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.verify».
     * H07536 · property_documents.
     */
    private Snapshot snapshot(PropertyRegistration row) {
        var owner = row.getUser();
        if (row.getStatus() != RegistrationStatus.PENDING || row.isHostOnboarding()
                || row.getTargetPropertyId() != null || row.getBaseRegistrationId() != null
                || row.getReverificationReasonsJson() != null || row.getRegistrationDetails() == null
                || owner.getStatus() != UserStatus.ACTIVE || owner.getRole() != UserRole.ROOM_HOST) return null;

        PropertyRegistrationRequest form;
        try {
            form = json.readValue(row.getRegistrationDetails(), PropertyRegistrationRequest.class);
        } catch (tools.jackson.core.JacksonException invalid) {
            return null;
        }
        if (form == null || !Boolean.TRUE.equals(form.termsAccepted()) || !matches(owner.getFullName(), form.managerName())
                || !matches(row.getName(), form.name()) || !matches(row.getAddress(), form.addressDetail() + ", " + form.commune())) return null;

        var hashes = new TreeMap<String, String>();
        var files = new HashMap<String, File>();
        for (var document : documents.findByRegistration_RegistrationIdAndDocumentTypeInAndArchivedAtIsNullOrderByDocumentIdDesc(
                row.getRegistrationId(), CHECKED_DOCUMENTS)) {
            String kind = document.getDocumentType();
            byte[] content = document.getFileContent();
            String mime = document.getContentType();
            if (content == null || content.length == 0 || content.length > MAX_FILE_BYTES || mime == null
                    || files.putIfAbsent(kind, new File(mime, content)) != null) return null;
            hashes.put(kind, sha256(content));
        }
        if (!hashes.keySet().containsAll(REQUIRED) || !files.get("PHOTO_0").contentType().startsWith("image/")) return null;
        var documentIds = documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(row.getRegistrationId()).stream()
                .map(PropertyDocumentRepository.Metadata::getDocumentId).toList();
        String fingerprint = sha256(json.writeValueAsBytes(List.of(row.getRegistrationId(), owner.getUserId(),
                owner.getFullName(), row.getRegistrationDetails(), Objects.toString(row.getSubmittedAt(), ""), documentIds, hashes)));
        hashes.remove("PHOTO_0");
        files.remove("PHOTO_0");
        return new Snapshot(owner.getUserId(), owner.getFullName(), row.getName(), row.getAddress(),
                fingerprint, Map.copyOf(hashes), Map.copyOf(files));
    }

    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «AutomaticPropertyVerification.snapshot».
     */
    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException unsupported) {
            throw new IllegalStateException("SHA-256 is unavailable", unsupported);
        }
    }
}
