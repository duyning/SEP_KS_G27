package org.hlrcs.service;

import org.hlrcs.entity.Bank;
import org.hlrcs.entity.HostPlan;
import org.hlrcs.entity.HostPlanPurchase;
import org.hlrcs.entity.HostPlanPurchase.Status;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.payment.provider.PayOsClient;
import org.hlrcs.repository.BankRepository;
import org.hlrcs.repository.HostPlanPurchaseRepository;
import org.hlrcs.repository.HostPlanRepository;
import org.hlrcs.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

@Service
@lombok.extern.slf4j.Slf4j
public class HostPlanPurchaseService {
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    private static final Duration CHECKOUT_TTL = Duration.ofMinutes(30);
    private static final Duration CHECK_INTERVAL = Duration.ofSeconds(30);
    private static final SecureRandom ORDER_CODES = new SecureRandom();

    private final HostPlanPurchaseRepository purchases;
    private final HostPlanRepository plans;
    private final BankRepository banks;
    private final UserRepository users;
    private final AuthService auth;
    private final HostPlanService subscriptions;
    private final PayOsClient payOs;
    private final TransactionTemplate tx;

    public HostPlanPurchaseService(HostPlanPurchaseRepository purchases, HostPlanRepository plans, BankRepository banks,
                                   UserRepository users, AuthService auth, HostPlanService subscriptions,
                                   PayOsClient payOs, PlatformTransactionManager transactionManager) {
        this.purchases = purchases;
        this.plans = plans;
        this.banks = banks;
        this.users = users;
        this.auth = auth;
        this.subscriptions = subscriptions;
        this.payOs = payOs;
        this.tx = new TransactionTemplate(transactionManager);
    }

    public record Checkout(boolean enabled) {}
    public record BankTransfer(String bankBin, String bankName, String accountNumber, String accountName,
                               String description, String qrPayload) {}

    public record Order(long orderCode, String planName, long amount, int durationDays, Status status,
                        String checkoutUrl, Instant expiresAt, Instant startsAt, Instant endsAt,
                        BankTransfer bankTransfer, boolean transferReceived) {}

    public Checkout checkout() {
        return new Checkout(payOs.enabled());
    }

