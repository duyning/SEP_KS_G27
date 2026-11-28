package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.InvoicePaymentSetting;
import org.hlrcs.entity.InvoicePaymentSetting.AllowedPaymentMethods;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.InvoicePaymentSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class InvoicePaymentSettingsService {

    private final AuthService auth;
    private final InvoicePaymentSettingRepository settings;
    private final PaymentAuditService audit;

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

    public record UpdateRequest(
            Boolean showQr,
            Boolean showBankInformation,
            Boolean showTransferContent,
            String paymentInstruction,
            String paymentNote,
            AllowedPaymentMethods allowedPaymentMethods
    ) {}

    @Transactional(readOnly = true)
    public SettingsView getForCurrentLandlord() {
        return getForLandlordId(auth.getCurrentUser().getUserId());
    }

    @Transactional(readOnly = true)
    public SettingsView getForLandlordId(Integer landlordId) {
        InvoicePaymentSetting entity = settings.findByLandlordId(landlordId)
                .orElseGet(() -> defaultEntity(landlordId));
        return toView(entity);
    }

    @Transactional(readOnly = true)
    public InvoicePaymentSetting resolveEntityForLandlord(Integer landlordId) {
        return settings.findByLandlordId(landlordId)
                .orElseGet(() -> defaultEntity(landlordId));
    }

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

    private String normalizeText(String raw, int max) {
        if (raw == null || raw.isBlank()) return null;
        String clean = raw.trim();
        if (clean.length() > max) {
            throw new BadRequestException("Nội dung không được vượt quá " + max + " ký tự.");
        }
        return clean;
    }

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
