/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hóa đơn · thanh toán trong tầng repository.
 * Phụ thuộc nội bộ gồm «InvoicePaymentSnapshot.java».
 * Được tham chiếu từ «BankAccountService.java», «BankDirectoryService.java», «BillingNotificationService.java», «InvoicePaymentService.java», «InvoicePaymentSnapshotService.java», «PaymentCodeGenerator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentSnapshotRepository», «hasOutstandingSepayInvoices», «findByInvoiceId», «findByPaymentCodeIgnoreCase», «existsByPaymentCodeIgnoreCase», «existsByBankAccountId», «existsByBankBin».
 * InvoicePaymentSnapshotRepository.java · F01651 · docs/modules/M02.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.InvoicePaymentSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu hóa đơn · thanh toán qua Spring Data. */
public interface InvoicePaymentSnapshotRepository extends JpaRepository<InvoicePaymentSnapshot, Long> {
    /*
     * Kiểm tra điều kiện «hasOutstandingSepayInvoices» trong phạm vi SePay.
     * Đầu vào gồm «owner» (Integer), «account» (String), «bin» (String), «bank» (String).
     * Trả về «boolean».
     * Truy vấn khai báo riêng ràng buộc «owner», «account», «bin», «bank».
     * Điểm gọi trong mã gồm «SepayBillingAccountBridge.synchronizeAll», «SepayLinkService.select», «SepayLinkService.allAccountCredentials».
     */
    @Query("select count(b)>0 from InvoicePaymentSnapshot s, RoomBill b where s.invoiceId=b.id and s.landlordId=:owner " +
        "and s.accountNumber=:account and (s.bankBin=:bin or lower(s.bankCode)=lower(:bank) or :bin is null) and b.issuedAt is not null and b.cancelledAt is null and b.paidAmount<b.totalAmount")
    boolean hasOutstandingSepayInvoices(Integer owner, String account, String bin, String bank);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByInvoiceId».
     * Đầu vào gồm «invoiceId» · hóa đơn (Long).
     * Trả về «Optional<InvoicePaymentSnapshot>».
     * Điểm gọi trong mã gồm «BillingNotificationService.dispatchBillInternal», «BillingNotificationService.buildQrView», «InvoicePaymentService.getInvoicePaymentQr».
     */
    Optional<InvoicePaymentSnapshot> findByInvoiceId(Long invoiceId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPaymentCodeIgnoreCase».
     * Đầu vào gồm «paymentCode» (String).
     * Trả về «Optional<InvoicePaymentSnapshot>».
     */
    Optional<InvoicePaymentSnapshot> findByPaymentCodeIgnoreCase(String paymentCode);
    /*
     * Xử lý «existsByPaymentCodeIgnoreCase» trong phạm vi thanh toán.
     * Đầu vào gồm «paymentCode» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PaymentCodeGenerator.generateUniqueCode».
     */
    boolean existsByPaymentCodeIgnoreCase(String paymentCode);
    /*
     * Xử lý «existsByBankAccountId» trong phạm vi ngân hàng · tài khoản.
     * Đầu vào gồm «bankAccountId» (Long).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BankAccountService.getMyAccountDetail», «BankAccountService.updateAccount».
     */
    boolean existsByBankAccountId(Long bankAccountId);
    /*
     * Xử lý «existsByBankBin» trong phạm vi ngân hàng.
     * Đầu vào gồm «bankBin» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «BankDirectoryService.upsertBanks».
     */
    boolean existsByBankBin(String bankBin);
    /*
     * Xử lý «existsByQrImageId» trong phạm vi mã QR.
     * Đầu vào gồm «qrImageId» (String).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.deleteIfUnreferenced».
     */
    boolean existsByQrImageId(String qrImageId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByQrImageId».
     * Đầu vào gồm «qrImageId» (String).
     * Trả về «List<InvoicePaymentSnapshot>».
     * Điểm gọi trong mã gồm «PaymentQrAssetService.isTenantAuthorizedForAsset».
     */
    List<InvoicePaymentSnapshot> findByQrImageId(String qrImageId);

    /*
     * Xử lý «countUnpaidInvoicesByBankAccountId» trong phạm vi ngân hàng · tài khoản.
     * Đầu vào gồm «accountId» (Long @Param(…)).
     * Trả về «long».
     * Truy vấn khai báo riêng ràng buộc «accountId».
     * Điểm gọi trong mã gồm «BankAccountService.listMyAccounts», «BankAccountService.getMyAccountDetail», «BankAccountService.updateAccount».
     */
    @Query("select count(s) from InvoicePaymentSnapshot s, RoomBill b "
            + "where s.invoiceId = b.id and s.bankAccountId = :accountId "
            + "and b.issuedAt is not null and b.paidAmount < b.totalAmount")
    long countUnpaidInvoicesByBankAccountId(@Param("accountId") Long accountId);

    /*
     * Tra cứu qua Spring Data theo điều kiện của «findUnpaidInvoiceIdsByBankAccountId».
     * Đầu vào gồm «accountId» (Long @Param(…)).
     * Trả về «List<Long>».
     * Truy vấn khai báo riêng ràng buộc «accountId».
     */
    @Query("select s.invoiceId from InvoicePaymentSnapshot s, RoomBill b "
            + "where s.invoiceId = b.id and s.bankAccountId = :accountId "
            + "and b.issuedAt is not null and b.paidAmount < b.totalAmount")
    List<Long> findUnpaidInvoiceIdsByBankAccountId(@Param("accountId") Long accountId);
}
