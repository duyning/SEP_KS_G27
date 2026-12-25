/*
 * Module Xem phòng và lịch hẹn · Kiểm thử.
 * Bao phủ các hành vi của lịch xem phòng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «MediaType.java», «JwtTokenProvider.java», «ViewingService.java».
 * Điểm đọc đầu tiên gồm «ViewingFlowTests», «setup», «streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms», «rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters», «concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach».
 * ViewingFlowTests.java · F01941 · docs/modules/M11.md. Bảng liên quan gồm viewing_sms_reminders, property_registrations, properties, room_types.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/* Kiểm thử các trường hợp của lịch xem phòng. */
@SpringBootTest(properties = "app.viewing.sms-initial-delay-ms=3600000")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ViewingFlowTests {
    private static final String VIEWINGS = "/api/viewings";
    private static final String INBOX = VIEWINGS + "/notifications";
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtTokenProvider jwt;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired RoomTypeRepository types;
    @Autowired RoomRepository rooms;
    @Autowired BookingRepository bookings;
    @Autowired org.hlrcs.service.ViewingService viewingService;
    @Autowired ViewingSmsReminderRepository reminders;
    @Autowired org.springframework.transaction.PlatformTransactionManager transactions;

    private User host;
    private User renter;
    private RoomType type;
    private LocalDateTime appointment;

    /* Thao tác chính đi qua «reminders.deleteAll», «account», «registrations.save», «PropertyRegistration.builder», «properties.save». H10123 · viewing_sms_reminders, property_registrations, properties. */
    @BeforeEach
    void setup() {
        reminders.deleteAll();
        host = account(UserRole.ROOM_HOST);
        renter = account(UserRole.USER);
        var registration = registrations.save(PropertyRegistration.builder()
                .user(host).name("Nhà trọ test").address("Hòa Lạc").status(RegistrationStatus.APPROVED).build());
        var property = properties.save(Property.builder().owner(host).registration(registration)
                .name("Nhà trọ test").status("ACTIVE").build());
        type = types.save(RoomType.builder().property(property).roomType("Studio")
                .price(BigDecimal.valueOf(2000000)).areaSqm(20F).build());
        rooms.save(Room.builder().publicVisible(true).property(property).roomType(type).roomNumber("published").floor("1").status("OCCUPIED").build());
        appointment = LocalDateTime.now(ZONE).plusDays(1).withSecond(0).withNano(0);
    }

    /* Thao tác chính đi qua «mvc.perform», «get», «status», «getAs», «request». T01141 đối chiếu qua assertEquals. */
    @Test
    void streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner() throws Exception {
        String updates = VIEWINGS + "/updates";
        mvc.perform(get(updates)).andExpect(status().isUnauthorized());
        var hostStream = getAs(updates, host).andExpect(request().asyncStarted()).andReturn();
        var renterStream = getAs(updates, renter).andExpect(request().asyncStarted()).andReturn();
        var otherStream = getAs(updates, account(UserRole.ROOM_HOST)).andExpect(request().asyncStarted()).andReturn();

        int id = data(create(renter, payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        update(renter, id, payload(appointment.plusMinutes(5))).andExpect(status().isOk());
        decide(host, id, "REJECTED", "Bận").andExpect(status().isOk());
        assertEquals(4, hostStream.getResponse().getContentAsString().split("data:refresh", -1).length - 1);
        assertEquals(4, renterStream.getResponse().getContentAsString().split("data:refresh", -1).length - 1);
        assertEquals(1, otherStream.getResponse().getContentAsString().split("data:refresh", -1).length - 1);
    }

    /* Thao tác chính đi qua «rooms.save», «Room.builder», «type.getProperty», «data», «create». H10125 · rooms. */
    @Test
    void memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters() throws Exception {
        rooms.save(Room.builder().publicVisible(true).property(type.getProperty()).roomType(type)
                .roomNumber("S101").floor("1").status("VACANT").build());
        int first = data(create(renter, payload(appointment.plusHours(3))).andExpect(status().isOk())).path("bookingId").asInt();
        decide(host, first, "APPROVED", "").andExpect(status().isOk());
        int second = data(create(renter, payload(appointment.plusHours(2))).andExpect(status().isOk())).path("bookingId").asInt();
        decide(host, second, "REJECTED", "Bận").andExpect(status().isOk());
        int third = data(create(renter, payload(appointment.plusHours(1))).andExpect(status().isOk())).path("bookingId").asInt();
        create(account(UserRole.USER), payload(appointment.plusHours(4))).andExpect(status().isOk());
        getAs(VIEWINGS + "?q=TEST&sort=oldest", renter).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items.length()").value(3))
                .andExpect(jsonPath("$.data.items[0].bookingId").value(first))
                .andExpect(jsonPath("$.data.summary.counts.PENDING").value(1))
                .andExpect(jsonPath("$.data.summary.counts.APPROVED").value(1))
                .andExpect(jsonPath("$.data.summary.upcoming").value(1))
                .andExpect(jsonPath("$.data.summary.ended").value(1))
                .andExpect(jsonPath("$.data.rooms['" + type.getRoomTypeId() + "'].price").value(2000000));
        getAs(VIEWINGS + "?sort=appointment", renter).andExpect(jsonPath("$.data.items[0].bookingId").value(third));
        getAs(VIEWINGS + "?status=APPROVED", renter).andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.summary.counts.REJECTED").value(1));
        getAs(VIEWINGS + "?q=no-such-property", renter).andExpect(jsonPath("$.data.items.length()").value(0))
                .andExpect(jsonPath("$.data.summary.counts.PENDING").value(1));
        getAs(VIEWINGS + "?sort=invalid", renter).andExpect(status().isBadRequest());
    }

    /* Thao tác chính đi qua «rooms.save», «Room.builder», «type.getProperty», «data», «create». H10126 · rooms. T01143 đối chiếu qua assertEquals. */
    @Test
    void viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms() throws Exception {
        var room = rooms.save(Room.builder().publicVisible(true).property(type.getProperty()).roomType(type)
                .roomNumber("101").floor("1").status("VACANT").build());
        var request = data(create(renter, payload(appointment)).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.renterPhone").value("0912345678")));
        int id = request.path("bookingId").asInt();
        assertEquals(id, data(create(renter, payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt());
        assertEquals(409, create(renter, payload(appointment, "Nội dung khác")).andReturn().getResponse().getStatus());

        getAs(VIEWINGS + "?status=PENDING", renter).andExpect(jsonPath("$.data.items.length()").value(1));
        getAs(VIEWINGS + "/" + id, account(UserRole.USER)).andExpect(status().isNotFound());
        getAs("/api/host/viewings", host).andExpect(jsonPath("$.data.viewings[0].renterName").value("Tên liên hệ"));

        var event = data(getAs(INBOX + "?unread=true", host).andExpect(jsonPath("$.data.unreadCount").value(1)))
                .path("items").get(0);
        assertEquals("REQUESTED", event.path("event").asString());
        assertEquals(id, event.path("bookingId").asInt());
        String markRead = INBOX + "/" + event.path("notificationId").asInt() + "/read";
        mvc.perform(put(markRead).header("Authorization", token(renter))).andExpect(status().isNotFound());
        for (int attempt = 0; attempt < 2; attempt++) {
            mvc.perform(put(markRead).header("Authorization", token(host)))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.data.read").value(true));
        }
        getAs(INBOX + "?unread=true", host).andExpect(jsonPath("$.data.unreadCount").value(0))
                .andExpect(jsonPath("$.data.items.length()").value(0));
        getAs(INBOX, host).andExpect(jsonPath("$.data.items[0].read").value(true));

        decide(account(UserRole.ROOM_HOST), id, "APPROVED", "").andExpect(status().isNotFound());
        decide(renter, id, "APPROVED", "").andExpect(status().isForbidden());
        decide(account(UserRole.ADMIN), id, "APPROVED", "").andExpect(status().isForbidden());
        decide(host, id, "REJECTED", "  ").andExpect(status().isBadRequest());
        decide(host, id, "CANCELLED", "Không hợp lệ").andExpect(status().isBadRequest());
        decide(host, id, "REJECTED", "Vui lòng chọn giờ khác.").andExpect(status().isOk());
        decide(host, id, "APPROVED", "").andExpect(status().isConflict());
        create(renter, payload(appointment)).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bookingId").value(id))
                .andExpect(jsonPath("$.data.status").value("REJECTED"));
        getAs(VIEWINGS + "/" + id, renter).andExpect(jsonPath("$.data.status").value("REJECTED"))
                .andExpect(jsonPath("$.data.decisionReason").value("Vui lòng chọn giờ khác."))
                .andExpect(jsonPath("$.data.processedAt").isNotEmpty());
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.items[0].event").value("REJECTED"));

        int nextId = data(create(renter, payload(appointment.plusHours(1)))).path("bookingId").asInt();
        decide(host, nextId, "APPROVED", "").andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items[0].event").value("APPROVED"));
    }

    /* Thao tác chính đi qua «create», «payload», «status», «account», «appointment.minusDays». H10127 · properties, bookings. */
    @Test
    void rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters() throws Exception {
        create(null, payload(appointment)).andExpect(status().isUnauthorized());
        create(account(UserRole.STAFF), payload(appointment)).andExpect(status().isForbidden());
        create(host, payload(appointment)).andExpect(status().isBadRequest());
        create(renter, payload(appointment.minusDays(2))).andExpect(status().isBadRequest());
        var invalid = new java.util.HashMap<>(payload(appointment));
        invalid.put("contactPhone", "javascript:alert(1)");
        create(renter, invalid).andExpect(status().isBadRequest());
        invalid.put("contactPhone", "0912345678");
        invalid.put("propertyId", type.getProperty().getPropertyId() + 10000);
        create(renter, invalid).andExpect(status().isNotFound());
        var property = type.getProperty();
        property.setStatus("HIDDEN");
        properties.save(property);
        create(renter, payload(appointment)).andExpect(status().isNotFound());
        property.setStatus("ACTIVE");
        properties.save(property);
        create(account(UserRole.ROOM_HOST), payload(appointment)).andExpect(status().isOk());

        int expiredId = bookings.save(Booking.builder().roomType(type).renter(renter).status(BookingStatus.PENDING)
                .scheduledDate(appointment.minusDays(2)).build()).getBookingId();
        decide(host, expiredId, "APPROVED", "").andExpect(status().isConflict());
        decide(host, expiredId, "REJECTED", "Giờ hẹn đã qua.").andExpect(status().isConflict());
    }

    /* Thao tác chính đi qua «rooms.save», «Room.builder», «type.getProperty», «race», «create». H10128 · rooms. T01145 đối chiếu qua assertEquals, assertArrayEquals. */
    @Test
    void concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach() throws Exception {
        rooms.save(Room.builder().publicVisible(true).property(type.getProperty()).roomType(type)
                .roomNumber("101").floor("1").status("VACANT").build());
        var sent = race(() -> create(renter, payload(appointment)), () -> create(renter, payload(appointment)));
        int id = data(sent[0].andExpect(status().isOk())).path("bookingId").asInt();
        assertEquals(id, data(sent[1].andExpect(status().isOk())).path("bookingId").asInt());
        getAs(INBOX, host).andExpect(jsonPath("$.data.items.length()").value(1));

        var decided = race(() -> decide(host, id, "APPROVED", ""), () -> decide(host, id, "REJECTED", "Đổi giờ"));
        var statuses = new int[]{decided[0].andReturn().getResponse().getStatus(), decided[1].andReturn().getResponse().getStatus()};
        java.util.Arrays.sort(statuses);
        assertArrayEquals(new int[]{200, 409}, statuses);
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items.length()").value(1));
    }

    /* Thao tác chính đi qua «LocalDateTime.now», «create», «payload», «lastDay.plusMinutes», «status». H10129 · rooms. T01146 đối chiếu qua assertEquals. */
    @Test
    void limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy() throws Exception {
        var lastDay = LocalDateTime.now(ZONE).toLocalDate().plusDays(30).atTime(23, 59);
        create(renter, payload(lastDay.plusMinutes(1))).andExpect(status().isBadRequest());
        int id = data(create(renter, payload(lastDay)).andExpect(status().isOk())).path("bookingId").asInt();
        create(renter, payload(appointment)).andExpect(status().isConflict());
        String pending = VIEWINGS + "/pending?propertyId=" + type.getProperty().getPropertyId()
                + "&roomTypeId=" + type.getRoomTypeId();
        getAs(pending, renter).andExpect(jsonPath("$.data.bookingId").value(id));
        update(account(UserRole.USER), id, payload(appointment)).andExpect(status().isNotFound());
        update(renter, id, payload(lastDay.plusMinutes(1))).andExpect(status().isBadRequest());
        update(renter, id, payload(appointment, "Đổi giờ")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bookingId").value(id)).andExpect(jsonPath("$.data.note").value("Đổi giờ"));
        getAs(INBOX, host).andExpect(jsonPath("$.data.items.length()").value(1));

        String availability = "/api/host/viewings/" + id + "/availability";
        getAs(availability, account(UserRole.ROOM_HOST)).andExpect(status().isNotFound());
        getAs(availability, host).andExpect(jsonPath("$.data").value(0));
        decide(host, id, "APPROVED", "").andExpect(status().isConflict());
        var room = rooms.save(Room.builder().publicVisible(true).property(type.getProperty()).roomType(type)
                .roomNumber("101").floor("1").status("VACANT").build());
        getAs(availability, host).andExpect(jsonPath("$.data").value(1));
        mvc.perform(post("/api/host/viewings/" + id + "/decision").header("Authorization", token(host))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(
                        Map.of("status", "APPROVED", "expectedScheduledDate", lastDay.toString()))))
                .andExpect(status().isConflict());
        decide(host, id, "APPROVED", "").andExpect(status().isOk());
        update(renter, id, payload(appointment)).andExpect(status().isConflict());
        assertEquals("VACANT", rooms.findById(room.getRoomId()).orElseThrow().getStatus());
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «put», «token», «json.writeValueAsString».
     * Đầu vào gồm «user» (User), «id» · định danh (int), «payload» (Map<String, Object>).
     * Trả về «ResultActions».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy», «ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline».
     */
    private ResultActions update(User user, int id, Map<String, Object> payload) throws Exception {
        return mvc.perform(put(VIEWINGS + "/" + id).header("Authorization", token(user))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(payload)));
    }

    /* Thao tác chính đi qua «data», «create», «payload», «status», «cancel». */
    @Test
    void onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce() throws Exception {
        int id = data(create(renter, payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        cancel(host, id).andExpect(status().isNotFound());
        cancel(account(UserRole.USER), id).andExpect(status().isNotFound());

        cancel(renter, id).andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("CANCELLED"))
                .andExpect(jsonPath("$.data.processedAt").isNotEmpty())
                .andExpect(jsonPath("$.data.decisionReason").value("Đã đổi kế hoạch"));
        cancel(renter, id).andExpect(status().isConflict());
        decide(host, id, "REJECTED", "Không còn phòng").andExpect(status().isConflict());
        getAs("/api/host/viewings", host).andExpect(jsonPath("$.data.viewings[0].status").value("CANCELLED"));
        getAs(INBOX, host).andExpect(jsonPath("$.data.items.length()").value(2))
                .andExpect(jsonPath("$.data.items[0].event").value("CANCELLED"))
                .andExpect(jsonPath("$.data.items[0].bookingId").value(id))
                .andExpect(jsonPath("$.data.items[0].read").value(false));
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items.length()").value(0));
    }

    /* Thao tác chính đi qua «data», «create», «payload», «status», «race». T01148 đối chiếu qua assertArrayEquals, assertEquals. */
    @Test
    void cancellationAndHostDecisionShareOneFinalTransition() throws Exception {
        int id = data(create(renter, payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        var results = race(() -> cancel(renter, id), () -> decide(host, id, "REJECTED", "Không còn phòng"));
        var statuses = new int[]{results[0].andReturn().getResponse().getStatus(), results[1].andReturn().getResponse().getStatus()};
        java.util.Arrays.sort(statuses);
        assertArrayEquals(new int[]{200, 409}, statuses);
        int hostCount = data(getAs(INBOX, host)).path("items").size();
        int renterCount = data(getAs(INBOX, renter)).path("items").size();
        assertEquals(2, hostCount + renterCount);
        cancel(renter, id).andExpect(status().isConflict());
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «post», «token», «json.writeValueAsString».
     * Đầu vào gồm «user» (User), «id» · định danh (int).
     * Trả về «ResultActions».
     * Điểm gọi trong mã gồm «ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce», «ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition».
     */
    private ResultActions cancel(User user, int id) throws Exception {
        return mvc.perform(post(VIEWINGS + "/" + id + "/cancel").header("Authorization", token(user))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("reason", "Đã đổi kế hoạch"))));
    }

    /* Thao tác chính đi qua «LocalDateTime.now», «create», «payload», «now.plusMinutes», «status». H10134 · bookings. T01149 đối chiếu qua assertEquals. */
    @Test
    void enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline() throws Exception {
        var now = LocalDateTime.now(ZONE);
        create(renter, payload(now.plusMinutes(29))).andExpect(status().isBadRequest());
        int id = data(create(renter, payload(now.plusMinutes(31))).andExpect(status().isOk())).path("bookingId").asInt();
        update(renter, id, payload(now.plusMinutes(29))).andExpect(status().isBadRequest());

        var expired = bookings.findById(id).orElseThrow();
        expired.setScheduledDate(now.plusMinutes(15));
        bookings.save(expired);
        var approved = bookings.save(Booking.builder().roomType(type).renter(renter)
                .scheduledDate(now.plusMinutes(5)).status(BookingStatus.APPROVED).build());
        var pending = bookings.save(Booking.builder().roomType(type).renter(renter)
                .scheduledDate(now.plusMinutes(16)).status(BookingStatus.PENDING).build());

        decide(host, id, "APPROVED", "").andExpect(status().isConflict());
        update(renter, id, payload(appointment)).andExpect(status().isConflict());
        viewingService.expirePending();
        viewingService.expirePending();

        getAs(VIEWINGS + "/" + id, renter).andExpect(jsonPath("$.data.status").value("CANCELLED"))
                .andExpect(jsonPath("$.data.processedAt").isNotEmpty());
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.items[0].event").value("EXPIRED"));
        assertEquals(BookingStatus.APPROVED, bookings.findById(approved.getBookingId()).orElseThrow().getStatus());
        assertEquals(BookingStatus.PENDING, bookings.findById(pending.getBookingId()).orElseThrow().getStatus());
    }

    /* Thao tác chính đi qua «rooms.save», «Room.builder», «type.getProperty», «appointment.toLocalDate», «data». H10135 · rooms, bookings. T01150 đối chiếu qua assertEquals. */
    @Test
    void approvesSelectedViewingsAtomicallyWithinHostWindow() throws Exception {
        rooms.save(Room.builder().publicVisible(true).property(type.getProperty()).roomType(type)
                .roomNumber("101").floor("1").status("VACANT").build());
        var firstSlot = appointment.toLocalDate().atTime(10, 0);
        int firstId = data(create(renter, payload(firstSlot)).andExpect(status().isOk())).path("bookingId").asInt();
        var otherRenter = account(UserRole.USER);
        var later = firstSlot.plusMinutes(30);
        int secondId = data(create(otherRenter, payload(later)).andExpect(status().isOk())).path("bookingId").asInt();

        var first = Map.of("bookingId", firstId, "expectedScheduledDate", firstSlot.toString());
        var stale = Map.of("bookingId", secondId, "expectedScheduledDate", later.plusMinutes(1).toString());
        var second = Map.of("bookingId", secondId, "expectedScheduledDate", later.toString());
        String endpoint = "/api/host/viewings/batch-approval";
        var window = new java.util.HashMap<String, Object>();
        window.put("from", firstSlot.toString());
        window.put("to", later.toString());
        window.put("items", java.util.List.of(first, second));
        mvc.perform(post(endpoint).header("Authorization", token(account(UserRole.ROOM_HOST)))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(window))).andExpect(status().isNotFound());
        window.put("items", java.util.List.of(first, stale));
        mvc.perform(post(endpoint).header("Authorization", token(host))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(window))).andExpect(status().isBadRequest());
        window.put("to", later.plusMinutes(10).toString());
        mvc.perform(post(endpoint).header("Authorization", token(host))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(window))).andExpect(status().isConflict());
        assertEquals(BookingStatus.PENDING, bookings.findById(firstId).orElseThrow().getStatus());
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items.length()").value(0));

        window.put("items", java.util.List.of(first, second));
        mvc.perform(post(endpoint).header("Authorization", token(host))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(window)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.length()").value(2));
        getAs(INBOX, renter).andExpect(jsonPath("$.data.items[0].event").value("APPROVED"));
        getAs(INBOX, otherRenter).andExpect(jsonPath("$.data.items[0].event").value("APPROVED"));
    }

    /* Thao tác chính đi qua «vacancy», «appointment.toLocalDate», «data», «create», «payload». H10136 · bookings, viewing_sms_reminders. T01151 đối chiếu qua assertEquals, result.andExpect. */
    @Test
    void hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce() throws Exception {
        vacancy();
        var day = appointment.toLocalDate().atTime(10,0);
        int inside = data(create(renter,payload(day)).andExpect(status().isOk())).path("bookingId").asInt();
        var guest = account(UserRole.USER);
        int outside = data(create(guest,payload(day.plusHours(4))).andExpect(status().isOk())).path("bookingId").asInt();
        var batch = availability(day, day.plusHours(1), java.util.List.of(snapshot(inside)), java.util.List.of(snapshot(outside)));
        asPost("/api/host/viewings/availability",host,batch).andExpect(status().isOk());
        assertEquals(BookingStatus.APPROVED,bookings.findById(inside).orElseThrow().getStatus());
        assertEquals(BookingStatus.PENDING,bookings.findById(outside).orElseThrow().getStatus());
        getAs(INBOX,guest).andExpect(jsonPath("$.data.items[0].event").value("TIME_OFFERED"));
        String endpoint=VIEWINGS+"/"+outside+"/offer-response";
        asPost(endpoint,renter,Map.of("revision",1,"accept",true)).andExpect(status().isNotFound());
        var results=race(()->asPost(endpoint,guest,Map.of("revision",1,"accept",true)),
                ()->asPost(endpoint,guest,Map.of("revision",1,"accept",true)));
        for(var result:results)result.andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("APPROVED"));
        assertEquals(day,bookings.findById(outside).orElseThrow().getScheduledDate());
        getAs(INBOX,guest).andExpect(jsonPath("$.data.items.length()").value(2));
        assertEquals(1,reminders.findAll().stream().filter(r->r.getBookingId().equals(outside)).count());
    }

    /* Thao tác chính đi qua «vacancy», «appointment.toLocalDate», «data», «create», «payload». */
    @Test
    void proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained() throws Exception {
        vacancy(); var slot=appointment.toLocalDate().atTime(15,0);
        int id=data(create(renter,payload(slot)).andExpect(status().isOk())).path("bookingId").asInt();
        offer(id,slot.minusHours(3),slot.minusHours(2));
        offer(id,slot.minusHours(2),slot.minusHours(1));
        asPost(VIEWINGS+"/"+id+"/offer-response",renter,Map.of("revision",1,"accept",true)).andExpect(status().isConflict());
        getAs(INBOX,renter).andExpect(jsonPath("$.data.items.length()").value(2));
        asPost(VIEWINGS+"/"+id+"/offer-response",renter,Map.of("revision",2,"accept",false))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.status").value("CANCELLED"));
        asPost(VIEWINGS+"/"+id+"/offer-response",renter,Map.of("revision",2,"accept",true)).andExpect(status().isConflict());
        create(renter,payload(slot.plusDays(1))).andExpect(status().isOk());
        getAs(INBOX,host).andExpect(jsonPath("$.data.items[1].event").value("OFFER_DECLINED"));
    }

    /* Thao tác chính đi qua «vacancy», «appointment.toLocalDate», «data», «create», «payload». H10138 · rooms, bookings. T01153 đối chiếu qua assertEquals. */
    @Test
    void offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically() throws Exception {
        var room=vacancy(); var slot=appointment.toLocalDate().atTime(15,0);
        int id=data(create(renter,payload(slot)).andExpect(status().isOk())).path("bookingId").asInt();
        var batch=availability(slot.minusHours(3),slot.minusHours(2),java.util.List.of(),java.util.List.of(snapshot(id)));
        asPost("/api/host/viewings/availability",account(UserRole.ROOM_HOST),batch).andExpect(status().isNotFound());
        var unconfirmed=new java.util.HashMap<>(batch);unconfirmed.put("vacanciesConfirmed",false);
        asPost("/api/host/viewings/availability",host,unconfirmed).andExpect(status().isBadRequest());
        offer(id,slot.minusHours(3),slot.minusHours(2));
        asPost("/api/host/viewings/availability",host,batch).andExpect(status().isConflict());
        room.setStatus("OCCUPIED");rooms.saveAndFlush(room);
        asPost(VIEWINGS+"/"+id+"/offer-response",renter,Map.of("revision",1,"accept",true)).andExpect(status().isConflict());
        assertEquals(BookingStatus.PENDING,bookings.findById(id).orElseThrow().getStatus());
        assertEquals(slot,bookings.findById(id).orElseThrow().getScheduledDate());
        getAs(INBOX,renter).andExpect(jsonPath("$.data.items.length()").value(1));
    }

    /* Thao tác chính đi qua «vacancy», «appointment.toLocalDate», «data», «create», «payload». H10139 · bookings. T01154 đối chiếu qua assertEquals. */
    @Test
    void proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer() throws Exception {
        vacancy(); var slot=appointment.toLocalDate().atTime(9,0);
        int id=data(create(renter,payload(slot)).andExpect(status().isOk())).path("bookingId").asInt();
        offer(id,slot.plusHours(2),slot.plusHours(3));
        var b=bookings.findById(id).orElseThrow();b.setScheduledDate(LocalDateTime.now(ZONE).plusMinutes(10));bookings.saveAndFlush(b);
        viewingService.expirePending();assertEquals(BookingStatus.PENDING,bookings.findById(id).orElseThrow().getStatus());
        update(renter,id,payload(slot.plusDays(1))).andExpect(status().isOk());
        asPost(VIEWINGS+"/"+id+"/offer-response",renter,Map.of("revision",1,"accept",true)).andExpect(status().isConflict());
        b=bookings.findById(id).orElseThrow();b.setOfferFrom(slot.plusDays(1));b.setOfferTo(slot.plusDays(1).plusHours(1));
        b.setOfferExpiresAt(LocalDateTime.now(ZONE).minusSeconds(1));bookings.saveAndFlush(b);
        asPost(VIEWINGS+"/"+id+"/offer-response",renter,Map.of("revision",1,"accept",true)).andExpect(status().isConflict());
        viewingService.expirePending();assertEquals(BookingStatus.CANCELLED,bookings.findById(id).orElseThrow().getStatus());
    }

    /* Thao tác chính đi qua «host.setPhoneNumber», «users.saveAndFlush», «data», «create», «payload». H10140 · users, viewing_sms_reminders, bookings. T01155 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua org.mockito.Mockito.mock, org.mockito.Mockito.when. */
    @Test
    void newRequestsEnqueueOneSmsToHostWithBothLinksAndFailureNeverCancelsBooking() throws Exception {
        host.setPhoneNumber("0987654321");users.saveAndFlush(host);
        int id=data(create(renter,payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        create(renter,payload(appointment)).andExpect(status().isOk());
        var sms=org.mockito.Mockito.mock(org.hlrcs.service.EsmsSmsClient.class);
        org.mockito.Mockito.when(sms.send(org.mockito.ArgumentMatchers.anyString(),org.mockito.ArgumentMatchers.anyString())).thenReturn("sms-test");
        var dispatcher=new org.hlrcs.service.ViewingSmsReminders(reminders,sms,transactions,
                "Co lich #{bookingId}. Xac nhan: {viewingsUrl}. Cap nhat phong: {roomsUrl}","https://nesthub.example",true);
        dispatcher.dispatch();dispatcher.dispatch();
        org.mockito.Mockito.verify(sms).send(org.mockito.ArgumentMatchers.eq("0987654321"),
                org.mockito.ArgumentMatchers.argThat(text->text.contains("/host/viewings?id="+id)&&text.contains("/host/rooms?propertyId=")));
        assertEquals(org.hlrcs.entity.ViewingSmsReminder.State.SENT,reminders.findById(id).orElseThrow().getState());
        int failed=data(create(account(UserRole.USER),payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        org.mockito.Mockito.when(sms.send(org.mockito.ArgumentMatchers.anyString(),org.mockito.ArgumentMatchers.anyString())).thenThrow(new RuntimeException("simulated timeout"));
        dispatcher.dispatch();dispatcher.dispatch();
        assertEquals(org.hlrcs.entity.ViewingSmsReminder.State.FAILED,reminders.findById(failed).orElseThrow().getState());
        assertEquals(BookingStatus.PENDING,bookings.findById(failed).orElseThrow().getStatus());
        org.mockito.Mockito.verify(sms,org.mockito.Mockito.times(2)).send(org.mockito.ArgumentMatchers.anyString(),org.mockito.ArgumentMatchers.anyString());
    }

    /* Thao tác chính đi qua «data», «create», «payload», «status», «org.mockito.Mockito.mock». H10141 · viewing_sms_reminders. T01156 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua org.mockito.Mockito.mock, org.mockito.Mockito.verifyNoInteractions. */
    @Test
    void reminderSkipsMissingConfigurationPhoneAndAlreadyProcessedRequests() throws Exception {
        int id=data(create(renter,payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        var sms=org.mockito.Mockito.mock(org.hlrcs.service.EsmsSmsClient.class);
        new org.hlrcs.service.ViewingSmsReminders(reminders,sms,transactions,"","",true).dispatch();
        assertEquals("NOT_CONFIGURED",reminders.findById(id).orElseThrow().getOutcome());
        int absent=data(create(account(UserRole.USER),payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        var dispatcher=new org.hlrcs.service.ViewingSmsReminders(reminders,sms,transactions,"#{bookingId} {viewingsUrl} {roomsUrl}","https://nesthub.example",true);
        dispatcher.dispatch();assertEquals("NO_HOST_PHONE",reminders.findById(absent).orElseThrow().getOutcome());
        int done=data(create(account(UserRole.USER),payload(appointment)).andExpect(status().isOk())).path("bookingId").asInt();
        decide(host,done,"REJECTED","Bận").andExpect(status().isOk());dispatcher.dispatch();
        assertEquals("NO_LONGER_PENDING",reminders.findById(done).orElseThrow().getOutcome());
        org.mockito.Mockito.verifyNoInteractions(sms);
    }

    /*
     * Thao tác chính đi qua «rooms.saveAndFlush», «Room.builder», «type.getProperty».
     * Trả về «Room».
     * Điểm gọi trong mã gồm «ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce», «ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained», «ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically».
     * H10142 · rooms.
     */
    private Room vacancy() {return rooms.saveAndFlush(Room.builder().publicVisible(true).property(type.getProperty()).roomType(type).roomNumber("offer-vacant").floor("1").status("VACANT").build());}
    /*
     * Thao tác chính đi qua «bookings.findById», «b.getScheduledDate», «b.getOfferRevision».
     * Đầu vào gồm «id» · định danh (int).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce», «ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically», «ViewingFlowTests.offer».
     * H10143 · bookings.
     */
    private Map<String,Object> snapshot(int id){var b=bookings.findById(id).orElseThrow();return Map.of("bookingId",id,"expectedScheduledDate",b.getScheduledDate().toString(),"expectedOfferRevision",b.getOfferRevision());}
    /*
     * Thao tác chính đi qua «from.toString», «to.toString».
     * Đầu vào gồm «from» (LocalDateTime), «to» (LocalDateTime), «approvals» (java.util.List<?>), «offers» (java.util.List<?>).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce», «ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically», «ViewingFlowTests.offer».
     */
    private Map<String,Object> availability(LocalDateTime from,LocalDateTime to,java.util.List<?> approvals,java.util.List<?> offers){return Map.of("from",from.toString(),"to",to.toString(),"approvals",approvals,"offers",offers,"vacanciesConfirmed",true);}
    /*
     * Thao tác chính đi qua «asPost», «availability», «java.util.List.of», «snapshot», «status».
     * Đầu vào gồm «id» · định danh (int), «from» (LocalDateTime), «to» (LocalDateTime).
     * Điểm gọi trong mã gồm «ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained», «ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically», «ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer».
     */
    private void offer(int id,LocalDateTime from,LocalDateTime to)throws Exception{asPost("/api/host/viewings/availability",host,availability(from,to,java.util.List.of(),java.util.List.of(snapshot(id)))).andExpect(status().isOk());}
    /*
     * Thao tác chính đi qua «mvc.perform», «post», «token», «json.writeValueAsString».
     * Đầu vào gồm «path» (String), «user» (User), «body» · nội dung gửi (Object).
     * Trả về «ResultActions».
     * Điểm gọi trong mã gồm «ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce», «ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained», «ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically».
     */
    private ResultActions asPost(String path,User user,Object body)throws Exception{return mvc.perform(post(path).header("Authorization",token(user)).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body)));}

    /*
     * Thao tác chính đi qua «Executors.newFixedThreadPool», «executor.submit», «ready.countDown», «ready.await», «first.call».
     * Đầu vào gồm «first» (Callable<ResultActions>), «second» (Callable<ResultActions>).
     * Trả về «ResultActions[]».
     * Điểm gọi trong mã gồm «ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach», «ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition», «ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce».
     */
    private ResultActions[] race(Callable<ResultActions> first, Callable<ResultActions> second) throws Exception {
        var executor = Executors.newFixedThreadPool(2);
        var ready = new CountDownLatch(2);
        try {
            var a = executor.submit(() -> { ready.countDown(); ready.await(); return first.call(); });
            var b = executor.submit(() -> { ready.countDown(); ready.await(); return second.call(); });
            return new ResultActions[]{a.get(10, TimeUnit.SECONDS), b.get(10, TimeUnit.SECONDS)};
        } finally {
            executor.shutdownNow();
        }
    }

    /*
     * Thao tác chính đi qua «payload».
     * Đầu vào gồm «date» · ngày (LocalDateTime).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms».
     */
    private Map<String, Object> payload(LocalDateTime date) {
        return payload(date, "Xem phòng vào buổi sáng");
    }

    /*
     * Thao tác chính đi qua «type.getProperty», «type.getRoomTypeId», «date.toString».
     * Đầu vào gồm «date» · ngày (LocalDateTime), «note» (String).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms».
     */
    private Map<String, Object> payload(LocalDateTime date, String note) {
        return Map.of("propertyId", type.getProperty().getPropertyId(), "roomTypeId", type.getRoomTypeId(),
                "scheduledDate", date.toString(), "contactName", "Tên liên hệ",
                "contactPhone", "+84 912 345 678", "note", note);
    }

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID».
     * Đầu vào gồm «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «ViewingFlowTests.setup», «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters».
     * H10150 · users.
     */
    private User account(UserRole role) {
        return users.save(User.builder().email(UUID.randomUUID() + "@test.local").fullName("Tên tài khoản")
                .passwordHash("unused").role(role).status(UserStatus.ACTIVE).build());
    }

    /*
     * Thao tác chính đi qua «jwt.generateTokenFromUser».
     * Đầu vào gồm «user» (User).
     * Trả về «String».
     * Điểm gọi trong mã gồm «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms», «ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy», «ViewingFlowTests.update».
     */
    private String token(User user) {
        return "Bearer " + jwt.generateTokenFromUser(user);
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «get», «token».
     * Đầu vào gồm «path» (String), «user» (User).
     * Trả về «ResultActions».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms».
     */
    private ResultActions getAs(String path, User user) throws Exception {
        return mvc.perform(get(path).header("Authorization", token(user)));
    }

    /*
     * Thao tác chính đi qua «post», «json.writeValueAsString», «request.header», «token», «mvc.perform».
     * Đầu vào gồm «user» (User), «payload» (Map<String, Object>).
     * Trả về «ResultActions».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms».
     */
    private ResultActions create(User user, Map<String, Object> payload) throws Exception {
        var request = post(VIEWINGS).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(payload));
        if (user != null) request.header("Authorization", token(user));
        return mvc.perform(request);
    }

    /*
     * Thao tác chính đi qua «mvc.perform», «post», «token», «json.writeValueAsString».
     * Đầu vào gồm «user» (User), «id» · định danh (int), «status» · trạng thái (String), «reason» · lý do (String).
     * Trả về «ResultActions».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms».
     */
    private ResultActions decide(User user, int id, String status, String reason) throws Exception {
        return mvc.perform(post("/api/host/viewings/" + id + "/decision").header("Authorization", token(user))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("status", status, "reason", reason))));
    }

    /*
     * Thao tác chính đi qua «json.readTree», «response.andReturn».
     * Đầu vào gồm «response» · phản hồi (ResultActions).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner», «ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters», «ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms».
     */
    private JsonNode data(ResultActions response) throws Exception {
        return json.readTree(response.andReturn().getResponse().getContentAsString()).path("data");
    }
}
