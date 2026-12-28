/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Service nghiệp vụ trung tâm quản lý toàn bộ hệ thống Quảng cáo tập trung (PROPERTY, SERVICE_POST, COMMUNITY_POST):
 *   - Kiểm tra quyền sở hữu (chống IDOR) và điều kiện nội dung thực tế trước khi tạo / gia hạn quảng cáo.
 *   - State machine kiểm soát chặt chẽ mọi chuyển đổi trạng thái chiến dịch (không cho chuyển tùy ý).
 *   - Tự tính số tiền theo bảng giá advertisement_packages từ database (không tin giá từ frontend).
 *   - Lưu snapshot giá, thời hạn, quyền lợi vào chiến dịch & đơn thanh toán.
 *   - Sinh đơn thanh toán prefix ADS trỏ về tài khoản ngân hàng nhận tiền quảng cáo của NestHub + ảnh VietQR PNG.
 *   - Mua và gia hạn trực tiếp qua payOS. Admin có thể đình chỉ chiến dịch vi phạm.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.payment.provider.PayOsClient;
import org.hlrcs.dto.advertisement.AdvertisementDtos.*;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdvertisementService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ORDER_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    /* Bảng chuyển đổi trạng thái hợp lệ (State Transition Machine) cho chiến dịch quảng cáo. */
    private static final Map<AdCampaignStatus, Set<AdCampaignStatus>> ALLOWED_TRANSITIONS = Map.of(
            AdCampaignStatus.DRAFT, Set.of(AdCampaignStatus.CANCELLED),
            AdCampaignStatus.PENDING_REVIEW, Set.of(AdCampaignStatus.CANCELLED),
            AdCampaignStatus.REJECTED, Set.of(AdCampaignStatus.CANCELLED),
            AdCampaignStatus.PENDING_PAYMENT, Set.of(AdCampaignStatus.ACTIVE, AdCampaignStatus.CANCELLED, AdCampaignStatus.SUSPENDED),
            AdCampaignStatus.ACTIVE, Set.of(AdCampaignStatus.PAUSED, AdCampaignStatus.EXPIRED, AdCampaignStatus.CANCELLED, AdCampaignStatus.SUSPENDED),
            AdCampaignStatus.PAUSED, Set.of(AdCampaignStatus.ACTIVE, AdCampaignStatus.EXPIRED, AdCampaignStatus.CANCELLED, AdCampaignStatus.SUSPENDED),
            AdCampaignStatus.EXPIRED, Set.of(AdCampaignStatus.ACTIVE),
            AdCampaignStatus.CANCELLED, Set.of(),
            AdCampaignStatus.SUSPENDED, Set.of(AdCampaignStatus.ACTIVE, AdCampaignStatus.CANCELLED)
    );

    private final AdvertisementPackageRepository packages;
    private final AdvertisementPlacementRepository placements;
    private final AdvertisementCampaignRepository campaigns;
    private final AdvertisementOrderRepository orders;
    private final AdvertisementDailyStatRepository dailyStats;
    private final AdvertisementAuditLogRepository auditLogs;
    private final AdvertisementPlatformSettingRepository platformSettings;

    private final PropertyRepository properties;
    private final RoomTypeRepository roomTypes;
    private final ServiceRepository services;
    private final ServicePublicationService servicePublication;
    private final PostRepository posts;

    private final AuthService auth;
    private final VietQrService vietQr;
    private final NoticeService notices;
    private final ObjectMapper objectMapper;

    private final PayOsClient payOs;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private RealtimeOutbox realtime;

    @Value("${app.ads.service-qr-amount-vnd:0}")
    private long serviceQrAmountVnd;

    // ==================== 1. GÓI QUẢNG CÁO (PUBLIC + ADMIN) ====================

    /**
     * Lấy danh sách gói quảng cáo đang bật từ database (frontend không hardcode giá).
     */
    @Transactional(readOnly = true)
    public List<PackageView> listActivePackages(AdTargetType targetType) {
        List<AdvertisementPackage> rows = targetType == null
                ? packages.findByActiveTrueOrderByTargetTypeAscDisplayOrderAscDurationDaysAsc()
                : packages.findByTargetTypeAndActiveTrueOrderByDisplayOrderAscDurationDaysAsc(targetType);
        return rows.stream().map(this::toPackageView).toList();
    }

    @Transactional(readOnly = true)
    public List<PackageView> listAllPackagesForAdmin() {
        // Ẩn các gói cố định cũ đã ngừng dùng khỏi bảng quản trị để Admin chỉ quản lý gọn 3 cấp gói linh hoạt theo ngày
        return packages.findAllByOrderByTargetTypeAscDisplayOrderAscDurationDaysAsc()
                .stream()
                .filter(p -> p.isActive()
                        || !org.hlrcs.configuration.AdvertisementDataInitializer.LEGACY_FIXED_PACKAGE_CODES.contains(p.getCode()))
                .map(this::toPackageView).toList();
    }

    /**
     * Admin tạo mới gói quảng cáo.
     * Nếu frontend không gửi mã gói, backend tự động sinh mã duy nhất theo quy ước PROP_/SVC_/COMM_ + số ngày.
     * Nếu không truyền requiresModeration, tự áp dụng chính sách kiểm duyệt hiện hành theo từng loại đối tượng.
     */
    @Transactional
    public PackageView createPackage(PackageUpsertRequest req) {
        User admin = auth.getCurrentUser();
        String code = (req.code() != null && !req.code().isBlank())
                ? req.code().trim().toUpperCase(Locale.ROOT)
                : generateUniquePackageCode(req.targetType(), req.durationDays());
        if (packages.findByCode(code).isPresent()) {
            throw new BadRequestException("Mã gói quảng cáo đã tồn tại: " + code);
        }
        int resolvedPriority = req.priorityWeight() != null ? req.priorityWeight() : 100;
        AdDisplayStyle resolvedStyle = req.displayStyle() != null
                ? req.displayStyle()
                : ServiceAdTierPolicy.resolveDisplayStyle(resolvedPriority, null);
        String resolvedBillingMode = AdPricingCalculator.BILLING_FIXED.equalsIgnoreCase(req.billingMode())
                ? AdPricingCalculator.BILLING_FIXED
                : AdPricingCalculator.BILLING_PER_DAY;
        int resolvedMinDays = req.minDays() != null ? req.minDays() : AdPricingCalculator.DEFAULT_MIN_DAYS;
        int resolvedMaxDays = req.maxDays() != null ? req.maxDays() : AdPricingCalculator.DEFAULT_MAX_DAYS;
        if (resolvedMaxDays < resolvedMinDays) {
            throw new BadRequestException("Số ngày tối đa không được nhỏ hơn số ngày tối thiểu.");
        }
        AdvertisementPackage entity = AdvertisementPackage.builder()
                .code(code)
                .targetType(req.targetType())
                .name(req.name().trim())
                .description(trimToNull(req.description()))
                .durationDays(AdPricingCalculator.BILLING_PER_DAY.equals(resolvedBillingMode) ? 1 : req.durationDays())
                .billingMode(resolvedBillingMode)
                .minDays(resolvedMinDays)
                .maxDays(resolvedMaxDays)
                .price(req.price())
                .priorityWeight(resolvedPriority)
                .displayStyle(resolvedStyle)
                .benefitsJson(serializeBenefits(req.benefits()))
                .requiresModeration(false)
                .active(req.active() == null || req.active())
                .displayOrder(req.displayOrder() != null ? req.displayOrder() : resolvedPriority)
                .build();
        entity = packages.save(entity);
        recordAudit(null, null, "PACKAGE", String.valueOf(entity.getPackageId()),
                "PACKAGE_CREATED", admin, null, entity.isActive() ? "ACTIVE" : "INACTIVE",
                "Tạo gói " + entity.getCode() + " giá " + entity.getPrice() + "đ / " + entity.getDurationDays() + " ngày.");
        return toPackageView(entity);
    }

    /**
     * Admin cập nhật gói quảng cáo.
     * Lưu ý nghiệp vụ:
     *   - Thay đổi giá gói KHÔNG sửa đơn hàng đã tạo hay chiến dịch đã thanh toán vì dữ liệu đã snapshot.
     *   - Giữ nguyên mã gói và hình thức kiểm duyệt hiện có nếu giao diện không gửi lại.
     *   - Không cho phép đổi loại đối tượng của gói đã tồn tại để bảo toàn dữ liệu chiến dịch liên kết.
     */
    @Transactional
    public PackageView updatePackage(Long packageId, PackageUpsertRequest req) {
        User admin = auth.getCurrentUser();
        AdvertisementPackage entity = packages.findById(packageId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy gói quảng cáo."));
        if (req.targetType() != null && req.targetType() != entity.getTargetType()) {
            throw new BadRequestException("Không thể thay đổi loại đối tượng của gói quảng cáo đã tồn tại.");
        }
        String oldSummary = entity.getPrice() + "đ / " + entity.getDurationDays() + " ngày";

        if (req.code() != null && !req.code().isBlank()) {
            String normalizedCode = req.code().trim().toUpperCase(Locale.ROOT);
            packages.findByCode(normalizedCode)
                    .filter(other -> !other.getPackageId().equals(packageId))
                    .ifPresent(other -> { throw new BadRequestException("Mã gói đã được sử dụng: " + normalizedCode); });
            entity.setCode(normalizedCode);
        }

        entity.setName(req.name().trim());
        entity.setDescription(trimToNull(req.description()));
        if (req.billingMode() != null && !req.billingMode().isBlank()) {
            entity.setBillingMode(AdPricingCalculator.BILLING_FIXED.equalsIgnoreCase(req.billingMode())
                    ? AdPricingCalculator.BILLING_FIXED : AdPricingCalculator.BILLING_PER_DAY);
        }
        int nextMin = req.minDays() != null ? req.minDays() : (entity.getMinDays() != null ? entity.getMinDays() : 1);
        int nextMax = req.maxDays() != null ? req.maxDays() : (entity.getMaxDays() != null ? entity.getMaxDays() : 60);
        if (nextMax < nextMin) {
            throw new BadRequestException("Số ngày tối đa không được nhỏ hơn số ngày tối thiểu.");
        }
        entity.setMinDays(nextMin);
        entity.setMaxDays(nextMax);
        entity.setDurationDays(AdPricingCalculator.BILLING_PER_DAY.equalsIgnoreCase(entity.getBillingMode()) ? 1 : req.durationDays());
        entity.setPrice(req.price());
        if (req.priorityWeight() != null) entity.setPriorityWeight(req.priorityWeight());
        if (req.displayStyle() != null) {
            entity.setDisplayStyle(req.displayStyle());
        } else if (entity.getDisplayStyle() == null) {
            entity.setDisplayStyle(ServiceAdTierPolicy.resolveDisplayStyle(entity.getPriorityWeight(), null));
        }
        if (req.benefits() != null) entity.setBenefitsJson(serializeBenefits(req.benefits()));
        entity.setRequiresModeration(false);
        if (req.active() != null) entity.setActive(req.active());
        if (req.displayOrder() != null) entity.setDisplayOrder(req.displayOrder());

        entity = packages.save(entity);
        recordAudit(null, null, "PACKAGE", String.valueOf(entity.getPackageId()),
                "PACKAGE_UPDATED", admin, oldSummary, entity.getPrice() + "đ / " + entity.getDurationDays() + " ngày",
                "Cập nhật gói " + entity.getCode() + " (không ảnh hưởng đơn/chiến dịch đã snapshot).");
        return toPackageView(entity);
    }

    private String generateUniquePackageCode(AdTargetType targetType, Integer durationDays) {
        String prefix = switch (targetType) {
            case PROPERTY -> "PROP";
            case SERVICE_POST -> "SVC";
            case COMMUNITY_POST -> "COMM";
        };
        String base = prefix + "_" + durationDays + "D";
        if (packages.findByCode(base).isEmpty()) {
            return base;
        }
        for (int i = 2; i <= 99; i++) {
            String candidate = base + "_" + i;
            if (packages.findByCode(candidate).isEmpty()) {
                return candidate;
            }
        }
        StringBuilder suffix = new StringBuilder(4);
        for (int i = 0; i < 4; i++) {
            suffix.append(ORDER_CODE_ALPHABET.charAt(RANDOM.nextInt(ORDER_CODE_ALPHABET.length())));
        }
        return base + "_" + suffix;
    }

    @Transactional
    public PackageView togglePackageActive(Long packageId, boolean active) {
        User admin = auth.getCurrentUser();
        AdvertisementPackage entity = packages.findById(packageId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy gói quảng cáo."));
        String prev = entity.isActive() ? "ACTIVE" : "INACTIVE";
        entity.setActive(active);
        entity = packages.save(entity);
        recordAudit(null, null, "PACKAGE", String.valueOf(entity.getPackageId()),
                active ? "PACKAGE_ENABLED" : "PACKAGE_DISABLED", admin, prev, active ? "ACTIVE" : "INACTIVE",
                (active ? "Bật" : "Tắt") + " gói quảng cáo " + entity.getCode());
        return toPackageView(entity);
    }

    // ==================== 2. ĐỐI TƯỢNG ĐỦ ĐIỀU KIỆN & QUẢN LÝ CHIẾN DỊCH CHỦ SỞ HỮU ====================

    /**
     * Liệt kê danh sách đối tượng thuộc quyền sở hữu của người dùng hiện tại kèm trạng thái đủ điều kiện quảng cáo.
     */
    @Transactional(readOnly = true)
    public List<EligibleTargetView> listMyEligibleTargets(AdTargetType targetType) {
        User user = auth.getCurrentUser();
        LocalDateTime now = nowVn();
        List<EligibleTargetView> result = new ArrayList<>();

        if (targetType == null || targetType == AdTargetType.PROPERTY) {
            List<Property> myProps = properties.findAll().stream()
                    .filter(p -> p.getOwner() != null && p.getOwner().getUserId().equals(user.getUserId()))
                    .sorted(Comparator.comparing(Property::getPropertyId).reversed())
                    .toList();
            for (Property p : myProps) {
                TargetCheck check = checkPropertyEligibility(p, null, user);
                Optional<AdvertisementCampaign> active = findActiveForTarget(AdTargetType.PROPERTY, p.getPropertyId(), null, now);
                result.add(new EligibleTargetView(
                        AdTargetType.PROPERTY, p.getPropertyId(), null,
                        p.getName(), p.getAddress() != null ? p.getAddress() : "Khu vực Hòa Lạc",
                        p.getStatus(), check.eligible(), check.reason(),
                        active.map(AdvertisementCampaign::getCampaignId).orElse(null),
                        active.map(AdvertisementCampaign::getEndAt).orElse(null)
                ));
                List<RoomType> rts = roomTypes.findByProperty_PropertyId(p.getPropertyId());
                for (RoomType rt : rts) {
                    TargetCheck rtCheck = checkPropertyEligibility(p, rt, user);
                    Optional<AdvertisementCampaign> rtActive = findActiveForTarget(AdTargetType.PROPERTY, p.getPropertyId(), rt.getRoomTypeId(), now);
                    result.add(new EligibleTargetView(
                            AdTargetType.PROPERTY, p.getPropertyId(), rt.getRoomTypeId(),
                            p.getName() + " — " + rt.getRoomType(),
                            rt.getPrice() != null ? formatVnd(rt.getPrice()) + "/tháng" : "Loại phòng",
                            p.getStatus(), rtCheck.eligible(), rtCheck.reason(),
                            rtActive.map(AdvertisementCampaign::getCampaignId).orElse(null),
                            rtActive.map(AdvertisementCampaign::getEndAt).orElse(null)
                    ));
                }
            }
        }

        if (targetType == null || targetType == AdTargetType.SERVICE_POST) {
            List<org.hlrcs.entity.Service> myServices = services.findByProvider_UserIdOrderByServiceIdDesc(user.getUserId());
            for (org.hlrcs.entity.Service s : myServices) {
                TargetCheck check = checkServiceEligibility(s, user);
                Optional<AdvertisementCampaign> active = findActiveForTarget(AdTargetType.SERVICE_POST, s.getServiceId(), null, now);
                result.add(new EligibleTargetView(
                        AdTargetType.SERVICE_POST, s.getServiceId(), null,
                        s.getServiceName(),
                        s.getCategory() != null ? s.getCategory().getName() : "Dịch vụ",
                        s.getStatus(), check.eligible(), check.reason(),
                        active.map(AdvertisementCampaign::getCampaignId).orElse(null),
                        active.map(AdvertisementCampaign::getEndAt).orElse(null)
                ));
            }
        }

        if (targetType == null || targetType == AdTargetType.COMMUNITY_POST) {
            List<Post> myPosts = posts.findByAuthor_UserIdOrderByCreatedAtDescPostIdDesc(user.getUserId());
            for (Post post : myPosts) {
                TargetCheck check = checkCommunityPostEligibility(post, user);
                Optional<AdvertisementCampaign> active = findActiveForTarget(AdTargetType.COMMUNITY_POST, post.getPostId(), null, now);
                result.add(new EligibleTargetView(
                        AdTargetType.COMMUNITY_POST, post.getPostId(), null,
                        post.getTitle(),
                        post.getLocation() != null ? post.getLocation() : post.getPostType().name(),
                        post.getStatus().name(), check.eligible(), check.reason(),
                        active.map(AdvertisementCampaign::getCampaignId).orElse(null),
                        active.map(AdvertisementCampaign::getEndAt).orElse(null)
                ));
            }
        }

        return result;
    }

    /**
     * Tạm dừng hoặc tiếp tục chiến dịch quảng cáo đang chạy (chỉ chủ sở hữu).
     */
    @Transactional
    public CampaignSummaryView pauseCampaign(Long campaignId, CancelOrPauseRequest req) {
        User currentUser = auth.getCurrentUser();
        AdvertisementCampaign campaign = requireOwnedCampaign(campaignId, currentUser);
        String prev = campaign.getStatus().name();
        transitionStatus(campaign, AdCampaignStatus.PAUSED);
        campaign.setCancellationNote(trimToNull(req == null ? null : req.reason()));
        campaign = campaigns.save(campaign);
        notifyServiceCatalogIfNeeded(campaign);
        recordAudit(campaign.getCampaignId(), null, "CAMPAIGN", String.valueOf(campaign.getCampaignId()),
                "CAMPAIGN_PAUSED", currentUser, prev, AdCampaignStatus.PAUSED.name(),
                "Chủ sở hữu tạm dừng chiến dịch. " + Objects.toString(campaign.getCancellationNote(), ""));
        return toCampaignSummary(campaign);
    }

    @Transactional
    public CampaignSummaryView resumeCampaign(Long campaignId) {
        User currentUser = auth.getCurrentUser();
        AdvertisementCampaign campaign = requireOwnedCampaign(campaignId, currentUser);
        if (campaign.getStatus() != AdCampaignStatus.PAUSED) {
            throw new BadRequestException("Chỉ có thể tiếp tục chiến dịch đang ở trạng thái Tạm dừng.");
        }
        LocalDateTime now = nowVn();
        if (campaign.getEndAt() == null || !campaign.getEndAt().isAfter(now)) {
            transitionStatus(campaign, AdCampaignStatus.EXPIRED);
            campaigns.save(campaign);
            throw new BadRequestException("Chiến dịch đã hết thời hạn hiển thị; vui lòng gia hạn để tiếp tục chạy.");
        }
        validateOwnershipAndEligibility(campaign.getTargetType(), campaign.getTargetId(), campaign.getTargetSubId(), currentUser);
        transitionStatus(campaign, AdCampaignStatus.ACTIVE);
        campaign = campaigns.save(campaign);
        notifyServiceCatalogIfNeeded(campaign);
        recordAudit(campaign.getCampaignId(), null, "CAMPAIGN", String.valueOf(campaign.getCampaignId()),
                "CAMPAIGN_RESUMED", currentUser, AdCampaignStatus.PAUSED.name(), AdCampaignStatus.ACTIVE.name(),
                "Chủ sở hữu kích hoạt chạy tiếp chiến dịch.");
        return toCampaignSummary(campaign);
    }

    /**
     * Hủy / dừng chiến dịch theo chính sách dừng & hoàn tiền:
     *   - Hủy trước khi thanh toán: hủy miễn phí, đóng các đơn PENDING.
     *   - Hủy sau khi thanh toán nhưng chưa kích hoạt: ghi nhận yêu cầu hoàn tiền (REFUND_REQUESTED), KHÔNG tự động hoàn tiền.
     *   - Dừng chiến dịch đang chạy: chuyển CANCELLED theo chính sách.
     */
    @Transactional
    public CampaignSummaryView cancelCampaign(Long campaignId, CancelOrPauseRequest req) {
        User currentUser = auth.getCurrentUser();
        AdvertisementCampaign campaign = requireOwnedCampaign(campaignId, currentUser);
        String prev = campaign.getStatus().name();
        String reason = trimToNull(req == null ? null : req.reason());

        boolean paidBeforeActivation = campaign.getPaymentStatus() == AdPaymentStatus.PAID && campaign.getStartAt() == null;
        transitionStatus(campaign, AdCampaignStatus.CANCELLED);
        campaign.setCancellationNote(reason);

        // Đóng các đơn thanh toán đang PENDING chưa trả tiền
        for (AdvertisementOrder o : orders.findByCampaign_CampaignIdAndPaymentStatusOrderByCreatedAtDesc(
                campaign.getCampaignId(), AdPaymentStatus.PENDING)) {
            o.setPaymentStatus(AdPaymentStatus.EXPIRED);
            orders.save(o);
        }

        if (paidBeforeActivation && Boolean.TRUE.equals(req != null ? req.requestRefund() : null)) {
            campaign.setPaymentStatus(AdPaymentStatus.REFUND_REQUESTED);
            orders.findByCampaign_CampaignIdOrderByCreatedAtDesc(campaign.getCampaignId()).stream()
                    .filter(o -> o.getPaymentStatus() == AdPaymentStatus.PAID)
                    .findFirst()
                    .ifPresent(paidOrder -> {
                        paidOrder.setPaymentStatus(AdPaymentStatus.REFUND_REQUESTED);
                        paidOrder.setRefundPolicyReason(reason != null ? reason : "Yêu cầu hoàn tiền do hủy trước khi kích hoạt.");
                        orders.save(paidOrder);
                    });
        }

        campaign = campaigns.save(campaign);
        notifyServiceCatalogIfNeeded(campaign);
        recordAudit(campaign.getCampaignId(), null, "CAMPAIGN", String.valueOf(campaign.getCampaignId()),
                "CAMPAIGN_CANCELLED", currentUser, prev, AdCampaignStatus.CANCELLED.name(),
                (paidBeforeActivation ? "Hủy sau thanh toán (chờ Admin xác minh hoàn tiền). " : "Hủy chiến dịch. ")
                        + Objects.toString(reason, ""));
        return toCampaignSummary(campaign);
    }

    @Transactional(readOnly = true)
    public List<CampaignSummaryView> listMyCampaigns(AdTargetType targetType) {
        User currentUser = auth.getCurrentUser();
        List<AdvertisementCampaign> rows = targetType == null
                ? campaigns.findByOwner_UserIdOrderByCreatedAtDesc(currentUser.getUserId())
                : campaigns.findByOwner_UserIdAndTargetTypeOrderByCreatedAtDesc(currentUser.getUserId(), targetType);
        return rows.stream().filter(this::visibleCampaign).map(this::toCampaignSummary).toList();
    }

    @Transactional(readOnly = true)
    public CampaignDetailView getMyCampaignDetail(Long campaignId) {
        User currentUser = auth.getCurrentUser();
        AdvertisementCampaign campaign = requireOwnedCampaign(campaignId, currentUser);
        return buildCampaignDetail(campaign);
    }

    @Transactional(readOnly = true)
    public List<OrderPaymentView> listMyOrders() {
        User currentUser = auth.getCurrentUser();
        return orders.findByBuyer_UserIdOrderByCreatedAtDesc(currentUser.getUserId())
                .stream().filter(this::visibleOrder).map(this::toOrderPaymentView).toList();
    }

    @Transactional(readOnly = true)
    public OrderPaymentView getMyOrderByCode(String orderCode) {
        User currentUser = auth.getCurrentUser();
        AdvertisementOrder order = orders.findByOrderCode(orderCode.trim().toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn thanh toán quảng cáo."));
        if (!order.getBuyer().getUserId().equals(currentUser.getUserId())
                && currentUser.getRole() != UserRole.ADMIN) {
            throw new AppException("Bạn không có quyền xem đơn thanh toán này.", HttpStatus.FORBIDDEN);
        }
        return toOrderPaymentView(order);
    }

    @Transactional(readOnly = true)
    public CampaignDetailView getAdminCampaignDetail(Long campaignId) {
        AdvertisementCampaign campaign = campaigns.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chiến dịch quảng cáo."));
        return buildCampaignDetail(campaign);
    }

    @Transactional
    public CampaignDetailView suspendCampaign(Long campaignId, ModerationDecisionRequest req) {
        User actor = auth.getCurrentUser();
        String reason = trimToNull(req == null ? null : req.reason());
        if (reason == null) {
            throw new BadRequestException("Vui lòng nhập lý do đình chỉ quảng cáo.");
        }
        AdvertisementCampaign campaign = campaigns.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chiến dịch quảng cáo."));
        String prev = campaign.getStatus().name();
        transitionStatus(campaign, AdCampaignStatus.SUSPENDED);
        campaign.setModerationStatus(AdModerationStatus.SUSPENDED);
        campaign.setReviewedBy(actor);
        campaign.setReviewedAt(nowVn());
        campaign.setSuspensionReason(reason);
        campaign = campaigns.save(campaign);
        notifyServiceCatalogIfNeeded(campaign);

        recordAudit(campaign.getCampaignId(), null, "CAMPAIGN", String.valueOf(campaign.getCampaignId()),
                "CAMPAIGN_SUSPENDED", actor, prev, AdCampaignStatus.SUSPENDED.name(), reason);

        sendAdNotice(campaign, "AD_SUSPENDED",
                "Chiến dịch quảng cáo bị đình chỉ",
                "Quảng cáo cho \"" + campaign.getTargetTitleSnapshot() + "\" đã tạm ngừng hiển thị do vi phạm chính sách. Lý do: " + reason);
        return buildCampaignDetail(campaign);
    }

    // ==================== 4. ADMIN PORTAL — TỔNG QUAN, VỊ TRÍ, GIAO DỊCH, CẤU HÌNH THANH TOÁN ====================

    @Transactional(readOnly = true)
    public AdminOverviewView getAdminOverview(int days) {
        int windowDays = Math.max(7, Math.min(90, days));
        List<AdvertisementCampaign> allCampaigns = campaigns.findAll().stream().filter(this::visibleCampaign).toList();
        List<AdvertisementOrder> allOrders = orders.findAll().stream().filter(this::visibleOrder).toList();

        long active = 0, pendingPayment = 0, expired = 0, suspended = 0;
        long totalImpressions = 0, totalClicks = 0;
        for (AdvertisementCampaign c : allCampaigns) {
            switch (c.getStatus()) {
                case ACTIVE -> active++;
                case PENDING_PAYMENT -> pendingPayment++;
                case EXPIRED -> expired++;
                case SUSPENDED -> suspended++;
                default -> {}
            }
            totalImpressions += safeLong(c.getImpressionsCount());
            totalClicks += safeLong(c.getClicksCount());
        }

        BigDecimal totalRevenue = BigDecimal.ZERO;
        Map<String, BigDecimal> revenueByType = new LinkedHashMap<>();
        revenueByType.put(AdTargetType.PROPERTY.name(), BigDecimal.ZERO);
        revenueByType.put(AdTargetType.SERVICE_POST.name(), BigDecimal.ZERO);
        revenueByType.put(AdTargetType.COMMUNITY_POST.name(), BigDecimal.ZERO);

        LocalDate today = nowVn().toLocalDate();
        LocalDate startDate = today.minusDays(windowDays - 1L);
        Map<LocalDate, BigDecimal> revByDate = new LinkedHashMap<>();
        Map<LocalDate, Long> ordersByDate = new LinkedHashMap<>();
        Map<LocalDate, Long> impByDate = new LinkedHashMap<>();
        Map<LocalDate, Long> clkByDate = new LinkedHashMap<>();
        for (int i = 0; i < windowDays; i++) {
            LocalDate d = startDate.plusDays(i);
            revByDate.put(d, BigDecimal.ZERO);
            ordersByDate.put(d, 0L);
            impByDate.put(d, 0L);
            clkByDate.put(d, 0L);
        }

        for (AdvertisementOrder o : allOrders) {
            if (o.getPaymentStatus() == AdPaymentStatus.PAID && o.getExpectedAmount() != null) {
                totalRevenue = totalRevenue.add(o.getExpectedAmount());
                String typeKey = o.getCampaign().getTargetType().name();
                revenueByType.put(typeKey, revenueByType.getOrDefault(typeKey, BigDecimal.ZERO).add(o.getExpectedAmount()));
                LocalDate paidDate = o.getPaidAt() != null ? o.getPaidAt().toLocalDate()
                        : (o.getCreatedAt() != null ? o.getCreatedAt().toLocalDate() : today);
                if (!paidDate.isBefore(startDate) && !paidDate.isAfter(today)) {
                    revByDate.put(paidDate, revByDate.get(paidDate).add(o.getExpectedAmount()));
                    ordersByDate.put(paidDate, ordersByDate.get(paidDate) + 1);
                }
            }
        }

        for (AdvertisementDailyStat stat : dailyStats.findByStatDateGreaterThanEqualOrderByStatDateAsc(startDate)) {
            if (impByDate.containsKey(stat.getStatDate())) {
                impByDate.put(stat.getStatDate(), impByDate.get(stat.getStatDate()) + safeLong(stat.getImpressions()));
                clkByDate.put(stat.getStatDate(), clkByDate.get(stat.getStatDate()) + safeLong(stat.getClicks()));
            }
        }

        List<RevenueSeriesPoint> series = revByDate.keySet().stream()
                .map(d -> new RevenueSeriesPoint(d, revByDate.get(d), ordersByDate.get(d), impByDate.get(d), clkByDate.get(d)))
                .toList();

        return new AdminOverviewView(
                allCampaigns.size(),
                active,
                pendingPayment,
                expired,
                suspended,
                totalRevenue,
                revenueByType,
                totalImpressions,
                totalClicks,
                computeCtr(totalClicks, totalImpressions),
                series
        );
    }

    @Transactional(readOnly = true)
    public List<CampaignSummaryView> listAllCampaignsForAdmin(AdTargetType targetType, AdCampaignStatus status) {
        return campaigns.findAllByOrderByCreatedAtDesc().stream()
                .filter(this::visibleCampaign)
                .filter(c -> targetType == null || c.getTargetType() == targetType)
                .filter(c -> status == null || c.getStatus() == status)
                .map(this::toCampaignSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PlacementView> listPlacements() {
        return placements.findAllByOrderByTargetTypeAscPlacementIdAsc().stream()
                .map(p -> new PlacementView(
                        p.getPlacementId(), p.getCode(), p.getName(), p.getTargetType(),
                        p.getMaxSlots(), p.getFeedInterval(), p.getRotationMode(),
                        p.isEnabled(), p.getDescription(), p.getUpdatedAt()
                )).toList();
    }

    @Transactional
    public PlacementView updatePlacement(Long placementId, PlacementUpdateRequest req) {
        User admin = auth.getCurrentUser();
        AdvertisementPlacement p = placements.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vị trí hiển thị quảng cáo."));
        if (!Set.of("FAIR_ROUND_ROBIN", "PRIORITY_WEIGHTED").contains(req.rotationMode())) {
            throw new BadRequestException("Chế độ luân phiên chỉ hỗ trợ FAIR_ROUND_ROBIN hoặc PRIORITY_WEIGHTED.");
        }
        p.setName(req.name().trim());
        p.setMaxSlots(req.maxSlots());
        p.setFeedInterval(req.feedInterval());
        p.setRotationMode(req.rotationMode());
        p.setEnabled(req.enabled());
        p.setDescription(trimToNull(req.description()));
        p = placements.save(p);
        recordAudit(null, null, "PLACEMENT", p.getCode(), "PLACEMENT_UPDATED", admin, null,
                p.isEnabled() ? "ENABLED" : "DISABLED",
                "Cập nhật vị trí " + p.getCode() + " (maxSlots=" + p.getMaxSlots() + ", rotation=" + p.getRotationMode() + ").");
        return new PlacementView(
                p.getPlacementId(), p.getCode(), p.getName(), p.getTargetType(),
                p.getMaxSlots(), p.getFeedInterval(), p.getRotationMode(),
                p.isEnabled(), p.getDescription(), p.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<OrderPaymentView> listAllOrdersForAdmin(AdPaymentStatus status) {
        return orders.findAllByOrderByCreatedAtDesc().stream()
                .filter(this::visibleOrder)
                .filter(o -> status == null || o.getPaymentStatus() == status)
                .map(this::toOrderPaymentView)
                .toList();
    }

    /**
     * Admin xác nhận đã hoàn tiền thực tế sau khi kiểm tra sao kê ngân hàng (không bao giờ tự đánh dấu REFUNDED).
     */
    @Transactional
    public OrderPaymentView adminConfirmRefund(Long orderId, ConfirmRefundRequest req) {
        User admin = auth.getCurrentUser();
        AdvertisementOrder order = orders.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn thanh toán quảng cáo."));
        if (order.getPaymentStatus() != AdPaymentStatus.REFUND_REQUESTED
                && order.getPaymentStatus() != AdPaymentStatus.OVERPAID
                && order.getPaymentStatus() != AdPaymentStatus.PARTIALLY_PAID) {
            throw new BadRequestException("Đơn hàng không ở trạng thái chờ hoàn tiền hoặc đối soát.");
        }
        String prev = order.getPaymentStatus().name();
        order.setPaymentStatus(AdPaymentStatus.REFUNDED);
        order.setRefundPolicyReason("Đã hoàn tiền thực tế · Mã tham chiếu: " + req.bankReference().trim()
                + (req.note() != null && !req.note().isBlank() ? " · " + req.note().trim() : ""));
        orders.save(order);

        AdvertisementCampaign campaign = order.getCampaign();
        campaign.setPaymentStatus(AdPaymentStatus.REFUNDED);
        campaigns.save(campaign);

        recordAudit(campaign.getCampaignId(), order.getOrderId(), "ORDER", order.getOrderCode(),
                "ADMIN_REFUND_CONFIRMED", admin, prev, AdPaymentStatus.REFUNDED.name(),
                order.getRefundPolicyReason());
        sendAdNotice(campaign, "AD_REFUND_PROCESSED",
                "Yêu cầu hoàn tiền quảng cáo đã được xử lý",
                "Đơn " + order.getOrderCode() + " đã được xác nhận hoàn tiền (mã giao dịch: " + req.bankReference().trim() + ").");
        return toOrderPaymentView(order);
    }

    @Transactional(readOnly = true)
    public PlatformSettingView getPlatformSettingForAdmin() {
        AdvertisementPlatformSetting s = getOrDefaultSetting();
        return new PlatformSettingView(
                payOs.enabled(),
                s.getOrderExpiryMinutes(),
                false,
                false,
                false,
                s.getRefundPolicyText(),
                s.getUpdatedAt()
        );
    }

    @Transactional
    public PlatformSettingView updatePlatformSetting(PlatformSettingUpdateRequest req) {
        User admin = auth.getCurrentUser();
        AdvertisementPlatformSetting s = platformSettings.findById(1).orElseGet(() ->
                AdvertisementPlatformSetting.builder().settingId(1).build());
        if (req.orderExpiryMinutes() != null) s.setOrderExpiryMinutes(req.orderExpiryMinutes());
        s.setPropertyRequiresModeration(false);
        s.setServiceRequiresModeration(false);
        s.setCommunityRequiresModeration(false);
        if (req.refundPolicyText() != null) s.setRefundPolicyText(req.refundPolicyText().trim());
        s.setUpdatedBy(admin.getUserId());
        platformSettings.save(s);

        recordAudit(null, null, "PLATFORM_SETTING", "1", "PLATFORM_POLICY_UPDATED", admin, null, "UPDATED",
                "Cập nhật thời hạn thanh toán và chính sách quảng cáo NestHub.");
        return getPlatformSettingForAdmin();
    }

    @Transactional(readOnly = true)
    public List<AuditLogView> listRecentAuditLogs() {
        return auditLogs.findTop100ByOrderByCreatedAtDesc().stream().map(this::toAuditLogView).toList();
    }

    // ==================== 5. INTERNAL HELPERS & VALIDATION ====================

    private record TargetCheck(boolean eligible, String reason) {}
    private record TargetResolution(String title) {}

    private TargetResolution validateOwnershipAndEligibility(AdTargetType targetType, Integer targetId, Integer targetSubId, User owner) {
        return switch (targetType) {
            case PROPERTY -> {
                Property property = properties.findById(targetId)
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ."));
                if (property.getOwner() == null || !property.getOwner().getUserId().equals(owner.getUserId())) {
                    throw new AppException("Bạn chỉ được phép quảng cáo nhà trọ thuộc quyền quản lý của mình.", HttpStatus.FORBIDDEN);
                }
                RoomType roomType = null;
                if (targetSubId != null) {
                    roomType = roomTypes.findById(targetSubId)
                            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại phòng."));
                    if (roomType.getProperty() == null || !roomType.getProperty().getPropertyId().equals(property.getPropertyId())) {
                        throw new BadRequestException("Loại phòng không thuộc nhà trọ đã chọn.");
                    }
                }
                TargetCheck check = checkPropertyEligibility(property, roomType, owner);
                if (!check.eligible()) throw new BadRequestException(check.reason());
                String title = roomType != null ? property.getName() + " — " + roomType.getRoomType() : property.getName();
                yield new TargetResolution(title);
            }
            case SERVICE_POST -> {
                if (targetSubId != null) {
                    throw new BadRequestException("Quảng cáo dịch vụ không sử dụng mã đối tượng con.");
                }
                org.hlrcs.entity.Service svc = services.findById(targetId)
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài viết dịch vụ."));
                if (svc.getProvider() == null || !svc.getProvider().getUserId().equals(owner.getUserId())) {
                    throw new AppException("Bạn chỉ được đẩy nổi bật bài viết dịch vụ do mình sở hữu.", HttpStatus.FORBIDDEN);
                }
                TargetCheck check = checkServiceEligibility(svc, owner);
                if (!check.eligible()) throw new BadRequestException(check.reason());
                yield new TargetResolution(svc.getServiceName());
            }
            case COMMUNITY_POST -> {
                if (targetSubId != null) {
                    throw new BadRequestException("Quảng cáo bài viết cộng đồng không sử dụng mã đối tượng con.");
                }
                Post post = posts.findById(targetId)
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài viết cộng đồng."));
                if (post.getAuthor() == null || !post.getAuthor().getUserId().equals(owner.getUserId())) {
                    throw new AppException("Bạn chỉ được quảng cáo bài viết cộng đồng do chính mình đăng tải.", HttpStatus.FORBIDDEN);
                }
                TargetCheck check = checkCommunityPostEligibility(post, owner);
                if (!check.eligible()) throw new BadRequestException(check.reason());
                yield new TargetResolution(post.getTitle());
            }
        };
    }

    private TargetCheck checkPropertyEligibility(Property p, RoomType rt, User owner) {
        if (owner.getStatus() != UserStatus.ACTIVE) {
            return new TargetCheck(false, "Tài khoản chủ trọ đang bị khóa hoặc chưa hoạt động.");
        }
        if (!"ACTIVE".equalsIgnoreCase(p.getStatus())) {
            return new TargetCheck(false, "Nhà trọ chưa ở trạng thái đang hiển thị công khai.");
        }
        if (p.isReverificationRequired()) {
            return new TargetCheck(false, "Nhà trọ đang yêu cầu xác minh lại thông tin, chưa đủ điều kiện quảng cáo.");
        }
        if (p.getRegistration() == null || p.getRegistration().getStatus() != RegistrationStatus.APPROVED) {
            return new TargetCheck(false, "Hồ sơ xác minh nhà trọ chưa được phê duyệt.");
        }
        return new TargetCheck(true, null);
    }

    private TargetCheck checkServiceEligibility(org.hlrcs.entity.Service s, User owner) {
        if (owner.getStatus() != UserStatus.ACTIVE) {
            return new TargetCheck(false, "Tài khoản cung cấp dịch vụ không hoạt động.");
        }
        if (s.isModerationHidden()) {
            return new TargetCheck(false, "Bài viết dịch vụ đang bị ẩn kiểm duyệt, không thể đẩy nổi bật.");
        }
        if (!"ACTIVE".equalsIgnoreCase(s.getStatus()) || !servicePublication.isPublic(s)) {
            return new TargetCheck(false, "Dịch vụ chưa ở trạng thái công khai hợp lệ.");
        }
        return new TargetCheck(true, null);
    }

    private TargetCheck checkCommunityPostEligibility(Post post, User owner) {
        if (owner.getStatus() != UserStatus.ACTIVE) {
            return new TargetCheck(false, "Tài khoản không ở trạng thái hoạt động.");
        }
        if (post.getStatus() != PostStatus.APPROVED) {
            return new TargetCheck(false, "Chỉ được phép quảng cáo bài viết cộng đồng đã duyệt công khai (APPROVED).");
        }
        return new TargetCheck(true, null);
    }

    private void transitionStatus(AdvertisementCampaign campaign, AdCampaignStatus target) {
        AdCampaignStatus current = campaign.getStatus();
        Set<AdCampaignStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(target)) {
            throw new BadRequestException("Không thể chuyển trạng thái chiến dịch từ " + current + " sang " + target + ".");
        }
        campaign.setStatus(target);
    }

    private AdvertisementCampaign requireOwnedCampaign(Long campaignId, User user) {
        AdvertisementCampaign campaign = campaigns.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chiến dịch quảng cáo."));
        if (!campaign.getOwner().getUserId().equals(user.getUserId()) && user.getRole() != UserRole.ADMIN) {
            throw new AppException("Bạn không có quyền truy cập chiến dịch quảng cáo này.", HttpStatus.FORBIDDEN);
        }
        return campaign;
    }

    private Optional<AdvertisementCampaign> findActiveForTarget(AdTargetType type, Integer targetId, Integer subId, LocalDateTime now) {
        return campaigns.findByTargetTypeAndTargetIdAndStatusIn(type, targetId, List.of(AdCampaignStatus.ACTIVE)).stream()
                .filter(c -> Objects.equals(c.getTargetSubId(), subId))
                .filter(c -> c.getStartAt() != null && c.getEndAt() != null && !now.isBefore(c.getStartAt()) && now.isBefore(c.getEndAt()))
                .findFirst();
    }

    private AdvertisementPlatformSetting getOrDefaultSetting() {
        return platformSettings.findById(1).orElseGet(() -> AdvertisementPlatformSetting.builder()
                .settingId(1)
                .orderExpiryMinutes(30)
                .propertyRequiresModeration(false)
                .serviceRequiresModeration(false)
                .communityRequiresModeration(false)
                .build());
    }

    // Older purchases created a campaign before payment. Keep their provider references
    // for reconciliation, but do not offer abandoned choices as purchases.
    private boolean visibleCampaign(AdvertisementCampaign c) {
        return c.getStartAt() != null
                || !Set.of(AdPaymentStatus.UNPAID, AdPaymentStatus.PENDING, AdPaymentStatus.EXPIRED)
                        .contains(c.getPaymentStatus());
    }

    private boolean visibleOrder(AdvertisementOrder o) {
        return (o.getReceivedAmount() != null && o.getReceivedAmount().signum() > 0)
                || !Set.of(AdPaymentStatus.PENDING, AdPaymentStatus.UNPAID, AdPaymentStatus.EXPIRED)
                        .contains(o.getPaymentStatus());
    }

    AdCheckout prepareCheckout(AdCheckoutRequest req) {
        User buyer = auth.getCurrentUser();
        var pkg = packages.findById(req.packageId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy gói quảng cáo."));
        if (!pkg.isActive() || pkg.getTargetType() != req.targetType()) {
            throw new BadRequestException("Gói quảng cáo không khả dụng cho nội dung này.");
        }
        var target = validateOwnershipAndEligibility(req.targetType(), req.targetId(), req.targetSubId(), buyer);
        if (req.renewalId() != null) {
            var renewal = requireOwnedCampaign(req.renewalId(), buyer);
            if (renewal.getTargetType() != req.targetType()
                    || !renewal.getTargetId().equals(req.targetId())
                    || !Objects.equals(renewal.getTargetSubId(), req.targetSubId())
                    || !renewal.getOwner().getUserId().equals(buyer.getUserId())
                    || !Set.of(AdCampaignStatus.ACTIVE, AdCampaignStatus.EXPIRED).contains(renewal.getStatus())) {
                throw new BadRequestException("Chiến dịch không thể gia hạn cho nội dung này.");
            }
        }
        if (hasOtherCampaign(req.targetType(), req.targetId(), req.targetSubId(), req.renewalId())) {
            throw new BadRequestException("Nội dung đã có chiến dịch. Vui lòng mở lại để kiểm tra gói đang chạy.");
        }
        var quote = AdPricingCalculator.computeQuote(pkg, req.durationDays());
        BigDecimal payAmount = req.targetType() == AdTargetType.SERVICE_POST && serviceQrAmountVnd > 0
                ? BigDecimal.valueOf(serviceQrAmountVnd) : quote.finalAmount();
        return AdCheckout.builder().buyer(buyer).targetType(req.targetType()).targetId(req.targetId())
                .targetSubId(req.targetSubId()).renewalId(req.renewalId()).targetTitle(target.title())
                .adPackage(pkg).packageName(pkg.getName()).listedPrice(quote.finalAmount()).amount(payAmount)
                .displayStyle(pkg.getDisplayStyle()).durationDays(quote.durationDays())
                .priorityWeight(pkg.getPriorityWeight()).benefitsJson(pkg.getBenefitsJson())
                .expiresAt(nowVn().plusMinutes(getOrDefaultSetting().getOrderExpiryMinutes())).build();
    }

    private boolean hasOtherCampaign(AdTargetType type, Integer id, Integer subId, Long renewalId) {
        return campaigns.findByTargetTypeAndTargetIdAndStatusIn(type, id,
                        List.of(AdCampaignStatus.ACTIVE, AdCampaignStatus.PAUSED, AdCampaignStatus.SUSPENDED))
                .stream().anyMatch(c -> Objects.equals(c.getTargetSubId(), subId)
                        && !Objects.equals(c.getCampaignId(), renewalId)
                        && (c.getStatus() != AdCampaignStatus.ACTIVE || c.getEndAt() == null || c.getEndAt().isAfter(nowVn())));
    }

    boolean canActivateCheckout(AdCheckout checkout) {
        var type = checkout.getTargetType();
        var id = checkout.getTargetId();
        // Serialize payments for the same target and recheck publication after the QR was issued.
        boolean exists = switch (type) {
            case PROPERTY -> properties.findForVerificationReview(id).isPresent();
            case COMMUNITY_POST -> posts.findForReview(id).isPresent();
            case SERVICE_POST -> services.findForUpdateByServiceId(id).isPresent();
        };
        if (!exists) return false;
        try {
            validateOwnershipAndEligibility(type, id, checkout.getTargetSubId(), checkout.getBuyer());
        } catch (AppException unavailable) {
            return false;
        }
        return !hasOtherCampaign(type, id, checkout.getTargetSubId(), checkout.getRenewalId());
    }

    private CampaignDetailView buildCampaignDetail(AdvertisementCampaign campaign) {
        List<OrderPaymentView> orderViews = orders.findByCampaign_CampaignIdOrderByCreatedAtDesc(campaign.getCampaignId())
                .stream().filter(this::visibleOrder).map(this::toOrderPaymentView).toList();
        List<DailyStatPoint> stats = dailyStats.findByCampaignIdOrderByStatDateAsc(campaign.getCampaignId())
                .stream().map(s -> new DailyStatPoint(
                        s.getStatDate(),
                        safeLong(s.getImpressions()),
                        safeLong(s.getClicks()),
                        safeLong(s.getDetailViews()),
                        safeLong(s.getContacts()),
                        safeLong(s.getBookings()),
                        s.getSpendAmount() == null ? BigDecimal.ZERO : s.getSpendAmount(),
                        computeCtr(safeLong(s.getClicks()), safeLong(s.getImpressions()))
                )).toList();
        List<AuditLogView> logs = auditLogs.findByCampaignIdOrderByCreatedAtDesc(campaign.getCampaignId())
                .stream().map(this::toAuditLogView).toList();
        return new CampaignDetailView(
                toCampaignSummary(campaign, orderViews.isEmpty() ? null : orderViews.get(0)),
                orderViews,
                stats,
                logs,
                getOrDefaultSetting().getRefundPolicyText()
        );
    }

    private CampaignSummaryView toCampaignSummary(AdvertisementCampaign c) {
        List<AdvertisementOrder> campOrders = orders.findByCampaign_CampaignIdOrderByCreatedAtDesc(c.getCampaignId());
        OrderPaymentView latest = campOrders.stream().filter(this::visibleOrder).findFirst()
                .map(this::toOrderPaymentView).orElse(null);
        return toCampaignSummary(c, latest);
    }

    private CampaignSummaryView toCampaignSummary(AdvertisementCampaign c, OrderPaymentView latestOrder) {
        LocalDateTime now = nowVn();
        Long remainingSeconds = null;
        if (c.getStatus() == AdCampaignStatus.ACTIVE && c.getEndAt() != null && c.getEndAt().isAfter(now)) {
            remainingSeconds = Duration.between(now, c.getEndAt()).getSeconds();
        }
        long imp = safeLong(c.getImpressionsCount());
        long clk = safeLong(c.getClicksCount());
        var tier = ServiceAdTierPolicy.resolveFromCampaign(c);
        return new CampaignSummaryView(
                c.getCampaignId(),
                c.getOwner().getUserId(),
                c.getOwner().getFullName(),
                c.getOwner().getEmail(),
                c.getTargetType(),
                c.getTargetId(),
                c.getTargetSubId(),
                c.getTargetTitleSnapshot(),
                c.getAdPackage().getPackageId(),
                c.getPackageNameSnapshot(),
                tier == null ? null : tier.displayStyle(),
                c.getPriceSnapshot(),
                c.getDurationDaysSnapshot(),
                deserializeBenefits(c.getBenefitsSnapshotJson()),
                c.getModerationStatus(),
                c.getPaymentStatus(),
                c.getStatus(),
                c.getStartAt(),
                c.getEndAt(),
                remainingSeconds,
                c.getAssignedStaff() != null ? c.getAssignedStaff().getFullName() : null,
                c.getReviewedBy() != null ? c.getReviewedBy().getFullName() : null,
                c.getReviewedAt(),
                c.getRejectionReason(),
                c.getSuspensionReason(),
                c.getCancellationNote(),
                c.getTotalSpent() == null ? BigDecimal.ZERO : c.getTotalSpent(),
                imp,
                clk,
                safeLong(c.getDetailViewsCount()),
                safeLong(c.getContactsCount()),
                safeLong(c.getBookingsCount()),
                computeCtr(clk, imp),
                c.getCreatedAt(),
                c.getUpdatedAt(),
                latestOrder
        );
    }

    OrderPaymentView toOrderPaymentView(AdvertisementOrder o) {
        boolean bankConfigured = !isBlank(o.getBankBin()) && !isBlank(o.getAccountNumberSnapshot());
        boolean pending = o.getPaymentStatus() == AdPaymentStatus.PENDING && o.getExpiresAt().isAfter(nowVn());
        boolean usesPayOs = "PAYOS".equals(o.getPaymentMethod());
        String checkoutUrl = pending && usesPayOs && o.getPayOsLinkId() != null
                ? PayOsClient.checkoutUrl(o.getPayOsLinkId()) : null;
        // Trả raw EMVCo qrPayload để frontend tự render QR sắc nét trực tiếp ngay trong modal thanh toán (giống gói chủ trọ).
        String qrPayload = null;
        if (pending) {
            qrPayload = usesPayOs
                    ? (isBlank(o.getPayOsQrPayload()) ? null : o.getPayOsQrPayload())
                    : (bankConfigured ? vietQr.buildVietQrPayload(
                            o.getBankBin(), o.getAccountNumberSnapshot(), o.getExpectedAmount(), o.getTransferContent()) : null);
        }
        String qrDataUrl = null;
        if (pending && !isBlank(qrPayload)) {
            qrDataUrl = vietQr.renderQrPngDataUrl(qrPayload, 300);
        }
        AdvertisementCampaign campaign = o.getCampaign();
        return new OrderPaymentView(
                o.getOrderId(),
                o.getOrderCode(),
                o.getPurpose(),
                campaign.getCampaignId(),
                o.getOrderType(),
                o.getPackageNameSnapshot(),
                o.getDurationDaysSnapshot(),
                o.getExpectedAmount(),
                o.getReceivedAmount(),
                o.getPaymentStatus(),
                o.getPaymentMethod(),
                o.getBankCode(),
                o.getBankBin(),
                o.getAccountNumberSnapshot(),
                o.getAccountNameSnapshot(),
                o.getTransferContent(),
                qrDataUrl,
                checkoutUrl,
                o.getMismatchNote(),
                o.getRefundPolicyReason(),
                bankConfigured,
                o.getPaidAt(),
                o.getExpiresAt(),
                o.getCreatedAt(),
                o.getBuyer() != null ? o.getBuyer().getFullName() : null,
                campaign != null ? campaign.getTargetTitleSnapshot() : null,
                campaign != null ? campaign.getTargetType() : null,
                qrPayload,
                campaign != null ? campaign.getStatus() : null,
                campaign != null ? campaign.getEndAt() : null,
                campaign != null ? deserializeBenefits(campaign.getBenefitsSnapshotJson()) : List.of()
        );
    }

    private BigDecimal checkoutAmount(AdvertisementPackage pkg) {
        return pkg.getTargetType() == AdTargetType.SERVICE_POST && serviceQrAmountVnd > 0
                ? BigDecimal.valueOf(serviceQrAmountVnd) : pkg.getPrice();
    }

    private PackageView toPackageView(AdvertisementPackage p) {
        AdDisplayStyle effectiveStyle = p.getDisplayStyle() != null
                ? p.getDisplayStyle()
                : ServiceAdTierPolicy.resolveDisplayStyle(p.getPriorityWeight(), null);
        String billingMode = (p.getBillingMode() != null && !p.getBillingMode().isBlank())
                ? p.getBillingMode() : AdPricingCalculator.BILLING_PER_DAY;
        int minDays = p.getMinDays() != null && p.getMinDays() >= 1 ? p.getMinDays() : AdPricingCalculator.DEFAULT_MIN_DAYS;
        int maxDays = p.getMaxDays() != null && p.getMaxDays() >= minDays ? p.getMaxDays() : AdPricingCalculator.DEFAULT_MAX_DAYS;
        return new PackageView(
                p.getPackageId(), p.getCode(), p.getTargetType(), p.getName(), p.getDescription(),
                p.getDurationDays(), billingMode, minDays, maxDays, p.getPrice(), checkoutAmount(p),
                p.getPriorityWeight(), effectiveStyle,
                deserializeBenefits(p.getBenefitsJson()),
                false, p.isActive(), p.getDisplayOrder(), p.getUpdatedAt()
        );
    }

    /** Làm mới danh sách Nhà trọ / Dịch vụ / Cộng đồng công khai qua RealtimeOutbox khi trạng thái quảng cáo thay đổi. */
    private void notifyServiceCatalogIfNeeded(AdvertisementCampaign campaign) {
        if (realtime == null || campaign == null || campaign.getTargetId() == null) return;
        if (campaign.getTargetType() == AdTargetType.PROPERTY) {
            realtime.record("property.ad.updated", campaign.getTargetId(), List.of("public"));
        } else if (campaign.getTargetType() == AdTargetType.SERVICE_POST) {
            realtime.record("service.listing.updated", campaign.getTargetId(), List.of("public"));
        } else if (campaign.getTargetType() == AdTargetType.COMMUNITY_POST) {
            realtime.record("community.post.updated", campaign.getTargetId(), List.of("public"));
        }
    }

    private AuditLogView toAuditLogView(AdvertisementAuditLog l) {
        return new AuditLogView(
                l.getId(), l.getCampaignId(), l.getOrderId(), l.getEntityType(), l.getEntityId(),
                l.getAction(), l.getActorUserId(), l.getActorRole(),
                l.getFromStatus(), l.getToStatus(), l.getNote(), l.getCreatedAt()
        );
    }

    private void recordAudit(Long campaignId, Long orderId, String entityType, String entityId,
                             String action, User actor, String fromStatus, String toStatus, String note) {
        auditLogs.save(AdvertisementAuditLog.builder()
                .campaignId(campaignId)
                .orderId(orderId)
                .entityType(entityType)
                .entityId(entityId)
                .action(action)
                .actorUserId(actor != null ? actor.getUserId() : null)
                .actorRole(actor != null && actor.getRole() != null ? actor.getRole().name() : "SYSTEM")
                .fromStatus(fromStatus)
                .toStatus(toStatus)
                .note(note != null && note.length() > 1000 ? note.substring(0, 1000) : note)
                .build());
    }

    private void sendAdNotice(AdvertisementCampaign c, String kind, String title, String content) {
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

    private String serializeBenefits(List<String> benefits) {
        if (benefits == null) return "[]";
        try {
            return objectMapper.writeValueAsString(benefits.stream().filter(s -> s != null && !s.isBlank()).map(String::trim).toList());
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> deserializeBenefits(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private static LocalDateTime nowVn() {
        return LocalDateTime.now(AdvertisementDeliveryService.VN_ZONE);
    }

    private static double computeCtr(long clicks, long impressions) {
        if (impressions <= 0) return 0.0;
        return BigDecimal.valueOf(clicks * 100.0 / impressions)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    private static long safeLong(Long val) {
        return val == null ? 0L : val;
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String trimToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static String formatVnd(BigDecimal value) {
        if (value == null) return "0đ";
        var fmt = java.text.NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        fmt.setMaximumFractionDigits(0);
        return fmt.format(value) + "đ";
    }
}
