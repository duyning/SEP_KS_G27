/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Service xử lý Webhook SePay chuyên biệt cho thanh toán Quảng cáo (POST /api/webhooks/sepay/advertisements).
 * Tách biệt hoàn toàn với luồng tiền cọc phòng, hóa đơn và gói chủ trọ.
 * Quy trình bảo mật & đối soát 8 bước:
 *   1. Xác thực Webhook Secret bằng so sánh thời gian hằng số (MessageDigest.isEqual).
 *   2. Kiểm tra chiều giao dịch tiền vào (transferType == "in").
 *   3. Kiểm tra tài khoản nhận phải khớp tài khoản ngân hàng nhận tiền quảng cáo của NestHub.
 *   4. Trích xuất mã đơn quảng cáo theo prefix ADS (ví dụ ADS261222XXXX).
 *   5. Kiểm tra idempotency theo sepayTransactionId và trạng thái đơn đã PAID (không bao giờ kích hoạt 2 lần).
 *   6. Đối chiếu chính xác số tiền nhận (receivedAmount vs expectedAmount):
 *      - Đủ tiền: kích hoạt chiến dịch (INITIAL) hoặc cộng thêm thời hạn (RENEWAL).
 *      - Thiếu tiền: đánh dấu PARTIALLY_PAID, không kích hoạt, ghi log & thông báo.
 *      - Thừa tiền: đánh dấu OVERPAID, không tự động kích hoạt, ghi log để Admin xử lý.
 *   7. Ghi nhận chi tiêu vào advertisement_daily_stats & advertisement_audit_logs.
 *   8. Gửi thông báo thanh toán thành công & kích hoạt chiến dịch qua NoticeService.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hlrcs.configuration.AdvertisementDataInitializer;
