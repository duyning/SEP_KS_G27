/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thanh toán · mã QR · tệp · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «UserRole.java», «BadRequestException.java», «ResourceNotFoundException.java», «UploadedQrImage.java», «VietQrPayloadValidator.java», «BankAccountRepository.java».
 * Được tham chiếu từ «HostBankAccountController.java», «PaymentQrAssetController.java», «BankAccountService.java», «BillingNotificationService.java», «InvoicePaymentService.java», «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentQrAssetService», «OwnedQr», «QrFields», «QrRecipient», «UploadResult», «AssetDownload», «uploadQrImage».
 * PaymentQrAssetService.java · F01803 · docs/modules/M02.md. Bảng liên quan gồm payment_qr_assets, banks, invoice_payment_snapshots, bank_accounts.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.payment.vietqr.UploadedQrImage;
import org.hlrcs.payment.vietqr.VietQrPayloadValidator;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.ConcurrentLruCache;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;

/* Cung cấp «PaymentQrAssetService» trong phạm vi thanh toán · mã QR · tệp · dịch vụ. */
/**
 * Validated, access-controlled server storage for landlord-uploaded QR images.
 * - Validates MIME type, real file magic bytes signature (PNG, JPEG, WEBP), and max size (default 5 MB).
 * - Never trusts client-supplied paths; stores bytes safely in payment_qr_assets.
 * - Preserves assets permanently while referenced by any issued invoice snapshot.
 */
@Service
@RequiredArgsConstructor
public class PaymentQrAssetService {
    private static final String STORED_QR_CONTENT_TYPE = "image/png";

    public static final String UPLOADED_QR_FIXED_AMOUNT_WARNING =
            "Mã QR tĩnh do chủ trọ tải lên không thể tự điền số tiền và nội dung chuyển khoản. Người thuê vui lòng kiểm tra và nhập thủ công đúng số tiền còn phải thanh toán cùng nội dung chuyển khoản.";

