package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Bank;
import org.hlrcs.entity.BankAccount;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

/**
 * Shares verified SePay Personal bank account metadata with unified landlord BankAccounts,
 * never exposing the personal API token and never overriding existing property assignments.
 */
@Service
@RequiredArgsConstructor
public class SepayBillingAccountBridge {
    private final UserRepository users;
    private final SepayConnectionRepository connections;
    private final BankAccountRepository accounts;
    private final BankRepository banks;
    private final PropertyBillingConfigRepository legacyBillingConfigs;
    private final InvoicePaymentSnapshotRepository invoiceSnapshots;
    private final DepositLogRepository deposits;
    private final PaymentAuditService audit;
    private final org.springframework.context.ApplicationEventPublisher events;

    public record SepayBankAccountMetadata(
            String sepayAccountId,
            String bankBin,
            String bankCode,
            String bankName,
            String accountNumber,
            String accountHolder
    ) {}

    @Transactional
    public void synchronize(int owner) {
        users.findForRegistrationUpdate(owner).orElseThrow();
        var c = connections.findById(owner).orElse(null);
        if (!SepayLinkService.linked(c) || c.getAccountNumber() == null || c.getAccountNumber().length() > 32) {
            return;
        }
        String resolvedBin = resolveBankBin(c.getBankBin(), c.getBankCode());
        if (resolvedBin == null) return;
        String holder = c.getAccountHolder() != null ? c.getAccountHolder().trim() : "";
        if (holder.isBlank()) return;
        upsertSepayBankAccount(owner, new SepayBankAccountMetadata(
                c.getPersonalAccountId(),
                resolvedBin,
                c.getBankCode(),
                c.getBankName(),
                c.getAccountNumber(),
                holder
        ), Instant.now());
    }

    /**
     * Synchronizes all active non-VA bank accounts returned by the landlord's SePay Personal API token.
     * - Attaches sepayAccountId to matching existing BankAccounts without changing nickname/default/assignments.
     * - Creates missing ACTIVE BankAccounts for additional SePay accounts (only setting default if landlord has none).
     * - Clears stale sepayAccountId for accounts removed from SePay only if they have no pending invoices/deposits.
     */
    @Transactional
    public void synchronizeAll(int owner, List<SepayBankAccountMetadata> sepayList) {
        users.findForRegistrationUpdate(owner).orElseThrow();
        if (sepayList == null || sepayList.isEmpty()) {
            synchronize(owner);
            return;
        }
        Instant now = Instant.now();
        Set<String> liveSepayIds = new HashSet<>();
        boolean anyChanged = false;

        for (SepayBankAccountMetadata meta : sepayList) {
            if (meta == null || meta.sepayAccountId() == null || meta.sepayAccountId().isBlank()
                    || meta.accountNumber() == null || meta.accountNumber().length() > 32) {
                continue;
            }
            liveSepayIds.add(meta.sepayAccountId());
            if (upsertSepayBankAccount(owner, meta, now)) {
                anyChanged = true;
            }
        }

        // Clean stale sepayAccountId only when safe (no active waiting deposits and no unpaid SePay invoices)
        List<BankAccount> linkedAccounts = accounts.findByLandlordIdAndSepayAccountIdIsNotNull(owner);
        for (BankAccount acc : linkedAccounts) {
            if (acc.getSepayAccountId() != null && !liveSepayIds.contains(acc.getSepayAccountId())) {
                boolean hasUnpaid = invoiceSnapshots.hasOutstandingSepayInvoices(
                        owner, acc.getAccountNumber(), acc.getBankBin(), acc.getBankCode());
                boolean hasPendingDeposit = acc.getAccountNumber() != null
                        && deposits.existsByOwnerIdAndAccountNumberAndStatusIn(
                                owner, acc.getAccountNumber(), List.of("WAITING_TRANSFER"));
                if (!hasUnpaid && !hasPendingDeposit) {
                    acc.setSepayAccountId(null);
                    acc.setSepayCursor(null);
                    acc.setUpdatedAt(now);
                    accounts.save(acc);
                    anyChanged = true;
                }
            }
        }

        if (anyChanged) {
            accounts.flush();
            events.publishEvent(new ViewingUpdates.Changed(owner, "payment.connection.updated", owner));
        }
    }