    public Order start(long planId, Long revision) {
        if (!payOs.enabled()) {
            throw new AppException("Thanh toán payOS chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        int host = auth.getCurrentUser().getUserId();
        var order = tx.execute(status -> reserve(host, planId, revision));
        if (order.getPaymentLinkId() != null || !order.getExpiresAt().isAfter(Instant.now())) return view(order);

        // Keep the order number stable even if payOS created the link but the response was lost.
        PayOsClient.Created payment;
        try {
            payment = payOs.create(order.getOrderCode(), order.getAmount(), order.getExpiresAt());
        } catch (AppException failure) {
            var link = payOs.lookup(order.getOrderCode()).orElseThrow(() -> failure);
            apply(order.getOrderCode(), link);
            return status(order.getOrderCode());
        }
        return tx.execute(status -> {
            var current = purchases.lockByOrderCode(order.getOrderCode()).orElseThrow();
            if (!matches(current, payment.link())) throw payOsMismatch();
            if (current.getStatus() == Status.OPEN) {
                current.setPaymentLinkId(payment.link().id());
                var transfer = payment.bankTransfer();
                if (transfer != null) {
                    current.setBankBin(transfer.bin());
                    current.setBankAccountNumber(transfer.accountNumber());
                    current.setBankAccountName(transfer.accountName());
                    current.setTransferDescription(transfer.description());
                    current.setQrPayload(transfer.qrPayload());
                }
            }
            return view(current);
        });
    }

    public Order status(long orderCode) {
        var user = auth.getCurrentUser();
        if (!canPurchase(user)) throw unavailableHost();
        return purchases.findByOrderCodeAndHostId(orderCode, user.getUserId())
                .map(this::view)
                .orElseThrow(() -> new AppException("Không tìm thấy đơn thanh toán.", HttpStatus.NOT_FOUND));
    }

    public void webhook(JsonNode payload) {
        long orderCode = payOs.verifyWebhook(payload);
        // payOS sends a signed sample when the endpoint is registered.
        var order = purchases.findById(orderCode).orElse(null);
        if (order == null || order.getStatus() == Status.PAID) return;
        reconcile(orderCode);
    }

    @Scheduled(fixedDelayString = "${app.payos.poll-interval-ms:15000}")
    public void reconcileOpenOrders() {
        if (!payOs.enabled()) return;
        var now = Instant.now();
        for (var order : purchases.findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc(Status.OPEN, now)) {
            long orderCode = order.getOrderCode();
            boolean claimed = Boolean.TRUE.equals(tx.execute(status -> purchases.lockByOrderCode(orderCode)
                    .filter(current -> current.getStatus() == Status.OPEN && !current.getNextCheckAt().isAfter(now))
                    .map(current -> {
                        current.setNextCheckAt(now.plus(CHECK_INTERVAL));
                        return true;
                    }).orElse(false)));
            if (claimed) {
                try {
                    reconcile(orderCode);
                } catch (RuntimeException ex) {
                    log.warn("payOS reconciliation retry needed for order {} ({})", orderCode, ex.getClass().getSimpleName());
                }
            }
        }
    }

    private HostPlanPurchase reserve(int host, long planId, Long revision) {
        var owner = users.findForRegistrationUpdate(host).orElseThrow(HostPlanPurchaseService::unavailableHost);
        if (!canPurchase(owner)) throw unavailableHost();
        var pending = purchases.findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc(host, planId, Status.OPEN);
        if (pending.isPresent()) return pending.get();

        var plan = plans.findById(planId).filter(HostPlan::isActive).filter(p -> "PAID".equals(p.getType()))
                .orElseThrow(() -> new AppException("Gói này hiện không thể mua.", HttpStatus.NOT_FOUND));
        if (plan.getPrice().signum() <= 0 || plan.getDurationDays() < 1 || plan.getDurationDays() > 3650) {
            throw new AppException("Giá hoặc thời hạn của gói không hợp lệ.", HttpStatus.CONFLICT);
        }
        if (!Objects.equals(plan.getRevision(), revision)) {
            throw new AppException("Thông tin gói đã đổi. Vui lòng làm mới danh mục trước khi mua.", HttpStatus.CONFLICT);
        }
        var now = Instant.now();
        var order = new HostPlanPurchase();
        // Keep the number safely representable by both payOS and browser JavaScript.
        order.setOrderCode(ORDER_CODES.nextLong(1_000_000_000_000L, 1_000_000_000_000_000L));
        order.setHostId(host);
        order.setPlanId(planId);
        order.setPlanName(plan.getName());
        order.setAmount(plan.getPrice().longValueExact());
        order.setDurationDays(plan.getDurationDays());
        order.setMaxProperties(plan.getMaxProperties());
        order.setMaxRooms(plan.getMaxRooms());
        order.setMaxImages(plan.getMaxImages());
        order.setSheetSync(plan.isSheetSync());
        order.setUtilityBilling(plan.isUtilityBilling());
        order.setEInvoice(plan.isEInvoice());
        order.setRoomDeposit(plan.isRoomDeposit());
        order.setStatus(Status.OPEN);
        order.setCreatedAt(now);
        order.setExpiresAt(now.plus(CHECKOUT_TTL));
        order.setNextCheckAt(now.plus(CHECK_INTERVAL));
        return purchases.saveAndFlush(order);
    }

    private void reconcile(long orderCode) {
        var verified = payOs.lookup(orderCode);
        if (verified.isPresent()) {
            apply(orderCode, verified.get());
            return;
        }
        tx.executeWithoutResult(status -> purchases.lockByOrderCode(orderCode)
                .filter(order -> order.getStatus() == Status.OPEN && order.getPaymentLinkId() == null
                        && !order.getExpiresAt().isAfter(Instant.now()))
                .ifPresent(order -> {order.setStatus(Status.EXPIRED);if(realtime!=null)realtime.record("host.plan.purchase.updated",order.getOrderCode(),java.util.List.of("user:"+order.getHostId()));}));
    }

    private void apply(long orderCode, PayOsClient.Link verified) {
        tx.executeWithoutResult(status -> {
            var purchase = purchases.lockByOrderCode(orderCode).orElseThrow();
            if (purchase.getStatus() == Status.PAID) return;
            var previousStatus=purchase.getStatus();var previousReceived=purchase.getReceivedAmount();
            if (!matches(purchase, verified)) throw payOsMismatch();
            purchase.setPaymentLinkId(verified.id());
            if (verified.amountPaid() > 0 &&
                    (purchase.getReceivedAmount() == null || verified.amountPaid() > purchase.getReceivedAmount())) {
                purchase.setReceivedAmount(verified.amountPaid());
            }

            switch (verified.status()) {
                case "PAID" -> recordPayment(purchase, verified);
                case "CANCELLED" -> closeUnpaid(purchase, verified, Status.CANCELLED);
                case "EXPIRED" -> closeUnpaid(purchase, verified, Status.EXPIRED);
                default -> { /* Pending or processing: leave the order open. */ }
            }
            if(realtime!=null&&(previousStatus!=purchase.getStatus()||!Objects.equals(previousReceived,purchase.getReceivedAmount())))realtime.record("host.plan.purchase.updated",purchase.getOrderCode(),java.util.List.of("user:"+purchase.getHostId()));
        });
    }

    private void recordPayment(HostPlanPurchase purchase, PayOsClient.Link verified) {
        if (verified.amountPaid() != purchase.getAmount() || verified.amountRemaining() != 0) {
            purchase.setStatus(Status.REVIEW);
            return;
        }
        // The same owner lock also serializes Admin grants/revocations and paid renewals.
        var host = users.findForRegistrationUpdate(purchase.getHostId()).orElse(null);
        if (!canPurchase(host)) {
            purchase.setStatus(Status.REVIEW);
            return;
        }

        var now = Instant.now();
        var access = subscriptions.activatePurchase(purchase, now);
        purchase.setPaidAt(now);
        purchase.setStartsAt(access.getStartsAt());
        purchase.setEndsAt(access.getExpiresAt());
        purchase.setStatus(Status.PAID);
    }

    private static void closeUnpaid(HostPlanPurchase purchase, PayOsClient.Link verified, Status status) {
        purchase.setStatus(verified.amountPaid() == 0 ? status : Status.REVIEW);
    }

    private static boolean matches(HostPlanPurchase order, PayOsClient.Link link) {
        return order.getOrderCode() == link.orderCode() && order.getAmount() == link.amount()
                && (order.getPaymentLinkId() == null || order.getPaymentLinkId().equals(link.id()));
    }

    private Order view(HostPlanPurchase order) {
        String checkoutUrl = order.getStatus() == Status.OPEN && order.getPaymentLinkId() != null
                && order.getExpiresAt().isAfter(Instant.now())
                ? PayOsClient.checkoutUrl(order.getPaymentLinkId()) : null;
        BankTransfer transfer = null;
        boolean transferReceived = order.getReceivedAmount() != null;
        if (checkoutUrl != null && !transferReceived && order.getQrPayload() != null) {
            var bankName = banks.findByBin(order.getBankBin()).map(Bank::getShortName).orElse(null);
            transfer = new BankTransfer(order.getBankBin(), bankName, order.getBankAccountNumber(),
                    order.getBankAccountName(), order.getTransferDescription(), order.getQrPayload());
        }
        return new Order(order.getOrderCode(), order.getPlanName(), order.getAmount(), order.getDurationDays(),
                order.getStatus(), checkoutUrl, order.getExpiresAt(), order.getStartsAt(), order.getEndsAt(),
                transfer, transferReceived);
    }

    private static boolean canPurchase(User user) {
        return user != null && user.getRole() == UserRole.ROOM_HOST && user.getStatus() == UserStatus.ACTIVE;
    }

    private static AppException unavailableHost() {
        return new AppException("Chỉ chủ trọ đang hoạt động mới có thể mua gói.", HttpStatus.FORBIDDEN);
    }

    private static AppException payOsMismatch() {
        return new AppException("Thông tin đơn hàng không khớp với payOS.", HttpStatus.BAD_GATEWAY);
    }
}
