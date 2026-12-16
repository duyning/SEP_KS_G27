package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.HostApplication;
import org.hlrcs.entity.PropertyRegistration;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.HostApplicationIdentityRepository;
import org.hlrcs.repository.HostApplicationRepository;
import org.hlrcs.repository.PropertyDocumentRepository;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LandlordIdentityReader {
    private final HostApplicationRepository applications;
    private final HostApplicationIdentityRepository identities;
    private final PropertyRegistrationRepository registrations;
    private final PropertyDocumentRepository documents;

    public record Details(String landlordName, String landlordIdentity, String landlordAddress,
                          LocalDate landlordBirthDate, LocalDate landlordIdentityDate, String landlordIdentityPlace,
                          String scanMode) {
        static Details fromScan(Map<String, String> fields) {
            if (fields.isEmpty()) return null;
            var birth = fields.get("birthDate");
            var issued = fields.get("identityDate");
            return new Details(fields.get("name"), fields.get("identity"), fields.get("address"),
                    birth == null ? null : LocalDate.parse(birth), issued == null ? null : LocalDate.parse(issued),
                    fields.get("identityPlace"), "VLM_ONLY");
        }

        Details fillFromScan(Details scan) {
            if (scan == null) return this;
            if (scan.landlordIdentity != null && !landlordIdentity.equals(scan.landlordIdentity)) {
                throw new BadRequestException("Số CCCD đọc từ ảnh không khớp với mã trên thẻ. Vui lòng kiểm tra thông tin.");
            }
            return new Details(landlordName, landlordIdentity,
                    landlordAddress.isBlank() ? scan.landlordAddress : landlordAddress,
                    landlordBirthDate, landlordIdentityDate, scan.landlordIdentityPlace, "QR_PLUS_VLM");
        }
    }

    List<TenantIdentityVlm.StoredImage> approvedImages(Integer ownerId) {
        var applicationImages = applications.findByUser_UserId(ownerId)
                .filter(application -> "APPROVED".equals(application.getStatus()))
                .map(HostApplication::getId)
                .flatMap(identities::findById)
                .map(document -> {
                    var images = new ArrayList<TenantIdentityVlm.StoredImage>(2);
                    addImage(images, document.getContentType(), document.getContent());
                    addImage(images, document.getBackContentType(), document.getBackContent());
                    return images;
                });
        if (applicationImages.isPresent() && !applicationImages.get().isEmpty()) return applicationImages.get();

        var registrationId = registrations
                .findFirstByUser_UserIdAndHostOnboardingTrueAndStatusOrderByRegistrationIdDesc(ownerId, RegistrationStatus.APPROVED)
                .map(PropertyRegistration::getRegistrationId);
        if (registrationId.isEmpty()) return List.of();
        var files = documents.findByRegistration_RegistrationIdAndDocumentTypeInAndArchivedAtIsNullOrderByDocumentIdDesc(
                registrationId.get(), List.of("ID_CARD", "ID_CARD_BACK"));
        var images = new ArrayList<TenantIdentityVlm.StoredImage>(2);
        for (String side : List.of("ID_CARD", "ID_CARD_BACK")) {
            files.stream().filter(file -> side.equals(file.getDocumentType()) && "APPROVED".equals(file.getVerificationStatus())
                            && file.getFileContent() != null && file.getFileContent().length > 0)
                    .findFirst().ifPresent(file -> addImage(images, file.getContentType(), file.getFileContent()));
        }
        return images;
    }

    private static void addImage(List<TenantIdentityVlm.StoredImage> images, String mime, byte[] bytes) {
        if (bytes != null && bytes.length > 0) images.add(new TenantIdentityVlm.StoredImage(mime, bytes));
    }

    Optional<Details> readApprovedIdentity(Integer ownerId) {
        return readQr(approvedImages(ownerId));
    }

    static Optional<Details> readQr(List<TenantIdentityVlm.StoredImage> images) {
        return CitizenIdentityQr.decodeSides(images.stream().map(TenantIdentityVlm.StoredImage::bytes).toList())
                .map(details -> new Details(details.name(), details.identity(), details.address(),
                        details.birthDate(), details.identityDate(), null, "QR_ONLY"));
    }
}
