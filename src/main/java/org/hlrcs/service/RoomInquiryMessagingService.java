/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Điều phối luồng hỏi phòng trực tiếp từ trang chi tiết nhà trọ/loại phòng:
 * - Không tạo hội thoại rỗng trước khi người thuê thực sự gửi tin.
 * - Không tự động gửi tin nhắn hoặc tạo thông báo khi chỉ mở khung chat.
 * - Xác định chủ trọ thật từ DB theo propertyId, chống nhắn tin cho chính mình.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.DirectConversation;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.DirectConversationRepository;
import org.hlrcs.repository.PropertyRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class RoomInquiryMessagingService {

    private final AuthService auth;
    private final PropertyRepository properties;
    private final DirectConversationRepository conversations;
    private final RoomInquirySnapshotHelper snapshotHelper;
    private final MessagingService messagingService;

    public record InquiryEligibility(
            boolean isOwner,
            boolean canMessage,
            String reason
    ) {}

    public record RoomInquiryPrepared(
            Long conversationId,
            boolean hasExistingConversation,
            MessagingService.Peer host,
            RoomInquirySnapshotHelper.RoomCardView roomCard,
            MessagingService.Conversation existingConversation
    ) {}

    public record RoomInquirySent(
            MessagingService.Conversation conversation,
            MessagingService.Message message
    ) {}

    private User activeViewer() {
        User user = auth.getCurrentUser();
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Tài khoản không hoạt động.", HttpStatus.FORBIDDEN);
        }
        return user;
    }

    /**
     * Kiểm tra nhanh xem tài khoản đang đăng nhập có phải chủ sở hữu của nhà trọ đang xem không.
     * Tránh rò rỉ ownerId công khai trong API chi tiết phòng.
     */
    @Transactional(readOnly = true)
    public InquiryEligibility checkEligibility(Integer propertyId, Integer roomTypeId) {
        User user = activeViewer();
        if (propertyId == null || propertyId < 1) {
            return new InquiryEligibility(false, false, "Mã nhà trọ không hợp lệ.");
        }
        Property property = properties.findById(propertyId).orElse(null);
        if (property == null || property.getOwner() == null) {
            return new InquiryEligibility(false, false, "Không tìm thấy nhà trọ.");
        }
        boolean isOwner = Objects.equals(property.getOwner().getUserId(), user.getUserId());
        if (isOwner) {
            return new InquiryEligibility(true, false, "Bạn là chủ sở hữu nhà trọ này.");
        }
        return new InquiryEligibility(false, true, null);
    }

    /**
     * Chuẩn bị ngữ cảnh hỏi phòng khi người thuê nhấn nút "Nhắn tin" tại chi tiết nhà trọ/phòng.
     * - KHÔNG tạo bản ghi DirectConversation mới nếu chưa tồn tại.
     * - KHÔNG gửi tin nhắn tự động và KHÔNG tạo thông báo.
     */
    @Transactional(readOnly = true)
    public RoomInquiryPrepared prepareInquiry(Integer propertyId, Integer roomTypeId) {
        User viewer = activeViewer();
        var resolved = snapshotHelper.resolvePublicTarget(propertyId, roomTypeId, viewer.getUserId());
        User host = resolved.owner();
        if (Objects.equals(host.getUserId(), viewer.getUserId())) {
            throw new BadRequestException("Bạn không thể nhắn tin cho chính nhà trọ của mình.");
        }
        int low = Math.min(viewer.getUserId(), host.getUserId());
        int high = Math.max(viewer.getUserId(), host.getUserId());

        DirectConversation existing = conversations.findByPairReadOnly(low, high).orElse(null);
        MessagingService.Peer hostPeer = new MessagingService.Peer(
                host.getUserId(),
                host.getFullName() == null ? "Chủ trọ" : host.getFullName(),
                host.getStatus() == UserStatus.ACTIVE
        );
        MessagingService.Conversation convView = existing == null
                ? null
                : messagingService.conversationView(existing, viewer.getUserId());

        return new RoomInquiryPrepared(
                existing != null ? existing.getId() : null,
                existing != null,
                hostPeer,
                resolved.view(),
                convView
        );
    }

    /**
     * Gửi tin nhắn đầu tiên từ trạng thái nháp hỏi phòng (khi chưa có conversationId).
     * Atomically tìm hoặc tạo duy nhất 1 hội thoại DIRECT giữa (viewer, realHost) rồi lưu tin nhắn + snapshot phòng.
     */
    @Transactional
    public RoomInquirySent sendFirstInquiryMessage(
            Integer propertyId,
            Integer roomTypeId,
            String clientMessageId,
            String content,
            boolean attachRoomCard,
            List<MultipartFile> files
    ) {
        User viewer = activeViewer();
        var resolved = snapshotHelper.resolvePublicTarget(propertyId, roomTypeId, viewer.getUserId());
        User host = resolved.owner();
        if (Objects.equals(host.getUserId(), viewer.getUserId())) {
            throw new BadRequestException("Bạn không thể nhắn tin cho chính nhà trọ của mình.");
        }
        if (host.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Chủ trọ này hiện không nhận tin nhắn.", HttpStatus.FORBIDDEN);
        }

        // Tìm hoặc tạo an toàn hội thoại duy nhất cho cặp (viewer, host)
        DirectConversation conv = messagingService.findOrCreateCanonical(viewer, host);
        MessagingService.Context context = attachRoomCard
                ? new MessagingService.Context(resolved.kind(), resolved.referenceId())
                : null;

        MessagingService.Message sent = messagingService.send(
                conv.getId(),
                clientMessageId,
                content,
                context,
                null,
                files == null ? List.of() : files
        );
        MessagingService.Conversation updatedConv = messagingService.conversationView(conv, viewer.getUserId());
        return new RoomInquirySent(updatedConv, sent);
    }
}
