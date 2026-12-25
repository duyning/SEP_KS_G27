/*
 * Module Quảng cáo Dịch vụ · Chính sách phân cấp ưu tiên, hiển thị và luân phiên công bằng.
 * Nguyên tắc bắt buộc:
 *   1. Thứ tự ưu tiên dựa hoàn toàn vào độ ưu tiên số (priority) cấu hình trên gói (snapshot vào chiến dịch),
 *      TUYỆT ĐỐI không hardcode tên gói, ID gói hay giá tiền để phân thứ tự.
 *   2. Dịch vụ có nhiều chiến dịch cùng hiệu lực chỉ lấy chiến dịch có priority cao nhất (không cộng dồn).
 *   3. Cùng cấp độ ưu tiên trong chế độ Đề xuất (recommended): luân phiên xác định theo khung 30 phút
 *      dựa trên (serviceId, rotationBucket30m) để công bằng mà vẫn ổn định xuyên suốt phiên phân trang.
 *   4. Với chế độ sắp xếp theo giá hoặc mới nhất: giữ phân tầng theo priority trước, sau đó sắp xếp theo tiêu chí
 *      người dùng chọn trong từng nhóm cùng cấp độ ưu tiên.
 */
package org.hlrcs.service;

import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.enums.AdDisplayStyle;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;

public final class ServiceAdTierPolicy {

    /** Cửa sổ luân phiên công bằng 30 phút (1800 giây) cho các dịch vụ cùng cấp độ quảng cáo. */
    public static final long ROTATION_WINDOW_SECONDS = 1800L;

    private ServiceAdTierPolicy() {}

    /**
     * Metadata quảng cáo công khai gắn kèm mỗi dịch vụ (tuyệt đối không chứa thông tin thanh toán riêng tư).
     */
    public record ResolvedTier(
            Long campaignId,
            String packageName,
            int priority,
            AdDisplayStyle displayStyle,
            String badgeLabel
    ) {
        /** Mã cấp độ chuẩn trả về cho Frontend: PREMIUM / FEATURED / BASIC / NORMAL. */
        public String tier() {
            return tierCodeFor(displayStyle);
        }

        /** Chỉ gói Cao cấp (GOLD / PREMIUM) có priority > 0 mới đủ điều kiện làm Hero Banner lớn. */
        public boolean isPremium() {
            return priority > 0 && displayStyle == AdDisplayStyle.GOLD;
        }
    }

    /** Ánh xạ displayStyle sang mã cấp độ chuẩn PREMIUM / FEATURED / BASIC / NORMAL. */
    public static String tierCodeFor(AdDisplayStyle style) {
        if (style == null) return "NORMAL";
        return switch (style) {
            case GOLD -> "PREMIUM";
            case PURPLE -> "FEATURED";
            case TEAL -> "BASIC";
            case DEFAULT -> "NORMAL";
        };
    }

    /**
     * Chuẩn hóa điểm ưu tiên hiệu lực từ dữ liệu snapshot của chiến dịch.
     * Quy ước tương thích ngược: các chiến dịch cũ tạo trước bản nâng cấp có priorityWeightSnapshot 1..5
     * và chưa có displayStyleSnapshot sẽ được quy đổi sang thang 100 / 200 / 300 mà không thay đổi thứ tự tương đối.
     */
    public static int resolveEffectivePriority(Integer rawPriority, AdDisplayStyle explicitStyle) {
        if (rawPriority == null || rawPriority <= 0) {
            return 0;
        }
        if (explicitStyle == null && rawPriority <= 5) {
            if (rawPriority >= 5) return 300;
            if (rawPriority >= 3) return 200;
            return 100;
        }
        return rawPriority;
    }

    /**
     * Xác định kiểu hiển thị thẻ từ trường displayStyle của gói; chỉ suy luận dự phòng từ priority
     * khi dữ liệu cũ chưa có displayStyle (tuyệt đối không dựa vào tên gói, ID hay giá tiền).
     */
    public static AdDisplayStyle resolveDisplayStyle(Integer rawPriority, AdDisplayStyle explicitStyle) {
        int effectivePriority = resolveEffectivePriority(rawPriority, explicitStyle);
        if (effectivePriority <= 0) {
            return AdDisplayStyle.DEFAULT;
        }
        if (explicitStyle != null && explicitStyle != AdDisplayStyle.DEFAULT) {
            return explicitStyle;
        }
        if (effectivePriority >= 300) return AdDisplayStyle.GOLD;
        if (effectivePriority >= 200) return AdDisplayStyle.PURPLE;
        return AdDisplayStyle.TEAL;
    }

