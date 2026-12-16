package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hlrcs.entity.*;
import org.hlrcs.entity.PropertyGroupInvitation.Status;
import org.hlrcs.entity.PropertyGroupMember.MembershipStatus;
import org.hlrcs.entity.PropertyGroupMember.Role;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Idempotent lifecycle engine linking RentalContract -> PropertyGroupChat, Group Memberships,
 * Email Invitations, and Automatic Tenant -> Landlord Contacts.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PropertyGroupLifecycleService {

    private static final String PHONE_EMAIL_SUFFIX = "@hlrcs.user";
    private static final Duration INVITE_TTL = Duration.ofDays(7);
    private static final Duration RESEND_COOLDOWN = Duration.ofSeconds(60);
    private static final int MAX_SENDS_PER_CONTRACT = 5;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final UserRepository users;
    private final RentalContractRepository contracts;
    private final RoomTenancyRepository tenancies;
    private final DirectConversationRepository directConversations;
    private final PropertyGroupChatRepository groups;
    private final PropertyGroupMemberRepository members;
    private final PropertyGroupMessageRepository groupMessages;
    private final PropertyGroupInvitationRepository invitations;
    private final PropertyGroupInvitationEmail invitationEmail;
    private final NoticeService notices;
    private final RealtimeOutbox realtime;
    private final AuthService auth;
    private final ObjectMapper json;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendBaseUrl;

    public record LandlordContactView(
            Integer landlordId,
            String landlordName,
            String landlordAvatar,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomNumber,
            Long contractId,
            Long existingConversationId,
            Long groupId,
            String groupTitle
    ) {}

    public record HostTenantContactView(
            Integer tenantId,
            String tenantName,
            String tenantAvatar,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomNumber,
            Long contractId,
            String contractStatus,
            Long existingConversationId,
            Long groupId,
            String groupTitle
    ) {}

    public record ContractGroupStatusView(
            Long contractId,
            String contractStatus,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomNumber,
            String tenantEmail,
            String accountStatus,
            String membershipStatus,
            Long groupId,
            String groupTitle,
            Instant invitationExpiresAt,
            Instant lastSentAt,
            Instant resendAvailableAt,
            int sendCount,
            String deliveryError,
            String inviteUrl
    ) {}

    public record AcceptedInvitationView(
            Long groupId,
            String groupTitle,
            Integer propertyId,
            String propertyName,
            String roomNumber
    ) {}

    public static boolean isVerifiedEmailUser(User user) {
        if (user == null || user.getStatus() != UserStatus.ACTIVE) return false;
        String email = normalizeEmail(user.getEmail());
        return email != null;
    }

    public static String normalizeEmail(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String clean = raw.trim().toLowerCase(Locale.ROOT);
        if (clean.endsWith(PHONE_EMAIL_SUFFIX)) return null;
        if (!BillingEmailService.isValidEmail(clean) || clean.length() > 255) return null;
        return clean;
    }

    public String extractContractTenantEmail(RentalContract contract) {
        if (contract == null) return null;
        if (contract.getDetailsJson() != null && !contract.getDetailsJson().isBlank()) {
            try {
                JsonNode node = json.readTree(contract.getDetailsJson());
                String fromDetails = normalizeEmail(node.path("tenantEmail").asString(""));
                if (fromDetails != null) return fromDetails;
            } catch (Exception ignored) {
                // Fall back to tenancy billingEmail below
            }
        }
        return tenancies.findByContractId(contract.getId())
                .map(RoomTenancy::getBillingEmail)
                .map(PropertyGroupLifecycleService::normalizeEmail)
                .orElse(null);
    }

    /**
     * Lazily initializes (or retrieves) the single official group for a Property.
     * Also keeps the group's default title synchronized when the property is renamed.
     */
    @Transactional
    public PropertyGroupChat ensurePropertyGroup(Property property) {
        if (property == null || property.getPropertyId() == null || property.getOwner() == null) {
            throw new BadRequestException("Không tìm thấy thông tin nhà trọ hợp lệ.");
        }
        Integer propertyId = property.getPropertyId();
        Integer ownerId = property.getOwner().getUserId();
        String expectedTitle = (property.getName() == null || property.getName().isBlank())
                ? "Nhà trọ #" + propertyId
                : property.getName().trim();

        // Serialize group creation per owner to prevent duplicate race on UNIQUE(property_id)
        users.findForRegistrationUpdate(ownerId);
        PropertyGroupChat group = groups.findByPropertyId(propertyId).orElseGet(() -> {
            Instant now = Instant.now();
            PropertyGroupChat created = PropertyGroupChat.builder()
                    .propertyId(propertyId)
                    .ownerId(ownerId)
                    .title(expectedTitle)
                    .customTitle(false)
                    .lastSequence(0L)
                    .createdAt(now)
                    .updatedAt(now)
                    .build();
            created = groups.saveAndFlush(created);
            appendSystemMessage(created, "Nhóm chính thức của " + expectedTitle + " đã được khởi tạo.");
            return created;
        });

        boolean modified = false;
        if (!Objects.equals(group.getOwnerId(), ownerId)) {
            group.setOwnerId(ownerId);
            modified = true;
        }
        if (!group.isCustomTitle() && !Objects.equals(group.getTitle(), expectedTitle)) {
            group.setTitle(expectedTitle);
            modified = true;
        }
        if (modified) {
            group.setUpdatedAt(Instant.now());
            groups.saveAndFlush(group);
        }

        // Guarantee landlord is ACTIVE OWNER member
        ensureOwnerMember(group, ownerId);
        return group;
    }

    private void ensureOwnerMember(PropertyGroupChat group, Integer ownerId) {
        Instant now = Instant.now();
        Optional<PropertyGroupMember> existing = members.findByGroup_IdAndUserId(group.getId(), ownerId);
        if (existing.isPresent()) {
            PropertyGroupMember m = existing.get();
            if (m.getRole() != Role.OWNER || !m.isActive()) {
                m.setRole(Role.OWNER);
                m.setMembershipStatus(MembershipStatus.ACTIVE);
                m.setLeftAt(null);
                m.setUpdatedAt(now);
                members.saveAndFlush(m);
            }
            return;
        }
        members.saveAndFlush(PropertyGroupMember.builder()
                .group(group)
                .userId(ownerId)
                .role(Role.OWNER)
                .membershipStatus(MembershipStatus.ACTIVE)
                .lastReadSequence(group.getLastSequence())
                .joinedAt(now)
                .updatedAt(now)
                .build());
    }

    /**
     * Synchronizes group membership / email invitation for a single RentalContract.
     * Strictly idempotent across repeated invocations, renewals, room moves, and terminations.
     */
    @Transactional
    public void syncContractById(Long contractId) {
        if (contractId == null) return;
        contracts.findById(contractId).ifPresent(this::syncContract);
    }

    @Transactional
    public void syncContract(RentalContract contract) {
        if (contract == null || contract.getRoomId() == null) return;
        Room room = rooms.findById(contract.getRoomId()).orElse(null);
        if (room == null || room.getProperty() == null) return;
        Property property = room.getProperty();
        PropertyGroupChat group = ensurePropertyGroup(property);
        String tenantEmail = extractContractTenantEmail(contract);

        // 1. Draft / SCHEDULED contracts NEVER grant group access or send invites yet
        if ("SCHEDULED".equalsIgnoreCase(contract.getStatus()) || "DRAFT".equalsIgnoreCase(contract.getStatus())) {
            return;
        }

        // 2. CLOSED / TERMINATED contracts: revoke pending invites and revoke membership ONLY if no other ACTIVE contract remains in this property
        if (!"ACTIVE".equalsIgnoreCase(contract.getStatus())) {
            Instant now = Instant.now();
            List<PropertyGroupInvitation> pending = invitations.findByContractIdOrderByCreatedAtDescIdDesc(contract.getId());
            for (PropertyGroupInvitation inv : pending) {
                if (inv.getStatus() == Status.PENDING) {
                    inv.setStatus(Status.REVOKED);
                    inv.setUpdatedAt(now);
                    invitations.save(inv);
                }
            }
            if (tenantEmail != null) {
                users.findByEmailIgnoreCase(tenantEmail)
                        .filter(PropertyGroupLifecycleService::isVerifiedEmailUser)
                        .ifPresent(user -> revokeMembershipIfNoRemainingActiveContract(group, property, user));
            }
            // Also handle case where member row was linked directly by contractId even if email changed
            List<PropertyGroupMember> activeMembers = members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(
                    group.getId(), MembershipStatus.ACTIVE);
            for (PropertyGroupMember m : activeMembers) {
                if (m.getRole() == Role.TENANT && Objects.equals(m.getContractId(), contract.getId())) {
                    users.findById(m.getUserId()).ifPresent(u -> revokeMembershipIfNoRemainingActiveContract(group, property, u));
                }
            }
            return;
        }

        // 3. ACTIVE contract
        if (tenantEmail == null) return;

        Optional<User> userOpt = users.findByEmailIgnoreCase(tenantEmail)
                .filter(PropertyGroupLifecycleService::isVerifiedEmailUser);

        if (userOpt.isPresent()) {
            User tenant = userOpt.get();
            if (Objects.equals(tenant.getUserId(), property.getOwner().getUserId())) {
                return; // Landlord is already OWNER
            }
            grantOrRefreshTenantMembership(group, property, tenant, room, contract);
            return;
        }

        // 4. Tenant email not registered yet -> create or keep PENDING invitation (idempotent, never duplicate)
        ensurePendingInvitation(group, property, room, contract, tenantEmail, false);
    }

    private void grantOrRefreshTenantMembership(
            PropertyGroupChat group, Property property, User tenant, Room room, RentalContract contract) {
        Instant now = Instant.now();
        Optional<PropertyGroupMember> existingOpt = members.findByGroup_IdAndUserId(group.getId(), tenant.getUserId());
        boolean newlyAdded = false;

        if (existingOpt.isPresent()) {
            PropertyGroupMember m = existingOpt.get();
            if (m.getRole() == Role.OWNER) return;
            boolean wasRevoked = !m.isActive();
            m.setMembershipStatus(MembershipStatus.ACTIVE);
            m.setLeftAt(null);
            m.setRoomId(room.getRoomId());
            m.setRoomNumber(room.getRoomNumber());
            m.setContractId(contract.getId());
            m.setUpdatedAt(now);
            if (wasRevoked) {
                m.setJoinedAt(now);
                newlyAdded = true;
            }
            members.saveAndFlush(m);
        } else {
            members.saveAndFlush(PropertyGroupMember.builder()
                    .group(group)
                    .userId(tenant.getUserId())
                    .role(Role.TENANT)
                    .membershipStatus(MembershipStatus.ACTIVE)
                    .roomId(room.getRoomId())
                    .roomNumber(room.getRoomNumber())
                    .contractId(contract.getId())
                    .lastReadSequence(group.getLastSequence())
                    .joinedAt(now)
                    .updatedAt(now)
                    .build());
            newlyAdded = true;
        }

        // Mark any pending invitations for this contract as ACCEPTED
        for (PropertyGroupInvitation inv : invitations.findByContractIdOrderByCreatedAtDescIdDesc(contract.getId())) {
            if (inv.getStatus() == Status.PENDING) {
                inv.setStatus(Status.ACCEPTED);
                inv.setAcceptedByUserId(tenant.getUserId());
                inv.setAcceptedAt(now);
                inv.setUpdatedAt(now);
                invitations.save(inv);
            }
        }

        if (newlyAdded) {
            String displayName = tenant.getFullName() != null && !tenant.getFullName().isBlank()
                    ? tenant.getFullName().trim() : "Người thuê mới";
            appendSystemMessage(group, displayName + " (Phòng " + room.getRoomNumber() + ") đã tham gia nhóm nhà trọ.");
            notices.send(tenant, "MESSAGING", "GROUP_JOINED",
                    "Bạn đã tham gia nhóm " + group.getTitle(),
                    "Bạn đã được tự động thêm vào nhóm nhà trọ " + group.getTitle()
                            + " (Phòng " + room.getRoomNumber() + ") theo hợp đồng thuê đang hiệu lực.",
                    null, "/messages?group=" + group.getId(), group.getId().intValue(), null, null);
            broadcastGroupUpdate(group.getId());
        }
    }

    private void revokeMembershipIfNoRemainingActiveContract(PropertyGroupChat group, Property property, User tenant) {
        if (tenant == null || Objects.equals(tenant.getUserId(), property.getOwner().getUserId())) return;
        Optional<PropertyGroupMember> memberOpt = members.findByGroup_IdAndUserId(group.getId(), tenant.getUserId());
        if (memberOpt.isEmpty() || !memberOpt.get().isActive() || memberOpt.get().getRole() == Role.OWNER) return;

        // Check if tenant still has ANY other ACTIVE contract in this property
        List<Room> propRooms = rooms.findByProperty_PropertyId(property.getPropertyId());
        List<Integer> propRoomIds = propRooms.stream().map(Room::getRoomId).toList();
        Map<Integer, Room> roomById = propRooms.stream().collect(Collectors.toMap(Room::getRoomId, r -> r));
        String userEmail = normalizeEmail(tenant.getEmail());

        if (!propRoomIds.isEmpty() && userEmail != null) {
            List<RentalContract> remaining = contracts.findByOwnerIdAndRoomIdInAndStatusIn(
                    property.getOwner().getUserId(), propRoomIds, List.of("ACTIVE"));
            for (RentalContract other : remaining) {
                String otherEmail = extractContractTenantEmail(other);
                if (userEmail.equalsIgnoreCase(otherEmail)) {
                    // Still has an active contract in this property -> keep membership and point to remaining contract
                    PropertyGroupMember m = memberOpt.get();
                    Room otherRoom = roomById.get(other.getRoomId());
                    m.setContractId(other.getId());
                    m.setRoomId(other.getRoomId());
                    if (otherRoom != null) m.setRoomNumber(otherRoom.getRoomNumber());
                    m.setUpdatedAt(Instant.now());
                    members.saveAndFlush(m);
                    return;
                }
            }
        }

        // No active contracts left in this property -> soft revoke membership (preserve all chat history)
        Instant now = Instant.now();
        PropertyGroupMember m = memberOpt.get();
        m.setMembershipStatus(MembershipStatus.REVOKED);
        m.setLeftAt(now);
        m.setUpdatedAt(now);
        members.saveAndFlush(m);

        String displayName = tenant.getFullName() != null && !tenant.getFullName().isBlank()
                ? tenant.getFullName().trim() : "Thành viên";
        appendSystemMessage(group, displayName + " đã rời khỏi nhóm do hợp đồng thuê kết thúc.");
        broadcastGroupUpdate(group.getId());
        realtime.record("message.created", group.getId(), List.of("user:" + tenant.getUserId()));
    }

    private InvitationResult ensurePendingInvitation(
            PropertyGroupChat group, Property property, Room room, RentalContract contract,
            String normalizedEmail, boolean forceResend) {
        Instant now = Instant.now();
        Optional<PropertyGroupInvitation> existingOpt = invitations
                .findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc(contract.getId(), Status.PENDING);

        if (existingOpt.isPresent()) {
            PropertyGroupInvitation existing = existingOpt.get();
            boolean sameEmail = normalizedEmail.equalsIgnoreCase(existing.getEmail());
            boolean expired = existing.getExpiresAt().isBefore(now);

            if (sameEmail && !expired && !forceResend) {
                return new InvitationResult(existing, null);
            }
            if (forceResend) {
                if (existing.getLastSentAt() != null
                        && existing.getLastSentAt().plus(RESEND_COOLDOWN).isAfter(now)) {
                    throw new AppException("Vui lòng đợi ít nhất 60 giây trước khi gửi lại lời mời.", HttpStatus.TOO_MANY_REQUESTS);
                }
                if (existing.getSendCount() >= MAX_SENDS_PER_CONTRACT) {
                    throw new AppException("Đã đạt giới hạn gửi lại lời mời cho hợp đồng này (tối đa 5 lần).", HttpStatus.TOO_MANY_REQUESTS);
                }
            }
            // Rotate token and revoke old one if email changed or expired
            if (!sameEmail || expired) {
                existing.setStatus(expired ? Status.EXPIRED : Status.REVOKED);
                existing.setUpdatedAt(now);
                invitations.saveAndFlush(existing);
            } else {
                String rawToken = generateRawToken();
                String inviteUrl = buildInviteUrl(rawToken);
                var outcome = invitationEmail.sendInvitation(normalizedEmail, property.getName(), room.getRoomNumber(), inviteUrl);
                existing.setTokenHash(sha256(rawToken));
                existing.setExpiresAt(now.plus(INVITE_TTL));
                existing.setLastSentAt(now);
                existing.setSendCount(existing.getSendCount() + 1);
                existing.setDeliveryError(outcome.sent() ? null : outcome.errorMessage());
                existing.setUpdatedAt(now);
                invitations.saveAndFlush(existing);
                return new InvitationResult(existing, inviteUrl);
            }
        }

        String rawToken = generateRawToken();
        String inviteUrl = buildInviteUrl(rawToken);
        var outcome = invitationEmail.sendInvitation(normalizedEmail, property.getName(), room.getRoomNumber(), inviteUrl);
        PropertyGroupInvitation created = invitations.saveAndFlush(PropertyGroupInvitation.builder()
                .propertyId(property.getPropertyId())
                .group(group)
                .contractId(contract.getId())
                .roomId(room.getRoomId())
                .roomNumber(room.getRoomNumber())
                .email(normalizedEmail)
                .tokenHash(sha256(rawToken))
                .status(Status.PENDING)
                .expiresAt(now.plus(INVITE_TTL))
                .lastSentAt(now)
                .sendCount(1)
                .deliveryError(outcome.sent() ? null : outcome.errorMessage())
                .createdAt(now)
                .updatedAt(now)
                .build());
        return new InvitationResult(created, inviteUrl);
    }

    private record InvitationResult(PropertyGroupInvitation invitation, String rawInviteUrl) {}

    /**
     * Reconciles all pending invitations & active contracts for a verified user (called on register/login/Messaging Hub load).
     */
    @Transactional
    public void syncForVerifiedUser(User user) {
        if (!isVerifiedEmailUser(user)) return;
        String email = normalizeEmail(user.getEmail());
        if (email == null) return;

        // 1. Accept any valid PENDING invitations for this verified email whose contract is still ACTIVE
        Instant now = Instant.now();
        for (PropertyGroupInvitation inv : invitations.findByEmailIgnoreCaseAndStatus(email, Status.PENDING)) {
            if (inv.getExpiresAt().isBefore(now)) {
                inv.setStatus(Status.EXPIRED);
                inv.setUpdatedAt(now);
                invitations.save(inv);
                continue;
            }
            contracts.findById(inv.getContractId())
                    .filter(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()))
                    .ifPresent(this::syncContract);
        }

        // 2. Also ensure any ACTIVE contract matching this email has active group membership (handles backfill)
        for (RentalContract contract : contracts.findByStatusOrderByIdDesc("ACTIVE")) {
            String contractEmail = extractContractTenantEmail(contract);
            if (email.equalsIgnoreCase(contractEmail)) {
                syncContract(contract);
            }
        }

        // 3. For landlords, lazily initialize official groups for all active properties
        for (Property prop : properties.findByOwner_UserIdOrderByPropertyIdAsc(user.getUserId())) {
            if ("ACTIVE".equalsIgnoreCase(prop.getStatus())) {
                ensurePropertyGroup(prop);
            }
        }
    }

    /**
     * One-time invitation token redemption by a logged-in verified user.
     */
    @Transactional
    public AcceptedInvitationView acceptInvitation(String rawToken) {
        User current = auth.getCurrentUser();
        if (!isVerifiedEmailUser(current)) {
            throw new AppException("Tài khoản cần có email đã xác thực để tham gia nhóm nhà trọ.", HttpStatus.FORBIDDEN);
        }
        if (rawToken == null || rawToken.isBlank() || rawToken.length() > 200) {
            throw new BadRequestException("Liên kết lời mời không hợp lệ.");
        }
        PropertyGroupInvitation inv = invitations.lockByTokenHash(sha256(rawToken.trim()))
                .orElseThrow(() -> new ResourceNotFoundException("Lời mời tham gia nhóm không tồn tại hoặc đã được sử dụng."));

        Instant now = Instant.now();
        if (inv.getStatus() == Status.ACCEPTED) {
            if (Objects.equals(inv.getAcceptedByUserId(), current.getUserId())) {
                Property prop = properties.findById(inv.getPropertyId()).orElse(null);
                return new AcceptedInvitationView(
                        inv.getGroup().getId(), inv.getGroup().getTitle(), inv.getPropertyId(),
                        prop != null ? prop.getName() : inv.getGroup().getTitle(), inv.getRoomNumber());
            }
            throw new AppException("Lời mời này đã được sử dụng.", HttpStatus.CONFLICT);
        }
        if (inv.getStatus() != Status.PENDING) {
            throw new AppException("Lời mời không còn hiệu lực.", HttpStatus.GONE);
        }
        if (inv.getExpiresAt().isBefore(now)) {
            inv.setStatus(Status.EXPIRED);
            inv.setUpdatedAt(now);
            invitations.saveAndFlush(inv);
            throw new AppException("Lời mời đã hết hạn. Vui lòng yêu cầu chủ trọ gửi lại lời mời mới.", HttpStatus.GONE);
        }

        String currentEmail = normalizeEmail(current.getEmail());
        if (currentEmail == null || !currentEmail.equalsIgnoreCase(inv.getEmail())) {
            throw new AppException("Lời mời này dành cho một địa chỉ email khác. Vui lòng đăng nhập bằng đúng email ghi trên hợp đồng.", HttpStatus.FORBIDDEN);
        }

        RentalContract contract = contracts.findById(inv.getContractId())
                .filter(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()))
                .orElseThrow(() -> new AppException("Hợp đồng thuê liên kết với lời mời hiện không còn hiệu lực.", HttpStatus.CONFLICT));

        Room room = rooms.findById(contract.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phòng trong hợp đồng."));
        Property property = room.getProperty();
        PropertyGroupChat group = ensurePropertyGroup(property);

        grantOrRefreshTenantMembership(group, property, current, room, contract);

        return new AcceptedInvitationView(
                group.getId(), group.getTitle(), property.getPropertyId(), property.getName(), room.getRoomNumber());
    }

    /**
     * Returns automatic Landlord contacts for a tenant based strictly on ACTIVE contracts / memberships.
     */
    @Transactional
    public List<LandlordContactView> findTenantLandlordContacts(User tenant) {
        if (!isVerifiedEmailUser(tenant)) return List.of();
        syncForVerifiedUser(tenant);

        List<PropertyGroupMember> activeTenantMemberships = members.findActiveMembershipsWithGroup(tenant.getUserId())
                .stream()
                .filter(m -> m.getRole() == Role.TENANT)
                .toList();
        if (activeTenantMemberships.isEmpty()) return List.of();

        List<LandlordContactView> result = new ArrayList<>();
        Set<String> seenLandlordProperty = new HashSet<>();

        for (PropertyGroupMember m : activeTenantMemberships) {
            PropertyGroupChat g = m.getGroup();
            Property prop = properties.findById(g.getPropertyId()).orElse(null);
            if (prop == null || prop.getOwner() == null) continue;
            User landlord = prop.getOwner();
            if (landlord.getStatus() != UserStatus.ACTIVE) continue;
            String dedupKey = landlord.getUserId() + ":" + prop.getPropertyId();
            if (!seenLandlordProperty.add(dedupKey)) continue;

            int low = Math.min(tenant.getUserId(), landlord.getUserId());
            int high = Math.max(tenant.getUserId(), landlord.getUserId());
            Long existingConvId = directConversations
                    .findByLowUser_UserIdAndHighUser_UserId(low, high)
                    .map(DirectConversation::getId)
                    .orElse(null);

            result.add(new LandlordContactView(
                    landlord.getUserId(),
                    landlord.getFullName() != null ? landlord.getFullName() : "Chủ trọ",
                    landlord.getAvatar(),
                    prop.getPropertyId(),
                    prop.getName(),
                    m.getRoomId(),
                    m.getRoomNumber(),
                    m.getContractId(),
                    existingConvId,
                    g.getId(),
                    g.getTitle()
            ));
        }
        return result;
    }

    /**
     * Returns automatic Tenant contacts for a landlord based strictly on ACTIVE contracts
     * belonging to properties owned by this landlord (never leaks other landlords' tenants).
     */
    @Transactional
    public List<HostTenantContactView> findHostTenantContacts(User host) {
        if (host == null || (host.getRole() != UserRole.ROOM_HOST && host.getRole() != UserRole.ADMIN)) {
            return List.of();
        }
        List<Property> ownedProperties = properties.findByOwner_UserIdOrderByPropertyIdAsc(host.getUserId());
        if (ownedProperties.isEmpty()) return List.of();

        // Ensure official groups & sync ACTIVE contracts owned by this landlord (idempotent)
        Map<Integer, Property> propById = new LinkedHashMap<>();
        Map<Integer, PropertyGroupChat> groupByPropId = new LinkedHashMap<>();
        for (Property prop : ownedProperties) {
            propById.put(prop.getPropertyId(), prop);
            groupByPropId.put(prop.getPropertyId(), ensurePropertyGroup(prop));
        }

        List<RentalContract> activeContracts = contracts.findByStatusOrderByIdDesc("ACTIVE");
        Map<Long, RentalContract> ownedActiveById = new HashMap<>();
        for (RentalContract c : activeContracts) {
            if (!Objects.equals(c.getOwnerId(), host.getUserId())) continue;
            ownedActiveById.put(c.getId(), c);
            syncContract(c);
        }

        List<HostTenantContactView> result = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        for (Property prop : ownedProperties) {
            PropertyGroupChat g = groupByPropId.get(prop.getPropertyId());
            if (g == null) continue;
            List<PropertyGroupMember> activeMembers = members
                    .findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc(g.getId(), MembershipStatus.ACTIVE);
            for (PropertyGroupMember m : activeMembers) {
                if (m.getRole() != Role.TENANT) continue;
                User tenant = users.findById(m.getUserId()).orElse(null);
                if (tenant == null || tenant.getStatus() != UserStatus.ACTIVE) continue;
                String dedupKey = tenant.getUserId() + ":" + prop.getPropertyId() + ":" + Objects.toString(m.getRoomId(), "");
                if (!seen.add(dedupKey)) continue;

                int low = Math.min(host.getUserId(), tenant.getUserId());
                int high = Math.max(host.getUserId(), tenant.getUserId());
                Long existingConvId = directConversations
                        .findByLowUser_UserIdAndHighUser_UserId(low, high)
                        .map(DirectConversation::getId)
                        .orElse(null);

                RentalContract linked = m.getContractId() != null ? ownedActiveById.get(m.getContractId()) : null;
                String contractStatus = linked != null ? linked.getStatus() : "ACTIVE";

                result.add(new HostTenantContactView(
                        tenant.getUserId(),
                        tenant.getFullName() != null && !tenant.getFullName().isBlank() ? tenant.getFullName() : "Người thuê",
                        tenant.getAvatar(),
                        prop.getPropertyId(),
                        prop.getName(),
                        m.getRoomId(),
                        m.getRoomNumber(),
                        m.getContractId(),
                        contractStatus,
                        existingConvId,
                        g.getId(),
                        g.getTitle()
                ));
            }
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<IncidentReportService.PropertyOption> findHostPropertyOptions(User host) {
        if (host == null || (host.getRole() != UserRole.ROOM_HOST && host.getRole() != UserRole.ADMIN)) {
            return List.of();
        }
        return properties.findByOwner_UserIdOrderByPropertyIdAsc(host.getUserId()).stream()
                .map(p -> new IncidentReportService.PropertyOption(p.getPropertyId(), p.getName()))
                .toList();
    }

    /**
     * Powers the "Nhóm nhà trọ" section inside Rental Contract detail / creation screens.
     */
    @Transactional
    public ContractGroupStatusView getContractGroupStatus(Long contractId) {
        User current = auth.getCurrentUser();
        RentalContract contract = contracts.findByIdAndOwnerId(contractId, current.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hợp đồng thuộc quyền quản lý của bạn."));
        Room room = rooms.findById(contract.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phòng của hợp đồng."));
        Property property = room.getProperty();
        PropertyGroupChat group = ensurePropertyGroup(property);

        // Keep status accurate on read if ACTIVE
        if ("ACTIVE".equalsIgnoreCase(contract.getStatus())) {
            syncContract(contract);
        }

        return buildContractStatusView(contract, property, room, group, null);
    }

    @Transactional
    public ContractGroupStatusView resendContractInvitation(Long contractId) {
        User current = auth.getCurrentUser();
        RentalContract contract = contracts.findByIdAndOwnerId(contractId, current.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hợp đồng thuộc quyền quản lý của bạn."));
        if (!"ACTIVE".equalsIgnoreCase(contract.getStatus())) {
            throw new BadRequestException("Chỉ có thể gửi lời mời tham gia nhóm khi hợp đồng đang có hiệu lực.");
        }
        Room room = rooms.findById(contract.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phòng của hợp đồng."));
        Property property = room.getProperty();
        PropertyGroupChat group = ensurePropertyGroup(property);
        String tenantEmail = extractContractTenantEmail(contract);
        if (tenantEmail == null) {
            throw new BadRequestException("Hợp đồng chưa có email người thuê hợp lệ để gửi lời mời.");
        }

        Optional<User> verified = users.findByEmailIgnoreCase(tenantEmail)
                .filter(PropertyGroupLifecycleService::isVerifiedEmailUser);
        if (verified.isPresent()) {
            grantOrRefreshTenantMembership(group, property, verified.get(), room, contract);
            return buildContractStatusView(contract, property, room, group, null);
        }

        var outcome = ensurePendingInvitation(group, property, room, contract, tenantEmail, true);
        return buildContractStatusView(contract, property, room, group, outcome.rawInviteUrl());
    }

    private ContractGroupStatusView buildContractStatusView(
            RentalContract contract, Property property, Room room, PropertyGroupChat group, String rawInviteUrl) {
        String tenantEmail = extractContractTenantEmail(contract);
        String accountStatus = "MISSING_EMAIL";
        String membershipStatus = "MISSING_EMAIL";
        Instant expiresAt = null;
        Instant lastSentAt = null;
        Instant resendAvailableAt = null;
        int sendCount = 0;
        String deliveryError = null;

        if (tenantEmail != null) {
            Optional<User> userOpt = users.findByEmailIgnoreCase(tenantEmail)
                    .filter(PropertyGroupLifecycleService::isVerifiedEmailUser);
            accountStatus = userOpt.isPresent() ? "REGISTERED_VERIFIED" : "NOT_REGISTERED";

            if (!"ACTIVE".equalsIgnoreCase(contract.getStatus())) {
                membershipStatus = "CLOSED".equalsIgnoreCase(contract.getStatus()) ? "REVOKED" : "WAITING_ACTIVE_CONTRACT";
            } else if (userOpt.isPresent()) {
                boolean activeInGroup = members
                        .findByGroup_IdAndUserIdAndMembershipStatus(group.getId(), userOpt.get().getUserId(), MembershipStatus.ACTIVE)
                        .isPresent();
                membershipStatus = activeInGroup ? "JOINED" : "REVOKED";
            } else {
                var invOpt = invitations.findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc(contract.getId(), Status.PENDING);
                if (invOpt.isPresent()) {
                    var inv = invOpt.get();
                    membershipStatus = inv.getExpiresAt().isBefore(Instant.now()) ? "INVITATION_EXPIRED" : "INVITED_PENDING";
                    expiresAt = inv.getExpiresAt();
                    lastSentAt = inv.getLastSentAt();
                    sendCount = inv.getSendCount();
                    deliveryError = inv.getDeliveryError();
                    if (lastSentAt != null) {
                        resendAvailableAt = lastSentAt.plus(RESEND_COOLDOWN);
                    }
                } else {
                    membershipStatus = "INVITED_PENDING";
                }
            }
        }

        return new ContractGroupStatusView(
                contract.getId(),
                contract.getStatus(),
                property.getPropertyId(),
                property.getName(),
                room.getRoomId(),
                room.getRoomNumber(),
                tenantEmail,
                accountStatus,
                membershipStatus,
                group.getId(),
                group.getTitle(),
                expiresAt,
                lastSentAt,
                resendAvailableAt,
                sendCount,
                deliveryError,
                rawInviteUrl
        );
    }

    public PropertyGroupMessage appendSystemMessage(PropertyGroupChat group, String content) {
        PropertyGroupChat locked = groups.lock(group.getId()).orElse(group);
        Instant now = Instant.now();
        long nextSeq = locked.getLastSequence() + 1;
        locked.setLastSequence(nextSeq);
        locked.setUpdatedAt(now);
        groups.saveAndFlush(locked);
        return groupMessages.saveAndFlush(PropertyGroupMessage.builder()
                .group(locked)
                .senderId(null)
                .sequenceNumber(nextSeq)
                .messageType(PropertyGroupMessage.MessageType.SYSTEM)
                .content(content)
                .pinned(false)
                .createdAt(now)
                .updatedAt(now)
                .build());
    }

    public void broadcastGroupUpdate(Long groupId) {
        List<String> scopes = members.findActiveUserIds(groupId).stream()
                .map(uid -> "user:" + uid)
                .toList();
        if (!scopes.isEmpty()) {
            realtime.record("message.created", groupId, scopes);
        }
    }

    private String buildInviteUrl(String rawToken) {
        String base = frontendBaseUrl == null ? "http://localhost:5173" : frontendBaseUrl.replaceAll("/+$", "");
        return base + "/messages?invite=" + rawToken;
    }

    private static String generateRawToken() {
        byte[] bytes = new byte[24];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String sha256(String value) {
        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
