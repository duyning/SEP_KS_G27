/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · định danh.
 * Phụ thuộc nội bộ gồm «HostApplication.java», «PropertyRegistration.java», «Service.java», «RegistrationStatus.java», «BadRequestException.java», «HostApplicationIdentityRepository.java», «HostApplicationRepository.java».
 * Được tham chiếu từ «RentalContractService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LandlordIdentityReader», «Details», «fromScan», «fillFromScan», «approvedImages», «addImage», «readApprovedIdentity».
 * LandlordIdentityReader.java · F01790 · docs/modules/M04.md. Bảng liên quan gồm host_applications.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.HostApplication;
import org.hlrcs.entity.LandlordIdentityScan;
import org.hlrcs.entity.PropertyRegistration;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.HostApplicationIdentityRepository;
import org.hlrcs.repository.HostApplicationRepository;
import org.hlrcs.repository.LandlordIdentityScanRepository;
import org.hlrcs.repository.PropertyDocumentRepository;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.IntStream;

/* Cung cấp «LandlordIdentityReader» trong phạm vi chủ trọ · định danh. */
@Service
@RequiredArgsConstructor
public class LandlordIdentityReader {
    private final HostApplicationRepository applications;
    private final HostApplicationIdentityRepository identities;
    private final PropertyRegistrationRepository registrations;
    private final PropertyDocumentRepository documents;
    private final LandlordIdentityScanRepository scans;
    // Serialize concurrent opens for the same owner without holding a DB transaction during OCR.
    private final Object[] scanLocks = IntStream.range(0, 256).mapToObj(i -> new Object()).toArray();

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Details». */
    public record Details(String landlordName, String landlordIdentity, String landlordAddress,
                          LocalDate landlordBirthDate, LocalDate landlordIdentityDate, String landlordIdentityPlace,
                          String scanMode) {
        /*
         * Thao tác chính đi qua «fields.isEmpty», «fields.get», «LocalDate.parse».
         * Đầu vào gồm «fields» (Map<String, String>).
         * Trả về «Details» với các giá trị trực tiếp như «null».
         * Điểm dừng trong thân hàm gồm «(fields.isEmpty()) → trả về sớm».
         */
        static Details fromScan(Map<String, String> fields) {
            if (fields.isEmpty()) return null;
            var birth = fields.get("birthDate");
            var issued = fields.get("identityDate");
            return new Details(fields.get("name"), fields.get("identity"), fields.get("address"),
                    birth == null ? null : LocalDate.parse(birth), issued == null ? null : LocalDate.parse(issued),
                    fields.get("identityPlace"), "VLM_ONLY");
        }

        /*
         * Thao tác chính đi qua «landlordIdentity.equals», «landlordAddress.isBlank».
         * Đầu vào gồm «scan» (Details).
         * Trả về «Details» với các giá trị trực tiếp như «this».
         * Có nhánh phát sinh «BadRequestException».
         * Điểm dừng trong thân hàm gồm «(scan == null) → trả về sớm», «(scan.landlordIdentity != null && !landlordIdentity.equals(scan.landlordIdentity)) → dừng bằng ngoại lệ».
         */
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

    // Cả đọc QR và quét AI khi lập hợp đồng chỉ dùng mặt trước đã duyệt.
    List<TenantIdentityVlm.StoredImage> approvedImages(Integer ownerId) {
        var front = applications.findByUser_UserId(ownerId)
                .filter(application -> "APPROVED".equals(application.getStatus()))
                .map(HostApplication::getId)
                .flatMap(identities::findFrontByApplicationId)
                .filter(image -> image.content() != null && image.content().length > 0);
        if (front.isPresent()) {
            return List.of(new TenantIdentityVlm.StoredImage(front.get().contentType(), front.get().content()));
        }

        var registrationId = registrations
                .findFirstByUser_UserIdAndHostOnboardingTrueAndStatusOrderByRegistrationIdDesc(ownerId, RegistrationStatus.APPROVED)
                .map(PropertyRegistration::getRegistrationId);
        if (registrationId.isEmpty()) return List.of();
        return documents.findByRegistration_RegistrationIdAndDocumentTypeInAndArchivedAtIsNullOrderByDocumentIdDesc(
                        registrationId.get(), List.of("ID_CARD")).stream()
                .filter(file -> "APPROVED".equals(file.getVerificationStatus())
                        && file.getFileContent() != null && file.getFileContent().length > 0)
                .limit(1)
                .map(file -> new TenantIdentityVlm.StoredImage(file.getContentType(), file.getFileContent()))
                .toList();
    }

    /*
     * Thao tác chính đi qua «readQr», «approvedImages».
     * Đầu vào gồm «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<Details>».
     * Điểm gọi trong mã gồm «RentalContractService.landlordIdentity».
     */
    Details readApprovedIdentity(Integer ownerId, Function<List<TenantIdentityVlm.StoredImage>, Details> scanner) {
        synchronized (scanLocks[Math.floorMod(ownerId, scanLocks.length)]) {
            var images = approvedImages(ownerId);
            if (images.isEmpty()) {
                if (scanner == null) return null;
                throw new BadRequestException("Không tìm thấy ảnh mặt trước CCCD trong hồ sơ chủ trọ đã duyệt.");
            }
            String hash = fingerprint(images.get(0).bytes());
            var saved = scans.findById(ownerId).orElse(null);
            if (saved != null && hash.equals(saved.getFrontHash())) {
                return new Details(saved.getFullName(), saved.getIdentityNumber(), saved.getAddress(),
                        saved.getBirthDate(), saved.getIssueDate(), saved.getIssuePlace(), saved.getScanMode());
            }
            var result = scanner == null ? readQr(images).orElse(null) : scanner.apply(images);
            // A partial QR after an AI failure must still permit a consented retry.
            if (result == null || result.landlordIdentity() == null ||
                    ("QR_ONLY".equals(result.scanMode()) && result.landlordAddress().isBlank())) return result;

            var row = new LandlordIdentityScan();
            row.setOwnerId(ownerId);
            row.setFrontHash(hash);
            row.setFullName(result.landlordName());
            row.setIdentityNumber(result.landlordIdentity());
            row.setAddress(result.landlordAddress());
            row.setBirthDate(result.landlordBirthDate());
            row.setIssueDate(result.landlordIdentityDate());
            row.setIssuePlace(result.landlordIdentityPlace());
            row.setScanMode(result.scanMode());
            scans.save(row);
            return result;
        }
    }

    private static String fingerprint(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /*
     * Thao tác chính đi qua «CitizenIdentityQr.decodeSides», «images.stream», «details.name», «details.identity», «details.address».
     * Đầu vào gồm «images» (List<TenantIdentityVlm.StoredImage>).
     * Trả về «Optional<Details>».
     * Điểm gọi trong mã gồm «LandlordIdentityReader.readApprovedIdentity».
     */
    static Optional<Details> readQr(List<TenantIdentityVlm.StoredImage> images) {
        return CitizenIdentityQr.decodeSides(images.stream().map(TenantIdentityVlm.StoredImage::bytes).toList())
                .map(details -> new Details(details.name(), details.identity(), details.address(),
                        details.birthDate(), details.identityDate(), null, "QR_ONLY"));
    }
}
