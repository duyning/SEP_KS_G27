/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hóa đơn · thanh toán · cấu hình · dịch vụ.
 * Phụ thuộc nội bộ gồm «InvoicePaymentSetting.java», «Service.java», «BadRequestException.java», «InvoicePaymentSettingRepository.java», «AuthService.java», «PaymentAuditService.java».
 * Được tham chiếu từ «HostInvoicePaymentSettingsController.java», «BillingNotificationService.java», «InvoicePaymentService.java», «RoomBillingService.java», «TenantBillingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentSettingsService», «SettingsView», «UpdateRequest», «getForCurrentLandlord», «getForLandlordId», «resolveEntityForLandlord», «updateForCurrentLandlord».
 * InvoicePaymentSettingsService.java · F01787 · docs/modules/M02.md. Bảng liên quan gồm invoice_payment_settings.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.InvoicePaymentSetting;
import org.hlrcs.entity.InvoicePaymentSetting.AllowedPaymentMethods;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.InvoicePaymentSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/* Cung cấp «InvoicePaymentSettingsService» trong phạm vi hóa đơn · thanh toán · cấu hình · dịch vụ. */
@Service
@RequiredArgsConstructor
public class InvoicePaymentSettingsService {

    private final AuthService auth;
    private final InvoicePaymentSettingRepository settings;
    private final PaymentAuditService audit;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý cấu hình. */
    public record SettingsView(
            boolean showQr,
            boolean showBankInformation,
            boolean showTransferContent,
            String paymentInstruction,
            String paymentNote,
            AllowedPaymentMethods allowedPaymentMethods,
            boolean effectiveShowQr,
            boolean effectiveShowBankInformation,
            boolean effectiveShowTransferContent,
            Instant updatedAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «UpdateRequest». */
    public record UpdateRequest(
            Boolean showQr,
            Boolean showBankInformation,
            Boolean showTransferContent,
            String paymentInstruction,
            String paymentNote,
            AllowedPaymentMethods allowedPaymentMethods
    ) {}

    /*
     * Thao tác chính đi qua «getForLandlordId», «auth.getCurrentUser».
     * Trả về «SettingsView».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostInvoicePaymentSettingsController.get».
     */
    @Transactional(readOnly = true)
    public SettingsView getForCurrentLandlord() {
        return getForLandlordId(auth.getCurrentUser().getUserId());
    }

    /*
     * Thao tác chính đi qua «settings.findByLandlordId», «defaultEntity», «toView».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «SettingsView».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «InvoicePaymentSettingsService.getForCurrentLandlord».
     * H08175 · invoice_payment_settings.
     */
    @Transactional(readOnly = true)
    public SettingsView getForLandlordId(Integer landlordId) {
        InvoicePaymentSetting entity = settings.findByLandlordId(landlordId)
                .orElseGet(() -> defaultEntity(landlordId));
        return toView(entity);
    }

    /*
     * Thao tác chính đi qua «settings.findByLandlordId», «defaultEntity».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «InvoicePaymentSetting».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «BillingNotificationService.buildQrView», «InvoicePaymentService.previewDraftPayment», «InvoicePaymentService.getInvoicePaymentQr».
     * H08176 · invoice_payment_settings.
     */
    @Transactional(readOnly = true)
    public InvoicePaymentSetting resolveEntityForLandlord(Integer landlordId) {
        return settings.findByLandlordId(landlordId)
                .orElseGet(() -> defaultEntity(landlordId));
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «Instant.now», «settings.findByLandlordId», «defaultEntity», «created.setCreatedAt».
     * Đầu vào gồm «req» (UpdateRequest).
     * Trả về «SettingsView» với các giá trị trực tiếp như «created».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(req == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostInvoicePaymentSettingsController.update».
     * H08177 · invoice_payment_settings.
     */
    @Transactional
    public SettingsView updateForCurrentLandlord(UpdateRequest req) {
        if (req == null) throw new BadRequestException("Thiếu cấu hình hiển thị hóa đơn.");
        Integer landlordId = auth.getCurrentUser().getUserId();
        Instant now = Instant.now();

        InvoicePaymentSetting entity = settings.findByLandlordId(landlordId)
                .orElseGet(() -> {
                    InvoicePaymentSetting created = defaultEntity(landlordId);
                    created.setCreatedAt(now);
                    return created;
                });

        AllowedPaymentMethods methods = req.allowedPaymentMethods() != null
                ? req.allowedPaymentMethods()
                : AllowedPaymentMethods.BOTH;

        boolean allowsTransfer = methods != AllowedPaymentMethods.CASH;
        boolean showQr = allowsTransfer && (req.showQr() != null ? req.showQr() : true);
        // Rule: when VietQR is enabled, beneficiary info & transfer content MUST always be displayed!
        boolean showBankInfo = allowsTransfer && (showQr || Boolean.TRUE.equals(req.showBankInformation()));
        boolean showTransferContent = allowsTransfer && (showQr || Boolean.TRUE.equals(req.showTransferContent()));

        String instruction = normalizeText(req.paymentInstruction(), 500);
        String note = normalizeText(req.paymentNote(), 500);

        entity.setAllowedPaymentMethods(methods);
        entity.setShowQr(showQr);
        entity.setShowBankInformation(showBankInfo);
        entity.setShowTransferContent(showTransferContent);
        entity.setPaymentInstruction(instruction);
        entity.setPaymentNote(note);
        entity.setUpdatedAt(now);
        if (entity.getCreatedAt() == null) entity.setCreatedAt(now);

        entity = settings.saveAndFlush(entity);

        audit.record(landlordId, landlordId, "INVOICE_PAYMENT_SETTINGS_UPDATED", "INVOICE_PAYMENT_SETTINGS",
                String.valueOf(entity.getId()),
                String.format("Cập nhật hiển thị hóa đơn: methods=%s, showQr=%s, showBank=%s, showContent=%s",
                        methods, showQr, showBankInfo, showTransferContent));

        return toView(entity);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «Instant.now», «settings.findByLandlordId», «defaultEntity», «created.setCreatedAt».
     * Trả về «SettingsView» với các giá trị trực tiếp như «created».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostInvoicePaymentSettingsController.reset».
     * H08178 · invoice_payment_settings.
     */
    @Transactional
    public SettingsView resetToDefault() {
        Integer landlordId = auth.getCurrentUser().getUserId();
        Instant now = Instant.now();
        InvoicePaymentSetting entity = settings.findByLandlordId(landlordId)
                .orElseGet(() -> {
                    InvoicePaymentSetting created = defaultEntity(landlordId);
                    created.setCreatedAt(now);
                    return created;
                });
        entity.setShowQr(true);
        entity.setShowBankInformation(true);
        entity.setShowTransferContent(true);
        entity.setPaymentInstruction(InvoicePaymentSetting.DEFAULT_INSTRUCTION);
        entity.setPaymentNote(InvoicePaymentSetting.DEFAULT_NOTE);
        entity.setAllowedPaymentMethods(AllowedPaymentMethods.BOTH);
        entity.setUpdatedAt(now);
        if (entity.getCreatedAt() == null) entity.setCreatedAt(now);
        entity = settings.saveAndFlush(entity);

        audit.record(landlordId, landlordId, "INVOICE_PAYMENT_SETTINGS_RESET", "INVOICE_PAYMENT_SETTINGS",
                String.valueOf(entity.getId()), "Khôi phục thiết lập hiển thị hóa đơn về mặc định");

        return toView(entity);
    }

    /*
     * Thao tác chính đi qua «s.setLandlordId», «s.setShowQr», «s.setShowBankInformation», «s.setShowTransferContent», «s.setPaymentInstruction».
     * Đầu vào gồm «landlordId» (Integer).
     * Trả về «InvoicePaymentSetting» với các giá trị trực tiếp như «s».
     * Điểm gọi trong mã gồm «InvoicePaymentSettingsService.getForLandlordId», «InvoicePaymentSettingsService.resolveEntityForLandlord», «InvoicePaymentSettingsService.updateForCurrentLandlord».
     */
    private InvoicePaymentSetting defaultEntity(Integer landlordId) {
        InvoicePaymentSetting s = new InvoicePaymentSetting();
        s.setLandlordId(landlordId);
        s.setShowQr(true);
        s.setShowBankInformation(true);
        s.setShowTransferContent(true);
        s.setPaymentInstruction(InvoicePaymentSetting.DEFAULT_INSTRUCTION);
        s.setPaymentNote(InvoicePaymentSetting.DEFAULT_NOTE);
        s.setAllowedPaymentMethods(AllowedPaymentMethods.BOTH);
        return s;
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.trim», «clean.length».
     * Đầu vào gồm «raw» (String), «max» (int).
     * Trả về «String» với các giá trị trực tiếp như «null», «clean».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm», «(clean.length() > max) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «InvoicePaymentSettingsService.updateForCurrentLandlord».
     */
    private String normalizeText(String raw, int max) {
        if (raw == null || raw.isBlank()) return null;
        String clean = raw.trim();
        if (clean.length() > max) {
            throw new BadRequestException("Nội dung không được vượt quá " + max + " ký tự.");
        }
        return clean;
    }

    /*
     * Thao tác chính đi qua «s.isShowQr», «s.isShowBankInformation», «s.isShowTransferContent», «s.getPaymentInstruction», «s.getPaymentNote».
     * Đầu vào gồm «s» (InvoicePaymentSetting).
     * Trả về «SettingsView».
     * Điểm gọi trong mã gồm «InvoicePaymentSettingsService.getForLandlordId», «InvoicePaymentSettingsService.updateForCurrentLandlord», «InvoicePaymentSettingsService.resetToDefault».
     */
    private SettingsView toView(InvoicePaymentSetting s) {
        return new SettingsView(
                s.isShowQr(),
                s.isShowBankInformation(),
                s.isShowTransferContent(),
                s.getPaymentInstruction(),
                s.getPaymentNote(),
                s.getAllowedPaymentMethods(),
                s.effectiveShowQr(),
                s.effectiveShowBankInformation(),
                s.effectiveShowTransferContent(),
                s.getUpdatedAt()
        );
    }
}
