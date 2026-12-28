/*
 * Module Dịch vụ và xét duyệt · Backend Spring Boot.
 * Tiếp nhận yêu cầu HTTP công khai cho danh mục dịch vụ:
 *   - GET /api/services          : danh sách dịch vụ công khai (hỗ trợ lọc categoryId, q, area, sắp xếp sort, phân trang tùy chọn page/size)
 *   - GET /api/services/catalog  : danh sách dịch vụ công khai đã lọc, ưu tiên quảng cáo theo cấp độ gói và phân trang tại Backend
 *   - GET /api/services/categories : danh mục dịch vụ từ database
 *   - GET /api/services/{id}     : chi tiết dịch vụ công khai kèm metadata quảng cáo (không lộ dữ liệu thanh toán riêng tư)
 *   - GET /api/services/{id}/image : ảnh dịch vụ công khai
 *
 * Nguyên tắc sắp xếp ưu tiên quảng cáo tại Backend (trước khi phân trang):
 *   1. Lọc đúng dịch vụ công khai hợp lệ theo danh mục, khu vực, từ khóa trước.
 *   2. Gắn tối đa 1 chiến dịch quảng cáo hợp lệ có độ ưu tiên cao nhất cho mỗi dịch vụ (không trùng lặp, không cộng dồn).
 *   3. Sắp xếp: effective_ad_priority DESC -> tiêu chí người dùng chọn trong từng nhóm (với Đề xuất: luân phiên công bằng mỗi 30 phút).
 *   4. Phân trang sau khi đã sắp xếp đầy đủ.
 */
package org.hlrcs.controller;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.ServiceCategoryRepository;
import org.hlrcs.repository.ServiceRepository;
import org.hlrcs.service.AdvertisementDeliveryService;
import org.hlrcs.service.ServiceAdTierPolicy;
import org.hlrcs.service.ServicePublicationService;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.util.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/services")
public class PublicServiceController {

    private static final String ALL_AREAS_LABEL = "Tất cả các khu vực";

    private final ServiceRepository services;
    private final ServiceCategoryRepository categories;
    private final ServicePublicationService publication;
    private final AdvertisementDeliveryService advertisementDelivery;

    /**
     * Metadata quảng cáo công khai cho thẻ dịch vụ (tuyệt đối không trả dữ liệu thanh toán/giao dịch riêng tư).
     * Bổ sung tier (PREMIUM / FEATURED / BASIC) và isHero (chỉ true cho đúng 1 bài Cao cấp dẫn đầu trang 1).
     */
    public record AdvertisementBadgeView(
            Long campaignId,
            String packageName,
            String tier,
            int priority,
            String displayStyle,
            String badgeLabel,
            boolean isHero
    ) {
        public AdvertisementBadgeView(Long campaignId, String packageName, int priority,
                                      String displayStyle, String badgeLabel) {
            this(campaignId, packageName,
                    "GOLD".equalsIgnoreCase(displayStyle) ? "PREMIUM"
                            : "PURPLE".equalsIgnoreCase(displayStyle) ? "FEATURED"
                            : "TEAL".equalsIgnoreCase(displayStyle) ? "BASIC" : "NORMAL",
                    priority, displayStyle, badgeLabel, false);
        }
    }

    /**
     * DTO một dịch vụ công khai (giữ nguyên các trường cũ và bổ sung isSponsored + advertisement theo chuẩn phân cấp).
     */
    public record Listing(
            Integer serviceId,
            String serviceName,
            Integer categoryId,
            String categoryName,
            String description,
            String pricingType,
            BigDecimal price,
            String serviceArea,
            String contactPhone,
            String contactEmail,
            String providerName,
            Integer providerId,
            String pricingLabel,
            String activeState,
            boolean publicEligible,
            String imageUrl,
            List<String> imageUrls,
            String customServiceAreas,
            String priceUnit,
            boolean sponsored,
            @JsonProperty("isSponsored") boolean isSponsored,
            Long adCampaignId,
            String adLabel,
            AdvertisementBadgeView advertisement
    ) {
        public Listing(Integer serviceId, String serviceName, Integer categoryId, String categoryName,
                       String description, String pricingType, BigDecimal price, String serviceArea,
                       String contactPhone, String contactEmail, String providerName, Integer providerId,
                       String pricingLabel, String activeState, boolean publicEligible, String imageUrl, List<String> imageUrls,
                       String customServiceAreas, String priceUnit) {
            this(serviceId, serviceName, categoryId, categoryName, description, pricingType, price, serviceArea,
                    contactPhone, contactEmail, providerName, providerId, pricingLabel, activeState, publicEligible,
                    imageUrl, imageUrls, customServiceAreas, priceUnit, false, false, null, null, null);
        }
    }

