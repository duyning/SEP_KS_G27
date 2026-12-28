package org.hlrcs.service;

import org.hlrcs.entity.RoomUtilityReading;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/** Monthly fees include both the move-in and the last rental day. Round once per calendar month. */
final class CalendarCharges {
    private CalendarCharges() {}

    // Only the daily charges move. Meter readings and the actual checkout date remain unchanged.
    record WaterPeriod(Long tenancy, LocalDate month) {}

    static Set<WaterPeriod> finalizedWater(List<RoomUtilityReading> readings) {
        return readings.stream().filter(r -> r.getTenancyId() != null
                        && r.effectiveWaterStatus() == RoomUtilityReading.ReadingStatus.FINALIZED
                        && r.getWaterAmount() != null && r.getWaterAmount().signum() > 0)
                .map(r -> new WaterPeriod(r.getTenancyId(), r.getBillingMonth())).collect(Collectors.toSet());
    }

    static Term term(RoomTenancyService.Tenancy lease, List<RoomTenancyService.Tenancy> roomHistory,
                     Long tenancyId, Set<WaterPeriod> finalizedWater) {
        LocalDate end = lease.endDate();
        LocalDate closed = lease.closedDate();
        if (closed != null) {
            boolean transferred = roomHistory.stream().anyMatch(next -> !next.key().equals(lease.key())
                    && (next.key().startsWith("t-") || "ACTIVE".equals(next.contractStatus()) || "CLOSED".equals(next.contractStatus()))
                    && closed.equals(next.startDate()) && (next.closedDate() == null || next.closedDate().isAfter(closed)
                    || lease.startDate().isBefore(closed)));
            LocalDate last = transferred ? closed.minusDays(1) : closed;
            if (end == null || last.isBefore(end)) end = last;
        }
        return new Term(lease.startDate(), end,
                finalizedWater.contains(new WaterPeriod(tenancyId, lease.startDate().withDayOfMonth(1))));
    }

    record Term(LocalDate start, LocalDate end, boolean initialWaterFinalized) {
        boolean deferred() {
            return start.lengthOfMonth() - start.getDayOfMonth() < 5
                    && (end == null || end.isAfter(YearMonth.from(start).atEndOfMonth()));
        }

        YearMonth firstMonth() {
            return YearMonth.from(start).plusMonths(deferred() ? 1 : 0);
        }

        LocalDate waterFrom(YearMonth month) {
            // Pre-existing charges for the move-in month must not carry forward again.
            YearMonth first = initialWaterFinalized ? YearMonth.from(start) : firstMonth();
            if (month.isBefore(first)) return first.atDay(1);
            return month.equals(first) ? start : month.atDay(1);
        }

        LocalDate through(YearMonth month) {
            LocalDate last = month.atEndOfMonth();
            return end != null && end.isBefore(last) ? end : last;
        }

        BigDecimal fixedWater(YearMonth month, BigDecimal rate, int units) {
            return amount(rate.multiply(BigDecimal.valueOf(units)), waterFrom(month), through(month));
        }
    }

    static BigDecimal service(RoomTenancyService.Tenancy lease, String method, BigDecimal rate, LocalDate from, LocalDate through) {
        if (!"PER_PERSON".equals(method) || lease.occupants().isEmpty()) return amount(rate, from, through);
        return lease.occupants().stream().map(o -> amount(rate,
                o.joinedOn() != null && o.joinedOn().isAfter(from) ? o.joinedOn() : from,
                o.leftOn() != null && o.leftOn().isBefore(through) ? o.leftOn() : through))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    static BigDecimal amount(BigDecimal monthly, LocalDate from, LocalDate through) {
        if (monthly == null || monthly.signum() <= 0 || through.isBefore(from)) return BigDecimal.ZERO;
        BigDecimal total = BigDecimal.ZERO;
        for (YearMonth month = YearMonth.from(from); !month.isAfter(YearMonth.from(through)); month = month.plusMonths(1)) {
            int first = month.equals(YearMonth.from(from)) ? from.getDayOfMonth() : 1;
            int last = month.equals(YearMonth.from(through)) ? through.getDayOfMonth() : month.lengthOfMonth();
            total = total.add(monthly.multiply(BigDecimal.valueOf(last - first + 1L))
                    .divide(BigDecimal.valueOf(month.lengthOfMonth()), 0, RoundingMode.HALF_UP));
        }
        return total;
    }

}