    public static final String UPLOADED_QR_DYNAMIC_EXTRACTED_NOTICE =
            "Đã trích xuất thông tin VietQR (ngân hàng & số tài khoản) từ ảnh tải lên. Hệ thống sẽ tạo mã VietQR động riêng theo đúng công nợ và nội dung cho từng hóa đơn (không tái sử dụng số tiền cố định trong ảnh gốc). Vui lòng kiểm tra kỹ trước khi lưu.";

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png", "image/jpeg", "image/jpg", "image/webp"
    );

    private final AuthService auth;
    private final PaymentQrAssetRepository assets;
    private final BankRepository banks;
    private final VietQrPayloadValidator vietQrValidator;
    private final BankAccountRepository bankAccounts;
    private final InvoicePaymentSnapshotRepository snapshots;
    private final RoomBillRepository bills;
    private final RoomTenancyRepository tenancies;
    private final ConcurrentLruCache<OwnedQr, Optional<QrFields>> recipients =
            new ConcurrentLruCache<>(256, this::readRecipient);

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý mã QR. */
    private record OwnedQr(String id, Integer landlordId) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý mã QR. */
    private record QrFields(String bankBin, String accountNumber, String accountHolder) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý mã QR. */
    public record QrRecipient(
            String bankBin,
            String bankCode,
            String bankName,
            String bankShortName,
            String bankLogoUrl,
            String accountNumber,
            String accountHolder
    ) {}

    @Value("${app.payment.qr.max-bytes:5242880}")
    private long maxBytes;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «UploadResult». */
    public record UploadResult(
            String assetId,
            String qrImageUrl,
            String qrImageDataUrl,
            String contentType,
            long sizeBytes,
            String warningMessage,
            QrRecipient qrRecipient
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tệp. */
    public record AssetDownload(
            byte[] bytes,
            String contentType,
            String filename
    ) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «file.isEmpty», «file.getSize», «file.getContentType», «declaredType.isBlank».
     * Đầu vào gồm «file» · tệp (MultipartFile).
     * Trả về «UploadResult».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(file == null || file.isEmpty()) → dừng bằng ngoại lệ», «(!declaredType.isBlank() && !ALLOWED_CONTENT_TYPES.contains(declaredType)) → dừng bằng ngoại lệ», «(bytes.length == 0 || bytes.length > limit) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostBankAccountController.uploadQr», «DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts», «DynamicVietQrAndEmailRedesignTests.nonVietQrUploadedImageFallsBackToStaticWarningWithoutFabricatingBankData».
     * H08277 · payment_qr_assets.
     */
    @Transactional
    public UploadResult uploadQrImage(MultipartFile file) {
        Integer landlordId = auth.getCurrentUser().getUserId();
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Vui lòng chọn tệp ảnh mã QR để tải lên.");
        }
        long size = file.getSize();
        long limit = maxBytes > 0 ? maxBytes : 5_242_880L;
        if (size > limit) {
            long mb = Math.max(1L, limit / (1024L * 1024L));
            throw new BadRequestException("Ảnh mã QR vượt quá dung lượng cho phép (tối đa " + mb + " MB).");
        }

        String declaredType = file.getContentType() == null ? "" : file.getContentType().trim().toLowerCase(Locale.ROOT);
        if (!declaredType.isBlank() && !ALLOWED_CONTENT_TYPES.contains(declaredType)) {
            throw new BadRequestException("Chỉ hỗ trợ ảnh mã QR định dạng PNG, JPG, JPEG hoặc WEBP.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Không thể đọc nội dung tệp ảnh tải lên.");
        }
        if (bytes.length == 0 || bytes.length > limit) {
            throw new BadRequestException("Kích thước tệp ảnh không hợp lệ.");
        }

        String detectedMime = detectImageSignature(bytes);
        if (detectedMime == null) {
            throw new BadRequestException("Tệp tải lên không phải ảnh PNG, JPG hoặc WEBP hợp lệ (chữ ký tệp không khớp).");
        }
        if (!declaredType.isBlank() && !mimeMatches(declaredType, detectedMime)) {
            throw new BadRequestException("Định dạng nội dung tệp không khớp với loại ảnh khai báo.");
        }

        var extracted = UploadedQrImage.extract(bytes);
        byte[] croppedPng = extracted.pngBytes();
        String assetId = "qr-" + UUID.randomUUID();
        PaymentQrAsset entity = new PaymentQrAsset();
        entity.setId(assetId);
        entity.setLandlordId(landlordId);
        entity.setOriginalFilename(sanitizeFilename(file.getOriginalFilename()));
        entity.setContentType(STORED_QR_CONTENT_TYPE);
        entity.setSizeBytes(croppedPng.length);
        entity.setSha256Hex(sha256Hex(croppedPng));
        entity.setImageBytes(croppedPng);
        entity.setCreatedAt(Instant.now());
        assets.saveAndFlush(entity);

        String url = assetUrl(assetId);
        Optional<QrFields> decodedFields = parseRecipient(extracted.payload());
        QrRecipient recipient = decodedFields.map(this::toRecipient).orElse(null);
        String warning = recipient != null
                ? UPLOADED_QR_DYNAMIC_EXTRACTED_NOTICE
                : UPLOADED_QR_FIXED_AMOUNT_WARNING;
        return new UploadResult(
                assetId,
                url,
                buildDataUrl(STORED_QR_CONTENT_TYPE, croppedPng),
                STORED_QR_CONTENT_TYPE,
                croppedPng.length,
                warning,
                recipient
        );
    }

    /*
     * Thao tác chính đi qua «assetId.isBlank», «Optional.empty», «recipients.get», «assetId.trim».
     * Đầu vào gồm «assetId» (String), «landlordId» (Integer).
     * Trả về «Optional<QrRecipient>».
     * Điểm dừng trong thân hàm gồm «(assetId == null || assetId.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.readQrRecipient».
     */
    public Optional<QrRecipient> getRecipient(String assetId, Integer landlordId) {
        if (assetId == null || assetId.isBlank()) return Optional.empty();
        return recipients.get(new OwnedQr(assetId.trim(), landlordId)).map(this::toRecipient);
    }

    /*
     * Thao tác chính đi qua «banks.findByBin», «fields.bankBin», «bank.getBankCode», «bank.getName», «bank.getShortName».
     * Đầu vào gồm «fields» (QrFields).
     * Trả về «QrRecipient».
     * H08279 · banks.
     */
    private QrRecipient toRecipient(QrFields fields) {
        Bank bank = banks.findByBin(fields.bankBin()).orElse(null);
        return new QrRecipient(
                fields.bankBin(),
                bank == null ? null : bank.getBankCode(),
                bank == null ? null : bank.getName(),
                bank == null ? null : bank.getShortName(),
                bank == null ? null : bank.getLogoUrl(),
                fields.accountNumber(),
                fields.accountHolder()
        );
    }

    /*
     * Thao tác chính đi qua «assets.findByIdAndLandlordId», «key.id», «key.landlordId», «parseRecipient», «UploadedQrImage.readPayload».
     * Đầu vào gồm «key» (OwnedQr).
     * Trả về «Optional<QrFields>».
     * H08280 · payment_qr_assets.
     */
    private Optional<QrFields> readRecipient(OwnedQr key) {
        return assets.findByIdAndLandlordId(key.id(), key.landlordId()).flatMap(asset -> {
            try {
                return parseRecipient(UploadedQrImage.readPayload(asset.getImageBytes()));
            } catch (BadRequestException ex) {
                return Optional.empty();
            }
        });
    }

    /*
     * Thao tác chính đi qua «vietQrValidator.parseAndValidate», «Optional.empty», «decoded.accountNumber», «decoded.merchantName», «holder.length».
     * Đầu vào gồm «payload» (String).
     * Trả về «Optional<QrFields>».
     * Điểm dừng trong thân hàm gồm «(!decoded.accountNumber().matches(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage», «PaymentQrAssetService.readRecipient».
     */
    private Optional<QrFields> parseRecipient(String payload) {
        VietQrPayloadValidator.DecodedVietQr decoded;
        try {
            decoded = vietQrValidator.parseAndValidate(payload);
        } catch (IllegalArgumentException ex) {
            return Optional.empty();
        }
        if (!decoded.accountNumber().matches("[A-Za-z0-9]{4,32}")) return Optional.empty();

        String holder = decoded.merchantName() == null ? "" : decoded.merchantName().strip();
        if (holder.length() < 2 || holder.chars().anyMatch(Character::isISOControl)
                || Set.of("NA", "N/A", "NAPAS", "VIETQR", "VIET QR").contains(holder.toUpperCase(Locale.ROOT))) {
            holder = null;
        }
        return Optional.of(new QrFields(decoded.bankBin(), decoded.accountNumber(), holder));
    }

    /*
     * Thao tác chính đi qua «assetId.isBlank», «assets.findByIdAndLandlordId», «assetId.trim».
     * Đầu vào gồm «assetId» (String), «landlordId» (Integer).
     * Trả về «PaymentQrAsset».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(assetId == null || assetId.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount».
     * H08282 · payment_qr_assets.
     */
    @Transactional(readOnly = true)
    public PaymentQrAsset requireOwnedAsset(String assetId, Integer landlordId) {
        if (assetId == null || assetId.isBlank()) {
            throw new BadRequestException("Vui lòng tải lên ảnh mã QR nhận tiền.");
        }
        return assets.findByIdAndLandlordId(assetId.trim(), landlordId)
                .orElseThrow(() -> new BadRequestException("Ảnh mã QR không tồn tại hoặc không thuộc quyền sở hữu của bạn."));
    }

    /*
     * Thao tác chính đi qua «assetId.isBlank», «assets.findById», «assetId.trim», «buildDataUrl», «a.getContentType».
     * Đầu vào gồm «assetId» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(assetId == null || assetId.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.generateStaticQrPreview», «BankAccountService.toDetail», «BillingNotificationService.buildQrView».
     * H08283 · payment_qr_assets.
     */
    @Transactional(readOnly = true)
    public String toDataUrl(String assetId) {
        if (assetId == null || assetId.isBlank()) return null;
        return assets.findById(assetId.trim())
                .map(a -> buildDataUrl(a.getContentType(), a.getImageBytes()))
                .orElse(null);
    }

    /*
     * Thao tác chính đi qua «assetId.isBlank», «Optional.empty», «assets.findById», «assetId.trim».
     * Đầu vào gồm «assetId» (String).
     * Trả về «Optional<AssetDownload>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(assetId == null || assetId.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingNotificationService.dispatchBillInternal», «InvoicePaymentService.renderQrForRecipient», «InvoicePaymentService.buildUploadedQrBinary».
     * H08284 · payment_qr_assets.
     */
    @Transactional(readOnly = true)
    public Optional<AssetDownload> loadRawAsset(String assetId) {
        if (assetId == null || assetId.isBlank()) return Optional.empty();
        return assets.findById(assetId.trim()).map(PaymentQrAssetService::assetDownload);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «assets.findById», «current.getRole», «asset.getLandlordId», «current.getUserId».
     * Đầu vào gồm «assetId» (String).
     * Trả về «AssetDownload».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(!allowed) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PaymentQrAssetController.download».
     */
    /**
     * Access-controlled download: allows owning landlord, ADMIN, or any tenant authorized to view
     * an issued invoice whose immutable snapshot references this QR asset.
     */
    @Transactional(readOnly = true)
    public AssetDownload downloadAuthorized(String assetId) {
        User current = auth.getCurrentUser();
        PaymentQrAsset asset = assets.findById(assetId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh mã QR."));

        boolean allowed = current.getRole() == UserRole.ADMIN
                || asset.getLandlordId().equals(current.getUserId())
                || isTenantAuthorizedForAsset(assetId, current);
        if (!allowed) {
            throw new ResourceNotFoundException("Không tìm thấy ảnh mã QR.");
        }
        return assetDownload(asset);
    }

    /*
     * Thao tác chính đi qua «extForMime», «asset.getContentType», «asset.getOriginalFilename», «filename.toLowerCase», «asset.getId».
     * Đầu vào gồm «asset» (PaymentQrAsset).
     * Trả về «AssetDownload».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.downloadAuthorized».
     */
    private static AssetDownload assetDownload(PaymentQrAsset asset) {
        String extension = extForMime(asset.getContentType());
        String filename = asset.getOriginalFilename();
        if (filename == null || !filename.toLowerCase(Locale.ROOT).endsWith(extension)) {
            filename = asset.getId() + extension;
        }
        return new AssetDownload(asset.getImageBytes(), asset.getContentType(), filename);
    }

    /*
     * Thao tác chính đi qua «assetId.isBlank», «snapshots.existsByQrImageId», «bankAccounts.existsByQrImageIdAndIdNot», «bankAccounts.existsByQrImageId», «assets.findByIdAndLandlordId».
     * Đầu vào gồm «assetId» (String), «landlordId» (Integer), «excludeAccountId» (Long).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(assetId == null || assetId.isBlank()) → trả về sớm», «(snapshots.existsByQrImageId(assetId)) → trả về sớm», «(usedByAccount) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.updateAccount».
     */
    /**
     * Safely removes an obsolete uploaded QR asset ONLY if no issued invoice snapshot
     * and no other payment account still references it.
     */
    @Transactional
    public void deleteIfUnreferenced(String assetId, Integer landlordId, Long excludeAccountId) {
        if (assetId == null || assetId.isBlank()) return;
        if (snapshots.existsByQrImageId(assetId)) return;
        boolean usedByAccount = excludeAccountId != null
                ? bankAccounts.existsByQrImageIdAndIdNot(assetId, excludeAccountId)
                : bankAccounts.existsByQrImageId(assetId);
        if (usedByAccount) return;
        assets.findByIdAndLandlordId(assetId, landlordId).ifPresent(assets::delete);
    }

    /*
     * Thao tác chính đi qua «assetId.isBlank», «assetId.trim».
     * Đầu vào gồm «assetId» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage».
     */
    public static String assetUrl(String assetId) {
        return assetId == null || assetId.isBlank() ? null : "/api/payment-qr-assets/" + assetId.trim();
    }

    /*
     * Thao tác chính đi qua «snapshots.findByQrImageId», «linkedSnaps.isEmpty», «BillingNotificationService.phoneVariants», «tenant.getPhoneNumber», «bills.findById».
     * Đầu vào gồm «assetId» (String), «tenant» (User).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(linkedSnaps.isEmpty()) → trả về sớm», «(bill == null || bill.getIssuedAt() == null) → bỏ qua lượt này», «(tenant.getUserId().equals(bill.getTenantUserId())) → trả về sớm».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.downloadAuthorized».
     * H08289 · invoice_payment_snapshots, room_bills, room_tenancies.
     */
    private boolean isTenantAuthorizedForAsset(String assetId, User tenant) {
        List<InvoicePaymentSnapshot> linkedSnaps = snapshots.findByQrImageId(assetId);
        if (linkedSnaps.isEmpty()) return false;
        Set<String> phones = BillingNotificationService.phoneVariants(tenant.getPhoneNumber());
        for (InvoicePaymentSnapshot snap : linkedSnaps) {
            RoomBill bill = bills.findById(snap.getInvoiceId()).orElse(null);
            if (bill == null || bill.getIssuedAt() == null) continue;
            if (tenant.getUserId().equals(bill.getTenantUserId())) return true;
            if (bill.getTenantUserId() == null && !phones.isEmpty()) {
                var tenancy = tenancies.findWithOccupantsById(bill.getTenancyId()).orElse(null);
                if (tenancy != null && tenancy.getOccupants().stream()
                        .anyMatch(o -> o.isPrimaryTenant()
                                && o.getPhone() != null
                                && !Collections.disjoint(phones, BillingNotificationService.phoneVariants(o.getPhone())))) {
                    return true;
                }
            }
        }
        return false;
    }

    /*
     * Điểm dừng trong thân hàm gồm «(bytes == null || bytes.length < 12) → trả về sớm», «((bytes[0] & 255) == 255 && (bytes[1] & 255) == 216 && (bytes[2] & 255) == 255) → trả về sớm».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage».
     */
    public static String detectImageSignature(byte[] bytes) {
        if (bytes == null || bytes.length < 12) return null;
        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if ((bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            return "image/png";
        }
        // JPEG: FF D8 FF
        if ((bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        // WEBP: RIFF....WEBP
        if (bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "image/webp";
        }
        return null;
    }

    /*
     * Thao tác chính đi qua «declared.equals».
     * Đầu vào gồm «declared» (String), «detected» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «true».
     * Điểm dừng trong thân hàm gồm «(declared.equals(detected)) → trả về sớm».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage».
     */
    private static boolean mimeMatches(String declared, String detected) {
        if (declared.equals(detected)) return true;
        return ("image/jpg".equals(declared) && "image/jpeg".equals(detected));
    }

    /*
     * Thao tác chính đi qua «Base64.getEncoder».
     * Đầu vào gồm «mime» (String), «bytes» (byte[]).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(bytes == null || bytes.length == 0) → trả về sớm».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage», «PaymentQrAssetService.toDataUrl».
     */
    private static String buildDataUrl(String mime, byte[] bytes) {
        if (bytes == null || bytes.length == 0) return null;
        return "data:" + mime + ";base64," + Base64.getEncoder().encodeToString(bytes);
    }

    /*
     * Xử lý «extForMime» trong phạm vi thanh toán · mã QR · tệp · dịch vụ.
     * Đầu vào gồm «mime» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.assetDownload».
     */
    private static String extForMime(String mime) {
        return switch (mime) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.replace», «base.lastIndexOf», «base.substring», «base.replaceAll».
     * Đầu vào gồm «raw» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage».
     */
    private static String sanitizeFilename(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String base = raw.replace('\\', '/');
        int slash = base.lastIndexOf('/');
        if (slash >= 0) base = base.substring(slash + 1);
        base = base.replaceAll("[^A-Za-z0-9._-]", "_");
        return base.length() > 180 ? base.substring(0, 180) : base;
    }

    /*
     * Thao tác chính đi qua «MessageDigest.getInstance», «md.digest», «sb.append», «sb.toString», «UUID.randomUUID».
     * Đầu vào gồm «data» (byte[]).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.uploadQrImage».
     */
    private static String sha256Hex(byte[] data) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(data);
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception ex) {
            return UUID.randomUUID().toString().replace("-", "");
        }
    }
}
