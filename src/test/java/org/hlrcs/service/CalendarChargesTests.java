package org.hlrcs.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class CalendarChargesTests {
    @Test
    void rolloverUsesTheActualLengthOfEachMonth() {
        for (var month : List.of(YearMonth.of(2027, 2), YearMonth.of(2028, 2),
                YearMonth.of(2027, 4), YearMonth.of(2027, 12))) {
            var start = month.atEndOfMonth().minusDays(4);
            var next = month.plusMonths(1);
            var term = new CalendarCharges.Term(start, null, false);
            assertEquals(next, term.firstMonth());
            assertEquals(month, new CalendarCharges.Term(start.minusDays(1), null, false).firstMonth());
            var rate = BigDecimal.valueOf(10000L * month.lengthOfMonth());
            assertEquals(BigDecimal.ZERO, term.fixedWater(month, rate, 1));
            assertEquals(rate.add(BigDecimal.valueOf(50000)), term.fixedWater(next, rate, 1));
            assertEquals(rate, new CalendarCharges.Term(start, null, true).fixedWater(next, rate, 1));
            var shortStay = new CalendarCharges.Term(start, start.plusDays(1), false);
            assertEquals(month, shortStay.firstMonth());
            assertEquals(BigDecimal.valueOf(40000), shortStay.fixedWater(month, rate, 2));
        }
    }
}
