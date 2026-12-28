/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ · nhóm · sự cố qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «MediaType.java», «PropertyGroupInvitationRepository.java», «JwtTokenProvider.java», «PropertyGroupLifecycleService.java».
 * Điểm đọc đầu tiên gồm «PropertyGroupAndIncidentTests», «clean», «makeUser», «Setup», «createPropertySetup», «createContract», «api».
 * PropertyGroupAndIncidentTests.java · F01926 · docs/modules/M13.md. Bảng liên quan gồm incident_report_attachments, incident_report_history, incident_reports, property_group_attachments.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.PropertyGroupLifecycleService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/* Kiểm thử các trường hợp của nhà trọ · nhóm · sự cố. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:group-incident-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "community.ai.mode=OFF",
        "community.report-ai.enabled=false",
        "app.maps.vietmap.enabled=false"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PropertyGroupAndIncidentTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtTokenProvider tokens;

    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired RentalContractRepository contracts;
    @Autowired RoomTenancyRepository tenancies;

    @Autowired PropertyGroupChatRepository groups;
    @Autowired PropertyGroupMemberRepository members;
    @Autowired PropertyGroupMessageRepository groupMessages;
    @Autowired PropertyGroupAttachmentRepository groupAttachments;
    @Autowired PropertyGroupInvitationRepository invitations;
    @Autowired IncidentReportRepository incidents;
    @Autowired IncidentReportHistoryRepository incidentHistories;
    @Autowired IncidentReportAttachmentRepository incidentAttachments;
    @Autowired DirectMessageRepository directMessages;
    @Autowired DirectConversationRepository directConversations;
    @Autowired DirectMessageAttachmentRepository directAttachments;

    @Autowired PropertyGroupLifecycleService lifecycle;

    /* Thao tác chính đi qua «incidentAttachments.deleteAll», «incidentHistories.deleteAll», «incidents.deleteAll», «groupAttachments.deleteAll», «groupMessages.deleteAll». H09900 · incident_report_attachments, incident_report_history, incident_reports. */
    @BeforeEach
    void clean() {
        incidentAttachments.deleteAll();
        incidentHistories.deleteAll();
        incidents.deleteAll();
        groupAttachments.deleteAll();
        groupMessages.deleteAll();
        invitations.deleteAll();
        members.deleteAll();
        groups.deleteAll();
        directAttachments.deleteAll();
        directMessages.deleteAll();
        directConversations.deleteAll();
    }

    /*
     * Thao tác chính đi qua «users.save», «User.builder».
     * Đầu vào gồm «fullName» · họ tên (String), «email» · địa chỉ thư điện tử (String), «phone» · điện thoại (String), «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «PropertyGroupAndIncidentTests.createPropertySetup», «PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact», «PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse».
     * H09901 · users.
     */
    private User makeUser(String fullName, String email, String phone, UserRole role) {
        return users.save(User.builder()
                .email(email)
                .fullName(fullName)
                .phoneNumber(phone)
                .passwordHash("test-hash-unused")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Setup». */
    private record Setup(User host, Property property, Room room1, Room room2, String hostJwt) {}

    /*
     * Thao tác chính đi qua «makeUser», «UUID.randomUUID», «properties.save», «Property.builder», «roomTypes.save».
     * Đầu vào gồm «name» · tên (String).
     * Trả về «Setup».
     * Điểm gọi trong mã gồm «PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact», «PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse», «PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants».
     * H09902 · properties, room_types, rooms.
     */
    private Setup createPropertySetup(String name) {
        User host = makeUser("Chủ trọ " + name, "host-" + UUID.randomUUID() + "@nesthub.test", "0901112233", UserRole.ROOM_HOST);
        Property prop = properties.save(Property.builder()
                .owner(host)
                .name(name)
                .address("Thạch Hòa, Hòa Lạc")
                .status("ACTIVE")
                .build());
        RoomType rt = roomTypes.save(RoomType.builder()
                .property(prop)
                .roomType("Studio")
                .price(new BigDecimal("3500000"))
                .deposit(new BigDecimal("3500000"))
                .build());
        Room r1 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("P101").floor("Tầng 1").status("RENTED").build());
        Room r2 = rooms.save(Room.builder().property(prop).roomType(rt).roomNumber("P102").floor("Tầng 1").status("RENTED").build());
        return new Setup(host, prop, r1, r2, tokens.generateTokenFromUser(host));
    }

    /*
     * Thao tác chính đi qua «c.setRoomId», «room.getRoomId», «c.setOwnerId», «host.getUserId», «c.setStatus».
     * Đầu vào gồm «prop» (Property), «room» (Room), «host» (User), «tenantName» (String), «tenantEmail» (String), «tenantPhone» (String), «status» · trạng thái (String).
     * Trả về «RentalContract» với các giá trị trực tiếp như «c».
     * Điểm gọi trong mã gồm «PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact», «PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse», «PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants».
     * H09903 · rental_contracts, room_tenancies.
     */
    private RentalContract createContract(Property prop, Room room, User host, String tenantName, String tenantEmail, String tenantPhone, String status) throws Exception {
        RentalContract c = new RentalContract();
        c.setRoomId(room.getRoomId());
        c.setOwnerId(host.getUserId());
        c.setStatus(status);
        c.setSourceType(ContractSource.SYSTEM_CREATED);
        c.setContractNumber("HD-" + UUID.randomUUID().toString().substring(0, 8));
        c.setPropertyName(prop.getName());
        c.setPropertyAddress(prop.getAddress());
        c.setRoomNumber(room.getRoomNumber());
        c.setStartDate(LocalDate.now().minusDays(2));
        c.setEndDate(LocalDate.now().plusMonths(6));
        Map<String, Object> details = new LinkedHashMap<>();
        details.put("tenantName", tenantName);
        details.put("tenantEmail", tenantEmail);
        details.put("tenantPhone", tenantPhone);
        details.put("landlordName", host.getFullName());
        details.put("landlordPhone", host.getPhoneNumber());
        c.setDetailsJson(json.writeValueAsString(details));
        c = contracts.save(c);

        RoomTenancy t = new RoomTenancy();
        t.setRoomId(room.getRoomId());
        t.setOwnerId(host.getUserId());
        t.setActiveRoomId("ACTIVE".equals(status) ? room.getRoomId() : null);
        t.setContractId(c.getId());
        t.setStartDate(c.getStartDate());
        t.setEndDate(c.getEndDate());
        t.setMonthlyRent(new BigDecimal("3500000"));
        t.setDeposit(new BigDecimal("3500000"));
        t.setBillingEmail(tenantEmail);
        tenancies.save(t);
        return c;
    }

    /*
     * Thao tác chính đi qua «MockMvcRequestBuilders.request», «org.springframework.http.HttpMethod.valueOf», «req.header», «req.contentType», «req.content».
     * Đầu vào gồm «method» (String), «url» · địa chỉ (String), «jwt» (String), «body» · nội dung gửi (Object), «expectedStatus» (int).
     * Trả về «JsonNode».
     * Điểm dừng trong thân hàm gồm «(content.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact», «PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse», «PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants».
     */
    private JsonNode api(String method, String url, String jwt, Object body, int expectedStatus) throws Exception {
        var req = MockMvcRequestBuilders.request(org.springframework.http.HttpMethod.valueOf(method), url);
        if (jwt != null) req.header("Authorization", "Bearer " + jwt);
        if (body != null) {
            req.contentType(MediaType.APPLICATION_JSON);
            req.content(json.writeValueAsString(body));
        }
        String content = mvc.perform(req)
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        if (content.isBlank()) return json.createObjectNode();
        JsonNode root = json.readTree(content);
        return root.has("data") ? root.get("data") : root;
    }

    /*
     * Thao tác chính đi qua «ImageIO.write», «out.toByteArray».
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard».
     */
    private byte[] tinyPng() throws Exception {
        BufferedImage img = new BufferedImage(8, 8, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    /* Thao tác chính đi qua «createPropertySetup», «UUID.randomUUID», «makeUser», «tokens.generateTokenFromUser», «createContract». H09906 · rental_contracts, property_group_chats, properties. T01029 đối chiếu qua assertEquals. */
    @Test
    void verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact() throws Exception {
        Setup setup = createPropertySetup("Nhà trọ An Khang");
        String tenantEmail = "tenant-" + UUID.randomUUID() + "@nesthub.test";
        User tenant = makeUser("Nguyễn Minh An", tenantEmail, "0912345678", UserRole.USER);
        String tenantJwt = tokens.generateTokenFromUser(tenant);

        // 1. SCHEDULED contract must NOT grant group membership
        RentalContract scheduled = createContract(setup.property, setup.room1, setup.host, tenant.getFullName(), tenantEmail, "0912345678", "SCHEDULED");
        lifecycle.syncContract(scheduled);

        JsonNode scheduledStatus = api("GET", "/api/messaging/contracts/" + scheduled.getId() + "/group-status", setup.hostJwt, null, 200);
        assertEquals("WAITING_ACTIVE_CONTRACT", scheduledStatus.path("membershipStatus").asString());
        JsonNode hubBefore = api("GET", "/api/messaging/hub", tenantJwt, null, 200);
        assertEquals(0, hubBefore.path("groups").size());
        assertEquals(0, hubBefore.path("landlordContacts").size());

        // 2. Activate contract -> auto-adds tenant to official group & surfaces landlord contact
        scheduled.setStatus("ACTIVE");
        contracts.save(scheduled);
        lifecycle.syncContract(scheduled);
        // Re-sync (renewal / idempotency check) -> strictly 1 group and 1 active tenant member
        lifecycle.syncContract(scheduled);
        assertEquals(1, groups.count());

        JsonNode activeStatus = api("GET", "/api/messaging/contracts/" + scheduled.getId() + "/group-status", setup.hostJwt, null, 200);
        assertEquals("REGISTERED_VERIFIED", activeStatus.path("accountStatus").asString());
        assertEquals("JOINED", activeStatus.path("membershipStatus").asString());

        JsonNode hub = api("GET", "/api/messaging/hub", tenantJwt, null, 200);
        assertEquals(1, hub.path("groups").size());
        assertEquals("Nhà trọ An Khang", hub.path("groups").get(0).path("title").asString());
        assertEquals(1, hub.path("landlordContacts").size());
        assertEquals(setup.host.getUserId().intValue(), hub.path("landlordContacts").get(0).path("landlordId").asInt());

        // 3. Property rename syncs group title when using default title
        setup.property.setName("Nhà trọ An Khang Riverside");
        properties.save(setup.property);
        JsonNode hubRenamed = api("GET", "/api/messaging/hub", setup.hostJwt, null, 200);
        assertEquals("Nhà trọ An Khang Riverside", hubRenamed.path("groups").get(0).path("title").asString());
    }

    /* Thao tác chính đi qua «createPropertySetup», «UUID.randomUUID», «createContract», «lifecycle.syncContract», «api». H09907 · property_group_invitations. T01030 đối chiếu qua assertEquals, assertTrue. */
    @Test
    void unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse() throws Exception {
        Setup setup = createPropertySetup("Nhà trọ Bình Minh");
        String futureEmail = "new-tenant-" + UUID.randomUUID() + "@nesthub.test";

        RentalContract active = createContract(setup.property, setup.room1, setup.host, "Lê Thu Hà", futureEmail, "0988776655", "ACTIVE");
        lifecycle.syncContract(active);

        JsonNode statusNode = api("GET", "/api/messaging/contracts/" + active.getId() + "/group-status", setup.hostJwt, null, 200);
        assertEquals("NOT_REGISTERED", statusNode.path("accountStatus").asString());
        assertEquals("INVITED_PENDING", statusNode.path("membershipStatus").asString());

        // Resending immediately must hit 429 cooldown
        api("POST", "/api/messaging/contracts/" + active.getId() + "/resend-invite", setup.hostJwt, null, 429);

        // After cooldown elapses, resend succeeds and yields a fresh single-use invite token
        PropertyGroupInvitation storedInv = invitations.findByContractIdOrderByCreatedAtDescIdDesc(active.getId()).get(0);
        storedInv.setLastSentAt(Instant.now().minusSeconds(120));
        invitations.saveAndFlush(storedInv);

        JsonNode resent = api("POST", "/api/messaging/contracts/" + active.getId() + "/resend-invite", setup.hostJwt, null, 200);
        String inviteUrl = resent.path("inviteUrl").asString();
        assertTrue(inviteUrl.contains("invite="), "Resend should include invite URL");
        String rawToken = inviteUrl.substring(inviteUrl.indexOf("invite=") + "invite=".length());

        // Phone-only synthetic account must NOT match verified email rules
        User phoneOnly = makeUser("Khách SĐT", "0988776655@hlrcs.user", "0988776655", UserRole.USER);
        String phoneOnlyJwt = tokens.generateTokenFromUser(phoneOnly);
        api("POST", "/api/messaging/invitations/accept", phoneOnlyJwt, Map.of("token", rawToken), 403);

        // Wrong email user gets 403
        User other = makeUser("Người Khác", "other-" + UUID.randomUUID() + "@nesthub.test", "0911000111", UserRole.USER);
        api("POST", "/api/messaging/invitations/accept", tokens.generateTokenFromUser(other), Map.of("token", rawToken), 403);

        // Target tenant registers with verified email and accepts single-use token
        User registeredTenant = makeUser("Lê Thu Hà", futureEmail, "0988776655", UserRole.USER);
        String tenantJwt = tokens.generateTokenFromUser(registeredTenant);
        JsonNode accepted = api("POST", "/api/messaging/invitations/accept", tenantJwt, Map.of("token", rawToken), 200);
        assertTrue(accepted.path("groupId").asLong() > 0);
        assertEquals("JOINED", api("GET", "/api/messaging/contracts/" + active.getId() + "/group-status", setup.hostJwt, null, 200)
                .path("membershipStatus").asString());

        // Same user re-opening already-accepted link is idempotent (200); another user replaying gets 409
        api("POST", "/api/messaging/invitations/accept", tenantJwt, Map.of("token", rawToken), 200);
        api("POST", "/api/messaging/invitations/accept", tokens.generateTokenFromUser(other), Map.of("token", rawToken), 409);
    }

    /* Thao tác chính đi qua «createPropertySetup», «UUID.randomUUID», «makeUser», «tokens.generateTokenFromUser», «createContract». H09908 · rental_contracts. T01031 đối chiếu qua assertTrue. */
    @Test
    void terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants() throws Exception {
        Setup setup = createPropertySetup("Nhà trọ Sen Hồng");
        String tenantEmail = "multi-" + UUID.randomUUID() + "@nesthub.test";
        User tenant = makeUser("Trần Quốc Bảo", tenantEmail, "0933445566", UserRole.USER);
        String tenantJwt = tokens.generateTokenFromUser(tenant);

        RentalContract c1 = createContract(setup.property, setup.room1, setup.host, tenant.getFullName(), tenantEmail, "0933445566", "ACTIVE");
        RentalContract c2 = createContract(setup.property, setup.room2, setup.host, tenant.getFullName(), tenantEmail, "0933445566", "ACTIVE");
        lifecycle.syncContract(c1);
        lifecycle.syncContract(c2);

        long groupId = api("GET", "/api/messaging/hub", tenantJwt, null, 200).path("groups").get(0).path("id").asLong();
        api("POST", "/api/messaging/groups/" + groupId + "/messages", tenantJwt,
                Map.of("clientMessageId", UUID.randomUUID().toString(), "content", "Xin chào cả nhà trọ!"), 200);

        // Closing ONLY c1 must keep membership because c2 is still ACTIVE in the same property
        c1.setStatus("CLOSED");
        contracts.save(c1);
        lifecycle.syncContract(c1);
        JsonNode historyStillMember = api("GET", "/api/messaging/groups/" + groupId + "/messages", tenantJwt, null, 200);
        assertTrue(historyStillMember.path("items").size() >= 1);

        // Closing c2 (last active contract in this property) must revoke access, preserving message history for host
        c2.setStatus("CLOSED");
        contracts.save(c2);
        lifecycle.syncContract(c2);
        api("GET", "/api/messaging/groups/" + groupId + "/messages", tenantJwt, null, 404);
        api("POST", "/api/messaging/groups/" + groupId + "/messages", tenantJwt,
                Map.of("clientMessageId", UUID.randomUUID().toString(), "content", "Không thể gửi sau khi rời phòng"), 404);

        JsonNode hostHistory = api("GET", "/api/messaging/groups/" + groupId + "/messages", setup.hostJwt, null, 200);
        boolean keptMessage = false;
        for (JsonNode item : hostHistory.path("items")) {
            if ("Xin chào cả nhà trọ!".equals(item.path("content").asString())) keptMessage = true;
        }
        assertTrue(keptMessage, "Message history must be preserved after member revocation");
    }

    /* Thao tác chính đi qua «createPropertySetup», «UUID.randomUUID», «makeUser», «tokens.generateTokenFromUser», «createContract». T01032 đối chiếu qua assertEquals, assertTrue, assertFalse. Thiết lập phụ thuộc qua MockMvcRequestBuilders.get. */
    @Test
    void groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy() throws Exception {
        Setup setup = createPropertySetup("Nhà trọ Hoa Mai");
        String secretEmail = "private-tenant-" + UUID.randomUUID() + "@nesthub.test";
        String secretPhone = "0977123456";
        User tenant = makeUser("Phạm Thảo Vy", secretEmail, secretPhone, UserRole.USER);
        User outsider = makeUser("Người Ngoài", "outsider-" + UUID.randomUUID() + "@nesthub.test", "0909000999", UserRole.USER);
        String tenantJwt = tokens.generateTokenFromUser(tenant);
        String outsiderJwt = tokens.generateTokenFromUser(outsider);

        RentalContract c = createContract(setup.property, setup.room1, setup.host, tenant.getFullName(), secretEmail, secretPhone, "ACTIVE");
        lifecycle.syncContract(c);
        long groupId = api("GET", "/api/messaging/hub", setup.hostJwt, null, 200).path("groups").get(0).path("id").asLong();

        // Outsider blocked
        api("GET", "/api/messaging/groups/" + groupId + "/messages", outsiderJwt, null, 404);
        api("GET", "/api/messaging/groups/" + groupId, outsiderJwt, null, 404);

        // Tenant cannot send ANNOUNCEMENT
        api("POST", "/api/messaging/groups/" + groupId + "/messages", tenantJwt,
                Map.of("clientMessageId", UUID.randomUUID().toString(), "content", "Giả mạo thông báo", "messageType", "ANNOUNCEMENT"), 403);

        // Landlord sends official announcement with structured category & title, and pins it
        JsonNode ann = api("POST", "/api/messaging/groups/" + groupId + "/messages", setup.hostJwt,
                Map.of(
                        "clientMessageId", UUID.randomUUID().toString(),
                        "content", "Vui lòng trữ nước trước 9h sáng mai.",
                        "messageType", "ANNOUNCEMENT",
                        "announcementCategory", "MAINTENANCE",
                        "announcementTitle", "Lịch bảo trì máy bơm",
                        "notifyMembers", true
                ), 200);
        assertEquals("ANNOUNCEMENT", ann.path("messageType").asString());
        assertEquals("MAINTENANCE", ann.path("announcementCategory").asString());
        assertEquals("Lịch bảo trì máy bơm", ann.path("announcementTitle").asString());
        assertEquals("Vui lòng trữ nước trước 9h sáng mai.", ann.path("content").asString());
        long annId = ann.path("id").asLong();
        api("PATCH", "/api/messaging/groups/" + groupId + "/messages/" + annId + "/pin", tenantJwt, Map.of("pinned", true), 403);
        api("PATCH", "/api/messaging/groups/" + groupId + "/messages/" + annId + "/pin", setup.hostJwt, Map.of("pinned", true), 200);

        // Tenant sees unread & pinnedCount, then marks read and searches
        JsonNode history = api("GET", "/api/messaging/groups/" + groupId + "/messages", tenantJwt, null, 200);
        assertTrue(history.path("group").path("unreadCount").asInt() >= 1);
        assertEquals(1, history.path("group").path("pinnedCount").asInt());

        JsonNode detailNode = api("GET", "/api/messaging/groups/" + groupId, tenantJwt, null, 200);
        assertEquals(1, detailNode.path("pinnedMessages").size());

        api("PUT", "/api/messaging/groups/" + groupId + "/read", tenantJwt,
                Map.of("through", ann.path("sequence").asLong()), 200);
        assertEquals(0, api("GET", "/api/messaging/groups/" + groupId + "/messages", tenantJwt, null, 200)
                .path("group").path("unreadCount").asInt());

        JsonNode search = api("GET", "/api/messaging/groups/" + groupId + "/search?q=máy bơm", tenantJwt, null, 200);
        assertEquals(1, search.size());

        // Group detail / member list MUST NEVER leak email or phone
        String detailRaw = mvc.perform(MockMvcRequestBuilders.get("/api/messaging/groups/" + groupId)
                        .header("Authorization", "Bearer " + tenantJwt))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertFalse(detailRaw.contains(secretEmail), "Group member payload must not expose tenant email");
        assertFalse(detailRaw.contains(secretPhone), "Group member payload must not expose tenant phone");
    }

    /* Thao tác chính đi qua «createPropertySetup», «makeUser», «UUID.randomUUID», «tokens.generateTokenFromUser», «lifecycle.syncContract». T01033 đối chiếu qua assertEquals, assertTrue. Thiết lập phụ thuộc qua MockMvcRequestBuilders.multipart, MockMvcRequestBuilders.get. */
    @Test
    void incidentReportingPrivateSharedLifecycleAndHostDashboard() throws Exception {
        Setup setup = createPropertySetup("Nhà trọ Hòa Lạc");
        User tenant1 = makeUser("Nguyễn Hoàng Nam", "t1-" + UUID.randomUUID() + "@nesthub.test", "0912000001", UserRole.USER);
        User tenant2 = makeUser("Đỗ Quỳnh Anh", "t2-" + UUID.randomUUID() + "@nesthub.test", "0912000002", UserRole.USER);
        String t1Jwt = tokens.generateTokenFromUser(tenant1);
        String t2Jwt = tokens.generateTokenFromUser(tenant2);

        lifecycle.syncContract(createContract(setup.property, setup.room1, setup.host, tenant1.getFullName(), tenant1.getEmail(), tenant1.getPhoneNumber(), "ACTIVE"));
        lifecycle.syncContract(createContract(setup.property, setup.room2, setup.host, tenant2.getFullName(), tenant2.getEmail(), tenant2.getPhoneNumber(), "ACTIVE"));

        // 1. Eligible rooms auto-filled from active contract
        JsonNode eligible = api("GET", "/api/incidents/eligible-rooms", t1Jwt, null, 200);
        assertEquals(1, eligible.size());
        assertEquals("P101", eligible.get(0).path("roomNumber").asString());

        // 2. Create PRIVATE_LANDLORD incident with attachment
        MockMultipartFile privateMeta = new MockMultipartFile("details", "", "application/json", json.writeValueAsBytes(Map.of(
                "propertyId", setup.property.getPropertyId(),
                "roomId", setup.room1.getRoomId(),
                "category", "WATER",
                "priority", "HIGH",
                "visibility", "PRIVATE_LANDLORD",
                "title", "Rò rỉ ống nước nhà vệ sinh",
                "description", "Ống nước dưới lavabo bị rỉ nước liên tục từ tối qua."
        )));
        MockMultipartFile photo1 = new MockMultipartFile("photos", "leak.png", "image/png", tinyPng());
        String privateResp = mvc.perform(MockMvcRequestBuilders.multipart("/api/incidents")
                        .file(privateMeta).file(photo1)
                        .header("Authorization", "Bearer " + t1Jwt))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        JsonNode privateIncident = json.readTree(privateResp).path("data");
        long privateId = privateIncident.path("summary").path("id").asLong();
        long privateAttId = privateIncident.path("attachments").get(0).path("id").asLong();
        assertEquals("PRIVATE_LANDLORD", privateIncident.path("summary").path("visibility").asString());
        assertEquals("PENDING", privateIncident.path("summary").path("status").asString());
        assertTrue(privateIncident.path("summary").path("directConversationId").asLong() > 0);

        // Verify DM contains live INCIDENT_REPORT reference card
        JsonNode dmHistory = api("GET", "/api/messaging/conversations/" + privateIncident.path("summary").path("directConversationId").asLong() + "/messages", setup.hostJwt, null, 200);
        assertEquals("INCIDENT_REPORT", dmHistory.path("items").get(0).path("context").path("kind").asString());

        // Tenant 2 CANNOT access Tenant 1's private incident or its attachment
        api("GET", "/api/incidents/" + privateId, t2Jwt, null, 404);
        mvc.perform(MockMvcRequestBuilders.get("/api/incidents/" + privateId + "/attachments/" + privateAttId)
                        .header("Authorization", "Bearer " + t2Jwt))
                .andExpect(status().isForbidden());

        // 3. Create SHARED_GROUP incident with private room attachment
        MockMultipartFile sharedMeta = new MockMultipartFile("details", "", "application/json", json.writeValueAsBytes(Map.of(
                "propertyId", setup.property.getPropertyId(),
                "roomId", setup.room1.getRoomId(),
                "category", "INTERNET",
                "priority", "URGENT",
                "visibility", "SHARED_GROUP",
                "title", "Mất mạng Wi-Fi tầng 1",
                "description", "Router tầng 1 nhấp nháy đèn đỏ, không vào được mạng."
        )));
        MockMultipartFile photo2 = new MockMultipartFile("photos", "router.png", "image/png", tinyPng());
        String sharedResp = mvc.perform(MockMvcRequestBuilders.multipart("/api/incidents")
                        .file(sharedMeta).file(photo2)
                        .header("Authorization", "Bearer " + t1Jwt))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        JsonNode sharedIncident = json.readTree(sharedResp).path("data");
        long sharedId = sharedIncident.path("summary").path("id").asLong();
        long sharedAttId = sharedIncident.path("attachments").get(0).path("id").asLong();

        // Tenant 2 sees safe summary of SHARED_GROUP incident, NO private photos, and 403 on attachment download
        JsonNode t2View = api("GET", "/api/incidents/" + sharedId, t2Jwt, null, 200);
        assertTrue(t2View.path("restrictedGroupView").asBoolean());
        assertEquals(0, t2View.path("attachments").size());
        mvc.perform(MockMvcRequestBuilders.get("/api/incidents/" + sharedId + "/attachments/" + sharedAttId)
                        .header("Authorization", "Bearer " + t2Jwt))
                .andExpect(status().isForbidden());

        // 4. Full status lifecycle: Landlord IN_PROGRESS -> WAITING_CONFIRMATION -> Tenant REOPEN -> Landlord WAITING_CONFIRMATION -> Tenant CONFIRM_RESOLVED
        api("PATCH", "/api/incidents/" + privateId + "/host-update", setup.hostJwt,
                Map.of("status", "IN_PROGRESS", "note", "Thợ nước đang qua thay gioăng", "estimatedCompletionAt", Instant.now().plusSeconds(3600).toString()), 200);
        api("PATCH", "/api/incidents/" + privateId + "/host-update", setup.hostJwt,
                Map.of("status", "WAITING_CONFIRMATION", "note", "Đã thay xong ống nối, bạn kiểm tra giúp nhé"), 200);
        JsonNode reopened = api("POST", "/api/incidents/" + privateId + "/tenant-action", t1Jwt,
                Map.of("action", "REOPEN", "note", "Vẫn còn nhỏ giọt nhẹ khi xả mạnh"), 200);
        assertEquals("IN_PROGRESS", reopened.path("summary").path("status").asString());

        api("PATCH", "/api/incidents/" + privateId + "/host-update", setup.hostJwt,
                Map.of("status", "WAITING_CONFIRMATION", "note", "Đã siết lại van và thay ron mới"), 200);
        JsonNode resolved = api("POST", "/api/incidents/" + privateId + "/tenant-action", t1Jwt,
                Map.of("action", "CONFIRM_RESOLVED", "note", "Đã hết rò rỉ, cảm ơn chủ trọ"), 200);
        assertEquals("RESOLVED", resolved.path("summary").path("status").asString());
        assertTrue(resolved.path("history").size() >= 6);

        // 5. Host Dashboard KPI counts & filtering
        JsonNode dashboard = api("GET", "/api/incidents/host", setup.hostJwt, null, 200);
        assertEquals(2, dashboard.path("stats").path("total").asLong());
        assertEquals(1, dashboard.path("stats").path("pending").asLong());
        assertEquals(0, dashboard.path("stats").path("inProgress").asLong());
        assertEquals(1, dashboard.path("stats").path("resolved").asLong());

        JsonNode resolvedOnly = api("GET", "/api/incidents/host?status=RESOLVED", setup.hostJwt, null, 200);
        assertEquals(1, resolvedOnly.path("items").size());
        assertEquals(privateId, resolvedOnly.path("items").get(0).path("id").asLong());
    }

    /* Thao tác chính đi qua «createPropertySetup», «makeUser», «UUID.randomUUID», «tokens.generateTokenFromUser», «createContract». T01034 đối chiếu qua assertTrue, assertEquals. */
    @Test
    void hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount() throws Exception {
        Setup setupA = createPropertySetup("Nhà trọ A");
        Setup setupB = createPropertySetup("Nhà trọ B");

        User tenantA = makeUser("Trần Minh Khôi", "ta-" + UUID.randomUUID() + "@nesthub.test", "0913000001", UserRole.USER);
        User tenantB = makeUser("Lê Ngọc Lan", "tb-" + UUID.randomUUID() + "@nesthub.test", "0913000002", UserRole.USER);
        String tenantAJwt = tokens.generateTokenFromUser(tenantA);

        createContract(setupA.property, setupA.room1, setupA.host, tenantA.getFullName(), tenantA.getEmail(), tenantA.getPhoneNumber(), "ACTIVE");
        createContract(setupB.property, setupB.room1, setupB.host, tenantB.getFullName(), tenantB.getEmail(), tenantB.getPhoneNumber(), "ACTIVE");

        // Host A hub auto-populates tenantA (even before any message), never leaks tenantB
        JsonNode hubA = api("GET", "/api/messaging/hub", setupA.hostJwt, null, 200);
        assertTrue(hubA.path("isHost").asBoolean());
        assertEquals(1, hubA.path("hostProperties").size());
        assertEquals("Nhà trọ A", hubA.path("hostProperties").get(0).path("name").asString());
        assertEquals(1, hubA.path("hostTenantContacts").size());
        assertEquals(tenantA.getUserId().intValue(), hubA.path("hostTenantContacts").get(0).path("tenantId").asInt());
        assertEquals("P101", hubA.path("hostTenantContacts").get(0).path("roomNumber").asString());
        assertTrue(hubA.path("hostTenantContacts").get(0).path("existingConversationId").isNull());
        assertEquals(0, hubA.path("pendingIncidentCount").asLong());

        // Host A opens 1-to-1 conversation and sends message -> Tenant A receives on shared backend
        JsonNode opened = api("POST", "/api/messaging/conversations", setupA.hostJwt,
                Map.of("recipientId", tenantA.getUserId()), 200);
        long convId = opened.path("conversation").path("id").asLong();
        api("POST", "/api/messaging/conversations/" + convId + "/messages", setupA.hostJwt,
                Map.of("clientMessageId", UUID.randomUUID().toString(), "content", "Chào Khôi, hóa đơn tháng này đã gửi nhé"), 200);

        JsonNode tenantInbox = api("GET", "/api/messaging/conversations/" + convId + "/messages", tenantAJwt, null, 200);
        assertEquals(1, tenantInbox.path("items").size());
        assertEquals("Chào Khôi, hóa đơn tháng này đã gửi nhé", tenantInbox.path("items").get(0).path("content").asString());

        // Hub now reports existingConversationId so clicking tenant contact reuses the same conversation
        JsonNode hubAAfter = api("GET", "/api/messaging/hub", setupA.hostJwt, null, 200);
        assertEquals(convId, hubAAfter.path("hostTenantContacts").get(0).path("existingConversationId").asLong());

        // Tenant A files an incident -> Host A pendingIncidentCount becomes 1, Host B remains 0, and DM context url targets /host/messages for landlord
        JsonNode inc = api("POST", "/api/incidents", tenantAJwt, Map.of(
                "propertyId", setupA.property.getPropertyId(),
                "roomId", setupA.room1.getRoomId(),
                "category", "ELECTRICITY",
                "priority", "HIGH",
                "visibility", "PRIVATE_LANDLORD",
                "title", "Bóng đèn hành lang bị cháy",
                "description", "Bóng đèn trước phòng P101 không sáng."
        ), 200);
        long incId = inc.path("summary").path("id").asLong();

        assertEquals(1, api("GET", "/api/messaging/hub", setupA.hostJwt, null, 200).path("pendingIncidentCount").asLong());
        assertEquals(0, api("GET", "/api/messaging/hub", setupB.hostJwt, null, 200).path("pendingIncidentCount").asLong());

        JsonNode hostDm = api("GET", "/api/messaging/conversations/" + convId + "/messages", setupA.hostJwt, null, 200);
        JsonNode tenantDm = api("GET", "/api/messaging/conversations/" + convId + "/messages", tenantAJwt, null, 200);
        assertEquals("/host/messages?incident=" + incId, hostDm.path("items").get(1).path("context").path("url").asString());
        assertEquals("/messages?incident=" + incId, tenantDm.path("items").get(1).path("context").path("url").asString());
    }
}
