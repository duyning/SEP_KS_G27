/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · gói sử dụng · dịch vụ.
 * Phụ thuộc nội bộ gồm «Bank.java», «HostPlan.java», «HostPlanPurchase.java», «Service.java», «User.java», «UserRole.java», «UserStatus.java».
 * Được tham chiếu từ «DevelopmentVerificationAssignmentRunner.java», «DocumentMetadataSchema.java», «PaymentQrSchema.java», «PostStatusSchemaMigration.java», «RegistrationStatusSchema.java», «ReportStatusSchemaMigration.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanPurchaseService», «Checkout», «BankTransfer», «Order», «checkout», «start», «status».
 * HostPlanPurchaseService.java · F01778 · docs/modules/M07.md. Bảng liên quan gồm host_plan_purchases, users, banks. Điểm kích hoạt ngoài HTTP gồm HostPlanPurchaseService.reconcileOpenOrders.
 */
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

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

/* Cung cấp «HostPlanPurchaseService» trong phạm vi chủ trọ · gói sử dụng · dịch vụ. */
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

    /*
     * Khởi tạo «HostPlanPurchaseService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «purchases» (HostPlanPurchaseRepository), «plans» (HostPlanRepository), «banks» (BankRepository), «users» (UserRepository), «auth» (AuthService), «subscriptions» (HostPlanService), «payOs» (PayOsClient), «transactionManager» (PlatformTransactionManager).
     */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Checkout». */
    public record Checkout(boolean enabled) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng. */
    public record BankTransfer(String bankBin, String bankName, String accountNumber, String accountName,
                               String description, String qrPayload) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Order». */
    public record Order(long orderCode, String planName, long amount, int durationDays, Status status,
                        String checkoutUrl, Instant expiresAt, Instant startsAt, Instant endsAt,
                        BankTransfer bankTransfer, boolean transferReceived) {}

    /*
     * Thao tác chính đi qua «payOs.enabled».
     * Trả về «Checkout».
     * Điểm gọi trong mã gồm «HostPlanPurchaseController.checkout».
     */
    public Checkout checkout() {
        return new Checkout(payOs.enabled());
    }

    /*
     * Thao tác chính đi qua «payOs.enabled», «auth.getCurrentUser», «tx.execute», «reserve», «order.getPaymentLinkId».
     * Đầu vào gồm «planId» (long), «revision» (Long).
     * Trả về «Order».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!payOs.enabled()) → dừng bằng ngoại lệ», «(order.getPaymentLinkId() != null || !order.getExpiresAt().isAfter(Instant.now())) → trả về sớm», «(!matches(current, payment.link())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostPlanPurchaseController.start».
     * H08054 · host_plan_purchases.
     */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «canPurchase», «unavailableHost», «purchases.findByOrderCodeAndHostId», «user.getUserId».
     * Đầu vào gồm «orderCode» (long).
     * Trả về «Order».
     * Điểm dừng trong thân hàm gồm «(!canPurchase(user)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostPlanPurchaseController.status», «HostPlanPurchaseService.start».
     * H08055 · host_plan_purchases.
     */
    public Order status(long orderCode) {
        var user = auth.getCurrentUser();
        if (!canPurchase(user)) throw unavailableHost();
        return purchases.findByOrderCodeAndHostId(orderCode, user.getUserId())
                .map(this::view)
                .orElseThrow(() -> new AppException("Không tìm thấy đơn thanh toán.", HttpStatus.NOT_FOUND));
    }

    // The shared webhook controller verifies the signature before routing this order.
    public void reconcileWebhook(long orderCode) {
        // payOS sends a signed sample when the endpoint is registered.
        var order = purchases.findById(orderCode).orElse(null);
        if (order == null || order.getStatus() == Status.PAID) return;
        reconcile(orderCode);
    }

    /*
     * Thao tác chính đi qua «payOs.enabled», «Instant.now», «purchases.findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc», «order.getOrderCode», «Boolean.TRUE.equals».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm dừng trong thân hàm gồm «(!payOs.enabled()) → trả về sớm».
     * Điểm gọi trong mã gồm «HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod».
     * H08057 · host_plan_purchases.
     */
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

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «canPurchase», «unavailableHost», «purchases.findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc», «pending.isPresent».
     * Đầu vào gồm «host» (int), «planId» (long), «revision» (Long).
     * Trả về «HostPlanPurchase».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!canPurchase(owner)) → dừng bằng ngoại lệ», «(pending.isPresent()) → trả về sớm», «(plan.getPrice().signum() <= 0 || plan.getDurationDays() < 1 || plan.getDurationDays() > 3650) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start».
     * H08058 · users, host_plan_purchases.
     */
    private HostPlanPurchase reserve(int host, long planId, Long revision) {
        var owner = users.findForRegistrationUpdate(host).orElseThrow(HostPlanPurchaseService::unavailableHost);
        if (!canPurchase(owner)) throw unavailableHost();
        /* Tìm đơn OPEN của cùng chủ và gói sau khi khóa chủ. Nếu có, trả lại đơn để lần bấm lặp không tạo thêm mã thanh toán. */
        var pending = purchases.findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc(host, planId, Status.OPEN);
        if (pending.isPresent()) return pending.get();

        var plan = plans.findById(planId).filter(HostPlan::isActive).filter(p -> "PAID".equals(p.getType()))
                .orElseThrow(() -> new AppException("Gói này hiện không thể mua.", HttpStatus.NOT_FOUND));
        if (plan.getPrice().signum() <= 0 || plan.getDurationDays() < 1 || plan.getDurationDays() > 3650) {
            throw new AppException("Giá hoặc thời hạn của gói không hợp lệ.", HttpStatus.CONFLICT);
        }
        /* Dừng khi phiên bản gói trên màn hình đã cũ để không thu theo điều kiện khác với lúc chọn. */
        if (!Objects.equals(plan.getRevision(), revision)) {
            throw new AppException("Thông tin gói đã đổi. Vui lòng làm mới danh mục trước khi mua.", HttpStatus.CONFLICT);
        }
        var now = Instant.now();
        var order = new HostPlanPurchase();
        // Keep the number safely representable by both payOS and browser JavaScript.
        /* Sinh mã đơn thanh toán riêng và chụp giá gói lúc đặt. Khi đối soát, so với đơn này kể cả khi bảng giá đã thay đổi. */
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

    /*
     * Thao tác chính đi qua «payOs.lookup», «verified.isPresent», «apply», «verified.get», «tx.executeWithoutResult».
     * Đầu vào gồm «orderCode» (long).
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.webhook», «HostPlanPurchaseService.reconcileOpenOrders».
     * H08059 · host_plan_purchases.
     */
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

    /*
     * Khóa theo mã đơn và so sánh kết quả đã xác minh. Đơn PAID không được ghi lại. Với trạng thái đang xử lý, giữ đơn mở để lần đối soát sau tiếp tục. Thao tác chính đi qua «tx.executeWithoutResult», «purchases.lockByOrderCode», «purchase.getStatus», «purchase.getReceivedAmount», «matches».
     * Đầu vào gồm «orderCode» (long), «verified» (PayOsClient.Link).
     * Điểm dừng trong thân hàm gồm «(purchase.getStatus() == Status.PAID) → trả về sớm», «(!matches(purchase, verified)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start», «HostPlanPurchaseService.reconcile».
     * H08060 · host_plan_purchases.
     */
    private void apply(long orderCode, PayOsClient.Link verified) {
        tx.executeWithoutResult(status -> {
            /* Khóa lại đơn trong giao dịch ghi. Webhook và tác vụ kiểm tra định kỳ có thể đã cùng đọc kết quả trả tiền. */
            var purchase = purchases.lockByOrderCode(orderCode).orElseThrow();
            if (purchase.getStatus() == Status.PAID) return;
            var previousStatus=purchase.getStatus();var previousReceived=purchase.getReceivedAmount();
            /* Chỉ dùng số tiền và trạng thái khi mã đơn, giá và định danh liên kết đã lưu phù hợp với phản hồi. */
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

    /*
     * Thao tác chính đi qua «verified.amountPaid», «purchase.getAmount», «verified.amountRemaining», «purchase.setStatus», «users.findForRegistrationUpdate».
     * Đầu vào gồm «purchase» (HostPlanPurchase), «verified» (PayOsClient.Link).
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.apply».
     * H08061 · users.
     */
    private void recordPayment(HostPlanPurchase purchase, PayOsClient.Link verified) {
        /* Tổng đã trả phải đúng bằng giá và dư nợ phải bằng 0. Chênh lệch chuyển REVIEW, không cấp quyền. */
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
        /* Chỉ sau khi kiểm tra lại chủ mới tạo khoảng hiệu lực của gói. Dùng thời gian trên thuê bao để cập nhật đơn. */
        var access = subscriptions.activatePurchase(purchase, now);
        purchase.setPaidAt(now);
        purchase.setStartsAt(access.getStartsAt());
        purchase.setEndsAt(access.getExpiresAt());
        purchase.setStatus(Status.PAID);
    }

    /*
     * Thao tác chính đi qua «purchase.setStatus», «verified.amountPaid».
     * Đầu vào gồm «purchase» (HostPlanPurchase), «verified» (PayOsClient.Link), «status» · trạng thái (Status).
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.apply».
     */
    private static void closeUnpaid(HostPlanPurchase purchase, PayOsClient.Link verified, Status status) {
        purchase.setStatus(verified.amountPaid() == 0 ? status : Status.REVIEW);
    }

    /*
     * Thao tác chính đi qua «order.getOrderCode», «link.orderCode», «order.getAmount», «link.amount», «order.getPaymentLinkId».
     * Đầu vào gồm «order» (HostPlanPurchase), «link» (PayOsClient.Link).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start», «HostPlanPurchaseService.apply».
     */
    private static boolean matches(HostPlanPurchase order, PayOsClient.Link link) {
        return order.getOrderCode() == link.orderCode() && order.getAmount() == link.amount()
                && (order.getPaymentLinkId() == null || order.getPaymentLinkId().equals(link.id()));
    }

    /*
     * Thao tác chính đi qua «order.getStatus», «order.getPaymentLinkId», «order.getExpiresAt», «Instant.now», «PayOsClient.checkoutUrl».
     * Đầu vào gồm «order» (HostPlanPurchase).
     * Trả về «Order».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start».
     * H08064 · banks.
     */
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

    /*
     * Thao tác chính đi qua «user.getRole», «user.getStatus».
     * Đầu vào gồm «user» (User).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.status», «HostPlanPurchaseService.reserve», «HostPlanPurchaseService.recordPayment».
     */
    private static boolean canPurchase(User user) {
        return user != null && user.getRole() == UserRole.ROOM_HOST && user.getStatus() == UserStatus.ACTIVE;
    }

    /*
     * Xử lý «unavailableHost» trong phạm vi chủ trọ.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.status», «HostPlanPurchaseService.reserve».
     */
    private static AppException unavailableHost() {
        return new AppException("Chỉ chủ trọ đang hoạt động mới có thể mua gói.", HttpStatus.FORBIDDEN);
    }

    /*
     * Xử lý «payOsMismatch» trong phạm vi chủ trọ · gói sử dụng · dịch vụ.
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «HostPlanPurchaseService.start», «HostPlanPurchaseService.apply».
     */
    private static AppException payOsMismatch() {
        return new AppException("Thông tin đơn hàng không khớp với payOS.", HttpStatus.BAD_GATEWAY);
    }
}
