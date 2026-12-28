/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · dịch vụ.
 * Phụ thuộc nội bộ gồm «CommunityPostResponse.java», «Post.java», «Service.java», «PostStatus.java», «PostType.java», «BadRequestException.java», «ResourceNotFoundException.java».
 * Được tham chiếu từ «CommunityController.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «CommunityFeedService», «Page», «Cursor», «mineCount», «one», «page», «candidates».
 * CommunityFeedService.java · F01741 · docs/modules/M08.md. Bảng liên quan gồm posts.
 */
package org.hlrcs.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.CommunityPostResponse;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.entity.enums.PostType;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «CommunityFeedService» trong phạm vi cộng đồng · dịch vụ. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CommunityFeedService {
    private static final int PAGE_SIZE = 8;
    private static final int SCAN_SIZE = 64;
    private final EntityManager em;
    private final PostRepository posts;
    private final CommunityService community;
    private final AuthService auth;
    private final ObjectMapper json;
    private final AdvertisementDeliveryService advertisementDelivery;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Page». */
    public record Page(List<CommunityPostResponse> items, String nextCursor, boolean hasMore, Map<String, Long> counts) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Cursor» (hỗ trợ offset khi sắp xếp ưu tiên theo gói quảng cáo). */
    private record Cursor(Integer id, LocalDateTime time, BigDecimal price, String scope, Integer offset) {}

    /*
     * Thao tác chính đi qua «posts.countByAuthor_UserId», «auth.getCurrentUser».
     * Trả về «long».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityController.myCount».
     * H07776 · posts.
     */
    public long mineCount() {
        return posts.countByAuthor_UserId(auth.getCurrentUser().getUserId());
    }

    /*
     * Thao tác chính đi qua «posts.findById», «post.getAuthor», «auth.getCurrentUser», «post.getStatus», «community.responses».
     * Đầu vào gồm «id» · định danh (Integer), «mine» (boolean).
     * Trả về «CommunityPostResponse».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(!allowed) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityController.feedPost», «CommunityController.myFeedPost».
     * H07777 · posts.
     */
    public CommunityPostResponse one(Integer id, boolean mine) {
        Post post = posts.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bài viết."));
        boolean allowed = mine ? post.getAuthor().getUserId().equals(auth.getCurrentUser().getUserId())
                : post.getStatus() == PostStatus.APPROVED;
        if (!allowed) throw new ResourceNotFoundException("Không tìm thấy bài viết.");
        CommunityPostResponse dto = community.responses(List.of(post), mine).get(0);
        var tier = advertisementDelivery.activeCommunityTiersByPostId().get(post.getPostId());
        return tier != null ? dto.withAdvertisement(tier) : dto;
    }

    /*
     * Thao tác chính đi qua «keyword.length», «auth.getCurrentUser», «normalize», «keyword.strip», «json.writeValueAsString».
     * Đầu vào gồm «mine» (boolean), «category» (String), «keyword» · từ khóa (String), «zone» (String), «sort» (String), «token» (String).
     * Trả về «Page».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(keyword.length() > 200 || !Set.of(…, …, …, …, …, …).contains(zone) || !Set.of(…, …, …, …).contains(sort)) → dừng bằng ngoại lệ», «(batch.isEmpty()) → thoát khối», «(matches.size() > PAGE_SIZE) → thoát khối».
     * Điểm gọi trong mã gồm «CommunityController.feed», «CommunityController.myFeed».
     */
    public Page page(boolean mine, String category, String keyword, String zone, String sort, String token) {
        PostType type = switch (category) {
            case "ALL" -> null;
            case "ROOM_TRANSFER" -> PostType.PASS_ROOM;
            case "ROOMMATE" -> PostType.ROOMMATE;
            case "SECOND_HAND" -> PostType.PASS_ITEM;
            default -> throw new BadRequestException("Chuyên mục không hợp lệ.");
        };
        if (keyword.length() > 200 || !Set.of("all", "tan-xa", "thach-hoa", "binh-yen", "cnc", "khac").contains(zone)
                || !Set.of("recommended", "newest", "oldest", "price-asc", "price-desc").contains(sort)) {
            throw new BadRequestException("Bộ lọc bài viết không hợp lệ.");
        }
        String effectiveSort = "recommended".equals(sort) ? "newest" : sort;
        Integer authorId = mine ? auth.getCurrentUser().getUserId() : null;
        String query = normalize(keyword.strip());
        String scope = json.writeValueAsString(Arrays.asList(authorId, category, query, zone, effectiveSort));
        Cursor after = decode(token, scope);
        Map<Integer, ServiceAdTierPolicy.ResolvedTier> activeTiersByPostId = advertisementDelivery.activeCommunityTiersByPostId();

        // Bảng tin công khai có bài viết quảng cáo -> lọc đúng tiêu chí trước, sắp xếp ưu tiên theo cấp gói
        // (Cao cấp 300 > Nổi bật 200 > Cơ bản 100 > Thường 0) TRƯỚC KHI phân trang để bài quảng cáo luôn đứng đầu.
        if (!mine && !activeTiersByPostId.isEmpty()) {
            return prioritizedPublicPage(type, query, zone, effectiveSort, scope, after, activeTiersByPostId);
        }

        var matches = new ArrayList<Post>();
        while (matches.size() <= PAGE_SIZE) {
            List<Post> batch = candidates(authorId, type, effectiveSort, after);
            if (batch.isEmpty()) break;
            for (Post post : batch) {
                after = cursor(post, scope, null);
                String name = post.getContactName() == null ? post.getAuthor().getFullName() : post.getContactName();
                String text = normalize(post.getTitle() + " " + post.getDescription() + " " + post.getLocation() + " " + name);
                if ((query.isEmpty() || text.contains(query)) && (zone.equals("all") || zone.equals(zone(post.getLocation())))) {
                    matches.add(post);
                    if (matches.size() > PAGE_SIZE) break;
                }
            }
            if (batch.size() < SCAN_SIZE) break;
        }
        boolean more = matches.size() > PAGE_SIZE;
        List<Post> visible = matches.subList(0, Math.min(PAGE_SIZE, matches.size()));
        String next = more ? Base64.getUrlEncoder().withoutPadding().encodeToString(
                json.writeValueAsBytes(cursor(visible.get(visible.size() - 1), scope, null))) : null;
        List<CommunityPostResponse> items = community.responses(visible, mine).stream()
                .map(item -> {
                    var tier = activeTiersByPostId.get(item.id());
                    return tier != null ? item.withAdvertisement(tier) : item;
                })
                .toList();
        return new Page(items, next, more, counts(authorId));
    }

    /**
     * Sắp xếp bảng tin công khai theo cấp độ gói quảng cáo tại Backend TRƯỚC KHI phân trang:
     *   1. Lọc đúng bài APPROVED theo chuyên mục, từ khóa và khu vực (không chèn bài khác chuyên mục).
     *   2. Sắp xếp: effective_ad_priority DESC (Cao cấp > Nổi bật > Cơ bản > Thông thường),
     *      sau đó áp dụng tiêu chí sắp xếp người dùng chọn trong từng nhóm cùng cấp (luân phiên công bằng 30 phút cho cùng cấp ở chế độ Mới nhất).
     *   3. Cắt trang ổn định bằng cursor offset, mỗi bài chỉ xuất hiện đúng 1 lần.
     */
    private Page prioritizedPublicPage(
            PostType type,
            String query,
            String zone,
            String sort,
            String scope,
            Cursor after,
            Map<Integer, ServiceAdTierPolicy.ResolvedTier> activeTiersByPostId) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Post> cq = cb.createQuery(Post.class);
        Root<Post> p = cq.from(Post.class);
        p.fetch("author");
        p.fetch("reviewer", JoinType.LEFT);
        var conditions = new ArrayList<Predicate>();
        conditions.add(cb.equal(p.get("status"), PostStatus.APPROVED));
        if (type != null) conditions.add(cb.equal(p.get("postType"), type));
        List<Post> allApproved = em.createQuery(cq.select(p).where(conditions.toArray(Predicate[]::new))).getResultList();

        var filtered = new ArrayList<Post>();
        for (Post post : allApproved) {
            String name = post.getContactName() == null ? post.getAuthor().getFullName() : post.getContactName();
            String text = normalize(post.getTitle() + " " + post.getDescription() + " " + post.getLocation() + " " + name);
            if ((query.isEmpty() || text.contains(query)) && (zone.equals("all") || zone.equals(zone(post.getLocation())))) {
                filtered.add(post);
            }
        }

        long rotationBucket = ServiceAdTierPolicy.currentRotationBucket(Instant.now());
        filtered.sort((a, b) -> {
            var tierA = activeTiersByPostId.get(a.getPostId());
            var tierB = activeTiersByPostId.get(b.getPostId());
            int prioA = tierA != null ? tierA.priority() : 0;
            int prioB = tierB != null ? tierB.priority() : 0;
            if (prioA != prioB) return Integer.compare(prioB, prioA);

            if ("price-asc".equals(sort) || "price-desc".equals(sort)) {
                BigDecimal left = a.getPrice();
                BigDecimal right = b.getPrice();
                if (left == null && right != null) return 1;
                if (left != null && right == null) return -1;
                if (left != null && right != null) {
                    int cmp = left.compareTo(right);
                    if (cmp != 0) return "price-asc".equals(sort) ? cmp : -cmp;
                }
            }

            if (prioA > 0 && "newest".equals(sort)) {
                long rotA = ServiceAdTierPolicy.deterministicRotationKey(a.getPostId(), rotationBucket);
                long rotB = ServiceAdTierPolicy.deterministicRotationKey(b.getPostId(), rotationBucket);
                int rotCmp = Long.compareUnsigned(rotA, rotB);
                if (rotCmp != 0) return rotCmp;
            }

            LocalDateTime timeA = a.getCreatedAt() != null ? a.getCreatedAt() : LocalDateTime.of(1970, 1, 1, 0, 0);
            LocalDateTime timeB = b.getCreatedAt() != null ? b.getCreatedAt() : LocalDateTime.of(1970, 1, 1, 0, 0);
            int timeCmp = "oldest".equals(sort) ? timeA.compareTo(timeB) : timeB.compareTo(timeA);
            if (timeCmp != 0) return timeCmp;
            return Integer.compare(b.getPostId(), a.getPostId());
        });

        int offset = after != null && after.offset() != null && after.offset() >= 0 ? after.offset() : 0;
        int from = Math.min(offset, filtered.size());
        int to = Math.min(filtered.size(), from + PAGE_SIZE);
        boolean more = to < filtered.size();
        List<Post> visible = filtered.subList(from, to);
        String next = more && !visible.isEmpty()
                ? Base64.getUrlEncoder().withoutPadding().encodeToString(
                        json.writeValueAsBytes(cursor(visible.get(visible.size() - 1), scope, to)))
                : null;

        // Chỉ gán isHero = true cho duy nhất bài Cao cấp (PREMIUM) đứng đầu tiên ở trang 1 (offset == 0)
        // Khi có nhiều bài Cao cấp, khóa luân phiên 30 phút ở trên đã xoay vòng công bằng ai đứng ở vị trí 0.
        List<CommunityPostResponse> baseItems = community.responses(visible, false);
        List<CommunityPostResponse> items = new ArrayList<>(baseItems.size());
        for (int i = 0; i < baseItems.size(); i++) {
            CommunityPostResponse item = baseItems.get(i);
            var tier = activeTiersByPostId.get(item.id());
            boolean isHero = (offset == 0 && i == 0 && tier != null && tier.isPremium());
            items.add(tier != null ? item.withAdvertisement(tier, isHero) : item);
        }
        return new Page(items, next, more, counts(null));
    }

    /*
     * Thao tác chính đi qua «em.getCriteriaBuilder», «cb.createQuery», «query.from», «p.fetch», «conditions.add».
     * Đầu vào gồm «authorId» (Integer), «type» · loại (PostType), «sort» (String), «after» (Cursor).
     * Trả về «List<Post>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityFeedService.page».
     */
    private List<Post> candidates(Integer authorId, PostType type, String sort, Cursor after) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Post> query = cb.createQuery(Post.class);
        Root<Post> p = query.from(Post.class);
        p.fetch("author");
        p.fetch("reviewer", JoinType.LEFT);
        var conditions = new ArrayList<Predicate>();
        conditions.add(authorId == null ? cb.equal(p.get("status"), PostStatus.APPROVED)
                : cb.equal(p.get("author").get("userId"), authorId));
        if (type != null) conditions.add(cb.equal(p.get("postType"), type));
        Expression<LocalDateTime> time = cb.coalesce(p.<LocalDateTime>get("createdAt"), LocalDateTime.of(1970, 1, 1, 0, 0));
        Path<Integer> id = p.get("postId");
        Predicate timeAfter = null;
        if (after != null) {
            Predicate later = sort.equals("oldest") ? cb.greaterThan(time, after.time()) : cb.lessThan(time, after.time());
            timeAfter = cb.or(later, cb.and(cb.equal(time, after.time()), cb.lessThan(id, after.id())));
        }
        var order = new ArrayList<Order>();
        if (sort.startsWith("price-")) {
            Path<BigDecimal> price = p.get("price");
            order.add(cb.asc(cb.<Integer>selectCase().when(cb.isNull(price), 1).otherwise(0)));
            order.add(sort.equals("price-asc") ? cb.asc(price) : cb.desc(price));
            if (after != null) {
                Predicate priceAfter = after.price() == null ? cb.and(cb.isNull(price), timeAfter)
                        : cb.or(cb.isNull(price), sort.equals("price-asc") ? cb.greaterThan(price, after.price()) : cb.lessThan(price, after.price()),
                                cb.and(cb.equal(price, after.price()), timeAfter));
                conditions.add(priceAfter);
            }
        } else if (after != null) {
            conditions.add(timeAfter);
        }
        order.add(sort.equals("oldest") ? cb.asc(time) : cb.desc(time));
        order.add(cb.desc(id));
        return em.createQuery(query.select(p).where(conditions.toArray(Predicate[]::new)).orderBy(order))
                .setMaxResults(SCAN_SIZE).getResultList();
    }

    /*
     * Thao tác chính đi qua «em.createQuery», «query.getResultList», «counts.put», «counts.compute».
     * Đầu vào gồm «authorId» (Integer).
     * Trả về «Map<String, Long>» với các giá trị trực tiếp như «counts».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityFeedService.page».
     */
    private Map<String, Long> counts(Integer authorId) {
        var query = authorId == null
                ? em.createQuery("select p.postType, count(p) from Post p where p.status = :status group by p.postType", Object[].class)
                    .setParameter("status", PostStatus.APPROVED)
                : em.createQuery("select p.postType, count(p) from Post p where p.author.userId = :author group by p.postType", Object[].class)
                    .setParameter("author", authorId);
        Map<String, Long> counts = new LinkedHashMap<>(Map.of("ALL", 0L, "ROOM_TRANSFER", 0L, "ROOMMATE", 0L, "SECOND_HAND", 0L));
        for (Object[] row : query.getResultList()) {
            String category = switch ((PostType) row[0]) {
                case PASS_ROOM -> "ROOM_TRANSFER";
                case ROOMMATE -> "ROOMMATE";
                case PASS_ITEM -> "SECOND_HAND";
            };
            long total = (Long) row[1];
            counts.put(category, total);
            counts.compute("ALL", (key, value) -> value + total);
        }
        return counts;
    }

    /*
     * Thao tác chính đi qua «post.getPostId», «post.getCreatedAt», «LocalDateTime.of», «post.getPrice».
     * Đầu vào gồm «post» (Post), «scope» (String).
     * Trả về «Cursor».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityFeedService.page».
     */
    private Cursor cursor(Post post, String scope, Integer offset) {
        return new Cursor(post.getPostId(), post.getCreatedAt() == null ? LocalDateTime.of(1970, 1, 1, 0, 0) : post.getCreatedAt(),
                post.getPrice(), scope, offset);
    }

    /*
     * Thao tác chính đi qua «token.isBlank», «token.length», «json.readValue», «Base64.getUrlDecoder», «token.getBytes».
     * Đầu vào gồm «token» (String), «scope» (String).
     * Trả về «Cursor» với các giá trị trực tiếp như «null», «cursor».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «IllegalArgumentException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(token == null || token.isBlank()) → trả về sớm», «(token.length() > 4096) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CommunityFeedService.page».
     */
    private Cursor decode(String token, String scope) {
        if (token == null || token.isBlank()) return null;
        try {
            if (token.length() > 4096) throw new IllegalArgumentException();
            Cursor cursor = json.readValue(Base64.getUrlDecoder().decode(token.getBytes(StandardCharsets.US_ASCII)), Cursor.class);
            if (cursor.id() == null || cursor.id() < 1 || cursor.time() == null || !scope.equals(cursor.scope())
                    || cursor.price() != null && cursor.price().signum() < 0) throw new IllegalArgumentException();
            return cursor;
        } catch (RuntimeException error) {
            throw new BadRequestException("Vị trí tải bài không hợp lệ. Vui lòng tải lại danh sách.");
        }
    }

    /*
     * Thao tác chính đi qua «Normalizer.normalize».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «CommunityFeedService.page», «CommunityFeedService.zone».
     */
    private static String normalize(String value) {
        return Normalizer.normalize(Objects.toString(value, ""), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").replace('đ', 'd').replace('Đ', 'd').toLowerCase(Locale.ROOT);
    }

    /*
     * Thao tác chính đi qua «normalize», «text.contains».
     * Đầu vào gồm «location» (String).
     * Trả về «String».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(text.contains(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «CommunityFeedService.page».
     */
    private static String zone(String location) {
        String text = normalize(location);
        if (text.contains("tan xa")) return "tan-xa";
        if (text.contains("thach hoa")) return "thach-hoa";
        if (text.contains("binh yen")) return "binh-yen";
        return text.contains("cong nghe cao") || text.contains("khu cnc") ? "cnc" : "khac";
    }
}