    /**
     * Nhãn huy hiệu hiển thị trực tiếp trên góc trên bên trái ảnh thẻ dịch vụ.
     */
    public static String badgeLabelFor(AdDisplayStyle style) {
        if (style == null) return null;
        return switch (style) {
            case GOLD -> "Tài trợ · Cao cấp";
            case PURPLE -> "Tài trợ · Nổi bật";
            case TEAL -> "Tài trợ · Cơ bản";
            case DEFAULT -> null;
        };
    }

    /**
     * Tên cấp độ hiển thị gọn của gói quảng cáo (ví dụ: Cao cấp / Nổi bật / Cơ bản).
     */
    public static String tierLabelFor(AdDisplayStyle style) {
        if (style == null) return null;
        return switch (style) {
            case GOLD -> "Cao cấp";
            case PURPLE -> "Nổi bật";
            case TEAL -> "Cơ bản";
            case DEFAULT -> null;
        };
    }

    /**
     * Suy luận thông tin cấp độ từ một chiến dịch đang hiệu lực.
     */
    public static ResolvedTier resolveFromCampaign(AdvertisementCampaign campaign) {
        if (campaign == null) return null;
        AdDisplayStyle rawStyle = campaign.getDisplayStyleSnapshot();
        if (rawStyle == null && campaign.getAdPackage() != null) {
            rawStyle = campaign.getAdPackage().getDisplayStyle();
        }
        int priority = resolveEffectivePriority(campaign.getPriorityWeightSnapshot(), rawStyle);
        if (priority <= 0) return null;
        AdDisplayStyle style = resolveDisplayStyle(campaign.getPriorityWeightSnapshot(), rawStyle);
        String pkgName = (campaign.getPackageNameSnapshot() != null && !campaign.getPackageNameSnapshot().isBlank())
                ? campaign.getPackageNameSnapshot()
                : tierLabelFor(style);
        return new ResolvedTier(
                campaign.getCampaignId(),
                pkgName,
                priority,
                style,
                badgeLabelFor(style)
        );
    }

    /**
     * Chọn duy nhất chiến dịch có độ ưu tiên cao nhất cho mỗi serviceId (không cộng dồn điểm ưu tiên,
     * đảm bảo mỗi dịch vụ chỉ xuất hiện 1 lần trong danh sách).
     */
    public static Map<Integer, ResolvedTier> selectHighestPriorityByService(List<AdvertisementCampaign> activeCampaigns) {
        Map<Integer, ResolvedTier> bestByService = new HashMap<>();
        if (activeCampaigns == null || activeCampaigns.isEmpty()) return bestByService;
        for (AdvertisementCampaign campaign : activeCampaigns) {
            if (campaign == null || campaign.getTargetId() == null) continue;
            ResolvedTier candidate = resolveFromCampaign(campaign);
            if (candidate == null || candidate.priority() <= 0) continue;
            bestByService.merge(campaign.getTargetId(), candidate, (existing, incoming) -> {
                if (incoming.priority() > existing.priority()) return incoming;
                if (incoming.priority() == existing.priority()
                        && incoming.campaignId() != null && existing.campaignId() != null
                        && incoming.campaignId() < existing.campaignId()) {
                    return incoming;
                }
                return existing;
            });
        }
        return bestByService;
    }

    /**
     * Khung thời gian luân phiên 30 phút hiện tại (epochSeconds / 1800).
     */
    public static long currentRotationBucket(Instant now) {
        return Math.floorDiv(now.getEpochSecond(), ROTATION_WINDOW_SECONDS);
    }