import org.hlrcs.dto.advertisement.AdvertisementDtos.WebhookProcessResult;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvertisementPaymentWebhookService {

    private static final Pattern ADS_ORDER_CODE_PATTERN = Pattern.compile("\\b(ADS[A-Z0-9]{6,24})\\b");

    private final AdvertisementOrderRepository orders;
    private final AdvertisementCampaignRepository campaigns;
    private final AdvertisementDailyStatRepository dailyStats;
    private final AdvertisementAuditLogRepository auditLogs;
    private final AdvertisementPlatformSettingRepository platformSettings;
    private final NoticeService notices;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private RealtimeOutbox realtime;

    @Value("${app.ads.sepay.webhook-secret:}")
    private String envWebhookSecret;

    @Value("${app.ads.sepay.account-number:}")
    private String envAccountNumber;

    /**
     * Tiếp nhận và xử lý payload Webhook từ SePay cho các giao dịch chuyển khoản quảng cáo.
     */
    @Transactional
    public WebhookProcessResult handleSepayWebhook(String authorizationHeader, String customSecretHeader, JsonNode payload) {
        AdvertisementPlatformSetting setting = platformSettings.findById(1).orElse(null);

        // Bước 1: Xác thực nguồn gửi Webhook SePay (Authorization: Apikey <secret> hoặc X-Webhook-Secret)
        verifyWebhookSecret(setting, authorizationHeader, customSecretHeader);

        if (payload == null || payload.isNull()) {
            return new WebhookProcessResult(true, "IGNORED_EMPTY", null, "Payload rỗng.");
        }

        // Bước 2: Chỉ xử lý giao dịch tiền vào (transferType = "in")
        String transferType = textOf(payload, "transferType");
        if (!transferType.isBlank() && !"in".equalsIgnoreCase(transferType)) {
            return new WebhookProcessResult(true, "IGNORED_OUTBOUND", null, "Bỏ qua giao dịch tiền ra.");
        }

        String sepayTxId = firstNonBlank(textOf(payload, "id"), textOf(payload, "transactionId"));
        String referenceCode = textOf(payload, "referenceCode");
        String receivedAccount = normalizeAccount(firstNonBlank(
                textOf(payload, "accountNumber"),
                textOf(payload, "subAccount")
        ));
        BigDecimal transferAmount = amountOf(payload);
        String content = firstNonBlank(
                textOf(payload, "code"),
                textOf(payload, "content"),
                textOf(payload, "description")
        );
        String rawPayload = truncate(payload.toString(), 4000);

        // Bước 3: Kiểm tra tài khoản nhận phải khớp tài khoản nhận tiền quảng cáo của NestHub
        String configuredAccount = normalizeAccount(
                setting != null && setting.getAccountNumber() != null && !setting.getAccountNumber().isBlank()
                        ? setting.getAccountNumber()
                        : envAccountNumber
        );
        if (!configuredAccount.isBlank() && !receivedAccount.isBlank() && !configuredAccount.equals(receivedAccount)) {
            logAudit(null, null, "WEBHOOK", sepayTxId.isBlank() ? "UNKNOWN" : sepayTxId,
                    "WEBHOOK_ACCOUNT_MISMATCH", null, "SYSTEM", null, null,
                    "Sai tài khoản nhận quảng cáo. Nhận về đuôi: " + maskAccount(receivedAccount));
            return new WebhookProcessResult(true, "ACCOUNT_MISMATCH", null, "Tài khoản nhận không khớp cấu hình NestHub.");
        }

        // Bước 4: Kiểm tra idempotency theo mã giao dịch SePay (chống xử lý trùng lặp)
        if (!sepayTxId.isBlank() && orders.findBySepayTransactionId(sepayTxId).isPresent()) {
            AdvertisementOrder existing = orders.findBySepayTransactionId(sepayTxId).get();
            return new WebhookProcessResult(true, "DUPLICATE_TRANSACTION", existing.getOrderCode(),
                    "Giao dịch SePay đã được ghi nhận trước đó.");
        }

        // Bước 5: Trích xuất mã đơn quảng cáo có prefix ADS từ nội dung chuyển khoản
        String orderCode = extractAdsOrderCode(content);
        if (orderCode == null) {
            logAudit(null, null, "WEBHOOK", sepayTxId.isBlank() ? "UNMATCHED" : sepayTxId,
                    "WEBHOOK_UNMATCHED_CODE", null, "SYSTEM", null, null,
                    "Không tìm thấy mã đơn ADS trong nội dung giao dịch. Số tiền: " + transferAmount);
            return new WebhookProcessResult(true, "UNMATCHED_ORDER", null, "Không xác định được mã đơn quảng cáo.");
        }

        Optional<AdvertisementOrder> orderOpt = orders.findByOrderCode(orderCode);
        if (orderOpt.isEmpty()) {
            logAudit(null, null, "WEBHOOK", orderCode,
                    "WEBHOOK_ORDER_NOT_FOUND", null, "SYSTEM", null, null,
                    "Không tìm thấy đơn quảng cáo khớp mã " + orderCode + ". Số tiền: " + transferAmount);
            return new WebhookProcessResult(true, "ORDER_NOT_FOUND", orderCode, "Không tìm thấy đơn hàng tương ứng.");
        }

        if (!"SEPAY_VIETQR".equals(orderOpt.get().getPaymentMethod())) {
            return new WebhookProcessResult(true, "OTHER_PROVIDER", orderCode, "Đơn thuộc kênh thanh toán khác.");
        }
        AdvertisementOrder order = orders.lockForPayment(orderOpt.get().getOrderId()).orElseThrow();
        if (order.getPaymentStatus() == AdPaymentStatus.PENDING) {
            if (!sepayTxId.isBlank()) order.setSepayTransactionId(sepayTxId);
            if (!referenceCode.isBlank()) order.setSepayReferenceCode(referenceCode);
            order.setWebhookRawPayload(rawPayload);
        }
        return settle(order, transferAmount, "SePay");
    }

    // Caller holds the order and campaign lock and has verified the provider's payment.
    WebhookProcessResult settle(AdvertisementOrder order, BigDecimal transferAmount, String provider) {
        AdvertisementCampaign campaign = order.getCampaign();

        // Idempotency theo trạng thái đơn đã thanh toán
        if (order.getPaymentStatus() == AdPaymentStatus.PAID) {
            return new WebhookProcessResult(true, "ALREADY_PAID", order.getOrderCode(),
                    "Đơn hàng đã được thanh toán và kích hoạt trước đó.");
        }

        // Không kích hoạt đơn đã hết hạn / đã hủy / chiến dịch bị từ chối hoặc đình chỉ
        if (order.getPaymentStatus() != AdPaymentStatus.PENDING
                || campaign.getStatus() == AdCampaignStatus.CANCELLED
                || campaign.getStatus() == AdCampaignStatus.REJECTED
                || campaign.getStatus() == AdCampaignStatus.SUSPENDED) {
            if (order.getPaymentStatus() != AdPaymentStatus.PENDING && order.getPaymentStatus() != AdPaymentStatus.EXPIRED) {
                return new WebhookProcessResult(true, "ALREADY_PROCESSED", order.getOrderCode(), "Đơn đã được xử lý.");
            }
            order.setReceivedAmount(transferAmount);
            order.setPaymentStatus(AdPaymentStatus.REFUND_REQUESTED);
            order.setMismatchNote("Nhận chuyển khoản khi đơn/chiến dịch không còn hợp lệ để tự động kích hoạt.");
            orders.save(order);
            logAudit(campaign.getCampaignId(), order.getOrderId(), "ORDER", order.getOrderCode(),
                    "WEBHOOK_INVALID_ORDER_STATE", null, "SYSTEM",
                    order.getPaymentStatus().name(), order.getPaymentStatus().name(),
                    order.getMismatchNote());
            emitOrderRealtime(campaign, order);
            return new WebhookProcessResult(true, "INVALID_ORDER_STATE", order.getOrderCode(), order.getMismatchNote());
        }

        order.setReceivedAmount(transferAmount);

        // Bước 6: Đối chiếu chính xác số tiền nhận so với số tiền backend yêu cầu
        int cmp = transferAmount.compareTo(order.getExpectedAmount());
        if (cmp < 0) {
            String prevPayStatus = order.getPaymentStatus().name();
            order.setPaymentStatus(AdPaymentStatus.PARTIALLY_PAID);
            order.setMismatchNote("Thiếu tiền thanh toán: nhận " + transferAmount + "đ / yêu cầu " + order.getExpectedAmount() + "đ.");
            orders.save(order);
            campaign.setPaymentStatus(AdPaymentStatus.PARTIALLY_PAID);
            campaigns.save(campaign);

            logAudit(campaign.getCampaignId(), order.getOrderId(), "ORDER", order.getOrderCode(),
                    "WEBHOOK_UNDERPAID", null, "SYSTEM", prevPayStatus, AdPaymentStatus.PARTIALLY_PAID.name(),
                    order.getMismatchNote());
            notifyUser(campaign, "AD_PAYMENT_MISMATCH",
                    "Giao dịch quảng cáo chưa đủ số tiền",
                    "Đơn " + order.getOrderCode() + " nhận được " + formatVnd(transferAmount)
                            + " nhưng cần " + formatVnd(order.getExpectedAmount())
                            + ". Chiến dịch chưa được kích hoạt; vui lòng liên hệ hỗ trợ để đối soát.");
            emitOrderRealtime(campaign, order);
            return new WebhookProcessResult(true, "UNDERPAID", order.getOrderCode(), order.getMismatchNote());
        }

        if (cmp > 0) {
            String prevPayStatus = order.getPaymentStatus().name();
            order.setPaymentStatus(AdPaymentStatus.OVERPAID);
            order.setMismatchNote("Thừa tiền thanh toán: nhận " + transferAmount + "đ / yêu cầu " + order.getExpectedAmount() + "đ. Chờ Admin đối soát.");
            orders.save(order);
            campaign.setPaymentStatus(AdPaymentStatus.OVERPAID);
            campaigns.save(campaign);

            logAudit(campaign.getCampaignId(), order.getOrderId(), "ORDER", order.getOrderCode(),
                    "WEBHOOK_OVERPAID", null, "SYSTEM", prevPayStatus, AdPaymentStatus.OVERPAID.name(),
                    order.getMismatchNote());
            notifyUser(campaign, "AD_PAYMENT_MISMATCH",
                    "Giao dịch quảng cáo vượt số tiền đơn hàng",
                    "Đơn " + order.getOrderCode() + " nhận được " + formatVnd(transferAmount)
                            + " (giá gói " + formatVnd(order.getExpectedAmount())
                            + "). Hệ thống đã ghi nhận để quản trị viên đối soát trước khi kích hoạt.");
            emitOrderRealtime(campaign, order);
            return new WebhookProcessResult(true, "OVERPAID", order.getOrderCode(), order.getMismatchNote());
        }

        // Bước 7: Thanh toán khớp chính xác -> xác nhận PAID và kích hoạt hoặc gia hạn chiến dịch
        LocalDateTime now = LocalDateTime.now(AdvertisementDeliveryService.VN_ZONE);
        String prevCampaignStatus = campaign.getStatus().name();
        order.setPaymentStatus(AdPaymentStatus.PAID);
        order.setPaidAt(now);
        order.setMismatchNote(null);
        orders.save(order);

        campaign.setPaymentStatus(AdPaymentStatus.PAID);
        campaign.setTotalSpent(campaign.getTotalSpent().add(order.getExpectedAmount()));

        if (order.getOrderType() == AdOrderType.RENEWAL
                && campaign.getStatus() == AdCampaignStatus.ACTIVE
                && campaign.getEndAt() != null
                && campaign.getEndAt().isAfter(now)) {
            // Gia hạn chiến dịch đang chạy: cộng thêm số ngày vào thời điểm kết thúc hiện tại
            campaign.setEndAt(campaign.getEndAt().plusDays(order.getDurationDaysSnapshot()));
            campaign.setExpiringSoonNotified(false);
            campaign.setExpiredNotified(false);
        } else {
            // Kích hoạt mới hoặc gia hạn từ trạng thái hết hạn: bắt đầu tính thời gian từ thời điểm kích hoạt
            campaign.setStatus(AdCampaignStatus.ACTIVE);
            campaign.setStartAt(now);
            campaign.setEndAt(now.plusDays(order.getDurationDaysSnapshot()));
            campaign.setExpiringSoonNotified(false);
            campaign.setExpiredNotified(false);
        }
        campaigns.save(campaign);

        // Cập nhật doanh thu / chi tiêu theo ngày vào advertisement_daily_stats
        LocalDate today = now.toLocalDate();
        AdvertisementDailyStat stat = dailyStats
                .findByCampaignIdAndStatDate(campaign.getCampaignId(), today)
                .orElseGet(() -> AdvertisementDailyStat.builder()
                        .campaignId(campaign.getCampaignId())
                        .statDate(today)
                        .build());
        stat.setSpendAmount(stat.getSpendAmount().add(order.getExpectedAmount()));
        dailyStats.save(stat);

        String action = order.getOrderType() == AdOrderType.RENEWAL
                ? "WEBHOOK_RENEWAL_ACTIVATED"
                : "WEBHOOK_PAYMENT_ACTIVATED";
        logAudit(campaign.getCampaignId(), order.getOrderId(), "CAMPAIGN", String.valueOf(campaign.getCampaignId()),
                action, null, "SYSTEM", prevCampaignStatus, campaign.getStatus().name(),
                "Xác nhận thanh toán " + provider + " đơn " + order.getOrderCode() + " (" + formatVnd(order.getExpectedAmount())
                        + "). Hiệu lực đến " + campaign.getEndAt());

        // Bước 8: Gửi thông báo thanh toán thành công & bắt đầu hoạt động
        notifyUser(campaign, "AD_PAYMENT_SUCCESS",
                "Thanh toán quảng cáo thành công",
                "Đơn " + order.getOrderCode() + " (" + formatVnd(order.getExpectedAmount()) + ") cho \""
                        + campaign.getTargetTitleSnapshot() + "\" đã được " + provider + " xác nhận.");
        notifyUser(campaign, "AD_ACTIVATED",
                order.getOrderType() == AdOrderType.RENEWAL
                        ? "Gia hạn quảng cáo thành công"
                        : "Chiến dịch quảng cáo đã bắt đầu hoạt động",
                "\"" + campaign.getTargetTitleSnapshot() + "\" đang được hiển thị ưu tiên với nhãn Được tài trợ đến "
                        + campaign.getEndAt().toLocalDate() + ".");

        // Bước 9: Đẩy sự kiện realtime để modal thanh toán phía người dùng tự động cập nhật ngay lập tức
        emitOrderRealtime(campaign, order);

        return new WebhookProcessResult(true, "ACTIVATED", order.getOrderCode(), "Thanh toán xác nhận và đã kích hoạt quảng cáo.");
    }

    /** Đẩy sự kiện cập nhật trạng thái đơn quảng cáo tới đúng người sở hữu và đồng bộ công khai Dịch vụ / Cộng đồng khi PAID. */
    private void emitOrderRealtime(AdvertisementCampaign campaign, AdvertisementOrder order) {
        if (realtime == null || campaign == null || campaign.getOwner() == null || order == null) return;
        realtime.record("advertisement.order.updated", order.getOrderCode(),
                java.util.List.of("user:" + campaign.getOwner().getUserId()));
        if (order.getPaymentStatus() == AdPaymentStatus.PAID && campaign.getTargetId() != null) {
            if (campaign.getTargetType() == AdTargetType.PROPERTY) {
                realtime.record("property.ad.updated", campaign.getTargetId(), java.util.List.of("public"));
            } else if (campaign.getTargetType() == AdTargetType.SERVICE_POST) {
                realtime.record("service.listing.updated", campaign.getTargetId(), java.util.List.of("public"));
            } else if (campaign.getTargetType() == AdTargetType.COMMUNITY_POST) {
                realtime.record("community.post.updated", campaign.getTargetId(), java.util.List.of("public"));
            }
        }
    }

    /**
     * Xác thực bí mật Webhook SePay bằng constant-time digest comparison để ngăn webhook giả mạo.
     */
    private void verifyWebhookSecret(AdvertisementPlatformSetting setting, String authorizationHeader, String customSecretHeader) {
        String expectedHash = setting != null && setting.getWebhookSecretHash() != null && !setting.getWebhookSecretHash().isBlank()
                ? setting.getWebhookSecretHash()
                : (envWebhookSecret != null && !envWebhookSecret.isBlank()
                        ? AdvertisementDataInitializer.sha256Hex(envWebhookSecret.trim())
                        : null);

        if (expectedHash == null) {
            throw new AppException("Hệ thống chưa cấu hình Webhook Secret SePay cho quảng cáo.", HttpStatus.UNAUTHORIZED);
        }

        String provided = extractProvidedSecret(authorizationHeader, customSecretHeader);
        if (provided == null || provided.isBlank()) {
            throw new AppException("Thiếu mã xác thực Webhook SePay.", HttpStatus.UNAUTHORIZED);
        }

        String providedHash = AdvertisementDataInitializer.sha256Hex(provided.trim());
        boolean matched = MessageDigest.isEqual(
                expectedHash.getBytes(StandardCharsets.UTF_8),
                providedHash.getBytes(StandardCharsets.UTF_8)
        );
        if (!matched) {
            log.warn("Từ chối Webhook SePay quảng cáo do sai mã xác thực.");
            throw new AppException("Mã xác thực Webhook SePay không hợp lệ.", HttpStatus.UNAUTHORIZED);
        }
    }

    private static String extractProvidedSecret(String authorizationHeader, String customSecretHeader) {
        if (customSecretHeader != null && !customSecretHeader.isBlank()) {
            return customSecretHeader.trim();
        }
        if (authorizationHeader == null || authorizationHeader.isBlank()) return null;
        String trimmed = authorizationHeader.trim();
        if (trimmed.regionMatches(true, 0, "Apikey ", 0, 7)) {
            return trimmed.substring(7).trim();
        }
        if (trimmed.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return trimmed.substring(7).trim();
        }
        return trimmed;
    }

    public static String extractAdsOrderCode(String content) {
        if (content == null || content.isBlank()) return null;
        String normalized = content.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9\\s]", " ");
        Matcher matcher = ADS_ORDER_CODE_PATTERN.matcher(normalized);
        return matcher.find() ? matcher.group(1) : null;
    }

    private void notifyUser(AdvertisementCampaign campaign, String kind, String title, String content) {
        String targetRoute = campaign.getTargetType() == AdTargetType.PROPERTY
                ? "/host/advertisements?campaignId=" + campaign.getCampaignId()
                : "/my-advertisements?campaignId=" + campaign.getCampaignId();
        notices.send(
                campaign.getOwner(),
                "ADVERTISEMENT",
                kind,
                title,
                content,
                campaign.getTargetTitleSnapshot(),
                targetRoute,
                campaign.getTargetId(),
                campaign.getTargetType() == AdTargetType.COMMUNITY_POST ? campaign.getTargetId() : null,
                null
        );
    }

    private void logAudit(Long campaignId, Long orderId, String entityType, String entityId,
                          String action, Integer actorId, String actorRole,
                          String fromStatus, String toStatus, String note) {
        auditLogs.save(AdvertisementAuditLog.builder()
                .campaignId(campaignId)
                .orderId(orderId)
                .entityType(entityType)
                .entityId(entityId)
                .action(action)
                .actorUserId(actorId)
                .actorRole(actorRole)
                .fromStatus(fromStatus)
                .toStatus(toStatus)
                .note(truncate(note, 1000))
                .build());
    }

    private static String textOf(JsonNode node, String field) {
        JsonNode val = node.path(field);
        return val.isMissingNode() || val.isNull() ? "" : val.asString("").trim();
    }

    private static BigDecimal amountOf(JsonNode node) {
        JsonNode val = node.path("transferAmount");
        if (val.isMissingNode() || val.isNull()) val = node.path("amount");
        if (val.isMissingNode() || val.isNull()) return BigDecimal.ZERO;
        try {
            return new BigDecimal(val.asString("0").replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return "";
    }

    private static String normalizeAccount(String acc) {
        return acc == null ? "" : acc.replaceAll("[^0-9A-Za-z]", "").toUpperCase(Locale.ROOT);
    }

    private static String maskAccount(String acc) {
        if (acc == null || acc.length() <= 4) return "****";
        return "****" + acc.substring(acc.length() - 4);
    }

    private static String formatVnd(BigDecimal value) {
        if (value == null) return "0đ";
        var fmt = java.text.NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        fmt.setMaximumFractionDigits(0);
        return fmt.format(value) + "đ";
    }

    private static String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }
}
