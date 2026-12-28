/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử tích hợp Backend.
 * Kiểm thử toàn bộ nghiệp vụ nhắn tin hỏi phòng trực tiếp từ trang chi tiết nhà trọ/loại phòng:
 * - Xác thực chủ trọ thật từ DB, chặn tự nhắn tin cho chính nhà trọ của mình.
 * - Mở hỏi phòng (room-inquiry) KHÔNG tạo hội thoại rỗng, KHÔNG tự gửi tin, KHÔNG tạo thông báo.
 * - Gửi tin nhắn đầu tiên tạo duy nhất 1 hội thoại DIRECT cho cặp (tenant, host) và lưu snapshot phía server.
 * - Hỏi nhiều loại phòng khác nhau của cùng chủ trọ vẫn dùng chung 1 hội thoại, giữ nguyên snapshot cũ.
 * - Idempotency theo clientMessageId không tạo tin nhắn hay thông báo trùng lặp.
 * - Phân tách thông báo đúng route (/host/messages cho chủ trọ, /messages cho người thuê).
 * - Không tự thêm khách hỏi phòng vào nhóm nhà trọ (PROPERTY_GROUP).
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:room-inquiry-msg-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "community.ai.mode=OFF",
        "community.report-ai.enabled=false"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RoomInquiryMessagingTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired RoomRepository rooms;
    @Autowired DirectConversationRepository conversations;
    @Autowired DirectMessageRepository messages;
    @Autowired DirectMessageAttachmentRepository attachments;
    @Autowired UserNoticeRepository notices;
    @Autowired PropertyGroupMemberRepository groupMembers;
    @Autowired JdbcTemplate jdbc;

    String tenantToken;
    String hostToken;
    User tenantUser;
    User hostUser;
    Property publicProperty;
    RoomType studioType;
    RoomType loftType;

    @BeforeEach
    void setUp() throws Exception {
        jdbc.update("update users set status='ACTIVE'");
        attachments.deleteAll();
        jdbc.update("update messaging_messages set reply_to_id=null");
        messages.deleteAll();
        conversations.deleteAll();
        notices.deleteAll();

        tenantToken = login("user@hlrcs.com", "123456");
        hostToken = login("host@hlrcs.com", "123456");
        tenantUser = users.findByEmail("user@hlrcs.com").orElseThrow();
        hostUser = users.findByEmail("host@hlrcs.com").orElseThrow();

        // Tạo nhà trọ công khai + 2 loại phòng thuộc hostUser
        PropertyRegistration reg = registrations.save(PropertyRegistration.builder()
                .user(hostUser)
                .name("Nhà trọ Hòa Lạc Test")
                .address("Tân Xã, Hòa Lạc, Hà Nội")
                .status(RegistrationStatus.APPROVED)
                .reviewedAt(LocalDateTime.now().minusDays(2))
                .registrationDetails("{\"name\":\"Nhà trọ Hòa Lạc Test\",\"address\":\"Tân Xã, Hòa Lạc, Hà Nội\"}")
                .build());
        publicProperty = properties.save(Property.builder()
                .owner(hostUser)
                .registration(reg)
                .name("Nhà trọ Hòa Lạc Test")
                .address("Tân Xã, Hòa Lạc, Hà Nội")
                .status("ACTIVE")
                .reverificationRequired(false)
                .build());
        studioType = roomTypes.save(RoomType.builder()
                .property(publicProperty)
                .roomType("Studio ban công")
                .price(new BigDecimal("2500000"))
                .areaSqm(25f)
                .capacity(2)
                .build());
        loftType = roomTypes.save(RoomType.builder()
                .property(publicProperty)
                .roomType("Phòng gác lửng")
                .price(new BigDecimal("3200000"))
                .areaSqm(30f)
                .capacity(2)
                .build());
        rooms.save(Room.builder()
                .property(publicProperty)
                .roomType(studioType)
                .roomNumber("P101-" + System.nanoTime() % 10000)
                .floor("Tầng 1")
                .status("VACANT")
                .publicVisible(true)
                .build());
        rooms.save(Room.builder()
                .property(publicProperty)
                .roomType(loftType)
                .roomNumber("P201-" + System.nanoTime() % 10000)
                .floor("Tầng 2")
                .status("VACANT")
                .publicVisible(true)
                .build());
    }

    @Test
    void prepareInquiryDoesNotCreateEmptyConversationOrNotificationAndBlocksOwnerSelfInquiry() throws Exception {
        // 1. Chưa đăng nhập bị từ chối 401
        api("POST", "/api/messaging/room-inquiry", null,
                Map.of("propertyId", publicProperty.getPropertyId(), "roomTypeId", studioType.getRoomTypeId()), 401);

        // 2. Chủ trọ tự hỏi nhà trọ của mình bị chặn 400 + eligibility trả về isOwner=true
        var elig = api("GET", "/api/messaging/room-inquiry/eligibility?propertyId=" + publicProperty.getPropertyId(),
                hostToken, null, 200);
        assertTrue(elig.path("isOwner").asBoolean());
        assertFalse(elig.path("canMessage").asBoolean());

        api("POST", "/api/messaging/room-inquiry", hostToken,
                Map.of("propertyId", publicProperty.getPropertyId(), "roomTypeId", studioType.getRoomTypeId()), 400);

        // 3. Người thuê mở hỏi phòng -> KHÔNG tạo hội thoại rỗng, KHÔNG tạo tin nhắn, KHÔNG tạo thông báo
        var prepared = api("POST", "/api/messaging/room-inquiry", tenantToken,
                Map.of("propertyId", publicProperty.getPropertyId(), "roomTypeId", studioType.getRoomTypeId()), 200);
        assertTrue(prepared.path("conversationId").isNull());
        assertFalse(prepared.path("hasExistingConversation").asBoolean());
        assertEquals(hostUser.getUserId().intValue(), prepared.path("host").path("id").asInt());
        assertEquals("Studio ban công", prepared.path("roomCard").path("roomTypeName").asString());
        assertEquals("Nhà trọ Hòa Lạc Test", prepared.path("roomCard").path("propertyName").asString());
        assertEquals(2500000, prepared.path("roomCard").path("price").asInt());
        assertEquals(0, conversations.count());
        assertEquals(0, messages.count());
        assertEquals(0, notices.count());
        assertTrue(api("GET", "/api/messaging/conversations", hostToken, null, 200).path("items").isEmpty());
    }

    @Test
    void singleConversationPerPairPreservesHistoricalSnapshotsAndEnforcesIdempotencyAndRoleNotifications() throws Exception {
        long groupMemberCountBefore = groupMembers.count();

        // 1. Gửi tin nhắn đầu tiên hỏi Studio ban công (kèm clientMessageId)
        String key1 = UUID.randomUUID().toString();
        var sendBody1 = Map.of(
                "propertyId", publicProperty.getPropertyId(),
                "roomTypeId", studioType.getRoomTypeId(),
                "clientMessageId", key1,
                "content", "Phòng này còn trống không ạ?",
                "attachRoomCard", true
        );
        var sent1 = api("POST", "/api/messaging/room-inquiry/send", tenantToken, sendBody1, 200);
        long convId = sent1.path("conversation").path("id").asLong();
        long msg1Id = sent1.path("message").path("id").asLong();
        assertEquals(1, conversations.count());
        assertEquals(1, messages.count());
        assertEquals("ROOM_CARD", sent1.path("message").path("context").path("kind").asString());
        assertEquals("Studio ban công", sent1.path("message").path("context").path("roomCard").path("roomTypeName").asString());
        assertEquals(2500000, sent1.path("message").path("context").path("roomCard").path("price").asInt());

        // 2. Retry cùng clientMessageId -> idempotent, KHÔNG nhân đôi tin nhắn hay thông báo
        var retry1 = api("POST", "/api/messaging/room-inquiry/send", tenantToken, sendBody1, 200);
        assertEquals(msg1Id, retry1.path("message").path("id").asLong());
        assertEquals(1, messages.count());
        assertEquals(1, notices.count());

        // Kiểm tra thông báo gửi cho Host trỏ đúng /host/messages?conversation={convId}
        var hostNotice = notices.findAll().get(0);
        assertEquals(hostUser.getUserId(), hostNotice.getRecipient().getUserId());
        assertEquals("/host/messages?conversation=" + convId, hostNotice.getTarget());
        assertTrue(hostNotice.getTitle().contains("Studio ban công"));

        // 3. Hỏi tiếp loại phòng thứ 2 (Phòng gác lửng) của CÙNG chủ trọ -> TÁI SỬ DỤNG cùng 1 hội thoại!
        var prepared2 = api("POST", "/api/messaging/room-inquiry", tenantToken,
                Map.of("propertyId", publicProperty.getPropertyId(), "roomTypeId", loftType.getRoomTypeId()), 200);
        assertTrue(prepared2.path("hasExistingConversation").asBoolean());
        assertEquals(convId, prepared2.path("conversationId").asLong());

        // Đổi giá Studio ban công trong DB để xác minh snapshot tin nhắn 1 KHÔNG bị ghi đè, nhưng có trạng thái PRICE_UPDATED
        studioType.setPrice(new BigDecimal("2800000"));
        roomTypes.save(studioType);

        // Gửi tin nhắn thứ 2 đính kèm Phòng gác lửng vào hội thoại sẵn có
        var sent2 = api("POST", "/api/messaging/conversations/" + convId + "/messages", tenantToken, Map.of(
                "clientMessageId", UUID.randomUUID().toString(),
                "content", "Còn phòng gác lửng thì sao ạ?",
                "context", Map.of("kind", "ROOM_CARD", "referenceId", loftType.getRoomTypeId())
        ), 200);
        assertEquals(1, conversations.count());
        assertEquals(2, messages.count());
        assertEquals("Phòng gác lửng", sent2.path("context").path("roomCard").path("roomTypeName").asString());

        // Kiểm tra lịch sử: tin 1 vẫn giữ giá snapshot cũ 2.500.000 và báo PRICE_UPDATED (2.800.000)
        var history = api("GET", "/api/messaging/conversations/" + convId + "/messages", hostToken, null, 200);
        assertEquals(2, history.path("items").size());
        var firstCard = history.path("items").get(0).path("context").path("roomCard");
        assertEquals("Studio ban công", firstCard.path("roomTypeName").asString());
        assertEquals(2500000, firstCard.path("price").asInt());
        assertEquals("PRICE_UPDATED", firstCard.path("liveStatus").asString());
        assertEquals(2800000, firstCard.path("currentPrice").asInt());

        // Kiểm tra inbox của Host có gắn cờ hasRoomInquiry + inquiryRoomLabel
        var hostInbox = api("GET", "/api/messaging/conversations", hostToken, null, 200);
        assertEquals(1, hostInbox.path("items").size());
        assertTrue(hostInbox.path("items").get(0).path("hasRoomInquiry").asBoolean());
        assertTrue(hostInbox.path("items").get(0).path("inquiryRoomLabel").asString().contains("Phòng gác lửng"));

        // 4. Chủ trọ trả lời -> thông báo gửi cho Tenant trỏ đúng /messages?conversation={convId} (KHÔNG /host/...)
        api("POST", "/api/messaging/conversations/" + convId + "/messages", hostToken, Map.of(
                "clientMessageId", UUID.randomUUID().toString(),
                "content", "Cả hai loại phòng đều còn trống nhé bạn!"
        ), 200);
        var tenantNotice = notices.findAll().stream()
                .filter(n -> n.getRecipient().getUserId().equals(tenantUser.getUserId()))
                .findFirst().orElseThrow();
        assertEquals("/messages?conversation=" + convId, tenantNotice.getTarget());
        assertFalse(tenantNotice.getTarget().startsWith("/host"));

        // 5. Khách hỏi phòng tuyệt đối KHÔNG bị tự động thêm vào nhóm nhà trọ (PROPERTY_GROUP)
        assertEquals(groupMemberCountBefore, groupMembers.count());
    }

    private String login(String email, String password) throws Exception {
        var res = mvc.perform(MockMvcRequestBuilders.post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn();
        return json.readTree(res.getResponse().getContentAsString()).path("data").path("accessToken").asString();
    }

    private JsonNode api(String method, String url, String token, Object body, int expectedStatus) throws Exception {
        var builder = switch (method) {
            case "GET" -> MockMvcRequestBuilders.get(url);
            case "POST" -> MockMvcRequestBuilders.post(url);
            case "PUT" -> MockMvcRequestBuilders.put(url);
            default -> throw new IllegalArgumentException(method);
        };
        if (token != null) builder.header("Authorization", "Bearer " + token);
        if (body != null) builder.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        var res = mvc.perform(builder).andExpect(status().is(expectedStatus)).andReturn();
        if (res.getResponse().getContentAsString().isBlank()) return json.nullNode();
        return json.readTree(res.getResponse().getContentAsString()).path("data");
    }
}
