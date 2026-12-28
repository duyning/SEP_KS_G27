/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Xây dựng và làm giàu snapshot thông tin phòng / nhà trọ cho tin nhắn hỏi phòng (ROOM_CARD / PROPERTY_CARD).
 * Luôn truy xuất dữ liệu thật từ DB (không tin giá/diện tích/hostId từ client) và không làm thay đổi snapshot lịch sử.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.PropertyDocumentRepository;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.RoomRepository;
import org.hlrcs.repository.RoomTypeImageRepository;
import org.hlrcs.repository.RoomTypeRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.net.URI;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * Tiện ích xử lý snapshot phòng/nhà trọ phía server cho luồng nhắn tin trực tiếp từ chi tiết phòng.
 * Tách riêng khỏi MessagingService để tránh phụ thuộc vòng tròn.
 */
@Component
@RequiredArgsConstructor
public class RoomInquirySnapshotHelper {

    public static final String KIND_ROOM_CARD = "ROOM_CARD";
    public static final String KIND_PROPERTY_CARD = "PROPERTY_CARD";
    public static final List<String> INQUIRY_KINDS = List.of(KIND_ROOM_CARD, KIND_PROPERTY_CARD);
    private static final Set<String> IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final PropertyRepository properties;
    private final RoomTypeRepository roomTypes;
    private final RoomRepository rooms;
    private final RoomTypeImageRepository roomTypeImages;
    private final PropertyDocumentRepository propertyDocuments;
    private final ObjectMapper json;

    /**
     * Snapshot bất biến được lưu vào cột room_card_json tại thời điểm gửi tin.
     * Chỉ chứa dữ liệu công khai của phòng/nhà trọ, tuyệt đối không lưu dữ liệu nhạy cảm.
     */
    public record RoomCardSnapshot(
            String kind,
            Integer propertyId,
            Integer roomTypeId,
            String propertyName,
            String roomTypeName,
            String thumbnailUrl,
            BigDecimal price,
            String priceUnit,
            Float areaSqm,
            String location,
            long availableRooms
    ) {}

    /**
     * Dữ liệu hiển thị RoomMessageCard trả về cho Frontend (gồm snapshot gốc + trạng thái thực tế hiện tại).
     */
    public record RoomCardView(
            String kind,
            Integer propertyId,
            Integer roomTypeId,
            String propertyName,
            String roomTypeName,
            String thumbnailUrl,
            BigDecimal price,
            String priceUnit,
            Float areaSqm,
            String location,
            long availableRooms,
            String liveStatus,
            String liveStatusLabel,
            BigDecimal currentPrice,
            String targetUrl,
            String publicDetailUrl,
            boolean available
    ) {}

    /** Kết quả kiểm tra tài nguyên phòng/nhà trọ công khai và chủ sở hữu thật từ DB. */
    public record ResolvedTarget(
            String kind,
            Integer referenceId,
            Property property,
            RoomType roomType,
            User owner,
            RoomCardSnapshot snapshot,
            RoomCardView view
    ) {}

    public boolean isInquiryKind(String kind) {
        return KIND_ROOM_CARD.equals(kind) || KIND_PROPERTY_CARD.equals(kind);
    }

