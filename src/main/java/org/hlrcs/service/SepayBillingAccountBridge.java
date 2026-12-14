package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.BankAccount;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;

/** Shares verified recipient metadata with billing, never the personal API token. */
@Service @RequiredArgsConstructor
public class SepayBillingAccountBridge {
    private final UserRepository users;
    private final SepayConnectionRepository connections;
    private final BankAccountRepository accounts;
    private final PropertyBillingConfigRepository legacyBillingConfigs;
    private final PaymentAuditService audit;
    private final org.springframework.context.ApplicationEventPublisher events;

    @Transactional
    public void synchronize(int owner) {
        users.findForRegistrationUpdate(owner).orElseThrow();
        var c=connections.findById(owner).orElse(null);
        if(!SepayLinkService.linked(c) || c.getBankBin()==null || c.getAccountHolder()==null ||
                c.getAccountNumber().length()>32 || c.getAccountHolder().isBlank())return;
        if(accounts.existsByLandlordIdAndBankBinAndAccountNumber(owner,c.getBankBin(),c.getAccountNumber()))return;
        var account=new BankAccount();
        account.setLandlordId(owner);account.setSetupMethod(BankAccount.SetupMethod.MANUAL_ACCOUNT);
        account.setBankBin(c.getBankBin());account.setBankCode(c.getBankCode());account.setBankName(c.getBankName());
        account.setAccountNumber(c.getAccountNumber());account.setAccountHolder(c.getAccountHolder());
        account.setNickname("SePay cá nhân");account.setStatus(BankAccount.Status.ACTIVE);
        account.setDefaultAccount(accounts.findByLandlordIdAndDefaultAccountTrueAndStatus(owner,BankAccount.Status.ACTIVE).isEmpty()
            && !legacyBillingConfigs.existsByOwnerIdAndAccountNumberIsNotNull(owner));
        account.syncDefaultGuard();account.setCreatedAt(Instant.now());account.setUpdatedAt(Instant.now());
        accounts.saveAndFlush(account);
        events.publishEvent(new ViewingUpdates.Changed(owner,"payment.connection.updated",owner));
        audit.record(owner,owner,"SEPAY_ACCOUNT_SHARED","BANK_ACCOUNT",String.valueOf(account.getId()),
            "Dùng chung tài khoản SePay "+BankAccount.maskAccountNumber(c.getAccountNumber())+" cho đặt cọc và hóa đơn.");
    }
}