    /** Kết quả phân trang tại Backend sau khi đã lọc và sắp xếp ưu tiên quảng cáo theo cấp độ gói. */
    public record CatalogPage(
            List<Listing> items,
            int totalItems,
            int page,
            int size,
            int totalPages,
            boolean hasSponsored,
            List<String> areas
    ) {}

    public record Category(Integer categoryId, String name) {}

    private Integer positiveId(String value) {
        if (value == null || !value.matches("[1-9]\\d{0,9}") || Long.parseLong(value) > Integer.MAX_VALUE) {
            throw new BadRequestException("Mã dịch vụ hoặc danh mục không hợp lệ.");
        }
        return Integer.valueOf(value);
    }

    private String pricingLabel(org.hlrcs.entity.Service row) {
        if ("NEGOTIABLE".equals(row.getPricingType())) return "Thỏa thuận";
        if (row.getPrice() == null) return "Liên hệ báo giá";
        var format = java.text.NumberFormat.getNumberInstance(java.util.Locale.forLanguageTag("vi-VN"));
        format.setMaximumFractionDigits(2);
        return ("FROM".equals(row.getPricingType()) ? "Từ " : "") + format.format(row.getPrice()) + " VNĐ";
    }

    private Listing dto(org.hlrcs.entity.Service row, ServiceAdTierPolicy.ResolvedTier tier) {
        return dto(row, tier, false);
    }

    private Listing dto(org.hlrcs.entity.Service row, ServiceAdTierPolicy.ResolvedTier tier, boolean isHero) {
        String providerName = row.getRegistration().getApplicantName();
        if (providerName == null || providerName.isBlank()) providerName = row.getProvider().getFullName();
        boolean isSponsored = tier != null && tier.priority() > 0;
        boolean effectiveHero = isSponsored && isHero && tier.isPremium();
        AdvertisementBadgeView badgeView = isSponsored
                ? new AdvertisementBadgeView(
                        tier.campaignId(),
                        tier.packageName(),
                        tier.tier(),
                        tier.priority(),
                        tier.displayStyle().name(),
                        tier.badgeLabel(),
                        effectiveHero
                )
                : null;
        return new Listing(
                row.getServiceId(),
                row.getServiceName(),
                row.getCategory().getCategoryId(),
                row.getCategory().getName(),
                row.getDescription(),
                row.getPricingType(),
                row.getPrice(),
                row.getServiceArea(),
                row.getContactInfo(),
                row.getContactEmail(),
                providerName,
                row.getProvider().getUserId(),
                pricingLabel(row),
                row.getStatus(),
                true,
                row.getRegistration().getImageContent() == null ? null : "/api/services/" + row.getServiceId() + "/image?v=" + row.getRevision(),
                java.util.stream.IntStream.range(0, row.getRegistration().imageCount())
                        .mapToObj(i -> "/api/services/" + row.getServiceId() + "/image?index=" + i + "&v=" + row.getRevision())
                        .toList(),
                row.getCustomServiceAreas(),
                row.getPriceUnit(),
                isSponsored,
                isSponsored,
                isSponsored ? tier.campaignId() : null,
                isSponsored ? tier.badgeLabel() : null,
                badgeView
        );
    }

