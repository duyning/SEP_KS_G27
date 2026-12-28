package org.hlrcs.service;

import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class RoomDepositQuickStatusTests {
    private final DepositLogRepository deposits=mock(DepositLogRepository.class);
    private final RoomDepositReservations policy=new RoomDepositReservations(deposits,mock(RoomTenancyRepository.class));
    private Room room(String status){return Room.builder().roomId(101).status(status).build();}
    private void reservation(String status){var row=new DepositLog();row.setStatus(status);when(deposits.findByActiveRoomId(101)).thenReturn(Optional.of(row));}
    @ParameterizedTest @ValueSource(strings={"PENDING_CASH_CONFIRM","WAITING_TRANSFER","REQUIRES_REVIEW"})
    void cannotReceiveRoomBeforeDepositIsResolved(String status){reservation(status);assertThrows(AppException.class,()->policy.checkEdit(room("VACANT"),"OCCUPIED"));}
    @Test void paidDepositAllowsContractReception(){reservation("PAID");assertDoesNotThrow(()->policy.checkEdit(room("DEPOSITED"),"OCCUPIED"));}
    @Test void cannotManuallyCreateDepositedStatus(){assertThrows(AppException.class,()->policy.checkEdit(room("VACANT"),"DEPOSITED"));}
    @Test void paidDepositCannotBeRemovedByMarkingRoomVacant(){assertThrows(AppException.class,()->policy.checkEdit(room("DEPOSITED"),"VACANT"));}
    @Test void pendingNextTenantDoesNotPreventReconfirmingTheCurrentTenant(){reservation("WAITING_TRANSFER");assertDoesNotThrow(()->policy.checkEdit(room("OCCUPIED"),"OCCUPIED"));}
    @Test void checkoutOfOldTenantPreservesNextPaidReservation(){when(deposits.existsByActiveRoomIdAndStatus(101,"PAID")).thenReturn(true);assertEquals("DEPOSITED",policy.afterCheckout(room("OCCUPIED")));}
}
