/*
 * Module Gói chủ trọ và quản trị · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · gói sử dụng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «HostApplication.java», «HostSubscription.java», «User.java», «UserRole.java», «UserStatus.java», «HostApplicationRepository.java», «HostPlanRepository.java».
 * Điểm đọc đầu tiên gồm «HostPlanTransitionTests», «setUp», «existingHostKeepsExactlyTheThreePreviousFeatures», «anOldAccountApprovedAfterTheCutoffStartsOnFree», «effectiveSubscriptionReplacesTransitionRights», «previousSubscriptionOrTransitionEndBringsHostBackToFree», «adminCanRevokeTransitionAccessWithoutAnExistingSubscription».
 * HostPlanTransitionTests.java · F01976 · docs/modules/M07.md. Bảng liên quan gồm users, host_applications.
 */
package org.hlrcs.service;

import org.hlrcs.entity.HostApplication;
import org.hlrcs.entity.HostSubscription;
import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.HostApplicationRepository;
import org.hlrcs.repository.HostPlanRepository;
import org.hlrcs.repository.HostSubscriptionRepository;
import org.hlrcs.repository.PropertyRegistrationRepository;
import org.hlrcs.repository.PropertyRepository;
import org.hlrcs.repository.RoomRepository;
import org.hlrcs.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.hlrcs.service.HostPlanService.Feature.E_INVOICE;
import static org.hlrcs.service.HostPlanService.Feature.ROOM_DEPOSIT;
import static org.hlrcs.service.HostPlanService.Feature.SHEET_SYNC;
import static org.hlrcs.service.HostPlanService.Feature.UTILITY_BILLING;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/* Kiểm thử các trường hợp của chủ trọ · gói sử dụng. */
class HostPlanTransitionTests {
    private final UserRepository users = mock(UserRepository.class);
    private final HostApplicationRepository applications = mock(HostApplicationRepository.class);
    private final HostSubscriptionRepository subscriptions = mock(HostSubscriptionRepository.class);
    private final AuthService auth = mock(AuthService.class);
    private final HostPlanService service = new HostPlanService(mock(HostPlanRepository.class), subscriptions,
            users, auth, mock(RoomRepository.class), mock(PropertyRegistrationRepository.class),
            applications, mock(ApplicationEventPublisher.class), mock(PropertyRepository.class));
    private final User host = User.builder().userId(42).role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE)
            .createdAt(LocalDateTime.parse("2026-12-01T10:00:00")).build();

    /* Thao tác chính đi qua «service.configureLegacyAccess», «when», «users.findById», «Optional.of». H10288 · users. */
    @BeforeEach
    void setUp() {
        service.configureLegacyAccess("2026-12-08T00:00:00", "");
        when(users.findById(42)).thenReturn(Optional.of(host));
    }

    /* Thao tác chính đi qua «service.access», «assertEquals», «access.type», «access.features». T01209 đối chiếu qua assertEquals. */
    @Test
    void existingHostKeepsExactlyTheThreePreviousFeatures() {
        var access = service.access(42);
        assertEquals("LEGACY", access.type());
        assertEquals(Set.of(SHEET_SYNC, UTILITY_BILLING, E_INVOICE), access.features());
    }

    /* Thao tác chính đi qua «application.setStatus», «application.setReviewedAt», «LocalDateTime.parse», «when», «applications.findByUser_UserId». H10290 · host_applications. T01210 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void anOldAccountApprovedAfterTheCutoffStartsOnFree() {
        var application = new HostApplication();
        application.setStatus("APPROVED");
        application.setReviewedAt(LocalDateTime.parse("2026-12-08T00:00:00"));
        when(applications.findByUser_UserId(42)).thenReturn(Optional.of(application));

        assertEquals("FREE", service.access(42).type());
    }

    /* Thao tác chính đi qua «paid.setPlanType», «paid.setRoomDeposit», «when», «subscriptions.effective», «eq». T01211 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void effectiveSubscriptionReplacesTransitionRights() {
        var paid = new HostSubscription();
        paid.setPlanType("PAID");
        paid.setRoomDeposit(true);
        when(subscriptions.effective(eq(42), any(), any())).thenReturn(List.of(paid));

        assertEquals(Set.of(ROOM_DEPOSIT), service.access(42).features());
    }

    /* Thao tác chính đi qua «when», «subscriptions.existsByHostIdAndStartsAtLessThanEqual», «eq», «any», «assertEquals». T01212 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void previousSubscriptionOrTransitionEndBringsHostBackToFree() {
        when(subscriptions.existsByHostIdAndStartsAtLessThanEqual(eq(42), any())).thenReturn(true);
        assertEquals("FREE", service.access(42).type());

        when(subscriptions.existsByHostIdAndStartsAtLessThanEqual(eq(42), any())).thenReturn(false);
        service.configureLegacyAccess("2026-12-08T00:00:00", "2000-01-01T00:00:00Z");
        assertEquals("FREE", service.access(42).type());
    }

    /* Thao tác chính đi qua «when», «users.findForRegistrationUpdate», «Optional.of», «auth.getCurrentUser», «User.builder». H10293 · users. T01213 đối chiếu qua assertEquals. Thiết lập phụ thuộc qua when. */
    @Test
    void adminCanRevokeTransitionAccessWithoutAnExistingSubscription() {
        when(users.findForRegistrationUpdate(42)).thenReturn(Optional.of(host));
        when(auth.getCurrentUser()).thenReturn(User.builder().userId(9).build());
        when(subscriptions.save(any(HostSubscription.class))).thenAnswer(invocation -> {
            HostSubscription row = invocation.getArgument(0);
            assertEquals("LEGACY", row.getPlanType());
            assertEquals(9, row.getRevokedBy());
            when(subscriptions.existsByHostIdAndStartsAtLessThanEqual(eq(42), any())).thenReturn(true);
            return row;
        });

        assertEquals("FREE", ((HostPlanService.Access) service.revoke(42)).type());
    }
}
