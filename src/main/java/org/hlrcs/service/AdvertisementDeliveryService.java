/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Service phụ trách:
 *   1. Truy vấn chiến dịch quảng cáo ĐANG HOẠT ĐỘNG thực tế (kiểm tra trực tiếp status = ACTIVE, startAt <= now < endAt).
 *   2. Luân phiên công bằng (FAIR_ROUND_ROBIN theo khung thời gian 5 phút hoặc PRIORITY_WEIGHTED) để nhiều chiến dịch
 *      cùng chạy được chia đều cơ hội hiển thị, tránh độc chiếm cố định 1 vị trí.
 *   3. Hỗ trợ tích hợp đẩy ưu tiên vào kết quả Nhà trọ, Dịch vụ và Cộng đồng mà không phá vỡ bộ lọc hay nhân bản kết quả.
 *   4. Ghi nhận sự kiện thống kê (IMPRESSION, CLICK, DETAIL_VIEW, CONTACT, BOOKING) có giới hạn tần suất (rate-limit theo IP)
 *      và chống ghi nhận trùng lặp theo phiên (sessionKey trong cửa sổ 30 giây).
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.advertisement.AdvertisementDtos.ActiveSponsoredItem;
import org.hlrcs.dto.advertisement.AdvertisementDtos.TrackEventRequest;
import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.AdvertisementDailyStat;
import org.hlrcs.entity.AdvertisementEvent;
import org.hlrcs.entity.AdvertisementPlacement;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdEventType;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.repository.AdvertisementCampaignRepository;
import org.hlrcs.repository.AdvertisementDailyStatRepository;
import org.hlrcs.repository.AdvertisementEventRepository;
import org.hlrcs.repository.AdvertisementPlacementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AdvertisementDeliveryService {

    public static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    public static final String SPONSORED_LABEL = "Được tài trợ";
    private static final int RATE_LIMIT_WINDOW_SECONDS = 60;
    private static final int MAX_EVENTS_PER_IP_PER_MINUTE = 120;
    private static final int DEDUP_WINDOW_SECONDS = 30;

    private final AdvertisementCampaignRepository campaigns;
    private final AdvertisementPlacementRepository placements;
    private final AdvertisementEventRepository events;
    private final AdvertisementDailyStatRepository dailyStats;

    /* Bộ đếm rate-limit trong bộ nhớ theo ipHash để ngăn spam API tracking impression/click. */
    private final Map<String, RateBucket> rateBuckets = new ConcurrentHashMap<>();

    private record RateBucket(long windowStartEpochSec, int count) {}

    /**
     * Lấy thời điểm hiện tại theo múi giờ Việt Nam (Asia/Ho_Chi_Minh).
     */
    public LocalDateTime nowVn() {
        return LocalDateTime.now(VN_ZONE);
    }

    /**
     * Lấy cấu hình vị trí hiển thị theo mã (ví dụ SEARCH_PROPERTY, SERVICE_LIST, COMMUNITY_FEED).
     */
    @Transactional(readOnly = true)
    public Optional<AdvertisementPlacement> placement(String placementCode) {
        if (placementCode == null || placementCode.isBlank()) return Optional.empty();
        return placements.findByCode(placementCode.trim().toUpperCase(Locale.ROOT));
    }

    /**
     * Lấy danh sách chiến dịch đang thực sự còn hạn cho một loại đối tượng & vị trí hiển thị,
     * đã áp dụng cơ chế luân phiên công bằng và giới hạn số slot tối đa của Admin.
     */
    @Transactional(readOnly = true)
    public List<AdvertisementCampaign> activeRotatedCampaigns(AdTargetType targetType, String placementCode) {
        Optional<AdvertisementPlacement> placeOpt = placement(placementCode);
        if (placeOpt.isPresent() && !placeOpt.get().isEnabled()) {
            return List.of();
        }
        LocalDateTime now = nowVn();
        List<AdvertisementCampaign> active = campaigns.findEffectiveActiveCampaigns(targetType, now);
        if (active.isEmpty()) return List.of();

        String rotationMode = placeOpt.map(AdvertisementPlacement::getRotationMode).orElse("FAIR_ROUND_ROBIN");
        return rotateFairly(active, rotationMode);
    }

    /**
     * Lấy toàn bộ chiến dịch quảng cáo Nhà trọ / Loại phòng đang thực sự có hiệu lực
     * (đã thanh toán PAID, trạng thái ACTIVE, startAt <= serverNow < endAt) cho một vị trí hiển thị
     * (ví dụ HOME_PROPERTY hoặc SEARCH_PROPERTY). Kiểm tra trực tiếp placement có đang bật hay không.
     */
    @Transactional(readOnly = true)
    public List<AdvertisementCampaign> activePropertyCampaigns(String placementCode) {
        Optional<AdvertisementPlacement> placeOpt = placement(placementCode);
        if (placeOpt.isPresent() && !placeOpt.get().isEnabled()) {
            return List.of();
        }
        return campaigns.findEffectiveActiveCampaigns(AdTargetType.PROPERTY, nowVn());
    }

    /**
     * Lấy bản đồ serviceId -> ResolvedTier của tất cả dịch vụ đang có quảng cáo hợp lệ (đã thanh toán PAID,
     * trạng thái ACTIVE, startAt <= now < endAt).
     * Nếu một dịch vụ có nhiều chiến dịch cùng hiệu lực, chỉ lấy chiến dịch có priority cao nhất (không cộng dồn).
     * Không giới hạn cứng số slot để toàn bộ dịch vụ quảng cáo hợp lệ luôn đứng trên dịch vụ thường trước khi phân trang.
     */
    @Transactional(readOnly = true)
    public Map<Integer, ServiceAdTierPolicy.ResolvedTier> activeServiceTiersByServiceId() {
        Optional<AdvertisementPlacement> placeOpt = placement("SERVICE_LIST");
        if (placeOpt.isPresent() && !placeOpt.get().isEnabled()) {
            return Map.of();
        }
        List<AdvertisementCampaign> active = campaigns.findEffectiveActiveCampaigns(AdTargetType.SERVICE_POST, nowVn());
        return ServiceAdTierPolicy.selectHighestPriorityByService(active);
    }

    /**
     * Lấy bản đồ postId -> ResolvedTier của tất cả bài viết cộng đồng đang có quảng cáo hợp lệ
     * (đã thanh toán PAID, ACTIVE, startAt <= now < endAt).
     * Nếu 1 bài viết có nhiều chiến dịch cùng hiệu lực, chỉ lấy cấp ưu tiên cao nhất (không cộng dồn).
     */
    @Transactional(readOnly = true)
    public Map<Integer, ServiceAdTierPolicy.ResolvedTier> activeCommunityTiersByPostId() {
        Optional<AdvertisementPlacement> placeOpt = placement("COMMUNITY_FEED");
        if (placeOpt.isPresent() && !placeOpt.get().isEnabled()) {
            return Map.of();
        }
        List<AdvertisementCampaign> active = campaigns.findEffectiveActiveCampaigns(AdTargetType.COMMUNITY_POST, nowVn());
        return ServiceAdTierPolicy.selectHighestPriorityByService(active);
    }

    /**
     * Trả về bản đồ targetId -> AdvertisementCampaign (ưu tiên chiến dịch đang chạy thực tế)
     * phục vụ gắn nhãn "Được tài trợ" và sắp xếp ưu tiên cho danh sách Nhà trọ / Dịch vụ / Cộng đồng.
     * Đối với PROPERTY: hỗ trợ khớp theo cả propertyId và roomTypeId (targetSubId).
     */
    @Transactional(readOnly = true)
    public Map<Integer, AdvertisementCampaign> activeCampaignMapByTarget(AdTargetType targetType, String placementCode) {
        List<AdvertisementCampaign> rotated = activeRotatedCampaigns(targetType, placementCode);
        Map<Integer, AdvertisementCampaign> byTarget = new LinkedHashMap<>();
        for (AdvertisementCampaign c : rotated) {
            byTarget.putIfAbsent(c.getTargetId(), c);
        }
        return byTarget;
    }

    /**
     * Tìm chiến dịch đang chạy khớp với một RoomType cụ thể (khớp roomTypeId trực tiếp hoặc khớp toàn nhà trọ).
     */
    public AdvertisementCampaign matchPropertyCampaign(List<AdvertisementCampaign> activePropertyCampaigns,
                                                       Integer propertyId, Integer roomTypeId) {
        if (activePropertyCampaigns == null || activePropertyCampaigns.isEmpty() || propertyId == null) return null;
        AdvertisementCampaign propertyWide = null;
        for (AdvertisementCampaign c : activePropertyCampaigns) {
            if (!propertyId.equals(c.getTargetId())) continue;
            if (c.getTargetSubId() != null && c.getTargetSubId().equals(roomTypeId)) {
                return c;
            }
            if (c.getTargetSubId() == null && propertyWide == null) {
                propertyWide = c;
            }
        }
        return propertyWide;
    }

    /**
     * Lấy số lượng slot quảng cáo tối đa cho một placement (Admin có thể cấu hình).
     */
    @Transactional(readOnly = true)
    public int maxSlotsFor(String placementCode, int fallback) {
        return placement(placementCode)
                .filter(AdvertisementPlacement::isEnabled)
                .map(AdvertisementPlacement::getMaxSlots)
                .filter(v -> v != null && v > 0)
                .orElse(fallback);
    }

    /**
     * Lấy khoảng cách chèn bài tài trợ trên bảng tin cộng đồng (mặc định 6 bài thường / 1 bài tài trợ).
     */
    @Transactional(readOnly = true)
    public int communityFeedInterval() {
        return placement("COMMUNITY_FEED")
                .filter(AdvertisementPlacement::isEnabled)
                .map(AdvertisementPlacement::getFeedInterval)
                .filter(v -> v != null && v >= 3 && v <= 20)
                .orElse(6);
    }

    /**
     * Endpoint công khai trả về danh sách quảng cáo đang hoạt động theo loại & vị trí hiển thị.
     */
    @Transactional(readOnly = true)
    public List<ActiveSponsoredItem> listActiveSponsored(AdTargetType targetType, String placementCode) {
        Optional<AdvertisementPlacement> placeOpt = placement(placementCode);
        if (placeOpt.isPresent() && !placeOpt.get().isEnabled()) return List.of();

        int maxSlots = placeOpt.map(AdvertisementPlacement::getMaxSlots).orElse(4);
        List<AdvertisementCampaign> rotated = activeRotatedCampaigns(targetType, placementCode);

        List<ActiveSponsoredItem> result = new ArrayList<>();
        Set<String> seenTargets = new HashSet<>();
        for (AdvertisementCampaign c : rotated) {
            String uniqueKey = c.getTargetType() + ":" + c.getTargetId() + ":" + Objects.toString(c.getTargetSubId(), "ALL");
            if (!seenTargets.add(uniqueKey)) continue;
            result.add(new ActiveSponsoredItem(
                    c.getCampaignId(),
                    c.getTargetType(),
                    c.getTargetId(),
                    c.getTargetSubId(),
                    c.getTargetTitleSnapshot(),
                    placementCode,
                    SPONSORED_LABEL,
                    c.getEndAt()
            ));
            if (result.size() >= maxSlots) break;
        }
        return result;
    }

    /**
     * Ghi nhận sự kiện thống kê hiệu quả quảng cáo (IMPRESSION, CLICK, DETAIL_VIEW, CONTACT, BOOKING):
     *   1. Kiểm tra rate-limit theo IP (tối đa 120 sự kiện / phút).
     *   2. Kiểm tra chiến dịch tồn tại và đang ACTIVE trong khung thời gian startAt <= now < endAt.
     *   3. Chống trùng lặp trong cửa sổ 30 giây theo (campaignId, eventType, sessionKey).
     *   4. Lưu vào bảng advertisement_events, cộng bộ đếm trên advertisement_campaigns và cộng vào advertisement_daily_stats.
     */
    @Transactional
    public boolean recordEvent(TrackEventRequest req, Integer viewerUserId, String clientIp) {
        String ipHash = hashValue(clientIp == null || clientIp.isBlank() ? "unknown" : clientIp.trim());
        if (!allowRate(ipHash)) {
            return false;
        }

        Optional<AdvertisementCampaign> opt = campaigns.findById(req.campaignId());
        if (opt.isEmpty()) return false;

        AdvertisementCampaign campaign = opt.get();
        LocalDateTime now = nowVn();
        if (campaign.getStatus() != AdCampaignStatus.ACTIVE
                || campaign.getStartAt() == null
                || campaign.getEndAt() == null
                || now.isBefore(campaign.getStartAt())
                || !now.isBefore(campaign.getEndAt())) {
            return false;
        }

        String sessionKey = (req.sessionKey() != null && !req.sessionKey().isBlank())
                ? req.sessionKey().trim()
                : (viewerUserId != null ? "u:" + viewerUserId : "ip:" + ipHash.substring(0, 16));
        if (sessionKey.length() > 120) {
            sessionKey = sessionKey.substring(0, 120);
        }

        // Chống spam click hoặc ghi nhận trùng impression trong cửa sổ 30 giây cùng 1 phiên
        LocalDateTime dedupSince = now.minusSeconds(DEDUP_WINDOW_SECONDS);
        if (events.existsByCampaignIdAndEventTypeAndSessionKeyAndCreatedAtAfter(
                campaign.getCampaignId(), req.eventType(), sessionKey, dedupSince)) {
            return false;
        }

        events.save(AdvertisementEvent.builder()
                .campaignId(campaign.getCampaignId())
                .targetType(campaign.getTargetType())
                .targetId(campaign.getTargetId())
                .placementCode(req.placementCode())
                .eventType(req.eventType())
                .viewerUserId(viewerUserId)
                .sessionKey(sessionKey)
                .ipHash(ipHash)
                .build());

        switch (req.eventType()) {
            case IMPRESSION -> campaigns.incrementImpressions(campaign.getCampaignId());
            case CLICK -> campaigns.incrementClicks(campaign.getCampaignId());
            case DETAIL_VIEW -> campaigns.incrementDetailViews(campaign.getCampaignId());
            case CONTACT -> campaigns.incrementContacts(campaign.getCampaignId());
            case BOOKING -> campaigns.incrementBookings(campaign.getCampaignId());
        }

        LocalDate today = now.toLocalDate();
        AdvertisementDailyStat stat = dailyStats
                .findByCampaignIdAndStatDate(campaign.getCampaignId(), today)
                .orElseGet(() -> AdvertisementDailyStat.builder()
                        .campaignId(campaign.getCampaignId())
                        .statDate(today)
                        .spendAmount(BigDecimal.ZERO)
                        .build());

        switch (req.eventType()) {
            case IMPRESSION -> stat.setImpressions(stat.getImpressions() + 1);
            case CLICK -> stat.setClicks(stat.getClicks() + 1);
            case DETAIL_VIEW -> stat.setDetailViews(stat.getDetailViews() + 1);
            case CONTACT -> stat.setContacts(stat.getContacts() + 1);
            case BOOKING -> stat.setBookings(stat.getBookings() + 1);
        }
        dailyStats.save(stat);
        return true;
    }

    /**
     * Cơ chế luân phiên công bằng (Fair Rotation) luôn bảo toàn phân cấp ưu tiên:
     *   - Gói có priorityWeight cao hơn LUÔN đứng trước gói thấp hơn.
     *   - Trong từng nhóm cùng cấp độ ưu tiên, xoay vòng công bằng theo khung thời gian 30 phút.
     */
    private List<AdvertisementCampaign> rotateFairly(List<AdvertisementCampaign> active, String rotationMode) {
        if (active.size() <= 1) return active;
        long bucket30Min = ServiceAdTierPolicy.currentRotationBucket(Instant.now());

        Map<Integer, List<AdvertisementCampaign>> byWeight = new TreeMap<>(Comparator.reverseOrder());
        for (AdvertisementCampaign c : active) {
            int weight = ServiceAdTierPolicy.resolveEffectivePriority(
                    c.getPriorityWeightSnapshot(), c.getDisplayStyleSnapshot());
            byWeight.computeIfAbsent(weight, k -> new ArrayList<>()).add(c);
        }
        List<AdvertisementCampaign> ordered = new ArrayList<>(active.size());
        for (List<AdvertisementCampaign> group : byWeight.values()) {
            int shift = (int) (bucket30Min % group.size());
            if (shift > 0) Collections.rotate(group, -shift);
            ordered.addAll(group);
        }
        return ordered;
    }

    private boolean allowRate(String ipHash) {
        long nowSec = Instant.now().getEpochSecond();
        RateBucket updated = rateBuckets.compute(ipHash, (k, existing) -> {
            if (existing == null || nowSec - existing.windowStartEpochSec() >= RATE_LIMIT_WINDOW_SECONDS) {
                return new RateBucket(nowSec, 1);
            }
            return new RateBucket(existing.windowStartEpochSec(), existing.count() + 1);
        });
        if (rateBuckets.size() > 5000) {
            rateBuckets.entrySet().removeIf(e -> nowSec - e.getValue().windowStartEpochSec() >= RATE_LIMIT_WINDOW_SECONDS);
        }
        return updated.count() <= MAX_EVENTS_PER_IP_PER_MINUTE;
    }

    private static String hashValue(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            return Integer.toHexString(raw.hashCode());
        }
    }
}
