package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.RoomBill;
import org.hlrcs.entity.RoomBillItem;
import org.hlrcs.entity.RoomTenancy;
import org.hlrcs.entity.RoomUtilityReading;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

/** One reconciliation per tenancy. It is not a second receivable for the same invoices. */
@Service
@RequiredArgsConstructor
public class CheckoutSettlements {
    private final AuthService auth;
    private final UserRepository users;
    private final RoomTenancyRepository tenancies;
    private final RoomBillRepository bills;
    private final RoomBillItemRepository items;
    private final RoomUtilityReadingRepository readings;
    private final RoomUtilityService utilities;
    private final RoomTenancyService leases;
    private final HostPlanService plans;
    private final ObjectMapper json;
    private final RealtimeOutbox realtime;

    public record Totals(LocalDate start, LocalDate checkout, LocalDate chargedThrough,
                         String rent, String services, String other, String electricity, String water,
                         String issued, String paid, String collect, String refund, String warning) {}
    public record Statement(Long tenancyId, String roomNumber, String tenantName, Totals totals,
                            LocalDateTime approvedAt, boolean changed) {}

    void prepare(Integer property, Integer owner, LocalDate checkout, List<RoomTenancy> closed) {
        if (!plans.has(owner, HostPlanService.Feature.E_INVOICE)) return;
        var month = YearMonth.from(checkout);
        var byId = closed.stream().collect(Collectors.toMap(RoomTenancy::getId, Function.identity()));
        var periods = utilities.billingPeriods(property, month, owner);
        for (var line : calculate(owner, periods, byId)) {
            var lease = byId.get(line.tenancyId());
            lease.setCheckoutStatement(json.writeValueAsString(line.totals()));
            realtime.record("invoice.settlement", lease.getId(), Set.of("user:" + owner));
        }
    }

