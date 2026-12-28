/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhà trọ · nhóm · dịch vụ.
 * Phụ thuộc nội bộ gồm «PropertyGroupMember.java», «PropertyGroupMessage.java», «Service.java», «UserStatus.java», «AppException.java», «BadRequestException.java», «ResourceNotFoundException.java».
 * Được tham chiếu từ «MessagingHubController.java», «IncidentReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyGroupService», «GroupSummaryView», «MemberView», «PendingInviteBrief», «AttachmentView», «ReplyView», «IncidentCardSummary».
 * PropertyGroupService.java · F01812 · docs/modules/M13.md. Bảng liên quan gồm properties, property_group_messages, property_group_invitations, property_group_chats.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.PropertyGroupMember.MembershipStatus;
import org.hlrcs.entity.PropertyGroupMember.Role;
import org.hlrcs.entity.PropertyGroupMessage.MessageType;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

/* Cung cấp «PropertyGroupService» trong phạm vi nhà trọ · nhóm · dịch vụ. */
/**
 * Official Property Group Chat service with strict membership enforcement,
 * idempotent message delivery, announcements, pinning, search, and privacy protection.
 */
@Service
@RequiredArgsConstructor
public class PropertyGroupService {

    private static final long MAX_PDF_BYTES = 10L * 1024 * 1024;
    private static final long MAX_TOTAL_BYTES = 80L * 1024 * 1024;

    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final PropertyGroupChatRepository groups;
    private final PropertyGroupMemberRepository members;
    private final PropertyGroupMessageRepository messages;
    private final PropertyGroupAttachmentRepository attachments;
    private final PropertyGroupInvitationRepository invitations;
    private final IncidentReportRepository incidents;
    private final PropertyGroupLifecycleService lifecycle;
    private final CommunityVideoService videos;
    private final NoticeService notices;
    private final RealtimeOutbox realtime;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhóm. */
    public record GroupSummaryView(
            Long id,
            Integer propertyId,
            String propertyName,
            String propertyAddress,
            String title,
            String myRole,
            String myRoomNumber,
            long memberCount,
            long unreadCount,
            long lastSequence,
            long readSequence,
            long pinnedCount,
            String lastMessage,
            String lastMessageType,
            Instant updatedAt,
            Integer lastMessageSenderId,
            String lastMessageSenderName
    ) {
        public GroupSummaryView(
                Long id,
                Integer propertyId,
                String propertyName,
                String propertyAddress,
                String title,
                String myRole,
                String myRoomNumber,
                long memberCount,
                long unreadCount,
                long lastSequence,
                long readSequence,
                long pinnedCount,
                String lastMessage,
                String lastMessageType,
                Instant updatedAt
        ) {
            this(id, propertyId, propertyName, propertyAddress, title, myRole, myRoomNumber,
                    memberCount, unreadCount, lastSequence, readSequence, pinnedCount,
                    lastMessage, lastMessageType, updatedAt, null, null);
        }
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «MemberView». */
    public record MemberView(
            Integer userId,
            String name,
            String avatar,
            String role,
            String roomNumber,
            Instant joinedAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «PendingInviteBrief». */
    public record PendingInviteBrief(
            Long id,
            Long contractId,
            String roomNumber,
            String maskedEmail,
            Instant expiresAt,
            Instant lastSentAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «AttachmentView». */
    public record AttachmentView(
            Long id,
            String type,
            String fileName,
            String contentType,
            long size
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ReplyView». */
    public record ReplyView(
            Long id,
            long sequence,
            Integer senderId,
            String senderName,
            String content
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý sự cố. */
    public record IncidentCardSummary(
            Long id,
            String reportCode,
            String title,
            String category,
            String priority,
            String status,
            String roomNumber,
            String visibility,
            Instant createdAt,
            Instant updatedAt
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhóm · tin nhắn. */
    public record GroupMessageView(
            Long id,
            long sequence,
            Integer senderId,
            String senderName,
            String senderAvatar,
            String senderRole,
            String senderRoomNumber,
            String clientMessageId,
            String messageType,
            String content,
            boolean pinned,
            Instant pinnedAt,
            ReplyView replyTo,
            List<AttachmentView> attachments,
            IncidentCardSummary incident,
            Instant createdAt,
            String announcementCategory,
            String announcementTitle
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhóm. */
    public record GroupDetailView(
            GroupSummaryView summary,
            List<MemberView> members,
            List<GroupMessageView> pinnedMessages,
            List<AttachmentView> sharedAttachments,
            List<PendingInviteBrief> pendingInvitations
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nhóm. */
    public record GroupHistoryView(
            GroupSummaryView group,
            List<GroupMessageView> items,
            boolean hasMore
    ) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «u.getStatus».
     * Trả về «User» với các giá trị trực tiếp như «u».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(u.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PropertyGroupService.listMyGroups», «PropertyGroupService.getGroupDetail», «PropertyGroupService.getHistory».
     */
    private User viewer() {
        User u = auth.getCurrentUser();
        if (u.getStatus() != UserStatus.ACTIVE) {
            throw new AppException("Tài khoản không hoạt động.", HttpStatus.FORBIDDEN);
        }
        return u;
    }

    /*
     * Thao tác chính đi qua «members.findByGroup_IdAndUserIdAndMembershipStatus».
     * Đầu vào gồm «groupId» · nhóm (Long), «userId» · tài khoản (Integer).
     * Trả về «PropertyGroupMember».
     * Điểm gọi trong mã gồm «PropertyGroupService.getGroupDetail», «PropertyGroupService.getHistory», «PropertyGroupService.searchMessages».
     */
    private PropertyGroupMember requireActiveMember(Long groupId, Integer userId) {
        return members.findByGroup_IdAndUserIdAndMembershipStatus(groupId, userId, MembershipStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhóm nhà trọ hoặc bạn không còn quyền truy cập."));
    }

    /*
     * Thao tác chính đi qua «viewer», «lifecycle.syncForVerifiedUser», «members.findActiveMembershipsWithGroup», «user.getUserId», «activeList.isEmpty».
     * Trả về «List<GroupSummaryView>».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(activeList.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «MessagingHubController.hub», «MessagingHubController.listGroups».
     * H08379 · properties.
     */
    @Transactional
    public List<GroupSummaryView> listMyGroups() {
        User user = viewer();
        // Lazily initialize landlord property groups and sync verified tenant contracts
        lifecycle.syncForVerifiedUser(user);

        List<PropertyGroupMember> activeList = members.findActiveMembershipsWithGroup(user.getUserId());
        if (activeList.isEmpty()) return List.of();

        List<Integer> propIds = activeList.stream().map(m -> m.getGroup().getPropertyId()).distinct().toList();
        Map<Integer, Property> propMap = properties.findAllById(propIds).stream()
                .collect(Collectors.toMap(Property::getPropertyId, p -> p));

        return activeList.stream()
                .map(m -> toSummary(m.getGroup(), m, propMap.get(m.getGroup().getPropertyId())))
                .toList();
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «me.getGroup», «properties.findById».
     * Đầu vào gồm «groupId» · nhóm (Long).
     * Trả về «GroupDetailView».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «MessagingHubController.groupDetail».
     * H08380 · properties, property_group_messages, property_group_invitations.
     */
    @Transactional(readOnly = true)
    public GroupDetailView getGroupDetail(Long groupId) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());
        PropertyGroupChat g = me.getGroup();
        Property prop = properties.findById(g.getPropertyId()).orElse(null);

        List<PropertyGroupMember> activeMembers = members
                .findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(groupId, MembershipStatus.ACTIVE);
        Map<Integer, User> userMap = loadUserMap(activeMembers.stream().map(PropertyGroupMember::getUserId).toList());
        Map<Integer, PropertyGroupMember> memberByUserId = activeMembers.stream()
                .collect(Collectors.toMap(PropertyGroupMember::getUserId, m -> m, (a, b) -> a));

        // Privacy: NEVER expose member email or phone number
        List<MemberView> memberViews = activeMembers.stream().map(m -> {
            User u = userMap.get(m.getUserId());
            return new MemberView(
                    m.getUserId(),
                    u != null && u.getFullName() != null ? u.getFullName() : "Thành viên",
                    u != null ? u.getAvatar() : null,
                    m.getRole().name(),
                    m.getRoomNumber(),
                    m.getJoinedAt()
            );
        }).toList();

        List<PropertyGroupMessage> pinnedRows = messages.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc(groupId);
        List<GroupMessageView> pinnedViews = toMessageViews(pinnedRows, memberByUserId, user.getUserId());

        List<AttachmentView> sharedFiles = attachments.sharedInGroup(groupId, PageRequest.of(0, 30)).stream()
                .map(a -> new AttachmentView(a.getId(), a.getType(), a.getFileName(), a.getContentType(), a.getByteSize()))
                .toList();

        List<PendingInviteBrief> pendingInvites = List.of();
        if (me.getRole() == Role.OWNER) {
            pendingInvites = invitations.findByGroup_IdAndStatusOrderByCreatedAtDesc(groupId, PropertyGroupInvitation.Status.PENDING)
                    .stream()
                    .map(inv -> new PendingInviteBrief(
                            inv.getId(), inv.getContractId(), inv.getRoomNumber(),
                            maskEmail(inv.getEmail()), inv.getExpiresAt(), inv.getLastSentAt()))
                    .toList();
        }

        return new GroupDetailView(toSummary(g, me, prop), memberViews, pinnedViews, sharedFiles, pendingInvites);
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «me.getGroup», «properties.findById».
     * Đầu vào gồm «groupId» · nhóm (Long), «before» (long).
     * Trả về «GroupHistoryView».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(before < 1) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingHubController.groupHistory».
     * H08381 · properties, property_group_messages.
     */
    @Transactional(readOnly = true)
    public GroupHistoryView getHistory(Long groupId, long before) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());
        if (before < 1) throw new BadRequestException("Mốc tin nhắn không hợp lệ.");
        PropertyGroupChat g = me.getGroup();
        Property prop = properties.findById(g.getPropertyId()).orElse(null);

        List<PropertyGroupMessage> rows = messages.history(groupId, before, PageRequest.of(0, 51));
        boolean hasMore = rows.size() > 50;
        List<PropertyGroupMessage> slice = new ArrayList<>(rows.subList(0, Math.min(50, rows.size())));
        Collections.reverse(slice);

        Map<Integer, PropertyGroupMember> memberByUserId = members
                .findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(groupId, MembershipStatus.ACTIVE)
                .stream().collect(Collectors.toMap(PropertyGroupMember::getUserId, m -> m, (a, b) -> a));

        return new GroupHistoryView(
                toSummary(g, me, prop),
                toMessageViews(slice, memberByUserId, user.getUserId()),
                hasMore
        );
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «query.trim», «clean.isEmpty».
     * Đầu vào gồm «groupId» · nhóm (Long), «query» · truy vấn (String).
     * Trả về «List<GroupMessageView>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(clean.isEmpty() || clean.length() > 100) → trả về sớm».
     * Điểm gọi trong mã gồm «MessagingHubController.searchGroup».
     * H08382 · property_group_messages.
     */
    @Transactional(readOnly = true)
    public List<GroupMessageView> searchMessages(Long groupId, String query) {
        User user = viewer();
        requireActiveMember(groupId, user.getUserId());
        String clean = query == null ? "" : query.trim();
        if (clean.isEmpty() || clean.length() > 100) return List.of();
        String term = "%" + clean.toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        List<PropertyGroupMessage> rows = messages.search(groupId, term, PageRequest.of(0, 40));
        Map<Integer, PropertyGroupMember> memberByUserId = members
                .findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(groupId, MembershipStatus.ACTIVE)
                .stream().collect(Collectors.toMap(PropertyGroupMember::getUserId, m -> m, (a, b) -> a));
        return toMessageViews(rows, memberByUserId, user.getUserId());
    }

    private static final Set<String> VALID_ANNOUNCEMENT_CATEGORIES = Set.of(
            "GENERAL", "MAINTENANCE", "UTILITIES", "SECURITY", "RULES", "OTHER"
    );

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ParsedAnnouncement». */
    private record ParsedAnnouncement(String category, String title, String body) {}

    /*
     * Thao tác chính đi qua «VALID_ANNOUNCEMENT_CATEGORIES.contains», «category.trim», «title.replace», «cleanTitle.length», «cleanTitle.substring».
     * Đầu vào gồm «category» (String), «title» · tiêu đề (String), «body» · nội dung gửi (String).
     * Trả về «String» với các giá trị trực tiếp như «body».
     * Điểm dừng trong thân hàm gồm «(cleanCat == null && cleanTitle.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.sendMessage».
     */
    private static String encodeAnnouncementContent(String category, String title, String body) {
        String cleanCat = (category != null && VALID_ANNOUNCEMENT_CATEGORIES.contains(category.trim().toUpperCase(Locale.ROOT)))
                ? category.trim().toUpperCase(Locale.ROOT)
                : null;
        String cleanTitle = title == null ? "" : title.replace("\r", " ").replace("\n", " ").replace("|", "/").replace("]", ")").strip();
        if (cleanTitle.length() > 160) cleanTitle = cleanTitle.substring(0, 160);
        if (cleanCat == null && cleanTitle.isEmpty()) return body;
        return "[ANN:" + (cleanCat != null ? cleanCat : "GENERAL") + "|" + cleanTitle + "]\n" + body;
    }

    /*
     * Thao tác chính đi qua «raw.startsWith», «raw.indexOf», «raw.substring», «header.indexOf», «header.substring».
     * Đầu vào gồm «raw» (String).
     * Trả về «ParsedAnnouncement».
     * Điểm dừng trong thân hàm gồm «(raw == null || !raw.startsWith(…)) → trả về sớm», «(close < 5) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.sendMessage», «PropertyGroupService.toSummary», «PropertyGroupService.toMessageViews».
     */
    private static ParsedAnnouncement parseAnnouncementContent(String raw) {
        if (raw == null || !raw.startsWith("[ANN:")) {
            return new ParsedAnnouncement(null, null, raw == null ? "" : raw);
        }
        int close = raw.indexOf("]\n");
        if (close < 5) {
            return new ParsedAnnouncement(null, null, raw);
        }
        String header = raw.substring(5, close);
        int sep = header.indexOf('|');
        String cat = sep >= 0 ? header.substring(0, sep).trim() : header.trim();
        String title = sep >= 0 ? header.substring(sep + 1).trim() : "";
        String body = raw.substring(close + 2);
        return new ParsedAnnouncement(
                cat.isEmpty() ? "GENERAL" : cat,
                title.isEmpty() ? null : title,
                body
        );
    }

    /*
     * Kiểm tra tư cách thành viên của người gửi. Đường gọi dùng chung cho tin nhóm, trả lời và thông báo nên cần phân biệt loại tin cùng các quyền đi kèm. Thao tác chính đi qua «sendMessage».
     * Đầu vào gồm «groupId» · nhóm (Long), «clientMessageId» (String), «rawContent» (String), «rawType» (String), «replyToId» (Long), «pin» (boolean), «files» · các tệp (List<MultipartFile>).
     * Trả về «GroupMessageView».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «MessagingHubController.sendGroupJson», «MessagingHubController.sendGroupMultipart», «PropertyGroupService.sendMessage».
     */
    @Transactional
    public GroupMessageView sendMessage(
            Long groupId,
            String clientMessageId,
            String rawContent,
            String rawType,
            Long replyToId,
            boolean pin,
            List<MultipartFile> files) {
        return sendMessage(groupId, clientMessageId, rawContent, rawType, replyToId, pin, null, null, true, files);
    }

    /*
     * Kiểm tra tư cách thành viên của người gửi. Đường gọi dùng chung cho tin nhóm, trả lời và thông báo nên cần phân biệt loại tin cùng các quyền đi kèm. Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «clientMessageId.matches», «clientMessageId.toLowerCase».
     * Đầu vào gồm «groupId» · nhóm (Long), «clientMessageId» (String), «rawContent» (String), «rawType» (String), «replyToId» (Long), «pin» (boolean), «announcementCategory» (String), «announcementTitle» (String), «notifyMembers» (Boolean), «files» · các tệp (List<MultipartFile>).
     * Trả về «GroupMessageView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(clientMessageId == null || !clientMessageId.matches(…)) → dừng bằng ngoại lệ», «(type == MessageType.ANNOUNCEMENT && me.getRole() != Role.OWNER) → dừng bằng ngoại lệ», «(pin && me.getRole() != Role.OWNER) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingHubController.sendGroupJson», «MessagingHubController.sendGroupMultipart», «PropertyGroupService.sendMessage».
     * H08386 · property_group_chats, property_group_messages, users.
     */
    @Transactional
    public GroupMessageView sendMessage(
            Long groupId,
            String clientMessageId,
            String rawContent,
            String rawType,
            Long replyToId,
            boolean pin,
            String announcementCategory,
            String announcementTitle,
            Boolean notifyMembers,
            List<MultipartFile> files) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());

        if (clientMessageId == null
                || !clientMessageId.matches("[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}")) {
            throw new BadRequestException("Mã gửi tin không hợp lệ.");
        }
        String clientKey = clientMessageId.toLowerCase(Locale.ROOT);
        String bodyText = rawContent == null ? "" : rawContent.strip();

        MessageType type = "ANNOUNCEMENT".equalsIgnoreCase(rawType) ? MessageType.ANNOUNCEMENT : MessageType.TEXT;
        if (type == MessageType.ANNOUNCEMENT && me.getRole() != Role.OWNER) {
            throw new AppException("Chỉ chủ trọ mới được đăng thông báo chính thức của nhà trọ.", HttpStatus.FORBIDDEN);
        }
        if (pin && me.getRole() != Role.OWNER) {
            throw new AppException("Chỉ chủ trọ mới có quyền ghim thông báo trong nhóm.", HttpStatus.FORBIDDEN);
        }

        List<ValidatedUpload> uploads = validateUploads(files);
        if ((bodyText.isEmpty() && uploads.isEmpty()) || bodyText.length() > 1800
                || bodyText.chars().anyMatch(ch -> ch < 32 && ch != '\n' && ch != '\t')) {
            throw new BadRequestException("Nội dung tin nhắn cần từ 1–1.800 ký tự.");
        }

        String content = type == MessageType.ANNOUNCEMENT
                ? encodeAnnouncementContent(announcementCategory, announcementTitle, bodyText)
                : bodyText;

        PropertyGroupChat g = groups.lock(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhóm nhà trọ."));

        // Idempotent retry protection
        Optional<PropertyGroupMessage> previous = messages
                .findByGroup_IdAndSenderIdAndClientMessageId(groupId, user.getUserId(), clientKey);
        if (previous.isPresent()) {
            PropertyGroupMessage prev = previous.get();
            if (!prev.getContent().equals(content) || prev.getMessageType() != type) {
                throw new AppException("Mã gửi này đã được sử dụng cho nội dung khác.", HttpStatus.CONFLICT);
            }
            return toMessageViews(List.of(prev), Map.of(user.getUserId(), me), user.getUserId()).get(0);
        }

        PropertyGroupMessage replyTo = null;
        if (replyToId != null) {
            replyTo = messages.findById(replyToId)
                    .filter(m -> m.getGroup().getId().equals(groupId))
                    .orElseThrow(() -> new BadRequestException("Tin nhắn trả lời không thuộc nhóm này."));
        }

        Instant now = Instant.now();
        long nextSeq = g.getLastSequence() + 1;
        g.setLastSequence(nextSeq);
        g.setUpdatedAt(now);
        groups.saveAndFlush(g);

        PropertyGroupMessage saved = messages.saveAndFlush(PropertyGroupMessage.builder()
                .group(g)
                .senderId(user.getUserId())
                .sequenceNumber(nextSeq)
                .clientMessageId(clientKey)
                .messageType(type)
                .content(content)
                .pinned(pin)
                .pinnedById(pin ? user.getUserId() : null)
                .pinnedAt(pin ? now : null)
                .replyTo(replyTo)
                .createdAt(now)
                .updatedAt(now)
                .build());

        for (ValidatedUpload up : uploads) {
            attachments.save(PropertyGroupAttachment.builder()
                    .message(saved)
                    .type(up.type())
                    .fileName(up.fileName())
                    .contentType(up.contentType())
                    .byteSize(up.bytes().length)
                    .digest(up.digest())
                    .content(up.bytes())
                    .build());
        }
        attachments.flush();

        // Advance sender's own read cursor
        if (me.getLastReadSequence() < nextSeq) {
            me.setLastReadSequence(nextSeq);
            me.setUpdatedAt(now);
            members.save(me);
        }

        // Notify active members on official announcements (when enabled)
        boolean shouldNotify = notifyMembers == null || Boolean.TRUE.equals(notifyMembers);
        if (type == MessageType.ANNOUNCEMENT && shouldNotify) {
            List<Integer> recipientIds = members.findActiveUserIds(groupId).stream()
                    .filter(uid -> !uid.equals(user.getUserId()))
                    .toList();
            if (!recipientIds.isEmpty()) {
                ParsedAnnouncement parsedAnn = parseAnnouncementContent(content);
                String noticeTitle = (parsedAnn.title() != null && !parsedAnn.title().isBlank())
                        ? parsedAnn.title() + " · " + g.getTitle()
                        : "Thông báo mới tại " + g.getTitle();
                String plainBody = parsedAnn.body();
                String preview = plainBody.length() > 140 ? plainBody.substring(0, 140) + "…" : plainBody;
                for (User recipient : users.findAllById(recipientIds)) {
                    notices.send(recipient, "MESSAGING", "GROUP_ANNOUNCEMENT",
                            noticeTitle,
                            preview,
                            null, "/messages?group=" + groupId, groupId.intValue(), null, null);
                }
            }
        }

        lifecycle.broadcastGroupUpdate(groupId);
        return toMessageViews(List.of(saved), Map.of(user.getUserId(), me), user.getUserId()).get(0);
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «me.getRole», «messages.findById».
     * Đầu vào gồm «groupId» · nhóm (Long), «messageId» · tin nhắn (Long), «pinned» (boolean).
     * Trả về «GroupMessageView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(me.getRole() != Role.OWNER) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingHubController.togglePin».
     * H08387 · property_group_messages.
     */
    @Transactional
    public GroupMessageView togglePin(Long groupId, Long messageId, boolean pinned) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());
        if (me.getRole() != Role.OWNER) {
            throw new AppException("Chỉ chủ trọ mới có quyền ghim hoặc bỏ ghim thông báo.", HttpStatus.FORBIDDEN);
        }
        PropertyGroupMessage msg = messages.findById(messageId)
                .filter(m -> m.getGroup().getId().equals(groupId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin nhắn trong nhóm."));
        Instant now = Instant.now();
        msg.setPinned(pinned);
        msg.setPinnedById(pinned ? user.getUserId() : null);
        msg.setPinnedAt(pinned ? now : null);
        msg.setUpdatedAt(now);
        messages.saveAndFlush(msg);
        lifecycle.broadcastGroupUpdate(groupId);
        return toMessageViews(List.of(msg), Map.of(user.getUserId(), me), user.getUserId()).get(0);
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «me.getGroup», «g.getLastSequence».
     * Đầu vào gồm «groupId» · nhóm (Long), «through» (long).
     * Trả về «GroupSummaryView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(through < 0 || through > g.getLastSequence()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingHubController.markGroupRead».
     * H08388 · properties.
     */
    @Transactional
    public GroupSummaryView markRead(Long groupId, long through) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());
        PropertyGroupChat g = me.getGroup();
        if (through < 0 || through > g.getLastSequence()) {
            throw new BadRequestException("Mốc đã đọc không hợp lệ.");
        }
        if (through > me.getLastReadSequence()) {
            me.setLastReadSequence(through);
            me.setUpdatedAt(Instant.now());
            members.saveAndFlush(me);
            realtime.record("message.created", groupId, List.of("user:" + user.getUserId()));
        }
        Property prop = properties.findById(g.getPropertyId()).orElse(null);
        return toSummary(g, me, prop);
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «me.getRole», «title.trim».
     * Đầu vào gồm «groupId» · nhóm (Long), «title» · tiêu đề (String).
     * Trả về «GroupSummaryView».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(me.getRole() != Role.OWNER) → dừng bằng ngoại lệ», «(clean.length() < 2 || clean.length() > 180) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingHubController.renameGroup».
     * H08389 · property_group_chats, properties.
     */
    @Transactional
    public GroupSummaryView renameGroup(Long groupId, String title) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());
        if (me.getRole() != Role.OWNER) {
            throw new AppException("Chỉ chủ trọ mới có quyền đổi tên nhóm nhà trọ.", HttpStatus.FORBIDDEN);
        }
        String clean = title == null ? "" : title.trim();
        if (clean.length() < 2 || clean.length() > 180) {
            throw new BadRequestException("Tên nhóm phải từ 2 đến 180 ký tự.");
        }
        PropertyGroupChat g = groups.lock(groupId).orElseThrow();
        g.setTitle(clean);
        g.setCustomTitle(true);
        g.setUpdatedAt(Instant.now());
        groups.saveAndFlush(g);
        lifecycle.appendSystemMessage(g, "Chủ trọ đã đổi tên nhóm thành \"" + clean + "\".");
        lifecycle.broadcastGroupUpdate(groupId);
        Property prop = properties.findById(g.getPropertyId()).orElse(null);
        return toSummary(g, me, prop);
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «me.getRole», «members.findByGroup_IdAndUserIdAndMembershipStatus».
     * Đầu vào gồm «groupId» · nhóm (Long), «memberUserId» (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(me.getRole() != Role.OWNER) → dừng bằng ngoại lệ», «(Objects.equals(memberUserId, user.getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingHubController.removeMember».
     * H08390 · users.
     */
    @Transactional
    public void removeMember(Long groupId, Integer memberUserId) {
        User user = viewer();
        PropertyGroupMember me = requireActiveMember(groupId, user.getUserId());
        if (me.getRole() != Role.OWNER) {
            throw new AppException("Chỉ chủ trọ mới có quyền quản lý thành viên nhóm.", HttpStatus.FORBIDDEN);
        }
        if (Objects.equals(memberUserId, user.getUserId())) {
            throw new BadRequestException("Chủ trọ không thể tự xóa mình khỏi nhóm nhà trọ.");
        }
        PropertyGroupMember target = members
                .findByGroup_IdAndUserIdAndMembershipStatus(groupId, memberUserId, MembershipStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thành viên trong nhóm."));
        Instant now = Instant.now();
        target.setMembershipStatus(MembershipStatus.REVOKED);
        target.setLeftAt(now);
        target.setUpdatedAt(now);
        members.saveAndFlush(target);

        String targetName = users.findById(memberUserId).map(User::getFullName).orElse("Thành viên");
        lifecycle.appendSystemMessage(me.getGroup(), targetName + " đã được chủ trọ gỡ khỏi nhóm.");
        lifecycle.broadcastGroupUpdate(groupId);
        realtime.record("message.created", groupId, List.of("user:" + memberUserId));
    }

    /*
     * Thao tác chính đi qua «viewer», «requireActiveMember», «user.getUserId», «attachments.findById», «a.getMessage».
     * Đầu vào gồm «groupId» · nhóm (Long), «attachmentId» (Long).
     * Trả về «CommunityImageService.ImageContent».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «MessagingHubController.downloadGroupAttachment».
     */
    @Transactional(readOnly = true)
    public CommunityImageService.ImageContent downloadAttachment(Long groupId, Long attachmentId) {
        User user = viewer();
        requireActiveMember(groupId, user.getUserId());
        PropertyGroupAttachment file = attachments.findById(attachmentId)
                .filter(a -> a.getMessage().getGroup().getId().equals(groupId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tệp trong nhóm nhà trọ."));
        return new CommunityImageService.ImageContent(file.getContent(), file.getContentType(), file.getFileName());
    }

    /*
     * Thao tác chính đi qua «groups.lock», «group.getId», «Instant.now», «locked.getLastSequence», «locked.setLastSequence».
     * Đầu vào gồm «group» (PropertyGroupChat), «senderId» (Integer), «report» (IncidentReport).
     * Trả về «PropertyGroupMessage» với các giá trị trực tiếp như «saved».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «IncidentReportService.createReport».
     */
    /** Internal helper used by IncidentReportService to post a safe SHARED_GROUP incident card. */
    @Transactional
    public PropertyGroupMessage postIncidentCardInGroup(PropertyGroupChat group, Integer senderId, IncidentReport report) {
        PropertyGroupChat locked = groups.lock(group.getId()).orElse(group);
        Instant now = Instant.now();
        long nextSeq = locked.getLastSequence() + 1;
        locked.setLastSequence(nextSeq);
        locked.setUpdatedAt(now);
        groups.saveAndFlush(locked);
        String summaryText = String.format("Báo cáo sự cố: %s", report.getTitle());
        PropertyGroupMessage saved = messages.saveAndFlush(PropertyGroupMessage.builder()
                .group(locked)
                .senderId(senderId)
                .sequenceNumber(nextSeq)
                .messageType(MessageType.INCIDENT_CARD)
                .content(summaryText)
                .incidentReportId(report.getId())
                .pinned(false)
                .createdAt(now)
                .updatedAt(now)
                .build());
        lifecycle.broadcastGroupUpdate(locked.getId());
        return saved;
    }

    /*
     * Thao tác chính đi qua «members.countByGroup_IdAndMembershipStatus», «g.getId», «messages.unreadIn», «me.getUserId», «me.getLastReadSequence».
     * Đầu vào gồm «g» (PropertyGroupChat), «me» (PropertyGroupMember), «prop» (Property).
     * Trả về «GroupSummaryView».
     * Điểm dừng trong thân hàm gồm «(parsed.title() != null && !parsed.title().isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.listMyGroups», «PropertyGroupService.getGroupDetail», «PropertyGroupService.getHistory».
     * H08393 · property_group_messages.
     */
    private GroupSummaryView toSummary(PropertyGroupChat g, PropertyGroupMember me, Property prop) {
        long memberCount = members.countByGroup_IdAndMembershipStatus(g.getId(), MembershipStatus.ACTIVE);
        long unread = messages.unreadIn(g.getId(), me.getUserId(), me.getLastReadSequence());
        long pinnedCount = messages.findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc(g.getId()).size();
        var latestOpt = messages.findFirstByGroup_IdOrderBySequenceNumberDesc(g.getId());
        Integer lastSenderId = latestOpt.map(PropertyGroupMessage::getSenderId).orElse(null);
        String lastSenderName = null;
        if (lastSenderId != null) {
            lastSenderName = users.findById(lastSenderId)
                    .map(User::getFullName)
                    .filter(n -> n != null && !n.isBlank())
                    .orElse("Thành viên");
        }
        String lastText = latestOpt.map(m -> {
                    if (m.getMessageType() == MessageType.ANNOUNCEMENT) {
                        ParsedAnnouncement parsed = parseAnnouncementContent(m.getContent());
                        if (parsed.title() != null && !parsed.title().isBlank()) {
                            return "Thông báo: " + parsed.title();
                        }
                        return parsed.body().isBlank() ? "Thông báo mới" : parsed.body();
                    }
                    if (m.getContent() != null && !m.getContent().isBlank()) {
                        return m.getContent();
                    }
                    var atts = attachments.metadata(m.getId());
                    if (!atts.isEmpty()) {
                        long imgCount = atts.stream().filter(a -> "IMAGE".equalsIgnoreCase(a.getType())).count();
                        if (imgCount == atts.size()) {
                            return imgCount == 1 ? "Đã gửi một hình ảnh" : "Đã gửi " + imgCount + " hình ảnh";
                        }
                        return atts.size() == 1 ? "Đã gửi một tệp đính kèm" : "Đã gửi " + atts.size() + " tệp đính kèm";
                    }
                    return "Đã gửi một tệp đính kèm";
                })
                .orElse("Chưa có tin nhắn");
        String lastType = latestOpt.map(m -> m.getMessageType().name()).orElse("TEXT");
        return new GroupSummaryView(
                g.getId(),
                g.getPropertyId(),
                prop != null ? prop.getName() : g.getTitle(),
                prop != null ? prop.getAddress() : null,
                g.getTitle(),
                me.getRole().name(),
                me.getRoomNumber(),
                memberCount,
                unread,
                g.getLastSequence(),
                me.getLastReadSequence(),
                pinnedCount,
                lastText,
                lastType,
                g.getUpdatedAt(),
                lastSenderId,
                lastSenderName
        );
    }

    /*
     * Thao tác chính đi qua «rows.isEmpty», «m.getSenderId», «senderIds.add», «m.getReplyTo», «m.getIncidentReportId».
     * Đầu vào gồm «rows» (List<PropertyGroupMessage>), «memberByUserId» (Map<Integer, PropertyGroupMember>), «viewerId» (Integer).
     * Trả về «List<GroupMessageView>» với các giá trị trực tiếp như «out».
     * Điểm dừng trong thân hàm gồm «(rows.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.getGroupDetail», «PropertyGroupService.getHistory», «PropertyGroupService.searchMessages».
     * H08394 · incident_reports.
     */
    private List<GroupMessageView> toMessageViews(
            List<PropertyGroupMessage> rows,
            Map<Integer, PropertyGroupMember> memberByUserId,
            Integer viewerId) {
        if (rows.isEmpty()) return List.of();
        Set<Integer> senderIds = new HashSet<>();
        Set<Long> incidentIds = new HashSet<>();
        for (PropertyGroupMessage m : rows) {
            if (m.getSenderId() != null) senderIds.add(m.getSenderId());
            if (m.getReplyTo() != null && m.getReplyTo().getSenderId() != null) {
                senderIds.add(m.getReplyTo().getSenderId());
            }
            if (m.getIncidentReportId() != null) incidentIds.add(m.getIncidentReportId());
        }
        Map<Integer, User> userMap = loadUserMap(senderIds);
        Map<Long, IncidentReport> incidentMap = incidentIds.isEmpty() ? Map.of()
                : incidents.findAllById(incidentIds).stream().collect(Collectors.toMap(IncidentReport::getId, r -> r));

        List<GroupMessageView> out = new ArrayList<>(rows.size());
        for (PropertyGroupMessage m : rows) {
            User sender = m.getSenderId() != null ? userMap.get(m.getSenderId()) : null;
            PropertyGroupMember senderMember = m.getSenderId() != null ? memberByUserId.get(m.getSenderId()) : null;
            ReplyView replyView = null;
            if (m.getReplyTo() != null) {
                PropertyGroupMessage p = m.getReplyTo();
                User replySender = p.getSenderId() != null ? userMap.get(p.getSenderId()) : null;
                replyView = new ReplyView(
                        p.getId(),
                        p.getSequenceNumber(),
                        p.getSenderId(),
                        replySender != null && replySender.getFullName() != null ? replySender.getFullName() : "Hệ thống",
                        p.getContent().isBlank() ? "Tệp đính kèm" : p.getContent().substring(0, Math.min(180, p.getContent().length()))
                );
            }
            List<AttachmentView> fileViews = attachments.metadata(m.getId()).stream()
                    .map(a -> new AttachmentView(a.getId(), a.getType(), a.getFileName(), a.getContentType(), a.getByteSize()))
                    .toList();

            IncidentCardSummary card = null;
            if (m.getIncidentReportId() != null) {
                IncidentReport ir = incidentMap.get(m.getIncidentReportId());
                if (ir != null) {
                    boolean canSeeRoom = Objects.equals(ir.getReporterId(), viewerId) || Objects.equals(ir.getLandlordId(), viewerId);
                    card = new IncidentCardSummary(
                            ir.getId(),
                            ir.getReportCode(),
                            ir.getTitle(),
                            ir.getCategory().name(),
                            ir.getPriority().name(),
                            ir.getStatus().name(),
                            canSeeRoom ? ir.getRoomNumber() : null,
                            ir.getVisibility().name(),
                            ir.getCreatedAt(),
                            ir.getUpdatedAt()
                    );
                }
            }

            ParsedAnnouncement parsedAnn = m.getMessageType() == MessageType.ANNOUNCEMENT
                    ? parseAnnouncementContent(m.getContent())
                    : new ParsedAnnouncement(null, null, m.getContent());

            out.add(new GroupMessageView(
                    m.getId(),
                    m.getSequenceNumber(),
                    m.getSenderId(),
                    sender != null && sender.getFullName() != null ? sender.getFullName() : (m.getSenderId() == null ? "Hệ thống" : "Thành viên"),
                    sender != null ? sender.getAvatar() : null,
                    senderMember != null ? senderMember.getRole().name() : null,
                    senderMember != null ? senderMember.getRoomNumber() : null,
                    m.getClientMessageId(),
                    m.getMessageType().name(),
                    parsedAnn.body(),
                    m.isPinned(),
                    m.getPinnedAt(),
                    replyView,
                    fileViews,
                    card,
                    m.getCreatedAt(),
                    parsedAnn.category(),
                    parsedAnn.title()
            ));
        }
        return out;
    }

    /*
     * Thao tác chính đi qua «ids.isEmpty», «users.findAllById», «Collectors.toMap».
     * Đầu vào gồm «ids» (Collection<Integer>).
     * Trả về «Map<Integer, User>».
     * Điểm dừng trong thân hàm gồm «(ids == null || ids.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.getGroupDetail», «PropertyGroupService.toMessageViews».
     * H08395 · users.
     */
    private Map<Integer, User> loadUserMap(Collection<Integer> ids) {
        if (ids == null || ids.isEmpty()) return Map.of();
        return users.findAllById(ids).stream().collect(Collectors.toMap(User::getUserId, u -> u));
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ValidatedUpload». */
    private record ValidatedUpload(String type, String fileName, String contentType, String digest, byte[] bytes) {}

    /*
     * Thao tác chính đi qua «files.isEmpty», «files.size», «file.isEmpty», «file.getSize», «file.getContentType».
     * Đầu vào gồm «files» · các tệp (List<MultipartFile>).
     * Trả về «List<ValidatedUpload>» với các giá trị trực tiếp như «out».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(files == null || files.isEmpty()) → trả về sớm», «(files.size() > 6) → dừng bằng ngoại lệ», «(file == null || file.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «PropertyGroupService.sendMessage».
     */
    private List<ValidatedUpload> validateUploads(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) return List.of();
        if (files.size() > 6) {
            throw new BadRequestException("Mỗi tin nhắn tối đa 6 tệp đính kèm.");
        }
        long total = 0;
        int videoCount = 0;
        List<ValidatedUpload> out = new ArrayList<>();
        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                throw new BadRequestException("Tệp đính kèm không hợp lệ.");
            }
            total += file.getSize();
            if (total > MAX_TOTAL_BYTES) {
                throw new BadRequestException("Tổng dung lượng tệp đính kèm không quá 80 MB.");
            }
            String ct = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
            if ("video/mp4".equals(ct)) {
                videoCount++;
                if (videoCount > 1) throw new BadRequestException("Mỗi tin nhắn tối đa 1 video MP4.");
                var valid = videos.validate(file);
                out.add(new ValidatedUpload("VIDEO", valid.fileName(), valid.contentType(), sha256Hex(valid.bytes()), valid.bytes()));
            } else if ("application/pdf".equals(ct)) {
                if (file.getSize() > MAX_PDF_BYTES) {
                    throw new BadRequestException("Tệp PDF tối đa 10 MB.");
                }
                byte[] bytes;
                try {
                    bytes = file.getBytes();
                } catch (Exception e) {
                    throw new BadRequestException("Không đọc được tệp PDF.");
                }
                if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F') {
                    throw new BadRequestException("Tệp PDF không đúng định dạng.");
                }
                String safeName = sanitizeFileName(file.getOriginalFilename(), "tai-lieu.pdf");
                out.add(new ValidatedUpload("FILE", safeName, "application/pdf", sha256Hex(bytes), bytes));
            } else {
                var valid = CommunityImageService.validate(file, "files");
                out.add(new ValidatedUpload("IMAGE", valid.fileName(), valid.contentType(), sha256Hex(valid.bytes()), valid.bytes()));
            }
        }
        return out;
    }

    /*
     * Thao tác chính đi qua «raw.isBlank», «raw.replaceAll», «clean.isBlank», «clean.length», «clean.substring».
     * Đầu vào gồm «raw» (String), «fallback» (String).
     * Trả về «String» với các giá trị trực tiếp như «fallback».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → trả về sớm», «(clean.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.validateUploads».
     */
    private static String sanitizeFileName(String raw, String fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String clean = raw.replaceAll("[\\\\/\\r\\n\\t]+", "_").trim();
        if (clean.isBlank()) return fallback;
        return clean.length() > 180 ? clean.substring(0, 180) : clean;
    }

    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «PropertyGroupService.validateUploads».
     */
    private static String sha256Hex(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    /*
     * Thao tác chính đi qua «email.contains», «email.split», «local.length», «local.charAt», «local.substring».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(email == null || !email.contains(…)) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupService.getGroupDetail».
     */
    private static String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "***";
        String[] parts = email.split("@", 2);
        String local = parts[0];
        String maskedLocal = local.length() <= 2 ? local.charAt(0) + "***"
                : local.substring(0, 2) + "***" + local.charAt(local.length() - 1);
        return maskedLocal + "@" + parts[1];
    }
}