    @GetMapping("/{id}/image")
    @Transactional(readOnly = true)
    public org.springframework.http.ResponseEntity<byte[]> image(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int index) {
        var row = services.findById(positiveId(id)).filter(publication::isPublic)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh dịch vụ."));
        var source = row.getRegistration();
        if (source.getImageContent() == null) throw new ResourceNotFoundException("Không tìm thấy ảnh dịch vụ.");
        var selected = source.imageAt(index);
        return org.springframework.http.ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(selected.getContentType()))
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(org.springframework.http.CacheControl.noStore())
                .body(selected.getContent());
    }

    /**
     * Endpoint danh sách dịch vụ công khai (tương thích ngược hoàn toàn).
     * Lọc theo danh mục / khu vực / từ khóa và sắp xếp ưu tiên quảng cáo theo cấp độ gói trực tiếp tại Backend.
     * Nếu truyền kèm page & size sẽ thực hiện phân trang sau khi đã sắp xếp đầy đủ.
     */
    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<Listing>> list(
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String area,
            @RequestParam(required = false, defaultValue = "recommended") String sort,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        List<Listing> ordered = queryOrderedListings(categoryId, q, area, sort);
        if (page != null || size != null) {
            int safeSize = Math.max(1, Math.min(48, size != null ? size : 12));
            int totalPages = Math.max(1, (int) Math.ceil(ordered.size() / (double) safeSize));
            int safePage = Math.min(totalPages, Math.max(1, page != null ? page : 1));
            int from = (safePage - 1) * safeSize;
            int to = Math.min(ordered.size(), from + safeSize);
            List<Listing> slice = from < to ? new ArrayList<>(ordered.subList(from, to)) : List.of();
            return ApiResponse.success(safePage == 1 ? markSinglePremiumHero(slice) : slice);
        }
        return ApiResponse.success(markSinglePremiumHero(ordered));
    }

    /**
     * Endpoint danh mục dịch vụ có phân trang tại Backend (ưu tiên toàn bộ quảng cáo theo cấp độ gói trước khi cắt trang).
     */
    @GetMapping("/catalog")
    @Transactional(readOnly = true)
    public ApiResponse<CatalogPage> catalog(
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String area,
            @RequestParam(required = false, defaultValue = "recommended") String sort,
            @RequestParam(required = false, defaultValue = "1") int page,
            @RequestParam(required = false, defaultValue = "12") int size) {
        // Danh sách khu vực thực tế từ tất cả dịch vụ công khai (để dropdown khu vực luôn đầy đủ)
        List<org.hlrcs.entity.Service> allPublic = services.findByStatusOrderByServiceIdDesc("ACTIVE")
                .stream().filter(publication::isPublic).toList();
        List<String> availableAreas = extractAvailableAreas(allPublic);

        List<Listing> ordered = buildOrderedListings(allPublic, categoryId, q, area, sort);
        int safeSize = Math.max(1, Math.min(48, size));
        int totalItems = ordered.size();
        int totalPages = Math.max(1, (int) Math.ceil(totalItems / (double) safeSize));
        int safePage = Math.min(totalPages, Math.max(1, page));
        int from = (safePage - 1) * safeSize;
        int to = Math.min(totalItems, from + safeSize);
        List<Listing> rawPageItems = from < to ? new ArrayList<>(ordered.subList(from, to)) : List.of();
        // Chỉ chọn tối đa 1 dịch vụ Cao cấp (PREMIUM) đầu tiên trên trang 1 làm Hero Banner (luân phiên công bằng mỗi 30 phút)
        List<Listing> pageItems = safePage == 1 ? markSinglePremiumHero(rawPageItems) : rawPageItems;
        boolean hasSponsored = ordered.stream().anyMatch(Listing::isSponsored);

        return ApiResponse.success(new CatalogPage(
                pageItems,
                totalItems,
                safePage,
                safeSize,
                totalPages,
                hasSponsored,
                availableAreas
        ));
    }

    @GetMapping("/categories")
    public ApiResponse<List<Category>> categories() {
        return ApiResponse.success(categories.findAll(org.springframework.data.domain.Sort.by("categoryId"))
                .stream().map(c -> new Category(c.getCategoryId(), c.getName())).toList());
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ApiResponse<Listing> detail(@PathVariable String id) {
        var tiersByServiceId = advertisementDelivery.activeServiceTiersByServiceId();
        return ApiResponse.success(services.findById(positiveId(id))
                .filter(publication::isPublic)
                .map(row -> dto(row, tiersByServiceId.get(row.getServiceId())))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ công khai.")));
    }

    // ==================== INTERNAL FILTER & PRIORITY SORT HELPERS ====================

    private List<Listing> queryOrderedListings(String categoryId, String q, String area, String sort) {
        Integer resolvedCategoryId = (categoryId == null || categoryId.isBlank() || "all".equalsIgnoreCase(categoryId))
                ? null : positiveId(categoryId);
        List<org.hlrcs.entity.Service> rows = resolvedCategoryId == null
                ? services.findByStatusOrderByServiceIdDesc("ACTIVE")
                : services.findByStatusAndCategory_CategoryIdOrderByServiceIdDesc("ACTIVE", resolvedCategoryId);
        List<org.hlrcs.entity.Service> publicRows = rows.stream().filter(publication::isPublic).toList();
        return buildOrderedListings(publicRows, null, q, area, sort);
    }

    private List<Listing> buildOrderedListings(
            List<org.hlrcs.entity.Service> publicRows,
            String categoryId,
            String q,
            String area,
            String sort) {
        Integer resolvedCategoryId = (categoryId == null || categoryId.isBlank() || "all".equalsIgnoreCase(categoryId))
                ? null : positiveId(categoryId);
        String normalizedArea = (area == null || area.isBlank() || "all".equalsIgnoreCase(area))
                ? null : normalizeText(area);
        List<String> queryTerms = normalizeTerms(q);

        // Bước 1: Lọc đúng dịch vụ khớp danh mục, khu vực và từ khóa TRƯỚC khi áp dụng ưu tiên quảng cáo
        Map<Integer, ServiceAdTierPolicy.ResolvedTier> tiersByServiceId = advertisementDelivery.activeServiceTiersByServiceId();
        List<Listing> filtered = new ArrayList<>();
        Set<Integer> seenServiceIds = new HashSet<>();

        for (org.hlrcs.entity.Service row : publicRows) {
            if (!seenServiceIds.add(row.getServiceId())) continue;
            if (resolvedCategoryId != null
                    && (row.getCategory() == null || !resolvedCategoryId.equals(row.getCategory().getCategoryId()))) {
                continue;
            }
            if (normalizedArea != null && !matchesArea(row, normalizedArea)) {
                continue;
            }
            if (!queryTerms.isEmpty() && !matchesQuery(row, queryTerms)) {
                continue;
            }
            filtered.add(dto(row, tiersByServiceId.get(row.getServiceId())));
        }

        // Bước 2: Sắp xếp theo effective_ad_priority DESC -> tiêu chí người dùng chọn / luân phiên 30 phút trong cùng nhóm
        long rotationBucket = ServiceAdTierPolicy.currentRotationBucket(Instant.now());
        filtered.sort(ServiceAdTierPolicy.buildServiceComparator(
                sort,
                rotationBucket,
                item -> item.advertisement() != null ? item.advertisement().priority() : 0,
                Listing::serviceId,
                Listing::pricingType,
                Listing::price
        ));
        return filtered;
    }

    /**
     * Đánh dấu duy nhất 1 dịch vụ Cao cấp (PREMIUM / GOLD) đứng đầu danh sách làm Hero Banner trên trang 1.
     * - Nếu không có bài Cao cấp -> không gán isHero (tuyệt đối không tự nâng gói Nổi bật / Cơ bản thành Hero).
     * - Các bài Cao cấp còn lại giữ isHero = false và hiển thị dưới dạng thẻ viền vàng trong grid phía dưới.
     */
    private static List<Listing> markSinglePremiumHero(List<Listing> items) {
        if (items == null || items.isEmpty()) return items;
        Listing first = items.get(0);
        if (first.advertisement() == null || !"PREMIUM".equalsIgnoreCase(first.advertisement().tier())) {
            return items;
        }
        AdvertisementBadgeView oldBadge = first.advertisement();
        AdvertisementBadgeView heroBadge = new AdvertisementBadgeView(
                oldBadge.campaignId(),
                oldBadge.packageName(),
                oldBadge.tier(),
                oldBadge.priority(),
                oldBadge.displayStyle(),
                oldBadge.badgeLabel(),
                true
        );
        List<Listing> copy = new ArrayList<>(items);
        copy.set(0, new Listing(
                first.serviceId(), first.serviceName(), first.categoryId(), first.categoryName(),
                first.description(), first.pricingType(), first.price(), first.serviceArea(),
                first.contactPhone(), first.contactEmail(), first.providerName(), first.providerId(),
                first.pricingLabel(), first.activeState(), first.publicEligible(), first.imageUrl(),
                first.imageUrls(), first.customServiceAreas(), first.priceUnit(),
                first.sponsored(), first.isSponsored(), first.adCampaignId(), first.adLabel(), heroBadge
        ));
        return copy;
    }

    private static List<String> extractAvailableAreas(List<org.hlrcs.entity.Service> publicRows) {
        Map<String, String> unique = new HashMap<>();
        String allNorm = normalizeText(ALL_AREAS_LABEL);
        for (org.hlrcs.entity.Service row : publicRows) {
            for (String part : splitAreas(combinedAreaText(row))) {
                String norm = normalizeText(part);
                if (!norm.isEmpty() && !norm.equals(allNorm)) {
                    unique.putIfAbsent(norm, part);
                }
            }
        }
        List<String> result = new ArrayList<>(unique.values());
        result.sort((a, b) -> java.text.Collator.getInstance(Locale.forLanguageTag("vi")).compare(a, b));
        return result;
    }

    private static boolean matchesArea(org.hlrcs.entity.Service row, String normalizedTargetArea) {
        if (normalizeText(row.getServiceArea()).equals(normalizeText(ALL_AREAS_LABEL))) {
            return true;
        }
        for (String part : splitAreas(combinedAreaText(row))) {
            if (normalizeText(part).equals(normalizedTargetArea)) {
                return true;
            }
        }
        return false;
    }

    private static boolean matchesQuery(org.hlrcs.entity.Service row, List<String> terms) {
        String providerName = row.getRegistration() != null && row.getRegistration().getApplicantName() != null
                && !row.getRegistration().getApplicantName().isBlank()
                ? row.getRegistration().getApplicantName()
                : (row.getProvider() != null ? row.getProvider().getFullName() : "");
        String haystack = normalizeText(String.join(" ",
                Objects.toString(row.getServiceName(), ""),
                Objects.toString(providerName, ""),
                Objects.toString(row.getDescription(), ""),
                combinedAreaText(row)
        ));
        for (String term : terms) {
            if (!haystack.contains(term)) return false;
        }
        return true;
    }

    private static String combinedAreaText(org.hlrcs.entity.Service row) {
        String base = Objects.toString(row.getServiceArea(), "").trim();
        String custom = Objects.toString(row.getCustomServiceAreas(), "").trim();
        if (custom.isEmpty()) return base;
        if (base.isEmpty()) return custom;
        return base + ", " + custom;
    }

    private static List<String> splitAreas(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        List<String> parts = new ArrayList<>();
        for (String token : raw.split("[,;\\n]+")) {
            String trimmed = token.trim();
            if (!trimmed.isEmpty()) parts.add(trimmed);
        }
        return parts;
    }

    private static List<String> normalizeTerms(String query) {
        String norm = normalizeText(query);
        if (norm.isEmpty()) return List.of();
        return Arrays.stream(norm.split(" ")).filter(s -> !s.isBlank()).toList();
    }

    private static String normalizeText(String raw) {
        if (raw == null) return "";
        String decomposed = Normalizer.normalize(raw, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'd')
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", " ")
                .trim();
        return decomposed;
    }
}
