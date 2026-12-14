package org.hlrcs.repository;

import org.hlrcs.entity.InvoicePaymentSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InvoicePaymentSnapshotRepository extends JpaRepository<InvoicePaymentSnapshot, Long> {
    @Query("select count(b)>0 from InvoicePaymentSnapshot s, RoomBill b where s.invoiceId=b.id and s.landlordId=:owner " +
        "and s.accountNumber=:account and (s.bankBin=:bin or lower(s.bankCode)=lower(:bank) or :bin is null) and b.issuedAt is not null and b.cancelledAt is null and b.paidAmount<b.totalAmount")
    boolean hasOutstandingSepayInvoices(Integer owner, String account, String bin, String bank);
    Optional<InvoicePaymentSnapshot> findByInvoiceId(Long invoiceId);
    Optional<InvoicePaymentSnapshot> findByPaymentCodeIgnoreCase(String paymentCode);
    boolean existsByPaymentCodeIgnoreCase(String paymentCode);
    boolean existsByBankAccountId(Long bankAccountId);
    boolean existsByBankBin(String bankBin);
    boolean existsByQrImageId(String qrImageId);
    List<InvoicePaymentSnapshot> findByQrImageId(String qrImageId);

    @Query("select count(s) from InvoicePaymentSnapshot s, RoomBill b "
            + "where s.invoiceId = b.id and s.bankAccountId = :accountId "
            + "and b.issuedAt is not null and b.paidAmount < b.totalAmount")
    long countUnpaidInvoicesByBankAccountId(@Param("accountId") Long accountId);

    @Query("select s.invoiceId from InvoicePaymentSnapshot s, RoomBill b "
            + "where s.invoiceId = b.id and s.bankAccountId = :accountId "
            + "and b.issuedAt is not null and b.paidAmount < b.totalAmount")
    List<Long> findUnpaidInvoiceIdsByBankAccountId(@Param("accountId") Long accountId);
}
