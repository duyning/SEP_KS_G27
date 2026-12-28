package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hlrcs.dto.advertisement.AdvertisementDtos.*;
import org.hlrcs.entity.Bank;
import org.hlrcs.entity.AdCheckout;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.payment.provider.PayOsClient;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Set;

import static org.hlrcs.service.AdvertisementDeliveryService.VN_ZONE;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvertisementCheckoutService {
    private final AdvertisementService ads;
    private final AdCheckoutRepository checkouts;
    private final AdvertisementCampaignRepository campaigns;
    private final AdvertisementOrderRepository orders;
    private final AdvertisementPaymentWebhookService payments;
    private final AuthService auth;
    private final BankRepository banks;
    private final PayOsClient payOs;
    private final PlatformTransactionManager transactions;

    public OrderPaymentView start(AdCheckoutRequest request) {
        if (!payOs.enabled()) throw new AppException("Kênh payOS chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        var tx = new TransactionTemplate(transactions);

        // Kiểm tra tái sử dụng đơn payOS đang chờ còn hiệu lực có cùng cấu hình (chống tạo trùng đơn)
        OrderPaymentView reusable = tx.execute(status -> {
            AdCheckout candidate = ads.prepareCheckout(request);
            var existingList = checkouts.findReusable(
                    candidate.getBuyer().getUserId(),
                    candidate.getTargetType(),
                    candidate.getTargetId(),
                    candidate.getTargetSubId(),
                    candidate.getAdPackage().getPackageId(),
                    candidate.getDurationDays(),
                    candidate.getRenewalId(),
                    candidate.getAmount(),
                    LocalDateTime.now(VN_ZONE).plusSeconds(45)
            );
            if (existingList.isEmpty()) return null;
            AdCheckout existing = existingList.get(0);
            var preview = existing.orderFor(existing.newCampaign());
            preview.setPayOsQrPayload(existing.getQrPayload());
            return ads.toOrderPaymentView(preview);
        });
        if (reusable != null) {
            return reusable;
        }

        // A closed browser must not lose a transfer already on its way to payOS.
        var pending = tx.execute(status -> checkouts.save(ads.prepareCheckout(request)));
        var created = payOs.createAdvertisement(pending.providerCode(), pending.getAmount().longValueExact(),
                pending.getExpiresAt().atZone(VN_ZONE).toInstant(), pending.getTargetType() == AdTargetType.PROPERTY);
        return tx.execute(status -> {
            var p = checkouts.lockById(pending.getId()).orElseThrow();
            verify(p, created.link());
            p.setLinkId(created.link().id());
            var transfer = created.bankTransfer();
            if (transfer != null) {
                p.setBankBin(transfer.bin());
                p.setBankName(banks.findByBin(transfer.bin()).map(Bank::getShortName).orElse(transfer.bin()));
                p.setAccountNumber(transfer.accountNumber());
                p.setAccountName(transfer.accountName());
                p.setDescription(transfer.description());
                p.setQrPayload(transfer.qrPayload());
            }
            // These objects are only used to render the QR. Neither is persisted.
            var preview = p.orderFor(p.newCampaign());
            if (transfer != null) preview.setPayOsQrPayload(transfer.qrPayload());
            return ads.toOrderPaymentView(preview);
        });
    }

    public AdPaymentStatusView check(String code) {
        if (!code.matches("ADSSVC[1-9][0-9]{0,14}")) throw missing();
        var buyer = auth.getCurrentUser().getUserId();
        long id = Long.parseLong(code.substring(6));
        if (checkouts.existsByIdAndBuyer_UserId(id, buyer)) {
            reconcile(id);
            if (checkouts.existsByIdAndBuyer_UserId(id, buyer)) {
                return new AdPaymentStatusView(AdPaymentStatus.PENDING, null);
            }
        }
        return orders.findByOrderCodeAndBuyer_UserId(code, buyer)
                .map(o -> new AdPaymentStatusView(o.getPaymentStatus(), o.getMismatchNote()))
                .orElse(new AdPaymentStatusView(AdPaymentStatus.EXPIRED, null));
    }

    private static ResourceNotFoundException missing() {
        return new ResourceNotFoundException("Không tìm thấy mã thanh toán quảng cáo.");
    }

    public void webhook(long code) {
        long id = code - AdCheckout.OFFSET;
        if (id > 0 && checkouts.existsById(id)) reconcile(id);
    }

    @Scheduled(fixedDelayString = "${app.payos.poll-interval-ms:15000}")
    public void poll() {
        if (!payOs.enabled()) return;
        for (var id : checkouts.pendingIds()) {
            try {
                reconcile(id);
            } catch (RuntimeException e) {
                log.warn("Chưa đối soát được mã thanh toán quảng cáo {} ({})", id, e.getClass().getSimpleName());
            }
        }
    }

    private static void verify(AdCheckout p, PayOsClient.Link link) {
        if (p.providerCode() != link.orderCode() || p.getAmount().longValueExact() != link.amount()
                || (p.getLinkId() != null && !p.getLinkId().equals(link.id()))) {
            throw new AppException("Thông tin thanh toán quảng cáo không khớp với payOS.", HttpStatus.BAD_GATEWAY);
        }
    }

    private void reconcile(long id) {
        var link = payOs.lookup(AdCheckout.OFFSET + id).orElse(null);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            var p = checkouts.lockById(id).orElse(null);
            if (p == null) return; // Another poll or webhook already settled this reference.
            boolean elapsed = p.getExpiresAt().plusMinutes(1).isBefore(LocalDateTime.now(VN_ZONE));
            if (link == null) {
                if (elapsed && p.getLinkId() == null) checkouts.delete(p);
                return;
            }
            verify(p, link);
            p.setLinkId(link.id());
            boolean paid = "PAID".equals(link.status());
            boolean closed = "CANCELLED".equals(link.status()) || "EXPIRED".equals(link.status())
                    || (elapsed && "PENDING".equals(link.status()));
            if (!paid && !closed) return;
            if (link.amountPaid() > 0) recordTransfer(p, link);
            checkouts.delete(p);
        });
    }

    private void recordTransfer(AdCheckout p, PayOsClient.Link link) {
        boolean eligible = ads.canActivateCheckout(p);
        var campaign = p.getRenewalId() == null ? campaigns.save(p.newCampaign())
                : campaigns.findById(p.getRenewalId()).orElseThrow();
        boolean renewable = p.getRenewalId() == null
                || Set.of(AdCampaignStatus.ACTIVE, AdCampaignStatus.EXPIRED).contains(campaign.getStatus());
        var order = orders.save(p.orderFor(campaign));
        var amount = BigDecimal.valueOf(link.amountPaid());
        if (!eligible || !renewable || !"PAID".equals(link.status())
                || link.amountRemaining() != 0 || link.amountPaid() != link.amount()) {
            order.setReceivedAmount(amount);
            order.setPaymentStatus(AdPaymentStatus.REFUND_REQUESTED);
            order.setMismatchNote("Khoản tiền cần đối soát do trạng thái nội dung, chiến dịch hoặc số tiền không khớp.");
            if (p.getRenewalId() == null) {
                campaign.setStatus(AdCampaignStatus.CANCELLED);
                campaign.setPaymentStatus(AdPaymentStatus.REFUND_REQUESTED);
            }
            return;
        }
        payments.settle(order, amount, "payOS");
        // Settlement already extended the existing end date. The paid tier covers the entire remaining term.
        if (p.getRenewalId() != null && order.getPaymentStatus() == AdPaymentStatus.PAID) {
            p.applyPackageTo(campaign);
        }
    }
}
