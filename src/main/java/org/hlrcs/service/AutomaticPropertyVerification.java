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

@Service
@Slf4j
public class AutomaticPropertyVerification {
    private static final Set<String> REQUIRED = Set.of("ID_CARD", "OWNERSHIP", "FIRE_SAFETY", "PHOTO_0");
    private static final Set<String> CHECKED_DOCUMENTS = Set.of("ID_CARD", "ID_CARD_BACK", "OWNERSHIP", "FIRE_SAFETY", "PHOTO_0");
    private static final long MAX_FILE_BYTES = 10L * 1024 * 1024;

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

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException unsupported) {
            throw new IllegalStateException("SHA-256 is unavailable", unsupported);
        }
    }
}
