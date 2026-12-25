package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hlrcs.entity.AdvertisementOrder;
import org.hlrcs.entity.Bank;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.payment.provider.PayOsClient;
import org.hlrcs.repository.AdvertisementOrderRepository;
import org.hlrcs.repository.BankRepository;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.hlrcs.service.AdvertisementDeliveryService.VN_ZONE;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvertisementPayOsService {
    // HostPlanPurchaseService uses codes below 10^15. Keep retries on the same payOS order.
    private static final long OFFSET = 1_000_000_000_000_000L;
    private final AdvertisementOrderRepository orders;
    private final BankRepository banks;
    private final AuthService auth;
    private final PayOsClient payOs;
    private final AdvertisementPaymentWebhookService payments;
    private final PlatformTransactionManager transactions;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private RealtimeOutbox realtime;

    public static boolean isAdvertisementCode(long code) {
        return code > OFFSET && code < 2 * OFFSET;
    }

    // Create the link only when the buyer opens checkout, after the local order commits.
    public void openOrRefresh(String orderCode) {
        var order = orders.findByOrderCodeAndBuyer_UserId(orderCode, auth.getCurrentUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn quảng cáo."));
        if (!pending(order)) return;
        if (!payOs.enabled()) {
            throw new AppException("Kênh payOS của NestHub chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        if (order.getPayOsLinkId() != null) {
            reconcile(order.getOrderId());
            return;
        }
        if (!order.getExpiresAt().isAfter(LocalDateTime.now(VN_ZONE))) {
            throw new AppException("Đơn quảng cáo đã hết hạn. Vui lòng tạo lại mã QR.", HttpStatus.CONFLICT);
        }
        long code = OFFSET + order.getOrderId();
        PayOsClient.Created created;
        try {
            created = payOs.createAdvertisement(code, order.getExpectedAmount().longValueExact(),
                    order.getExpiresAt().atZone(VN_ZONE).toInstant(),
                    order.getCampaign().getTargetType() == AdTargetType.PROPERTY);
        } catch (AppException failure) {
            // A timeout may have occurred after payOS created the link.
            var link = payOs.lookup(code).orElseThrow(() -> failure);
            apply(order.getOrderId(), link, null, true);
            return;
        }
        apply(order.getOrderId(), created.link(), created.bankTransfer(), false);
    }

    public void reconcileWebhook(long code) {
        if (!isAdvertisementCode(code)) return;
        orders.findById(code - OFFSET).filter(AdvertisementPayOsService::pending)
                .ifPresent(order -> reconcile(order.getOrderId()));
    }

    @Scheduled(fixedDelayString = "${app.payos.poll-interval-ms:15000}")
    public void poll() {
        if (!payOs.enabled()) return;
        for (long id : orders.findLinkedPayOsOrders(AdPaymentStatus.PENDING)) {
            try {
                reconcile(id);
            } catch (RuntimeException e) {
                log.warn("Chưa đối soát được đơn quảng cáo {} ({})", id, e.getClass().getSimpleName());
            }
        }
    }

    private void reconcile(long id) {
        payOs.lookup(OFFSET + id).ifPresent(link -> apply(id, link, null, true));
    }

    private static boolean pending(AdvertisementOrder order) {
        return "PAYOS".equals(order.getPaymentMethod()) && order.getPaymentStatus() == AdPaymentStatus.PENDING;
    }

    private void apply(long id, PayOsClient.Link link, PayOsClient.BankTransfer transfer, boolean verified) {
        new TransactionTemplate(transactions).executeWithoutResult(tx -> {
            var order = orders.lockForPayment(id).orElseThrow();
            if (!pending(order)) return;
            if (link.orderCode() != OFFSET + id || link.amount() != order.getExpectedAmount().longValueExact()
                    || (order.getPayOsLinkId() != null && !order.getPayOsLinkId().equals(link.id()))) {
                throw new AppException("Thông tin đơn quảng cáo không khớp với payOS.", HttpStatus.BAD_GATEWAY);
            }
            order.setPayOsLinkId(link.id());
            if (transfer != null) {
                order.setBankBin(transfer.bin());
                order.setBankCode(banks.findByBin(transfer.bin()).map(Bank::getShortName).orElse(transfer.bin()));
                order.setAccountNumberSnapshot(transfer.accountNumber());
                order.setAccountNameSnapshot(transfer.accountName());
                order.setTransferContent(transfer.description());
                order.setPayOsQrPayload(transfer.qrPayload());
            }
            if (!verified) return;
            if (link.amountPaid() > 0) order.setReceivedAmount(BigDecimal.valueOf(link.amountPaid()));
            boolean closed = "EXPIRED".equals(link.status()) || "CANCELLED".equals(link.status())
                    || ("PENDING".equals(link.status()) && order.getExpiresAt().plusMinutes(1).isBefore(LocalDateTime.now(VN_ZONE)));
            if ("PAID".equals(link.status()) && link.amountRemaining() == 0 && link.amountPaid() == link.amount()) {
                payments.settle(order, BigDecimal.valueOf(link.amountPaid()), "payOS");
            } else if (closed || "PAID".equals(link.status())) {
                if (link.amountPaid() == 0 && closed) {
                    order.setPaymentStatus(AdPaymentStatus.EXPIRED);
                    emitOrderRealtime(order);
                } else if (link.amountPaid() != link.amount()) {
                    payments.settle(order, BigDecimal.valueOf(link.amountPaid()), "payOS");
                } else {
                    order.setPaymentStatus(AdPaymentStatus.REFUND_REQUESTED);
                    order.setMismatchNote("Cần đối soát trạng thái và số dư đơn payOS trước khi xử lý.");
                    emitOrderRealtime(order);
                }
            }
        });
    }

    private void emitOrderRealtime(AdvertisementOrder order) {
        if (realtime == null || order == null || order.getBuyer() == null) return;
        realtime.record("advertisement.order.updated", order.getOrderCode(),
                java.util.List.of("user:" + order.getBuyer().getUserId()));
    }
}
