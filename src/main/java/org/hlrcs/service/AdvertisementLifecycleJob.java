/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Scheduler quản lý vòng đời chiến dịch & đơn hàng quảng cáo tự động theo chu kỳ (mặc định mỗi 60 giây):
 *   1. Tự động chuyển chiến dịch ACTIVE đã quá endAt sang EXPIRED, ghi AuditLog và gửi thông báo hết hạn (không gửi trùng).
 *   2. Gửi thông báo nhắc sắp hết hạn (< 24 giờ) cho chiến dịch ACTIVE chưa nhận cảnh báo (expiringSoonNotified = false).
 *   3. Đóng các đơn thanh toán quảng cáo PENDING đã quá expiresAt sang EXPIRED.
 * Lưu ý: Truy vấn hiển thị công khai tại AdvertisementDeliveryService vẫn luôn kiểm tra trực tiếp startAt <= now < endAt
 * nên không bao giờ phụ thuộc hoàn toàn vào chu kỳ chạy của Scheduler.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hlrcs.entity.AdvertisementAuditLog;
import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.AdvertisementOrder;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdPaymentStatus;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.repository.AdvertisementAuditLogRepository;
import org.hlrcs.repository.AdvertisementCampaignRepository;
import org.hlrcs.repository.AdvertisementOrderRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AdvertisementLifecycleJob {

    private final AdvertisementCampaignRepository campaigns;
    private final AdvertisementOrderRepository orders;
    private final AdvertisementAuditLogRepository auditLogs;
    private final NoticeService notices;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private RealtimeOutbox realtime;

    @Scheduled(fixedDelayString = "${app.ads.lifecycle-scan-ms:60000}", initialDelay = 45000)
    @Transactional
    public void processLifecycle() {
        LocalDateTime now = LocalDateTime.now(AdvertisementDeliveryService.VN_ZONE);

        // 1. Hết hạn các chiến dịch ACTIVE đã qua endAt
        List<AdvertisementCampaign> dueExpired = campaigns.findByStatusAndEndAtLessThanEqual(AdCampaignStatus.ACTIVE, now);
        for (AdvertisementCampaign campaign : dueExpired) {
            try {
                campaign.setStatus(AdCampaignStatus.EXPIRED);
                boolean shouldNotify = !campaign.isExpiredNotified();
                campaign.setExpiredNotified(true);
                campaigns.save(campaign);

                auditLogs.save(AdvertisementAuditLog.builder()
                        .campaignId(campaign.getCampaignId())
                        .entityType("CAMPAIGN")
                        .entityId(String.valueOf(campaign.getCampaignId()))
                        .action("SCHEDULER_EXPIRED")
                        .actorRole("SYSTEM")
                        .fromStatus(AdCampaignStatus.ACTIVE.name())
                        .toStatus(AdCampaignStatus.EXPIRED.name())
                        .note("Chiến dịch hết thời hạn hiển thị và tự động quay về hiển thị bình thường.")
                        .build());

                if (shouldNotify) {
                    sendNotice(campaign, "AD_EXPIRED",
                            "Chiến dịch quảng cáo đã hết hạn",
                            "Quảng cáo cho \"" + campaign.getTargetTitleSnapshot()
                                    + "\" đã kết thúc và trở về hiển thị thông thường. Bạn có thể gia hạn bất kỳ lúc nào.");
                }
                // Tự động đồng bộ gỡ huy hiệu quảng cáo trên giao diện công khai ngay khi chiến dịch hết hạn
                if (realtime != null && campaign.getTargetId() != null) {
                    if (campaign.getTargetType() == AdTargetType.SERVICE_POST) {
                        realtime.record("service.listing.updated", campaign.getTargetId(), List.of("public"));
                    } else if (campaign.getTargetType() == AdTargetType.COMMUNITY_POST) {
                        realtime.record("community.post.updated", campaign.getTargetId(), List.of("public"));
                    }
                }
            } catch (Exception ex) {
                log.warn("Lỗi chuyển trạng thái hết hạn chiến dịch quảng cáo #{}: {}", campaign.getCampaignId(), ex.getMessage());
            }
        }

        // 2. Nhắc sắp hết hạn (trong vòng 24 giờ tới, chỉ gửi 1 lần)
        List<AdvertisementCampaign> expiringSoon = campaigns.findActiveExpiringSoon(now, now.plusHours(24));
        for (AdvertisementCampaign campaign : expiringSoon) {
            try {
                campaign.setExpiringSoonNotified(true);
                campaigns.save(campaign);
                sendNotice(campaign, "AD_EXPIRING_SOON",
                        "Chiến dịch quảng cáo sắp hết hạn",
                        "Quảng cáo cho \"" + campaign.getTargetTitleSnapshot()
                                + "\" sẽ hết hạn trong chưa đầy 24 giờ. Hãy gia hạn nếu bạn muốn duy trì vị trí ưu tiên.");
            } catch (Exception ex) {
                log.warn("Lỗi gửi thông báo sắp hết hạn chiến dịch #{}: {}", campaign.getCampaignId(), ex.getMessage());
            }
        }

        // 3. Hết hạn các đơn thanh toán PENDING đã quá hạn mã QR
        List<AdvertisementOrder> expiredOrders = orders.findByPaymentStatusAndExpiresAtLessThanEqual(AdPaymentStatus.PENDING, now);
        for (AdvertisementOrder order : expiredOrders) {
            // Đơn đã mở bên payOS cần đối soát lần cuối trước khi đóng.
            if (order.getPayOsLinkId() != null) continue;
            order.setPaymentStatus(AdPaymentStatus.EXPIRED);
            orders.save(order);
        }
    }

    private void sendNotice(AdvertisementCampaign c, String kind, String title, String content) {
        String targetRoute = c.getTargetType() == AdTargetType.PROPERTY
                ? "/host/advertisements?campaignId=" + c.getCampaignId()
                : "/my-advertisements?campaignId=" + c.getCampaignId();
        notices.send(
                c.getOwner(),
                "ADVERTISEMENT",
                kind,
                title,
                content,
                c.getTargetTitleSnapshot(),
                targetRoute,
                c.getTargetId(),
                c.getTargetType() == AdTargetType.COMMUNITY_POST ? c.getTargetId() : null,
                null
        );
    }
}