    private boolean upsertSepayBankAccount(int owner, SepayBankAccountMetadata meta, Instant now) {
        String resolvedBin = resolveBankBin(meta.bankBin(), meta.bankCode());
        List<BankAccount> owned = accounts.findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc(owner);

        // 1. Match existing by sepayAccountId, or by (bankBin + accountNumber), or by (bankCode + accountNumber)
        BankAccount existing = null;
        for (BankAccount acc : owned) {
            if (acc.isUploadedQr()) continue;
            if (Objects.equals(acc.getSepayAccountId(), meta.sepayAccountId())) {
                existing = acc;
                break;
            }
            if (Objects.equals(acc.getAccountNumber(), meta.accountNumber())) {
                boolean binMatches = resolvedBin != null && resolvedBin.equals(acc.getBankBin());
                boolean codeMatches = meta.bankCode() != null && acc.getBankCode() != null
                        && meta.bankCode().equalsIgnoreCase(acc.getBankCode());
                if (binMatches || codeMatches) {
                    existing = acc;
                    break;
                }
            }
        }

        if (existing != null) {
            boolean modified = false;
            if (!Objects.equals(existing.getSepayAccountId(), meta.sepayAccountId())) {
                existing.setSepayAccountId(meta.sepayAccountId());
                if (existing.getSepayPollFrom() == null) {
                    existing.setSepayPollFrom(now.minusSeconds(300));
                }
                existing.setSepayCursor(null);
                modified = true;
            } else if (existing.getSepayPollFrom() == null) {
                existing.setSepayPollFrom(now.minusSeconds(300));
                modified = true;
            }
            if ((existing.getBankBin() == null || existing.getBankBin().isBlank()) && resolvedBin != null) {
                existing.setBankBin(resolvedBin);
                modified = true;
            }
            if ((existing.getAccountHolder() == null || existing.getAccountHolder().isBlank())
                    && meta.accountHolder() != null && !meta.accountHolder().isBlank()) {
                existing.setAccountHolder(meta.accountHolder().trim().toUpperCase(Locale.ROOT));
                modified = true;
            }
            if (modified) {
                existing.setUpdatedAt(now);
                accounts.saveAndFlush(existing);
            }
            return modified;
        }

        // 2. Create new BankAccount for this SePay account if bankBin + holder are valid
        if (resolvedBin == null) return false;
        String holder = meta.accountHolder() != null ? meta.accountHolder().trim() : "";
        if (holder.isBlank()) holder = "CHU TAI KHOAN SEPAY";
        if (holder.length() > 150) holder = holder.substring(0, 150);

        Bank bank = banks.findByBin(resolvedBin).orElse(null);
        var account = new BankAccount();
        account.setLandlordId(owner);
        account.setSetupMethod(BankAccount.SetupMethod.MANUAL_ACCOUNT);
        account.setBankBin(resolvedBin);
        account.setBankCode(bank != null ? bank.getBankCode() : meta.bankCode());
        account.setBankName(bank != null ? bank.getName() : meta.bankName());
        account.setAccountNumber(meta.accountNumber());
        account.setAccountHolder(holder.toUpperCase(Locale.ROOT));
        account.setNickname("SePay cá nhân");
        account.setStatus(BankAccount.Status.ACTIVE);
        account.setSepayAccountId(meta.sepayAccountId());
        account.setSepayPollFrom(now.minusSeconds(300));
        account.setDefaultAccount(
                accounts.findByLandlordIdAndDefaultAccountTrueAndStatus(owner, BankAccount.Status.ACTIVE).isEmpty()
                        && !legacyBillingConfigs.existsByOwnerIdAndAccountNumberIsNotNull(owner));
        account.syncDefaultGuard();
        account.setCreatedAt(now);
        account.setUpdatedAt(now);
        accounts.saveAndFlush(account);

        audit.record(owner, owner, "SEPAY_ACCOUNT_SHARED", "BANK_ACCOUNT", String.valueOf(account.getId()),
                "Đồng bộ tài khoản SePay " + BankAccount.maskAccountNumber(meta.accountNumber()) + " cho đặt cọc và hóa đơn.");
        return true;
    }

    private String resolveBankBin(String bankBin, String bankCode) {
        if (bankBin != null && bankBin.matches("[0-9]{6}")) {
            return bankBin;
        }
        if (bankCode != null && !bankCode.isBlank()) {
            return banks.findByBankCodeIgnoreCase(bankCode.trim()).map(Bank::getBin).orElse(null);
        }
        return null;
    }
}