    /**
     * Xác thực propertyId / roomTypeId từ DB, kiểm tra quyền hiển thị công khai và lấy chủ trọ thật.
     */
    public ResolvedTarget resolvePublicTarget(Integer propertyId, Integer roomTypeId, Integer viewerId) {
        if (propertyId == null || propertyId < 1) {
            throw new BadRequestException("Mã nhà trọ không hợp lệ.");
        }
        if (roomTypeId != null && roomTypeId < 1) {
            throw new BadRequestException("Mã loại phòng không hợp lệ.");
        }

        if (roomTypeId != null) {
            RoomType rt = roomTypes.findOne(PublicAccommodationPolicy.visible().and((root, query, cb) -> cb.and(
                    cb.equal(root.get("roomTypeId"), roomTypeId),
                    cb.equal(root.get("property").get("propertyId"), propertyId)
            ))).orElse(null);
            if (rt == null) {
                // Phân biệt sai cặp propertyId/roomTypeId với trường hợp phòng không còn hiển thị
                boolean existsUnderOtherProp = roomTypes.findById(roomTypeId)
                        .map(found -> !Objects.equals(found.getProperty().getPropertyId(), propertyId))
                        .orElse(false);
                if (existsUnderOtherProp) {
                    throw new BadRequestException("Loại phòng không thuộc nhà trọ đã chọn.");
                }
                throw new ResourceNotFoundException("Phòng trọ này hiện không còn hiển thị công khai.");
            }
            Property property = rt.getProperty();
            User owner = property.getOwner();
            RoomCardSnapshot snap = buildRoomTypeSnapshot(property, rt);
            RoomCardView view = toLiveView(snap, property, rt, viewerId);
            return new ResolvedTarget(KIND_ROOM_CARD, rt.getRoomTypeId(), property, rt, owner, snap, view);
        }

        // Trường hợp chỉ truyền propertyId (hỏi chung về nhà trọ)
        Property property = properties.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Nhà trọ này hiện không còn hiển thị công khai."));
        List<RoomType> visibleTypes = roomTypes.findAll(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                cb.equal(root.get("property").get("propertyId"), propertyId)), Sort.by("price", "roomTypeId"));
        if (visibleTypes.isEmpty() || !isPropertyPublic(property)) {
            throw new ResourceNotFoundException("Nhà trọ này hiện không còn hiển thị công khai.");
        }
        RoomType representative = visibleTypes.get(0);
        RoomCardSnapshot snap = buildPropertySnapshot(property, representative, visibleTypes);
        RoomCardView view = toLiveView(snap, property, representative, viewerId);
        return new ResolvedTarget(KIND_PROPERTY_CARD, property.getPropertyId(), property, representative, property.getOwner(), snap, view);
    }

    /**
     * Tạo snapshot JSON phía server khi gửi tin nhắn kèm ngữ cảnh ROOM_CARD hoặc PROPERTY_CARD.
     * Đảm bảo chủ sở hữu nhà trọ phải là một trong hai người tham gia hội thoại (chống giả mạo phòng của chủ khác).
     */
    public ResolvedTarget resolveForSend(String kind, Integer referenceId, Integer viewerId, Integer peerId) {
        if (!isInquiryKind(kind) || referenceId == null || referenceId < 1) {
            throw new BadRequestException("Thông tin phòng đính kèm không hợp lệ.");
        }
        ResolvedTarget resolved;
        if (KIND_ROOM_CARD.equals(kind)) {
            RoomType rt = roomTypes.findOne(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                    cb.equal(root.get("roomTypeId"), referenceId)))
                    .orElseThrow(() -> new BadRequestException("Loại phòng không còn công khai để đính kèm."));
            resolved = resolvePublicTarget(rt.getProperty().getPropertyId(), rt.getRoomTypeId(), viewerId);
        } else {
            resolved = resolvePublicTarget(referenceId, null, viewerId);
        }
        Integer ownerId = resolved.owner().getUserId();
        boolean participantIsOwner = Objects.equals(ownerId, viewerId) || Objects.equals(ownerId, peerId);
        if (!participantIsOwner) {
            throw new BadRequestException("Phòng đính kèm không thuộc chủ trọ trong cuộc trò chuyện này.");
        }
        return resolved;
    }

    public String serializeSnapshot(RoomCardSnapshot snapshot) {
        if (snapshot == null) return null;
        return json.writeValueAsString(snapshot);
    }

    public RoomCardSnapshot parseSnapshot(String rawJson) {
        if (rawJson == null || rawJson.isBlank()) return null;
        try {
            return json.readValue(rawJson, RoomCardSnapshot.class);
        } catch (Exception ignored) {
            return null;
        }
    }

    /**
     * Đọc lại tin nhắn lịch sử: giữ nguyên snapshot giá/tên/ảnh lúc gửi, đồng thời bổ sung trạng thái thực tế hiện tại.
     */
    public MessagingService.Reference buildReferenceFromMessage(String kind, Integer referenceId, String roomCardJson, Integer viewerId) {
        RoomCardSnapshot snap = parseSnapshot(roomCardJson);
        if (snap == null) {
            // Fallback an toàn cho bản ghi chưa có snapshot JSON
            try {
                ResolvedTarget live = KIND_ROOM_CARD.equals(kind)
                        ? resolveLiveByRoomTypeId(referenceId, viewerId)
                        : resolvePublicTarget(referenceId, null, viewerId);
                if (live != null) {
                    return toReference(live.view());
                }
            } catch (Exception ignored) {
                // Trả về trạng thái không còn hiển thị
            }
            RoomCardView unavailable = new RoomCardView(
                    kind, null, KIND_ROOM_CARD.equals(kind) ? referenceId : null,
                    "Nhà trọ", "Phòng không còn khả dụng", null, null, "đ/tháng",
                    null, null, 0, "UNAVAILABLE", "Phòng không còn khả dụng",
                    null, null, null, false
            );
            return toReference(unavailable);
        }

        Property property = snap.propertyId() == null ? null : properties.findById(snap.propertyId()).orElse(null);
        RoomType rt = snap.roomTypeId() == null ? null : roomTypes.findById(snap.roomTypeId()).orElse(null);
        RoomCardView view = toLiveView(snap, property, rt, viewerId);
        return toReference(view);
    }

    private ResolvedTarget resolveLiveByRoomTypeId(Integer roomTypeId, Integer viewerId) {
        if (roomTypeId == null || roomTypeId < 1) return null;
        RoomType rt = roomTypes.findById(roomTypeId).orElse(null);
        if (rt == null || rt.getProperty() == null) return null;
        return resolvePublicTarget(rt.getProperty().getPropertyId(), rt.getRoomTypeId(), viewerId);
    }

    public MessagingService.Reference toReference(RoomCardView view) {
        String title = view.roomTypeName() != null && !view.roomTypeName().isBlank()
                ? view.roomTypeName()
                : view.propertyName();
        String subtitle = view.propertyName();
        return new MessagingService.Reference(
                view.kind(),
                KIND_ROOM_CARD.equals(view.kind()) && view.roomTypeId() != null ? view.roomTypeId() : view.propertyId(),
                title,
                view.targetUrl(),
                view.available(),
                null,
                subtitle,
                view
        );
    }

    private RoomCardSnapshot buildRoomTypeSnapshot(Property property, RoomType rt) {
        long availableRooms = rooms.countPublicVacancies(List.of(rt.getRoomTypeId())).stream()
                .mapToLong(RoomRepository.VacancyCount::getAvailableRooms)
                .sum();
        String thumb = resolveThumbnail(property, rt);
        return new RoomCardSnapshot(
                KIND_ROOM_CARD,
                property.getPropertyId(),
                rt.getRoomTypeId(),
                property.getName(),
                rt.getRoomType(),
                thumb,
                rt.getPrice(),
                "đ/tháng",
                rt.getAreaSqm(),
                property.getAddress(),
                availableRooms
        );
    }

    private RoomCardSnapshot buildPropertySnapshot(Property property, RoomType representative, List<RoomType> visibleTypes) {
        List<Integer> ids = visibleTypes.stream().map(RoomType::getRoomTypeId).toList();
        long totalVacant = rooms.countPublicVacancies(ids).stream()
                .mapToLong(RoomRepository.VacancyCount::getAvailableRooms)
                .sum();
        String thumb = resolvePropertyCover(property);
        if (thumb == null && representative != null) {
            thumb = resolveThumbnail(property, representative);
        }
        return new RoomCardSnapshot(
                KIND_PROPERTY_CARD,
                property.getPropertyId(),
                representative != null ? representative.getRoomTypeId() : null,
                property.getName(),
                property.getName(),
                thumb,
                representative != null ? representative.getPrice() : null,
                "đ/tháng",
                representative != null ? representative.getAreaSqm() : null,
                property.getAddress(),
                totalVacant
        );
    }

    private RoomCardView toLiveView(RoomCardSnapshot snap, Property property, RoomType rt, Integer viewerId) {
        boolean viewerIsOwner = property != null && property.getOwner() != null
                && Objects.equals(property.getOwner().getUserId(), viewerId);
        boolean publiclyVisible = isTargetCurrentlyPublic(snap.kind(), property, rt);

        String publicDetailUrl = (snap.propertyId() != null && snap.roomTypeId() != null)
                ? "/properties/detail?propertyId=" + snap.propertyId() + "&roomTypeId=" + snap.roomTypeId()
                : (snap.propertyId() != null ? "/search?q=" + snap.propertyId() : null);
        String hostDetailUrl = snap.propertyId() != null
                ? "/host/room-types?propertyId=" + snap.propertyId()
                : null;
        String targetUrl = viewerIsOwner
                ? (publiclyVisible && publicDetailUrl != null ? publicDetailUrl : hostDetailUrl)
                : (publiclyVisible ? publicDetailUrl : null);

        if (!publiclyVisible) {
            return new RoomCardView(
                    snap.kind(), snap.propertyId(), snap.roomTypeId(),
                    snap.propertyName(), snap.roomTypeName(), snap.thumbnailUrl(),
                    snap.price(), snap.priceUnit(), snap.areaSqm(), snap.location(),
                    0L, "UNAVAILABLE", "Phòng không còn khả dụng",
                    null, viewerIsOwner ? hostDetailUrl : null, null, false
            );
        }

        long liveAvailable = snap.availableRooms();
        BigDecimal livePrice = snap.price();
        if (rt != null) {
            liveAvailable = rooms.countPublicVacancies(List.of(rt.getRoomTypeId())).stream()
                    .mapToLong(RoomRepository.VacancyCount::getAvailableRooms)
                    .sum();
            livePrice = rt.getPrice();
        }

        String liveStatus = "AVAILABLE";
        String liveStatusLabel = liveAvailable > 0 ? "Còn " + liveAvailable + " phòng trống" : "Đã hết phòng";
        if (liveAvailable <= 0) {
            liveStatus = "SOLD_OUT";
            liveStatusLabel = "Đã hết phòng";
        } else if (snap.price() != null && livePrice != null && snap.price().compareTo(livePrice) != 0) {
            liveStatus = "PRICE_UPDATED";
            liveStatusLabel = "Giá phòng đã được cập nhật";
        }

        return new RoomCardView(
                snap.kind(), snap.propertyId(), snap.roomTypeId(),
                snap.propertyName(), snap.roomTypeName(), snap.thumbnailUrl(),
                snap.price(), snap.priceUnit(), snap.areaSqm(), snap.location(),
                liveAvailable, liveStatus, liveStatusLabel,
                livePrice, targetUrl, publicDetailUrl, true
        );
    }

    private boolean isPropertyPublic(Property property) {
        return property != null
                && "ACTIVE".equals(property.getStatus())
                && !property.isReverificationRequired()
                && property.getRegistration() != null
                && property.getRegistration().getStatus() == RegistrationStatus.APPROVED
                && property.getOwner() != null
                && property.getOwner().getStatus() == UserStatus.ACTIVE;
    }

    private boolean isTargetCurrentlyPublic(String kind, Property property, RoomType rt) {
        if (!isPropertyPublic(property)) return false;
        if (KIND_ROOM_CARD.equals(kind)) {
            if (rt == null || rt.getProperty() == null
                    || !Objects.equals(rt.getProperty().getPropertyId(), property.getPropertyId())) {
                return false;
            }
            return roomTypes.exists(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                    cb.equal(root.get("roomTypeId"), rt.getRoomTypeId())));
        }
        return roomTypes.exists(PublicAccommodationPolicy.visible().and((root, query, cb) ->
                cb.equal(root.get("property").get("propertyId"), property.getPropertyId())));
    }

    private String resolveThumbnail(Property property, RoomType rt) {
        if (rt != null) {
            for (var img : roomTypeImages.findPublicImageMetadata(List.of(rt.getRoomTypeId()))) {
                String url = IMAGE_TYPES.contains(Objects.toString(img.getContentType(), ""))
                        ? "/api/properties/" + property.getPropertyId() + "/room-types/" + rt.getRoomTypeId() + "/images/" + img.getImageId()
                        : safeImageUrl(img.getImageUrl());
                if (url != null) return url;
            }
            String fallback = safeImageUrl(rt.getImageUrl());
            if (fallback != null) return fallback;
        }
        return resolvePropertyCover(property);
    }

    private String resolvePropertyCover(Property property) {
        if (property == null || property.getRegistration() == null) return null;
        return propertyDocuments.findByRegistration_RegistrationIdOrderByDocumentIdAsc(property.getRegistration().getRegistrationId())
                .stream()
                .filter(file -> Objects.toString(file.getDocumentType(), "").matches("PHOTO_\\d+")
                        && IMAGE_TYPES.contains(Objects.toString(file.getContentType(), "")))
                .findFirst()
                .map(file -> "/api/public/properties/photos/" + file.getDocumentId())
                .orElse(null);
    }

    private String safeImageUrl(String value) {
        if (value == null || value.isBlank()) return null;
        String trimmed = value.trim();
        if (trimmed.startsWith("/")) return trimmed;
        try {
            URI uri = URI.create(trimmed);
            String scheme = uri.getScheme();
            if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
                return trimmed;
            }
        } catch (Exception ignored) {
            return null;
        }
        return null;
    }
}