    /**
     * Sinh khóa sắp xếp xác định (deterministic) cho một dịch vụ trong khung thời gian 30 phút.
     * Cùng (serviceId, rotationBucket) luôn trả cùng 1 giá trị -> ổn định qua các trang phân trang và lần render,
     * nhưng xoay vòng công bằng mỗi 30 phút giữa các dịch vụ cùng cấp độ ưu tiên.
     */
    public static long deterministicRotationKey(int serviceId, long rotationBucket) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest((rotationBucket + ":svc:" + serviceId).getBytes(StandardCharsets.UTF_8));
            long value = 0L;
            for (int i = 0; i < 8; i++) {
                value = (value << 8) | (digest[i] & 0xFFL);
            }
            return value;
        } catch (Exception e) {
            // Fallback xác định nếu môi trường không có SHA-256
            long h = rotationBucket * 0x9E3779B97F4A7C15L ^ (serviceId * 0xBF58476D1CE4E5B9L);
            h ^= (h >>> 30);
            h *= 0xBF58476D1CE4E5B9L;
            h ^= (h >>> 27);
            return h;
        }
    }

    /**
     * Bộ so sánh chuẩn cho danh sách dịch vụ tại Backend (trước khi phân trang):
     *   1. effectiveAdPriority DESC (Cao cấp > Nổi bật > Cơ bản > Thông thường)
     *   2. Tiêu chí sắp xếp phụ theo lựa chọn của người dùng trong từng nhóm cùng priority:
     *      - price-asc / price-desc: giá biết trước tăng/giảm dần (giá thỏa thuận/null luôn ở cuối nhóm)
     *      - newest: serviceId DESC
     *      - recommended: nhóm quảng cáo (priority > 0) luân phiên xác định theo khung 30 phút;
     *                     nhóm thường (priority == 0) xếp mới nhất trước (serviceId DESC).
     *   3. Tie-breaker ổn định: serviceId DESC.
     */
    public static <T> Comparator<T> buildServiceComparator(
            String sortMode,
            long rotationBucket,
            java.util.function.ToIntFunction<T> priorityFn,
            java.util.function.ToIntFunction<T> serviceIdFn,
            java.util.function.Function<T, String> pricingTypeFn,
            java.util.function.Function<T, BigDecimal> priceFn
    ) {
        String normalizedSort = normalizeSort(sortMode);
        return (a, b) -> {
            int prioA = Math.max(0, priorityFn.applyAsInt(a));
            int prioB = Math.max(0, priorityFn.applyAsInt(b));
            if (prioA != prioB) {
                return Integer.compare(prioB, prioA);
            }

            if ("price-asc".equals(normalizedSort) || "price-desc".equals(normalizedSort)) {
                BigDecimal left = effectiveNumericPrice(pricingTypeFn.apply(a), priceFn.apply(a));
                BigDecimal right = effectiveNumericPrice(pricingTypeFn.apply(b), priceFn.apply(b));
                if (left == null && right != null) return 1;
                if (left != null && right == null) return -1;
                if (left != null && right != null) {
                    int cmp = left.compareTo(right);
                    if (cmp != 0) {
                        return "price-asc".equals(normalizedSort) ? cmp : -cmp;
                    }
                }
                return Integer.compare(serviceIdFn.applyAsInt(b), serviceIdFn.applyAsInt(a));
            }

            if ("newest".equals(normalizedSort)) {
                return Integer.compare(serviceIdFn.applyAsInt(b), serviceIdFn.applyAsInt(a));
            }

            // Chế độ Đề xuất (recommended): luân phiên công bằng mỗi 30 phút cho các gói cùng cấp độ quảng cáo
            if (prioA > 0) {
                long rotA = deterministicRotationKey(serviceIdFn.applyAsInt(a), rotationBucket);
                long rotB = deterministicRotationKey(serviceIdFn.applyAsInt(b), rotationBucket);
                int rotCmp = Long.compareUnsigned(rotA, rotB);
                if (rotCmp != 0) return rotCmp;
            }
            return Integer.compare(serviceIdFn.applyAsInt(b), serviceIdFn.applyAsInt(a));
        };
    }

    public static String normalizeSort(String sortMode) {
        if (sortMode == null || sortMode.isBlank()) return "recommended";
        return switch (sortMode.trim().toLowerCase(Locale.ROOT)) {
            case "price-asc", "price_asc" -> "price-asc";
            case "price-desc", "price_desc" -> "price-desc";
            case "newest" -> "newest";
            default -> "recommended";
        };
    }

    private static BigDecimal effectiveNumericPrice(String pricingType, BigDecimal price) {
        if ("NEGOTIABLE".equalsIgnoreCase(pricingType) || price == null) return null;
        return price;
    }
}