    List<Statement> list(Integer owner, YearMonth month, List<RoomUtilityService.BillingPeriod> periods,
                         Map<Long, RoomTenancy> tenancies) {
        var closed = tenancies.values().stream().filter(t -> t.getCheckoutStatement() != null
                        && t.getClosedDate() != null && YearMonth.from(t.getClosedDate()).equals(month))
                .collect(Collectors.toMap(RoomTenancy::getId, Function.identity()));
        return calculate(owner, periods, closed);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Statement approve(Integer property, Long id, Totals expected) {
        var owner = auth.getCurrentUser().getUserId();
        users.findForRegistrationUpdate(owner).orElseThrow();
        var lease = tenancies.findById(id).filter(t -> owner.equals(t.getOwnerId())
                && t.getClosedDate() != null && t.getCheckoutStatement() != null).orElseThrow(this::missing);
        var periods = utilities.billingPeriods(property, YearMonth.from(lease.getClosedDate()), owner);
        var statement = calculate(owner, periods, Map.of(id, lease)).stream().findFirst().orElseThrow(this::missing);
        if (!statement.totals().equals(expected) || statement.totals().warning() != null) {
            throw new AppException("Số liệu tất toán đã thay đổi hoặc chưa đủ. Hãy kiểm tra lại trước khi duyệt.", HttpStatus.CONFLICT);
        }
        if (statement.approvedAt() != null) return statement;
        lease.setCheckoutApprovedAt(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")));
        lease.setCheckoutApprovedBy(owner);
        lease.setCheckoutStatement(json.writeValueAsString(statement.totals()));
        realtime.record("invoice.settlement", id, Set.of("user:" + owner));
        return new Statement(id, statement.roomNumber(), statement.tenantName(), expected, lease.getCheckoutApprovedAt(), false);
    }

    private ResourceNotFoundException missing() {
        return new ResourceNotFoundException("Không tìm thấy phiếu tất toán của nhà trọ này.");
    }

    private List<Statement> calculate(Integer owner, List<RoomUtilityService.BillingPeriod> periods,
                                      Map<Long, RoomTenancy> closed) {
        if (closed.isEmpty()) return List.of();
        var issued = bills.findByTenancyIdInAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc(closed.keySet())
                .stream().filter(b -> owner.equals(b.getOwnerId()) && !b.isCancelled()).toList();
        var byLease = issued.stream().collect(Collectors.groupingBy(RoomBill::getTenancyId));
        var details = issued.isEmpty() ? Map.<Long, List<RoomBillItem>>of()
                : items.findByBillIdInOrderByIdAsc(issued.stream().map(RoomBill::getId).toList()).stream()
                .collect(Collectors.groupingBy(RoomBillItem::getBillId));
        var meters = readings.findByOwnerIdAndTenancyIdIn(owner, closed.keySet()).stream()
                .collect(Collectors.groupingBy(RoomUtilityReading::getTenancyId));
        var result = new ArrayList<Statement>();
        for (var p : periods) {
            if (p.tenancyId() == null || !closed.containsKey(p.tenancyId())) continue;
            var lease = closed.get(p.tenancyId());
            var totals = totals(p, byLease.getOrDefault(lease.getId(), List.of()), details,
                    meters.getOrDefault(lease.getId(), List.of()));
            boolean changed = lease.getCheckoutStatement() != null
                    && !totals.equals(json.readValue(lease.getCheckoutStatement(), Totals.class));
            String name = p.lease().occupants().stream().filter(RoomTenancyService.Occupant::primaryTenant)
                    .map(RoomTenancyService.Occupant::name).findFirst().orElse("Người thuê");
            result.add(new Statement(lease.getId(), p.room().getRoomNumber(), name, totals,
                    changed ? null : lease.getCheckoutApprovedAt(), changed));
        }
        return result;
    }

    private Totals totals(RoomUtilityService.BillingPeriod period, List<RoomBill> issued,
                          Map<Long, List<RoomBillItem>> details, List<RoomUtilityReading> meters) {
        var lease = period.lease();
        var term = period.term();
        var contract = period.contract() == null ? null : leases.details(period.contract());
        var defs = RoomBillingService.serviceDefinitions(period, contract);
        var rent = CalendarCharges.amount(lease.monthlyRent(), term.start(), term.end());
        var services = defs.stream().map(d -> CalendarCharges.service(lease, d.effectiveMethod(), d.unitPrice(),
                term.start(), term.end())).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal other = BigDecimal.ZERO, billed = BigDecimal.ZERO, paid = BigDecimal.ZERO;
        for (var bill : issued) {
            billed = billed.add(bill.getTotalAmount());
            paid = paid.add(bill.getPaidAmount()).add(bill.effectiveOverpaidAmount());
            for (var item : details.getOrDefault(bill.getId(), List.of())) {
                if (item.getItemType() == RoomBillItem.ItemType.CONTRACT_SERVICE
                        && defs.stream().noneMatch(d -> d.name().trim().equalsIgnoreCase(item.getLabel()))) {
                    other = other.add(item.getAmount());
                }
            }
        }
        BigDecimal electricity = BigDecimal.ZERO, water = BigDecimal.ZERO;
        String warning = lease.monthlyRent() == null ? "Thiếu giá thuê." : period.issue();
        for (var row : meters) {
            var month = YearMonth.from(row.getBillingMonth());
            if (month.isAfter(YearMonth.from(lease.closedDate()))) continue;
            boolean last = month.equals(YearMonth.from(lease.closedDate()));
            if (row.effectiveElectricityStatus() == RoomUtilityReading.ReadingStatus.FINALIZED) {
                electricity = electricity.add(row.getElectricityAmount());
                if (last) electricity = electricity.add(extraUsage(lease.finalElectricityReading(),
                        row.getElectricityEnd(), row.getElectricityRate()));
            } else if (last && row.effectiveElectricityConsumption().signum() > 0) {
                warning = "Cần chốt đơn giá điện bàn giao.";
            }
            if (row.effectiveWaterStatus() == RoomUtilityReading.ReadingStatus.FINALIZED) {
                if (last && row.getWaterMode() != RoomUtilityReading.WaterMode.METER) {
                    water = water.add(term.fixedWater(month, row.getWaterRate(), Objects.requireNonNullElse(row.getOccupantCount(), 1)));
                } else {
                    water = water.add(row.getWaterAmount());
                    if (last) water = water.add(extraUsage(lease.finalWaterReading(), row.getWaterEnd(), row.getWaterRate()));
                }
            } else if (last && lease.finalWaterReading() != null) {
                warning = "Cần chốt đơn giá nước bàn giao.";
            }
        }
        var balance = rent.add(services).add(other).add(electricity).add(water).subtract(paid);
        return new Totals(term.start(), lease.closedDate(), term.end(), money(rent), money(services), money(other),
                money(electricity), money(water), money(billed), money(paid),
                money(balance.max(BigDecimal.ZERO)), money(balance.negate().max(BigDecimal.ZERO)), warning);
    }

    private static BigDecimal extraUsage(BigDecimal end, BigDecimal recorded, BigDecimal rate) {
        return end == null || recorded == null || rate == null ? BigDecimal.ZERO
                : end.subtract(recorded).max(BigDecimal.ZERO).multiply(rate).setScale(0, java.math.RoundingMode.HALF_UP);
    }

    private static String money(BigDecimal value) {
        return value.stripTrailingZeros().toPlainString();
    }
}
