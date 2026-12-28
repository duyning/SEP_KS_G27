/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho hóa đơn · thanh toán · dịch vụ.
 * Phụ thuộc nội bộ gồm «BankAccount.java», «InvoicePaymentSnapshot.java», «RoomBill.java», «Service.java», «InvoicePaymentSnapshotRepository.java», «InvoiceTransferContentService.java», «PaymentAuditService.java».
 * Được tham chiếu từ «BillingTestDataService.java», «RoomBillingService.java», «DynamicVietQrAndEmailRedesignTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentSnapshotService», «findByInvoiceId», «createSnapshotIfAbsent».
 * InvoicePaymentSnapshotService.java · F01788 · docs/modules/M02.md. Bảng liên quan gồm invoice_payment_snapshots.
 */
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

/* Cung cấp «InvoicePaymentSnapshotService» trong phạm vi hóa đơn · thanh toán · dịch vụ. */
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

    /*
     * Thao tác chính đi qua «snapshots.findByInvoiceId».
     * Đầu vào gồm «invoiceId» · hóa đơn (Long).
     * Trả về «Optional<InvoicePaymentSnapshot>».
     * Thực thi trong transaction chỉ đọc.
     * H08182 · invoice_payment_snapshots.
     */
    @Transactional(readOnly = true)
    public Optional<InvoicePaymentSnapshot> findByInvoiceId(Long invoiceId) {
        return snapshots.findByInvoiceId(invoiceId);
    }

    /*
     * Thao tác chính đi qua «snapshots.findByInvoiceId», «bill.getId», «existing.isPresent», «existing.get», «resolved.isValid».
     * Đầu vào gồm «bill» (RoomBill), «resolved» (PaymentAccountResolver.ResolvedAccount), «paymentCode» (String).
     * Trả về «InvoicePaymentSnapshot» với các giá trị trực tiếp như «null», «snapshot».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(existing.isPresent()) → trả về sớm», «(resolved == null || !resolved.isValid()) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingTestDataService.createIssuedRentServiceBill», «BillingTestDataService.createIssuedUtilityBill», «RoomBillingService.issue».
     * H08183 · invoice_payment_snapshots.
     */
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
