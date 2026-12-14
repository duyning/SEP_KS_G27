package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.BankAccount;
import org.hlrcs.entity.BankAccount.SetupMethod;
import org.hlrcs.entity.InvoicePaymentSnapshot;
import org.hlrcs.entity.RoomBill;
import org.hlrcs.repository.InvoicePaymentSnapshotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

/**
 * Manages immutable invoice payment snapshots created at issuance.
 * Supports both MANUAL_ACCOUNT and UPLOADED_QR snapshots.
 */
@Service
@RequiredArgsConstructor
public class InvoicePaymentSnapshotService {

    private final InvoicePaymentSnapshotRepository snapshots;
    private final InvoiceTransferContentService transferContentService;
    private final PaymentAuditService audit;

    @Transactional(readOnly = true)
    public Optional<InvoicePaymentSnapshot> findByInvoiceId(Long invoiceId) {
        return snapshots.findByInvoiceId(invoiceId);
    }

    @Transactional
    public InvoicePaymentSnapshot createSnapshotIfAbsent(RoomBill bill,
                                                         PaymentAccountResolver.ResolvedAccount resolved,
                                                         String paymentCode) {
        Optional<InvoicePaymentSnapshot> existing = snapshots.findByInvoiceId(bill.getId());
        if (existing.isPresent()) {
            return existing.get();
        }
        if (resolved == null || !resolved.isValid()) {
            return null;
        }
        SetupMethod method = resolved.setupMethod() != null ? resolved.setupMethod() : SetupMethod.MANUAL_ACCOUNT;
        var transferMeta = transferContentService.generateForBill(bill);

        InvoicePaymentSnapshot snapshot = new InvoicePaymentSnapshot();
        snapshot.setInvoiceId(bill.getId());
        snapshot.setLandlordId(bill.getOwnerId());
        snapshot.setBankAccountId(resolved.bankAccountId());
        snapshot.setSetupMethod(method);
        snapshot.setBankBin(resolved.bankBin());
        snapshot.setBankCode(resolved.bankCode());
        snapshot.setBankName(resolved.bankName());
        snapshot.setBankShortName(resolved.bankShortName());
        snapshot.setBankLogoUrl(resolved.bankLogoUrl());
        snapshot.setAccountNumber(resolved.accountNumber());
        snapshot.setAccountHolder(resolved.accountHolder());
        snapshot.setQrImageId(resolved.qrImageId());
        snapshot.setQrImageUrl(resolved.qrImageUrl());
        snapshot.setPaymentCode(paymentCode);
        snapshot.setInvoiceType(bill.effectiveInvoiceType().name());
        snapshot.setRoomIdentifier(bill.getRoomNumber());
        snapshot.setBillingPeriod(transferMeta.billingPeriodLabel());
        snapshot.setTransferContent(transferMeta.vietQrTransferContent());
        snapshot.setTransferContent(transferContentService.paymentMemo(bill, snapshot));
        snapshot.setCurrency("VND");
        snapshot.setOriginalInvoiceAmount(bill.getTotalAmount());
        snapshot.setCreatedAt(Instant.now());
        snapshot = snapshots.saveAndFlush(snapshot);

        String targetDesc = method == SetupMethod.UPLOADED_QR
                ? "Ảnh QR (" + (resolved.qrImageId() != null ? resolved.qrImageId() : "uploaded") + ")"
                : String.format("%s (%s)",
                        resolved.bankShortName() != null ? resolved.bankShortName() : resolved.bankBin(),
                        BankAccount.maskAccountNumber(resolved.accountNumber()));

        audit.record(bill.getOwnerId(), bill.getOwnerId(), "INVOICE_ISSUED_SNAPSHOT", "INVOICE",
                String.valueOf(bill.getId()),
                String.format("Chốt snapshot thanh toán hóa đơn #%d (mã %s, %s) vào %s, tổng %s VND",
                        bill.getId(), paymentCode, method.name(), targetDesc,
                        bill.getTotalAmount().toPlainString()));

        return snapshot;
    }
}
