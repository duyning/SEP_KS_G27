package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.UtilityModuleRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import org.hlrcs.entity.RoomUtilityMeterBaseline.UtilityType;
import org.hlrcs.entity.RoomUtilityReading.ReadingStatus;
import org.hlrcs.entity.RoomUtilityReading.WaterMode;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UtilityModuleService {
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    private void readingChanged(RoomUtilityReading row){if(realtime!=null)realtime.record("utility.reading.recorded",row.getId(),java.util.List.of("user:"+row.getOwnerId()));}

    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RoomTenancyRepository tenancies;
    private final RentalContractRepository contracts;
    private final RoomUtilityReadingRepository readings;
    private final RoomUtilityMeterBaselineRepository baselines;
    private final RoomBillRepository bills;
    private final RoomTenancyService tenancyService;
    private final PropertyUtilityConfigService configService;

    public record Stats(
            int totalRooms,
            int unrecorded,
            int saved,
            int finalized,
            int needsAttention,
            int futureLease,
            BigDecimal totalConsumption,
            String totalEstimatedAmount,
            String totalFinalizedAmount
    ) {}

    public record ElectricityRow(
            Integer roomId,
            String roomNumber,
            String floor,
            String tenancyKey,
            String tenantName,
            LocalDate periodStart,
            LocalDate periodEnd,
            LocalDate latestReadOn,
            boolean handover,
            String roomState, // ACTIVE | FUTURE_LEASE | MISSING_TENANCY | OVERLAP
            String issue,
            String status, // UNRECORDED | SAVED | FINALIZED | MISSING_INITIAL | FUTURE_LEASE | ISSUE
            BigDecimal previousReading,
            String previousSource, // CONTRACT_HANDOVER | PRIOR_FINALIZED | HANDOVER | INITIAL_BASELINE | METER_REPLACEMENT | NONE
            String previousSourceDetail,
            LocalDate previousReadOn,
            String contractCode,
            String gapWarning,
            BigDecimal vacancyConsumption,
            BigDecimal previousTenantFinalReading,
            BigDecimal currentReading,
            BigDecimal consumption,
            BigDecimal unitPrice,
            String amount,
            LocalDate readOn,
            Long revision,
            Instant finalizedAt,
            Long billedInBillId
    ) {}

    public record ElectricityLedger(
            Integer propertyId,
            String propertyName,
            String month,
            String currentMonth,
            boolean editable,
            boolean configured,
            BigDecimal electricityUnitPrice,
            String configEffectiveFrom,
            Stats stats,
            List<ElectricityRow> rows
    ) {}

    public record WaterRow(
            Integer roomId,
            String roomNumber,
            String floor,
            String tenancyKey,
            String tenantName,
            LocalDate periodStart,
            LocalDate periodEnd,
            LocalDate latestReadOn,
            boolean handover,
            String roomState,
            String issue,
            String status, // UNRECORDED | SAVED | FINALIZED | MISSING_INITIAL | FUTURE_LEASE | ISSUE
            WaterCalculationMethod calculationMethod,
            BigDecimal previousReading,
            String previousSource,
            String previousSourceDetail,
            LocalDate previousReadOn,
            String contractCode,
            String gapWarning,
            BigDecimal vacancyConsumption,
            BigDecimal previousTenantFinalReading,
            BigDecimal currentReading,
            BigDecimal consumption,
            Integer occupantCount,
            int activeOccupantsFromTenancy,
            boolean midPeriodOccupantChange,
            List<String> occupantNames,
            BigDecimal unitPrice,
            String amount,
            LocalDate readOn,
            Long revision,
            Instant finalizedAt,
            Long billedInBillId
    ) {}

    public record WaterLedger(
            Integer propertyId,
            String propertyName,
            String month,
            String currentMonth,
            boolean editable,
            boolean configured,
            WaterCalculationMethod calculationMethod,
            BigDecimal waterUnitPrice,
            BigDecimal waterMinimumCubicMeters,
            String configEffectiveFrom,
            Stats stats,
            List<WaterRow> rows
    ) {}

    public record HistoryReadingItem(
            Long id,
            Integer roomId,
            String roomNumber,
            String month,
            LocalDate readOn,
            String status,
            WaterCalculationMethod waterMethod,
            BigDecimal startReading,
            BigDecimal endReading,
            BigDecimal consumption,
            Integer occupantCount,
            BigDecimal unitPrice,
            String amount,
            Instant finalizedAt
    ) {}

    public record BaselineLogItem(
            Long id,
            Integer roomId,
            String roomNumber,
            String kind,
            LocalDate effectiveDate,
            BigDecimal oldMeterFinalReading,
            BigDecimal newMeterStartReading,
            String reason,
            LocalDateTime recordedAt
    ) {}

    public record UtilityHistory(
            Integer propertyId,
            String propertyName,
            UtilityType utilityType,
            List<HistoryReadingItem> readings,
            List<BaselineLogItem> meterLogs
    ) {}

    private record Target(
            Room room,
            RoomTenancyService.Tenancy lease,
            Long tenancyId,
            LocalDate from,
            LocalDate until,
            LocalDate limit,
            boolean handover,
            String roomState,
            String issue
    ) {}

    private record Scope(
            Property property,
            YearMonth month,
            LocalDate today,
            List<Target> targets,
            Map<Long, RentalContract> contractById,
            Map<Long, RoomTenancy> tenancyById,
            Map<Integer, List<RoomTenancy>> savedTenanciesByRoom,
            Map<Long, LocalDate> closedDates,
            List<RoomUtilityReading> readings,
            Map<Integer, List<RoomUtilityMeterBaseline>> baselinesByRoom,
            Map<Long, RoomBill> billsByTenancy,
            PropertyUtilityConfig activeConfig
    ) {}

    private record ResolvedPrevious(
            BigDecimal reading,
            String source,
            String sourceDetail,
            LocalDate date,
            String contractCode,
            String gapWarning,
            BigDecimal vacancyConsumption,
            BigDecimal previousTenantFinalReading
    ) {}

    // ===================== ELECTRICITY =====================

    @Transactional(readOnly = true)
    public ElectricityLedger electricityLedger(Integer propertyId, String monthParam) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Scope scope = loadScope(propertyId, parseMonth(monthParam), ownerId, UtilityType.ELECTRICITY);
        return buildElectricityLedger(scope);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ElectricityLedger saveElectricity(UtilityModuleRequest.ElectricitySave request) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        YearMonth month = parseMonth(request.month());
        if (month.isAfter(YearMonth.from(RoomTenancyService.today()))) {
            throw new BadRequestException("Không thể lưu chỉ số cho tháng trong tương lai.");
        }
        users.findForRegistrationUpdate(ownerId).orElseThrow();
        Scope scope = loadScope(request.propertyId(), month, ownerId, UtilityType.ELECTRICITY);
        if (!editable(scope.property())) {
            throw new AppException("Nhà trọ cần đang hoạt động để ghi chỉ số điện.", HttpStatus.CONFLICT);
        }
        PropertyUtilityConfig config = scope.activeConfig();
        if (config == null || config.getElectricityUnitPrice() == null) {
            throw new BadRequestException("Nhà trọ chưa cấu hình đơn giá điện cho kỳ này. Vui lòng thiết lập tại Cấu hình điện nước.");
        }
        BigDecimal unitPrice = config.getElectricityUnitPrice();

        Map<String, Target> targetMap = scope.targets().stream()
                .filter(t -> t.lease() != null)
                .collect(Collectors.toMap(t -> t.lease().key(), Function.identity()));

        Set<String> seen = new HashSet<>();
        List<RoomUtilityReading> toSave = new ArrayList<>();
        Instant now = Instant.now();

        for (UtilityModuleRequest.ElectricityEntry entry : request.entries()) {
            if (!seen.add(entry.tenancyKey())) {
                throw new BadRequestException("Danh sách ghi chỉ số điện bị trùng đợt thuê.");
            }
            Target target = targetMap.get(entry.tenancyKey());
            if (target == null || !target.room().getRoomId().equals(entry.roomId())) {
                throw new AppException("Phòng hoặc đợt thuê đã thay đổi. Vui lòng tải lại danh sách.", HttpStatus.CONFLICT);
            }
            String roomNo = target.room().getRoomNumber();
            if (!"ACTIVE".equals(target.roomState())) {
                throw invalid(roomNo, target.issue() != null ? target.issue() : "Đợt thuê chưa đủ điều kiện ghi điện.");
            }

            RoomUtilityReading row = findStored(scope, target);
            if (row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED) {
                throw new AppException("Phòng " + roomNo + " đã chốt kỳ điện. Không thể sửa trực tiếp bản ghi đã chốt.", HttpStatus.CONFLICT);
            }
            if (!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) {
                throw new AppException("Phòng " + roomNo + " vừa được cập nhật. Vui lòng tải lại danh sách.", HttpStatus.CONFLICT);
            }

            LocalDate readOn = entry.readOn() != null ? entry.readOn() : target.limit();
            if (readOn.isBefore(target.from()) || readOn.isAfter(target.limit())) {
                throw invalid(roomNo, "Ngày ghi chỉ số điện phải nằm trong kỳ thuê.");
            }

            ResolvedPrevious prev = resolvePreviousReading(scope, target, row, UtilityType.ELECTRICITY);
            if (prev.reading() == null) {
                throw invalid(roomNo, "Thiếu chỉ số điện ban đầu. Hãy thiết lập chỉ số ban đầu trước khi ghi.");
            }
            if (entry.currentReading().compareTo(prev.reading()) < 0) {
                throw invalid(roomNo, "Chỉ số điện mới (" + entry.currentReading().stripTrailingZeros().toPlainString()
                        + ") không được nhỏ hơn chỉ số cũ (" + prev.reading().stripTrailingZeros().toPlainString() + ").");
            }

            if (row == null) {
                row = materializeReading(scope, target, ownerId, month, readOn);
            }
            BigDecimal consumption = entry.currentReading().subtract(prev.reading());
            BigDecimal amount = consumption.multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);

            row.setPeriodStart(target.from());
            row.setReadOn(readOn);
            row.setElectricityReadOn(readOn);
            row.setElectricityStart(prev.reading());
            row.setElectricityEnd(entry.currentReading());
            row.setElectricityRate(unitPrice);
            row.setElectricityConsumption(consumption);
            row.setElectricityAmount(amount);
            row.setElectricityStatus(request.finalizePeriod() ? ReadingStatus.FINALIZED : ReadingStatus.SAVED);
            if (request.finalizePeriod()) {
                row.setElectricityFinalizedAt(now);
            }
            toSave.add(row);
        }

        readings.saveAllAndFlush(toSave);
        toSave.forEach(this::readingChanged);
        return buildElectricityLedger(loadScope(request.propertyId(), month, ownerId, UtilityType.ELECTRICITY));
    }

    // ===================== WATER =====================

    @Transactional(readOnly = true)
    public WaterLedger waterLedger(Integer propertyId, String monthParam) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Scope scope = loadScope(propertyId, parseMonth(monthParam), ownerId, UtilityType.WATER);
        return buildWaterLedger(scope);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public WaterLedger saveWater(UtilityModuleRequest.WaterSave request) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        YearMonth month = parseMonth(request.month());
        if (month.isAfter(YearMonth.from(RoomTenancyService.today()))) {
            throw new BadRequestException("Không thể lưu kỳ nước cho tháng trong tương lai.");
        }
        users.findForRegistrationUpdate(ownerId).orElseThrow();
        Scope scope = loadScope(request.propertyId(), month, ownerId, UtilityType.WATER);
        if (!editable(scope.property())) {
            throw new AppException("Nhà trọ cần đang hoạt động để ghi và chốt tiền nước.", HttpStatus.CONFLICT);
        }
        PropertyUtilityConfig config = scope.activeConfig();
        if (config == null || config.getWaterCalculationMethod() == null || config.getWaterUnitPrice() == null) {
            throw new BadRequestException("Nhà trọ chưa được cấu hình cách tính tiền nước. Vui lòng thiết lập trước khi thu tiền.");
        }
        WaterCalculationMethod method = config.getWaterCalculationMethod();
        BigDecimal unitPrice = config.getWaterUnitPrice();

        Map<String, Target> targetMap = scope.targets().stream()
                .filter(t -> t.lease() != null)
                .collect(Collectors.toMap(t -> t.lease().key(), Function.identity()));

        Set<String> seen = new HashSet<>();
        List<RoomUtilityReading> toSave = new ArrayList<>();
        Instant now = Instant.now();

        for (UtilityModuleRequest.WaterEntry entry : request.entries()) {
            if (!seen.add(entry.tenancyKey())) {
                throw new BadRequestException("Danh sách ghi nước bị trùng đợt thuê.");
            }
            Target target = targetMap.get(entry.tenancyKey());
            if (target == null || !target.room().getRoomId().equals(entry.roomId())) {
                throw new AppException("Phòng hoặc đợt thuê đã thay đổi. Vui lòng tải lại danh sách.", HttpStatus.CONFLICT);
            }
            String roomNo = target.room().getRoomNumber();
            if (!"ACTIVE".equals(target.roomState())) {
                throw invalid(roomNo, target.issue() != null ? target.issue() : "Đợt thuê chưa đủ điều kiện ghi nước.");
            }

            RoomUtilityReading row = findStored(scope, target);
            if (row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED) {
                throw new AppException("Phòng " + roomNo + " đã chốt kỳ nước. Không thể sửa trực tiếp bản ghi đã chốt.", HttpStatus.CONFLICT);
            }
            if (!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) {
                throw new AppException("Phòng " + roomNo + " vừa được cập nhật. Vui lòng tải lại danh sách.", HttpStatus.CONFLICT);
            }

            LocalDate readOn = entry.readOn() != null ? entry.readOn() : target.limit();
            if (readOn.isBefore(target.from()) || readOn.isAfter(target.limit())) {
                throw invalid(roomNo, "Ngày ghi nước phải nằm trong kỳ thuê.");
            }

            BigDecimal waterStart = null;
            BigDecimal waterEnd = null;
            BigDecimal waterConsumption = null;
            Integer occupantSnapshot = null;
            BigDecimal amount;

            if (method == WaterCalculationMethod.METER_BASED) {
                if (entry.currentReading() == null) {
                    throw invalid(roomNo, "Nhập chỉ số nước mới.");
                }
                ResolvedPrevious prev = resolvePreviousReading(scope, target, row, UtilityType.WATER);
                if (prev.reading() == null) {
                    throw invalid(roomNo, "Thiếu chỉ số nước ban đầu. Hãy thiết lập chỉ số ban đầu trước khi ghi.");
                }
                if (entry.currentReading().compareTo(prev.reading()) < 0) {
                    throw invalid(roomNo, "Chỉ số nước mới (" + entry.currentReading().stripTrailingZeros().toPlainString()
                            + ") không được nhỏ hơn chỉ số cũ (" + prev.reading().stripTrailingZeros().toPlainString() + ").");
                }
                waterStart = prev.reading();
                waterEnd = entry.currentReading();
                waterConsumption = waterEnd.subtract(waterStart);
                BigDecimal minCubic = config.getWaterMinimumCubicMeters() == null ? BigDecimal.ZERO : config.getWaterMinimumCubicMeters();
                BigDecimal billableCubic = waterConsumption.compareTo(minCubic) < 0 ? minCubic : waterConsumption;
                amount = billableCubic.multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);
            } else if (method == WaterCalculationMethod.PER_PERSON) {
                occupantSnapshot = countActiveOccupants(target, readOn);
                amount = BigDecimal.valueOf(occupantSnapshot).multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);
            } else {
                amount = unitPrice.setScale(0, RoundingMode.HALF_UP);
            }

            if (row == null) {
                row = materializeReading(scope, target, ownerId, month, readOn);
            }
            row.setPeriodStart(target.from());
            if (row.effectiveElectricityStatus() == ReadingStatus.UNRECORDED) {
                row.setReadOn(readOn);
            }
            row.setWaterReadOn(readOn);
            row.setWaterMode(method.toLegacyMode());
            row.setWaterStart(waterStart);
            row.setWaterEnd(waterEnd);
            row.setWaterConsumption(waterConsumption);
            row.setOccupantCount(occupantSnapshot);
            row.setWaterRate(unitPrice);
            row.setWaterAmount(amount);
            row.setWaterStatus(request.finalizePeriod() ? ReadingStatus.FINALIZED : ReadingStatus.SAVED);
            if (request.finalizePeriod()) {
                row.setWaterFinalizedAt(now);
            }
            toSave.add(row);
        }

        readings.saveAllAndFlush(toSave);
        toSave.forEach(this::readingChanged);
        return buildWaterLedger(loadScope(request.propertyId(), month, ownerId, UtilityType.WATER));
    }

    // ===================== METER BASELINE / REPLACEMENT =====================

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BaselineLogItem recordMeterBaseline(UtilityType utilityType, UtilityModuleRequest.MeterBaselineSave request) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Property property = properties.findById(request.propertyId())
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        if (!editable(property)) {
            throw new AppException("Nhà trọ cần đang hoạt động để thiết lập chỉ số đồng hồ.", HttpStatus.CONFLICT);
        }
        Room room = rooms.findById(request.roomId())
                .filter(r -> r.getProperty().getPropertyId().equals(property.getPropertyId()))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phòng thuộc nhà trọ này."));

        if (request.kind() != RoomUtilityMeterBaseline.Kind.INITIAL
                && (request.reason() == null || request.reason().isBlank())) {
            throw new BadRequestException("Cần nhập lý do khi thay đồng hồ hoặc điều chỉnh chỉ số gốc.");
        }

        RoomUtilityMeterBaseline baseline = new RoomUtilityMeterBaseline();
        baseline.setPropertyId(property.getPropertyId());
        baseline.setRoomId(room.getRoomId());
        baseline.setOwnerId(ownerId);
        baseline.setUtilityType(utilityType);
        baseline.setKind(request.kind());
        baseline.setEffectiveDate(request.effectiveDate());
        baseline.setOldMeterFinalReading(request.oldMeterFinalReading());
        baseline.setNewMeterStartReading(request.newMeterStartReading());
        baseline.setReason(request.reason() == null || request.reason().isBlank()
                ? "Bổ sung chỉ số bàn giao phòng"
                : request.reason().trim());

        if (request.tenancyKey() != null && !request.tenancyKey().isBlank()) {
            RoomTenancy matchedTenancy = null;
            if (request.tenancyKey().startsWith("t-")) {
                Long tid = Long.valueOf(request.tenancyKey().substring(2));
                matchedTenancy = tenancies.findById(tid)
                        .filter(t -> t.getOwnerId().equals(ownerId) && t.getRoomId().equals(room.getRoomId()))
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ đợt thuê tương ứng."));
            } else if (request.tenancyKey().startsWith("c-")) {
                Long cid = Long.valueOf(request.tenancyKey().substring(2));
                RentalContract contract = contracts.findByIdAndOwnerId(cid, ownerId)
                        .filter(c -> c.getRoomId().equals(room.getRoomId()))
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hợp đồng tương ứng."));
                matchedTenancy = tenancyService.importContract(room, contract);
            }
            if (matchedTenancy != null) {
                baseline.setTenancyId(matchedTenancy.getId());
                baseline.setContractId(matchedTenancy.getContractId());
                if (request.kind() == RoomUtilityMeterBaseline.Kind.INITIAL) {
                    Long tid = matchedTenancy.getId();
                    if (utilityType == UtilityType.ELECTRICITY) {
                        boolean hasFinalized = readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(ownerId, room.getRoomId()).stream()
                                .anyMatch(r -> tid.equals(r.getTenancyId()) && r.effectiveElectricityStatus() == ReadingStatus.FINALIZED);
                        if (hasFinalized) {
                            throw new AppException(
                                    "Đợt thuê này đã có kỳ điện đã chốt. Không thể cập nhật hồi tố chỉ số bàn giao; hãy dùng quy trình thay đồng hồ / điều chỉnh.",
                                    HttpStatus.CONFLICT);
                        }
                        matchedTenancy.setInitialElectricityReading(request.newMeterStartReading());
                        tenancies.saveAndFlush(matchedTenancy);
                    } else if (utilityType == UtilityType.WATER) {
                        boolean hasFinalized = readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(ownerId, room.getRoomId()).stream()
                                .anyMatch(r -> tid.equals(r.getTenancyId()) && r.effectiveWaterStatus() == ReadingStatus.FINALIZED);
                        if (hasFinalized) {
                            throw new AppException(
                                    "Đợt thuê này đã có kỳ nước đã chốt. Không thể cập nhật hồi tố chỉ số bàn giao; hãy dùng quy trình thay đồng hồ / điều chỉnh.",
                                    HttpStatus.CONFLICT);
                        }
                        matchedTenancy.setInitialWaterReading(request.newMeterStartReading());
                        tenancies.saveAndFlush(matchedTenancy);
                    }
                }
            }
        }

        RoomUtilityMeterBaseline saved = baselines.saveAndFlush(baseline);
        return new BaselineLogItem(
                saved.getId(),
                saved.getRoomId(),
                room.getRoomNumber(),
                saved.getKind().name(),
                saved.getEffectiveDate(),
                saved.getOldMeterFinalReading(),
                saved.getNewMeterStartReading(),
                saved.getReason(),
                saved.getRecordedAt()
        );
    }

    /**
     * Records & finalizes the outgoing tenant's final electricity reading upon room checkout when provided.
     * Ensures checkout consumption belongs strictly to the outgoing tenancy and never leaks to the next tenant.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void finalizeCheckoutElectricityIfPossible(Room room, RoomTenancy closedLease, LocalDate checkoutDate, BigDecimal finalReading) {
        if (closedLease == null || finalReading == null || checkoutDate == null) return;
        Integer ownerId = room.getProperty().getOwner().getUserId();
        Integer propertyId = room.getProperty().getPropertyId();
        YearMonth month = YearMonth.from(checkoutDate);
        Scope scope = loadScope(propertyId, month, ownerId, UtilityType.ELECTRICITY);
        Target target = scope.targets().stream()
                .filter(t -> closedLease.getId().equals(t.tenancyId()))
                .findFirst().orElse(null);
        if (target == null) return;

        RoomUtilityReading row = findStored(scope, target);
        if (row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED) {
            return;
        }
        ResolvedPrevious prev = resolvePreviousReading(scope, target, row, UtilityType.ELECTRICITY);
        if (prev.reading() == null) {
            return;
        }
        if (finalReading.compareTo(prev.reading()) < 0) {
            throw new BadRequestException("Chỉ số điện cuối khi trả phòng (" + finalReading.stripTrailingZeros().toPlainString()
                    + " kWh) không được nhỏ hơn chỉ số đầu kỳ (" + prev.reading().stripTrailingZeros().toPlainString() + " kWh).");
        }
        PropertyUtilityConfig cfg = scope.activeConfig();
        if (cfg == null || cfg.getElectricityUnitPrice() == null) {
            return;
        }
        BigDecimal unitPrice = cfg.getElectricityUnitPrice();
        if (row == null) {
            row = materializeReading(scope, target, ownerId, month, checkoutDate);
        }
        BigDecimal consumption = finalReading.subtract(prev.reading());
        BigDecimal amount = consumption.multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);
        row.setPeriodStart(target.from());
        row.setReadOn(checkoutDate);
        row.setElectricityReadOn(checkoutDate);
        row.setElectricityStart(prev.reading());
        row.setElectricityEnd(finalReading);
        row.setElectricityRate(unitPrice);
        row.setElectricityConsumption(consumption);
        row.setElectricityAmount(amount);
        row.setElectricityStatus(ReadingStatus.FINALIZED);
        row.setElectricityFinalizedAt(Instant.now());
        readings.saveAndFlush(row);
        readingChanged(row);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void finalizeCheckoutWaterIfPossible(Room room, RoomTenancy closedLease, LocalDate checkoutDate, BigDecimal finalReading) {
        if (closedLease == null || finalReading == null || checkoutDate == null) return;
        Integer ownerId = room.getProperty().getOwner().getUserId();
        Integer propertyId = room.getProperty().getPropertyId();
        YearMonth month = YearMonth.from(checkoutDate);
        Scope scope = loadScope(propertyId, month, ownerId, UtilityType.WATER);
        PropertyUtilityConfig cfg = scope.activeConfig();
        if (cfg == null || cfg.getWaterCalculationMethod() != WaterCalculationMethod.METER_BASED || cfg.getWaterUnitPrice() == null) {
            return;
        }
        Target target = scope.targets().stream()
                .filter(t -> closedLease.getId().equals(t.tenancyId()))
                .findFirst().orElse(null);
        if (target == null) return;

        RoomUtilityReading row = findStored(scope, target);
        if (row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED) {
            return;
        }
        ResolvedPrevious prev = resolvePreviousReading(scope, target, row, UtilityType.WATER);
        if (prev.reading() == null) {
            return;
        }
        if (finalReading.compareTo(prev.reading()) < 0) {
            throw new BadRequestException("Chỉ số nước cuối khi trả phòng (" + finalReading.stripTrailingZeros().toPlainString()
                    + " m³) không được nhỏ hơn chỉ số đầu kỳ (" + prev.reading().stripTrailingZeros().toPlainString() + " m³).");
        }
        BigDecimal unitPrice = cfg.getWaterUnitPrice();
        if (row == null) {
            row = materializeReading(scope, target, ownerId, month, checkoutDate);
        }
        BigDecimal consumption = finalReading.subtract(prev.reading());
        BigDecimal minCubic = cfg.getWaterMinimumCubicMeters() == null ? BigDecimal.ZERO : cfg.getWaterMinimumCubicMeters();
        BigDecimal billable = consumption.compareTo(minCubic) < 0 ? minCubic : consumption;
        BigDecimal amount = billable.multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);

        row.setPeriodStart(target.from());
        if (row.effectiveElectricityStatus() == ReadingStatus.UNRECORDED) {
            row.setReadOn(checkoutDate);
        }
        row.setWaterReadOn(checkoutDate);
        row.setWaterMode(WaterMode.METER);
        row.setWaterStart(prev.reading());
        row.setWaterEnd(finalReading);
        row.setWaterConsumption(consumption);
        row.setWaterRate(unitPrice);
        row.setWaterAmount(amount);
        row.setWaterStatus(ReadingStatus.FINALIZED);
        row.setWaterFinalizedAt(Instant.now());
        readings.saveAndFlush(row);
        readingChanged(row);
    }

    // ===================== HISTORY =====================

    @Transactional(readOnly = true)
    public UtilityHistory history(Integer propertyId, Integer roomId, UtilityType utilityType) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Property property = properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        List<Room> roomList = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(propertyId, ownerId);
        Map<Integer, String> roomNames = roomList.stream().collect(Collectors.toMap(Room::getRoomId, Room::getRoomNumber));
        if (roomId != null && !roomNames.containsKey(roomId)) {
            throw new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ này.");
        }

        List<RoomUtilityReading> allReadings = roomId != null
                ? readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(ownerId, roomId)
                : (roomNames.isEmpty() ? List.of() : readings.findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc(ownerId, roomNames.keySet()));

        List<HistoryReadingItem> readingItems = new ArrayList<>();
        for (RoomUtilityReading r : allReadings) {
            if (utilityType == UtilityType.ELECTRICITY) {
                ReadingStatus st = r.effectiveElectricityStatus();
                if (st == ReadingStatus.UNRECORDED) continue;
                readingItems.add(new HistoryReadingItem(
                        r.getId(), r.getRoomId(), roomNames.getOrDefault(r.getRoomId(), "#" + r.getRoomId()),
                        YearMonth.from(r.getBillingMonth()).toString(), r.effectiveElectricityReadOn(), st.name(),
                        null, r.getElectricityStart(), r.getElectricityEnd(), r.effectiveElectricityConsumption(),
                        null, r.getElectricityRate(), r.getElectricityAmount().toPlainString(), r.getElectricityFinalizedAt()
                ));
            } else {
                ReadingStatus st = r.effectiveWaterStatus();
                if (st == ReadingStatus.UNRECORDED) continue;
                readingItems.add(new HistoryReadingItem(
                        r.getId(), r.getRoomId(), roomNames.getOrDefault(r.getRoomId(), "#" + r.getRoomId()),
                        YearMonth.from(r.getBillingMonth()).toString(), r.effectiveWaterReadOn(), st.name(),
                        WaterCalculationMethod.fromLegacyMode(r.getWaterMode()), r.getWaterStart(), r.getWaterEnd(),
                        r.effectiveWaterConsumption(), r.getOccupantCount(), r.getWaterRate(),
                        r.getWaterAmount().toPlainString(), r.getWaterFinalizedAt()
                ));
            }
        }

        List<RoomUtilityMeterBaseline> logs = roomId != null
                ? baselines.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc(ownerId, roomId, utilityType)
                : baselines.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc(ownerId, propertyId, utilityType);

        List<BaselineLogItem> logItems = logs.stream().map(b -> new BaselineLogItem(
                b.getId(), b.getRoomId(), roomNames.getOrDefault(b.getRoomId(), "#" + b.getRoomId()),
                b.getKind().name(), b.getEffectiveDate(), b.getOldMeterFinalReading(),
                b.getNewMeterStartReading(), b.getReason(), b.getRecordedAt()
        )).toList();

        return new UtilityHistory(property.getPropertyId(), property.getName(), utilityType, readingItems, logItems);
    }

    // ===================== INTERNAL BUILDERS =====================

    private Scope loadScope(Integer propertyId, YearMonth month, Integer ownerId, UtilityType utilityType) {
        Property property = properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        LocalDate today = RoomTenancyService.today();
        List<Room> inventory = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(propertyId, ownerId);
        PropertyUtilityConfig activeConfig = configService.resolveForMonth(propertyId, ownerId, month).orElse(null);

        if (inventory.isEmpty()) {
            return new Scope(property, month, today, List.of(), Map.of(), Map.of(), Map.of(), new HashMap<>(), new ArrayList<>(), Map.of(), Map.of(), activeConfig);
        }

        List<Integer> ids = inventory.stream().map(Room::getRoomId).toList();
        List<RoomTenancy> allSavedTenancies = tenancies.findByOwnerIdAndRoomIdIn(ownerId, ids);
        Map<Long, RoomTenancy> tenancyById = allSavedTenancies.stream()
                .collect(Collectors.toMap(RoomTenancy::getId, Function.identity()));
        Map<Integer, List<RoomTenancy>> savedByRoom = allSavedTenancies.stream()
                .collect(Collectors.groupingBy(RoomTenancy::getRoomId));
        List<RentalContract> foundContracts = contracts.findByOwnerIdAndRoomIdIn(ownerId, ids);
        Map<Long, RentalContract> contractById = foundContracts.stream()
                .collect(Collectors.toMap(RentalContract::getId, Function.identity()));
        Map<Integer, Map<Long, RentalContract>> contractsByRoom = foundContracts.stream()
                .collect(Collectors.groupingBy(RentalContract::getRoomId,
                        Collectors.toMap(RentalContract::getId, Function.identity())));

        LocalDate first = month.minusMonths(1).atDay(1);
        LocalDate last = month.plusMonths(1).atDay(1);
        List<RoomUtilityReading> stored = new ArrayList<>(
                readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween(ownerId, ids, first, last));
        Map<Long, LocalDate> closedDates = new HashMap<>();
        List<Target> targets = new ArrayList<>();

        for (Room room : inventory) {
            List<RoomTenancy> saved = savedByRoom.getOrDefault(room.getRoomId(), List.of());
            saved.stream().filter(t -> t.getClosedDate() != null)
                    .forEach(t -> closedDates.put(t.getId(), t.getClosedDate()));
            List<RoomTenancyService.Tenancy> leases = tenancyService
                    .versions(saved, contractsByRoom.getOrDefault(room.getRoomId(), Map.of())).stream()
                    .filter(lease -> lease.closedDate() == null || !lease.closedDate().isBefore(lease.startDate()))
                    .sorted(Comparator.comparing(RoomTenancyService.Tenancy::startDate)
                            .thenComparing(lease -> lease.closedDate() == null ? LocalDate.MAX : lease.closedDate()))
                    .toList();
            targets.addAll(buildTargets(room, leases, month, today));
        }

        List<Long> tenancyIds = targets.stream().map(Target::tenancyId).filter(Objects::nonNull).distinct().toList();
        if (!tenancyIds.isEmpty()) {
            List<RoomUtilityReading> outside = readings.findOutsideWindow(tenancyIds, first, last);
            Set<Long> existingIds = stored.stream().map(RoomUtilityReading::getId).collect(Collectors.toSet());
            for (RoomUtilityReading r : outside) {
                if (existingIds.add(r.getId())) stored.add(r);
            }
        }

        Map<Integer, List<RoomUtilityMeterBaseline>> baselinesByRoom = baselines
                .findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc(ownerId, ids, utilityType)
                .stream()
                .collect(Collectors.groupingBy(RoomUtilityMeterBaseline::getRoomId));

        Map<Long, RoomBill> billsByTenancy = new HashMap<>();
        for (RoomBill b : bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(ownerId, propertyId, month.atDay(1))) {
            boolean usesThisUtility = utilityType == UtilityType.ELECTRICITY
                    ? b.effectiveIncludesElectricity()
                    : b.effectiveIncludesWater();
            if (usesThisUtility && b.getIssuedAt() != null) {
                billsByTenancy.putIfAbsent(b.getTenancyId(), b);
            }
        }

        return new Scope(property, month, today, targets, contractById, tenancyById, savedByRoom, closedDates, stored, baselinesByRoom, billsByTenancy, activeConfig);
    }

    private List<Target> buildTargets(Room room, List<RoomTenancyService.Tenancy> leases, YearMonth month, LocalDate today) {
        List<Target> result = new ArrayList<>();
        LocalDate first = month.atDay(1);
        LocalDate last = month.atEndOfMonth();
        boolean preview = month.isAfter(YearMonth.from(today));

        List<RoomTenancyService.Tenancy> inMonth = leases.stream()
                .filter(lease -> !lease.startDate().isAfter(last)
                        && (lease.closedDate() == null || !lease.closedDate().isBefore(first)))
                .toList();

        for (RoomTenancyService.Tenancy lease : inMonth) {
            LocalDate closed = lease.closedDate();
            LocalDate from = later(first, lease.startDate());
            LocalDate until = closed == null ? last : earlier(last, closed);
            LocalDate limit = preview ? until : earlier(until, today);
            boolean overlapping = inMonth.stream().anyMatch(other -> other != lease && overlaps(lease, other, from, until));
            String roomState;
            String issue;
            if (overlapping) {
                roomState = "OVERLAP";
                issue = "Các đợt thuê bị chồng ngày. Kiểm tra lại hồ sơ phòng.";
            } else if (limit.isBefore(from)) {
                roomState = "FUTURE_LEASE";
                issue = "Chưa đến ngày thuê (" + from + ").";
            } else {
                roomState = "ACTIVE";
                issue = null;
            }
            Long tenancyId = lease.key().startsWith("t-") ? Long.valueOf(lease.key().substring(2)) : null;
            result.add(new Target(room, lease, tenancyId, from, until, limit, closed != null && closed.equals(until), roomState, issue));
        }

        if ("OCCUPIED".equals(room.getStatus())
                && leases.stream().noneMatch(lease -> lease.closedDate() == null)
                && (room.getLeaseStartDate() == null ? YearMonth.from(today).equals(month) : !room.getLeaseStartDate().isAfter(last))) {
            result.add(new Target(room, null, null, null, null, null, false, "MISSING_TENANCY",
                    "Bổ sung hồ sơ đợt thuê và hợp đồng để ghi chỉ số."));
        }
        return result;
    }

    private ElectricityLedger buildElectricityLedger(Scope scope) {
        YearMonth currentMonth = YearMonth.from(scope.today());
        boolean canEdit = !scope.month().isAfter(currentMonth) && editable(scope.property());
        PropertyUtilityConfig cfg = scope.activeConfig();
        BigDecimal configPrice = cfg == null ? null : cfg.getElectricityUnitPrice();
        boolean configured = configPrice != null;

        List<ElectricityRow> rows = new ArrayList<>();
        int unrecorded = 0, saved = 0, finalized = 0, needsAttention = 0, futureLease = 0;
        BigDecimal totalKwh = BigDecimal.ZERO;
        BigDecimal totalEstimated = BigDecimal.ZERO;
        BigDecimal totalFinalized = BigDecimal.ZERO;

        for (Target target : scope.targets()) {
            Room room = target.room();
            if (target.lease() == null) {
                needsAttention++;
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), null, null,
                        null, null, null, false, target.roomState(), target.issue(), "ISSUE",
                        null, "NONE", null, null, null, null, null, null,
                        null, null, configPrice, null, null, null, null, null));
                continue;
            }
            String tenantName = primaryTenantName(target.lease());
            String contractCode = formatContractCode(scope.contractById().get(target.lease().contractId()));
            if ("FUTURE_LEASE".equals(target.roomState())) {
                futureLease++;
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), target.issue(), "FUTURE_LEASE",
                        null, "NONE", null, null, contractCode, null, null, null,
                        null, null, configPrice, null, null, null, null, null));
                continue;
            }
            if (!"ACTIVE".equals(target.roomState())) {
                needsAttention++;
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), target.issue(), "ISSUE",
                        null, "NONE", null, null, contractCode, null, null, null,
                        null, null, configPrice, null, null, null, null, null));
                continue;
            }

            RoomUtilityReading stored = findStored(scope, target);
            ReadingStatus storedStatus = stored == null ? ReadingStatus.UNRECORDED : stored.effectiveElectricityStatus();
            RoomBill billed = target.tenancyId() == null ? null : scope.billsByTenancy().get(target.tenancyId());

            if (stored != null && storedStatus != ReadingStatus.UNRECORDED) {
                BigDecimal start = stored.getElectricityStart();
                BigDecimal end = stored.getElectricityEnd();
                BigDecimal cons = stored.effectiveElectricityConsumption();
                BigDecimal rate = storedStatus == ReadingStatus.FINALIZED
                        ? stored.getElectricityRate()
                        : (configPrice != null ? configPrice : stored.getElectricityRate());
                BigDecimal amt = storedStatus == ReadingStatus.FINALIZED
                        ? stored.getElectricityAmount()
                        : (cons != null && rate != null ? cons.multiply(rate).setScale(0, RoundingMode.HALF_UP) : stored.getElectricityAmount());

                if (cons != null) totalKwh = totalKwh.add(cons);
                if (storedStatus == ReadingStatus.FINALIZED) {
                    finalized++;
                    if (amt != null) totalFinalized = totalFinalized.add(amt);
                } else {
                    saved++;
                    if (amt != null) totalEstimated = totalEstimated.add(amt);
                }

                ResolvedPrevious prev = resolvePreviousReading(scope, target, stored, UtilityType.ELECTRICITY);
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, storedStatus.name(),
                        start, prev.source(), prev.sourceDetail(), prev.date(), prev.contractCode() != null ? prev.contractCode() : contractCode,
                        prev.gapWarning(), prev.vacancyConsumption(), prev.previousTenantFinalReading(),
                        end, cons, rate, amt == null ? null : amt.toPlainString(),
                        stored.effectiveElectricityReadOn(), stored.getRevision(), stored.getElectricityFinalizedAt(),
                        billed == null ? null : billed.getId()));
            } else {
                ResolvedPrevious prev = resolvePreviousReading(scope, target, stored, UtilityType.ELECTRICITY);
                String status;
                if (prev.reading() == null) {
                    status = "MISSING_INITIAL";
                    needsAttention++;
                } else {
                    status = "UNRECORDED";
                    unrecorded++;
                }
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, status,
                        prev.reading(), prev.source(), prev.sourceDetail(), prev.date(), prev.contractCode() != null ? prev.contractCode() : contractCode,
                        prev.gapWarning(), prev.vacancyConsumption(), prev.previousTenantFinalReading(),
                        null, null, configPrice, null,
                        target.limit(), stored == null ? null : stored.getRevision(), null,
                        billed == null ? null : billed.getId()));
            }
        }

        Stats stats = new Stats(
                rows.size(), unrecorded, saved, finalized, needsAttention, futureLease,
                totalKwh, totalEstimated.toPlainString(), totalFinalized.toPlainString()
        );
        return new ElectricityLedger(
                scope.property().getPropertyId(),
                scope.property().getName(),
                scope.month().toString(),
                currentMonth.toString(),
                canEdit,
                configured,
                configPrice,
                cfg == null ? null : YearMonth.from(cfg.getEffectiveFrom()).toString(),
                stats,
                rows
        );
    }

    private WaterLedger buildWaterLedger(Scope scope) {
        YearMonth currentMonth = YearMonth.from(scope.today());
        boolean canEdit = !scope.month().isAfter(currentMonth) && editable(scope.property());
        PropertyUtilityConfig cfg = scope.activeConfig();
        WaterCalculationMethod method = cfg == null ? null : cfg.getWaterCalculationMethod();
        BigDecimal configPrice = cfg == null ? null : cfg.getWaterUnitPrice();
        BigDecimal configMinCubic = (cfg == null || cfg.getWaterMinimumCubicMeters() == null)
                ? BigDecimal.ZERO
                : cfg.getWaterMinimumCubicMeters();
        boolean configured = method != null && configPrice != null;

        if (!configured) {
            Stats emptyStats = new Stats(scope.targets().size(), 0, 0, 0, 0, 0, BigDecimal.ZERO, "0", "0");
            return new WaterLedger(
                    scope.property().getPropertyId(),
                    scope.property().getName(),
                    scope.month().toString(),
                    currentMonth.toString(),
                    canEdit,
                    false,
                    null,
                    null,
                    null,
                    null,
                    emptyStats,
                    List.of()
            );
        }

        List<WaterRow> rows = new ArrayList<>();
        int unrecorded = 0, saved = 0, finalized = 0, needsAttention = 0, futureLease = 0;
        BigDecimal totalM3 = BigDecimal.ZERO;
        BigDecimal totalEstimated = BigDecimal.ZERO;
        BigDecimal totalFinalized = BigDecimal.ZERO;

        for (Target target : scope.targets()) {
            Room room = target.room();
            if (target.lease() == null) {
                needsAttention++;
                rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), null, null,
                        null, null, null, false, target.roomState(), target.issue(), "ISSUE",
                        method, null, "NONE", null, null, null, null, null, null,
                        null, null, null, 0, false, List.of(),
                        configPrice, null, null, null, null, null));
                continue;
            }
            String tenantName = primaryTenantName(target.lease());
            String contractCode = formatContractCode(scope.contractById().get(target.lease().contractId()));
            int activeOccupants = countActiveOccupants(target, target.limit());
            boolean midChange = hasMidPeriodOccupantChange(target);
            List<String> occNames = activeOccupantNames(target, target.limit());

            if ("FUTURE_LEASE".equals(target.roomState())) {
                futureLease++;
                rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), target.issue(), "FUTURE_LEASE",
                        method, null, "NONE", null, null, contractCode, null, null, null,
                        null, null, null, activeOccupants, midChange, occNames,
                        configPrice, null, null, null, null, null));
                continue;
            }
            if (!"ACTIVE".equals(target.roomState())) {
                needsAttention++;
                rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), target.issue(), "ISSUE",
                        method, null, "NONE", null, null, contractCode, null, null, null,
                        null, null, null, activeOccupants, midChange, occNames,
                        configPrice, null, null, null, null, null));
                continue;
            }

            RoomUtilityReading stored = findStored(scope, target);
            ReadingStatus storedStatus = stored == null ? ReadingStatus.UNRECORDED : stored.effectiveWaterStatus();
            RoomBill billed = target.tenancyId() == null ? null : scope.billsByTenancy().get(target.tenancyId());

            if (stored != null && storedStatus != ReadingStatus.UNRECORDED) {
                WaterCalculationMethod rowMethod = storedStatus == ReadingStatus.FINALIZED
                        ? WaterCalculationMethod.fromLegacyMode(stored.getWaterMode())
                        : method;
                BigDecimal rate = storedStatus == ReadingStatus.FINALIZED ? stored.getWaterRate() : configPrice;
                BigDecimal start = rowMethod == WaterCalculationMethod.METER_BASED ? stored.getWaterStart() : null;
                BigDecimal end = rowMethod == WaterCalculationMethod.METER_BASED ? stored.getWaterEnd() : null;
                BigDecimal cons = rowMethod == WaterCalculationMethod.METER_BASED ? stored.effectiveWaterConsumption() : null;
                Integer occCount = rowMethod == WaterCalculationMethod.PER_PERSON
                        ? (storedStatus == ReadingStatus.FINALIZED ? stored.getOccupantCount() : activeOccupants)
                        : null;
                BigDecimal amt;
                if (storedStatus == ReadingStatus.FINALIZED) {
                    amt = stored.getWaterAmount();
                } else if (rowMethod == WaterCalculationMethod.METER_BASED) {
                    BigDecimal billableCons = (cons != null && cons.compareTo(configMinCubic) < 0) ? configMinCubic : cons;
                    amt = (billableCons != null && rate != null) ? billableCons.multiply(rate).setScale(0, RoundingMode.HALF_UP) : null;
                } else if (rowMethod == WaterCalculationMethod.PER_PERSON) {
                    amt = BigDecimal.valueOf(occCount == null ? 0 : occCount).multiply(rate).setScale(0, RoundingMode.HALF_UP);
                } else {
                    amt = rate.setScale(0, RoundingMode.HALF_UP);
                }

                if (cons != null) totalM3 = totalM3.add(cons);
                if (storedStatus == ReadingStatus.FINALIZED) {
                    finalized++;
                    if (amt != null) totalFinalized = totalFinalized.add(amt);
                } else {
                    saved++;
                    if (amt != null) totalEstimated = totalEstimated.add(amt);
                }

                ResolvedPrevious prev = rowMethod == WaterCalculationMethod.METER_BASED
                        ? resolvePreviousReading(scope, target, stored, UtilityType.WATER)
                        : new ResolvedPrevious(null, "NONE", null, null, contractCode, null, null, null);
                rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, storedStatus.name(),
                        rowMethod, start, prev.source(), prev.sourceDetail(), prev.date(), prev.contractCode() != null ? prev.contractCode() : contractCode,
                        prev.gapWarning(), prev.vacancyConsumption(), prev.previousTenantFinalReading(),
                        end, cons, occCount, activeOccupants, midChange, occNames,
                        rate, amt == null ? null : amt.toPlainString(), stored.effectiveWaterReadOn(), stored.getRevision(),
                        stored.getWaterFinalizedAt(), billed == null ? null : billed.getId()));
            } else {
                if (method == WaterCalculationMethod.METER_BASED) {
                    ResolvedPrevious prev = resolvePreviousReading(scope, target, stored, UtilityType.WATER);
                    String status;
                    if (prev.reading() == null) {
                        status = "MISSING_INITIAL";
                        needsAttention++;
                    } else {
                        status = "UNRECORDED";
                        unrecorded++;
                    }
                    rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                            target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, status,
                            method, prev.reading(), prev.source(), prev.sourceDetail(), prev.date(), prev.contractCode() != null ? prev.contractCode() : contractCode,
                            prev.gapWarning(), prev.vacancyConsumption(), prev.previousTenantFinalReading(),
                            null, null, null, activeOccupants, midChange, occNames,
                            configPrice, null, target.limit(), stored == null ? null : stored.getRevision(), null,
                            billed == null ? null : billed.getId()));
                } else if (method == WaterCalculationMethod.PER_PERSON) {
                    unrecorded++;
                    BigDecimal est = BigDecimal.valueOf(activeOccupants).multiply(configPrice).setScale(0, RoundingMode.HALF_UP);
                    totalEstimated = totalEstimated.add(est);
                    rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                            target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, "UNRECORDED",
                            method, null, "NONE", null, null, contractCode, null, null, null,
                            null, null, activeOccupants, activeOccupants, midChange, occNames,
                            configPrice, est.toPlainString(), target.limit(), stored == null ? null : stored.getRevision(), null,
                            billed == null ? null : billed.getId()));
                } else {
                    unrecorded++;
                    BigDecimal est = configPrice.setScale(0, RoundingMode.HALF_UP);
                    totalEstimated = totalEstimated.add(est);
                    rows.add(new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                            target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, "UNRECORDED",
                            method, null, "NONE", null, null, contractCode, null, null, null,
                            null, null, null, activeOccupants, midChange, occNames,
                            configPrice, est.toPlainString(), target.limit(), stored == null ? null : stored.getRevision(), null,
                            billed == null ? null : billed.getId()));
                }
            }
        }

        Stats stats = new Stats(
                rows.size(), unrecorded, saved, finalized, needsAttention, futureLease,
                totalM3, totalEstimated.toPlainString(), totalFinalized.toPlainString()
        );
        return new WaterLedger(
                scope.property().getPropertyId(),
                scope.property().getName(),
                scope.month().toString(),
                currentMonth.toString(),
                canEdit,
                true,
                method,
                configPrice,
                method == WaterCalculationMethod.METER_BASED ? configMinCubic : null,
                YearMonth.from(cfg.getEffectiveFrom()).toString(),
                stats,
                rows
        );
    }

    private ResolvedPrevious resolvePreviousReading(Scope scope, Target target, RoomUtilityReading current, UtilityType utilityType) {
        if (utilityType == UtilityType.ELECTRICITY) {
            return resolvePreviousElectricity(scope, target, current);
        }
        return resolvePreviousWater(scope, target, current);
    }

    private ResolvedPrevious resolvePreviousElectricity(Scope scope, Target target, RoomUtilityReading current) {
        Integer roomId = target.room().getRoomId();
        LocalDate from = target.from();
        LocalDate limit = target.limit();
        LocalDate leaseStart = target.lease().startDate();
        Long tenancyId = target.tenancyId();
        RentalContract contract = target.lease().contractId() == null ? null : scope.contractById().get(target.lease().contractId());
        RoomTenancy savedTenancy = tenancyId == null ? null : scope.tenancyById().get(tenancyId);
        String contractCode = formatContractCode(contract);

        // 1. Latest finalized prior reading STRICTLY within this same tenancy & strictly before current month/period
        RoomUtilityReading priorSameTenancy = tenancyId == null ? null : scope.readings().stream()
                .filter(row -> row != current && row.getRoomId().equals(roomId))
                .filter(row -> tenancyId.equals(row.getTenancyId()))
                .filter(row -> row.effectiveElectricityStatus() == ReadingStatus.FINALIZED)
                .filter(row -> row.getBillingMonth().isBefore(scope.month().atDay(1))
                        && row.effectiveElectricityReadOn().isBefore(from))
                .max(Comparator.comparing(RoomUtilityReading::effectiveElectricityReadOn)
                        .thenComparing(RoomUtilityReading::getBillingMonth))
                .orElse(null);

        LocalDate priorDate = priorSameTenancy == null ? null : priorSameTenancy.effectiveElectricityReadOn();

        // 2. Check meter replacement / adjustment scoped to this tenancy (never from an older tenancy)
        RoomUtilityMeterBaseline latestReplacement = scope.baselinesByRoom().getOrDefault(roomId, List.of()).stream()
                .filter(b -> b.getKind() != RoomUtilityMeterBaseline.Kind.INITIAL)
                .filter(b -> b.getTenancyId() == null || Objects.equals(b.getTenancyId(), tenancyId))
                .filter(b -> !b.getEffectiveDate().isBefore(leaseStart) && !b.getEffectiveDate().isAfter(limit))
                .findFirst()
                .orElse(null);

        if (latestReplacement != null && (priorDate == null || !latestReplacement.getEffectiveDate().isBefore(priorDate))) {
            return new ResolvedPrevious(
                    latestReplacement.getNewMeterStartReading(),
                    "METER_REPLACEMENT",
                    latestReplacement.getReason() != null ? "Nguồn: " + latestReplacement.getReason() : "Nguồn: Thay đồng hồ điện",
                    latestReplacement.getEffectiveDate(),
                    contractCode,
                    null,
                    null,
                    null
            );
        }

        // 3. Subsequent periods of the SAME tenancy -> inherit latest finalized prior reading
        if (priorSameTenancy != null) {
            YearMonth priorMonth = YearMonth.from(priorSameTenancy.getBillingMonth());
            String gapWarning = null;
            if (priorMonth.plusMonths(1).isBefore(scope.month())) {
                YearMonth skippedStart = priorMonth.plusMonths(1);
                gapWarning = "Thiếu kỳ ghi từ Tháng " + String.format("%02d/%d", skippedStart.getMonthValue(), skippedStart.getYear())
                        + ". Chỉ số đầu đang lấy từ kỳ đã chốt gần nhất (Tháng "
                        + String.format("%02d/%d", priorMonth.getMonthValue(), priorMonth.getYear())
                        + ") — vui lòng kiểm tra khoảng thời gian sử dụng thực tế.";
            }
            return new ResolvedPrevious(
                    priorSameTenancy.getElectricityEnd(),
                    "PRIOR_FINALIZED",
                    "Nguồn: Chỉ số cuối đã chốt kỳ Tháng " + String.format("%02d/%d", priorMonth.getMonthValue(), priorMonth.getYear()),
                    priorDate,
                    contractCode,
                    gapWarning,
                    null,
                    null
            );
        }

        // 4. First period of THIS tenancy: check confirmed handover reading from contract or tenancy (never from draft)
        BigDecimal handoverReading = null;
        String handoverSource = null;
        String handoverDetail = null;
        if (contract != null && !"DRAFT".equalsIgnoreCase(contract.getStatus()) && contract.getInitialElectricityReading() != null) {
            handoverReading = contract.getInitialElectricityReading();
            handoverSource = "CONTRACT_HANDOVER";
            handoverDetail = "Nguồn: Chỉ số bàn giao từ hợp đồng " + contractCode;
        } else if (savedTenancy != null && savedTenancy.getInitialElectricityReading() != null) {
            handoverReading = savedTenancy.getInitialElectricityReading();
            handoverSource = contract != null ? "CONTRACT_HANDOVER" : "INITIAL_BASELINE";
            handoverDetail = contract != null
                    ? "Nguồn: Chỉ số bàn giao bổ sung cho hợp đồng " + contractCode
                    : "Nguồn: Chỉ số bàn giao hồ sơ đợt thuê";
        } else if (target.lease().initialElectricityReading() != null) {
            handoverReading = target.lease().initialElectricityReading();
            handoverSource = "CONTRACT_HANDOVER";
            handoverDetail = contractCode != null
                    ? "Nguồn: Chỉ số bàn giao từ hợp đồng " + contractCode
                    : "Nguồn: Chỉ số bàn giao hồ sơ đợt thuê";
        }

        if (handoverReading != null) {
            // Detect vacant-period consumption vs previous closed tenancy without charging it to the new tenant
            BigDecimal prevTenantFinal = findPreviousTenantFinalElectricity(scope, roomId, tenancyId, leaseStart);
            BigDecimal vacancyDelta = (prevTenantFinal != null && handoverReading.compareTo(prevTenantFinal) > 0)
                    ? handoverReading.subtract(prevTenantFinal)
                    : null;
            return new ResolvedPrevious(
                    handoverReading,
                    handoverSource,
                    handoverDetail,
                    leaseStart,
                    contractCode,
                    null,
                    vacancyDelta,
                    prevTenantFinal
            );
        }

        // 5. Fallback to tenancy-scoped INITIAL baseline (for legacy contracts supplemented via "Bổ sung chỉ số bàn giao")
        RoomUtilityMeterBaseline initialBaseline = scope.baselinesByRoom().getOrDefault(roomId, List.of()).stream()
                .filter(b -> b.getKind() == RoomUtilityMeterBaseline.Kind.INITIAL)
                .filter(b -> {
                    if (b.getTenancyId() != null) {
                        return Objects.equals(b.getTenancyId(), tenancyId);
                    }
                    // Legacy baseline without tenancyId: only valid if effective on/after this tenancy's start date
                    return !b.getEffectiveDate().isBefore(leaseStart) && !b.getEffectiveDate().isAfter(limit);
                })
                .findFirst()
                .orElse(null);

        if (initialBaseline != null) {
            BigDecimal prevTenantFinal = findPreviousTenantFinalElectricity(scope, roomId, tenancyId, leaseStart);
            BigDecimal vacancyDelta = (prevTenantFinal != null && initialBaseline.getNewMeterStartReading().compareTo(prevTenantFinal) > 0)
                    ? initialBaseline.getNewMeterStartReading().subtract(prevTenantFinal)
                    : null;
            return new ResolvedPrevious(
                    initialBaseline.getNewMeterStartReading(),
                    "INITIAL_BASELINE",
                    initialBaseline.getReason() != null ? "Nguồn: " + initialBaseline.getReason() : "Nguồn: Biên bản bổ sung chỉ số bàn giao",
                    initialBaseline.getEffectiveDate(),
                    contractCode,
                    null,
                    vacancyDelta,
                    prevTenantFinal
            );
        }

        // 6. Missing handover reading -> NEVER default to 0!
        return new ResolvedPrevious(null, "NONE", null, null, contractCode, null, null, null);
    }

    private BigDecimal findPreviousTenantFinalElectricity(Scope scope, Integer roomId, Long currentTenancyId, LocalDate currentLeaseStart) {
        RoomTenancy prevClosed = scope.savedTenanciesByRoom().getOrDefault(roomId, List.of()).stream()
                .filter(t -> !Objects.equals(t.getId(), currentTenancyId))
                .filter(t -> t.getClosedDate() != null && !t.getClosedDate().isAfter(currentLeaseStart))
                .max(Comparator.comparing(RoomTenancy::getClosedDate).thenComparing(RoomTenancy::getId))
                .orElse(null);
        if (prevClosed == null) return null;
        if (prevClosed.getFinalElectricityReading() != null) {
            return prevClosed.getFinalElectricityReading();
        }
        BigDecimal fromScope = scope.readings().stream()
                .filter(r -> prevClosed.getId().equals(r.getTenancyId()) && r.effectiveElectricityStatus() == ReadingStatus.FINALIZED)
                .max(Comparator.comparing(RoomUtilityReading::effectiveElectricityReadOn).thenComparing(RoomUtilityReading::getBillingMonth))
                .map(RoomUtilityReading::getElectricityEnd)
                .orElse(null);
        if (fromScope != null) return fromScope;
        return readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(
                        scope.property().getOwner().getUserId(), roomId).stream()
                .filter(r -> prevClosed.getId().equals(r.getTenancyId()) && r.effectiveElectricityStatus() == ReadingStatus.FINALIZED)
                .map(RoomUtilityReading::getElectricityEnd)
                .findFirst()
                .orElse(null);
    }

    private String formatContractCode(RentalContract contract) {
        if (contract == null) return null;
        if (contract.getContractNumber() != null && !contract.getContractNumber().isBlank()) {
            return contract.getContractNumber().trim();
        }
        return String.format("HD-%05d", contract.getId());
    }

    private ResolvedPrevious resolvePreviousWater(Scope scope, Target target, RoomUtilityReading current) {
        Integer roomId = target.room().getRoomId();
        LocalDate from = target.from();
        LocalDate limit = target.limit();
        LocalDate leaseStart = target.lease().startDate();
        Long tenancyId = target.tenancyId();
        RentalContract contract = target.lease().contractId() == null ? null : scope.contractById().get(target.lease().contractId());
        RoomTenancy savedTenancy = tenancyId == null ? null : scope.tenancyById().get(tenancyId);
        String contractCode = formatContractCode(contract);

        // 1. Latest finalized prior meter reading STRICTLY within this same tenancy & strictly before current period
        RoomUtilityReading priorSameTenancy = tenancyId == null ? null : scope.readings().stream()
                .filter(row -> row != current && row.getRoomId().equals(roomId))
                .filter(row -> tenancyId.equals(row.getTenancyId()))
                .filter(row -> row.effectiveWaterStatus() == ReadingStatus.FINALIZED && row.getWaterMode() == WaterMode.METER && row.getWaterEnd() != null)
                .filter(row -> row.getBillingMonth().isBefore(scope.month().atDay(1))
                        && row.effectiveWaterReadOn().isBefore(from))
                .max(Comparator.comparing(RoomUtilityReading::effectiveWaterReadOn)
                        .thenComparing(RoomUtilityReading::getBillingMonth))
                .orElse(null);

        LocalDate priorDate = priorSameTenancy == null ? null : priorSameTenancy.effectiveWaterReadOn();

        // 2. Check water meter replacement / adjustment scoped to this tenancy
        RoomUtilityMeterBaseline latestReplacement = scope.baselinesByRoom().getOrDefault(roomId, List.of()).stream()
                .filter(b -> b.getKind() != RoomUtilityMeterBaseline.Kind.INITIAL)
                .filter(b -> b.getTenancyId() == null || Objects.equals(b.getTenancyId(), tenancyId))
                .filter(b -> !b.getEffectiveDate().isBefore(leaseStart) && !b.getEffectiveDate().isAfter(limit))
                .findFirst()
                .orElse(null);

        if (latestReplacement != null && (priorDate == null || !latestReplacement.getEffectiveDate().isBefore(priorDate))) {
            return new ResolvedPrevious(
                    latestReplacement.getNewMeterStartReading(),
                    "METER_REPLACEMENT",
                    latestReplacement.getReason() != null ? "Nguồn: " + latestReplacement.getReason() : "Nguồn: Thay đồng hồ nước",
                    latestReplacement.getEffectiveDate(),
                    contractCode,
                    null,
                    null,
                    null
            );
        }

        // 3. Subsequent periods of the SAME tenancy -> inherit latest finalized prior water reading
        if (priorSameTenancy != null) {
            YearMonth priorMonth = YearMonth.from(priorSameTenancy.getBillingMonth());
            String gapWarning = null;
            if (priorMonth.plusMonths(1).isBefore(scope.month())) {
                YearMonth skippedStart = priorMonth.plusMonths(1);
                gapWarning = "Thiếu kỳ ghi nước từ Tháng " + String.format("%02d/%d", skippedStart.getMonthValue(), skippedStart.getYear())
                        + ". Chỉ số đầu đang lấy từ kỳ đã chốt gần nhất (Tháng "
                        + String.format("%02d/%d", priorMonth.getMonthValue(), priorMonth.getYear())
                        + ") — vui lòng kiểm tra lượng nước tiêu thụ thực tế.";
            }
            return new ResolvedPrevious(
                    priorSameTenancy.getWaterEnd(),
                    "PRIOR_FINALIZED",
                    "Nguồn: Chỉ số nước đã chốt kỳ Tháng " + String.format("%02d/%d", priorMonth.getMonthValue(), priorMonth.getYear()),
                    priorDate,
                    contractCode,
                    gapWarning,
                    null,
                    null
            );
        }

        // 4. First period of THIS tenancy: check confirmed water handover reading from contract or tenancy
        BigDecimal handoverReading = null;
        String handoverSource = null;
        String handoverDetail = null;
        if (contract != null && !"DRAFT".equalsIgnoreCase(contract.getStatus()) && contract.getInitialWaterReading() != null) {
            handoverReading = contract.getInitialWaterReading();
            handoverSource = "CONTRACT_HANDOVER";
            handoverDetail = "Nguồn: Chỉ số nước bàn giao từ hợp đồng " + contractCode;
        } else if (savedTenancy != null && savedTenancy.getInitialWaterReading() != null) {
            handoverReading = savedTenancy.getInitialWaterReading();
            handoverSource = contract != null ? "CONTRACT_HANDOVER" : "INITIAL_BASELINE";
            handoverDetail = contract != null
                    ? "Nguồn: Chỉ số nước bàn giao bổ sung cho hợp đồng " + contractCode
                    : "Nguồn: Chỉ số nước bàn giao hồ sơ đợt thuê";
        } else if (target.lease().initialWaterReading() != null) {
            handoverReading = target.lease().initialWaterReading();
            handoverSource = "CONTRACT_HANDOVER";
            handoverDetail = contractCode != null
                    ? "Nguồn: Chỉ số nước bàn giao từ hợp đồng " + contractCode
                    : "Nguồn: Chỉ số nước bàn giao hồ sơ đợt thuê";
        }

        if (handoverReading != null) {
            BigDecimal prevTenantFinal = findPreviousTenantFinalWater(scope, roomId, tenancyId, leaseStart);
            BigDecimal vacancyDelta = (prevTenantFinal != null && handoverReading.compareTo(prevTenantFinal) > 0)
                    ? handoverReading.subtract(prevTenantFinal)
                    : null;
            return new ResolvedPrevious(
                    handoverReading,
                    handoverSource,
                    handoverDetail,
                    leaseStart,
                    contractCode,
                    null,
                    vacancyDelta,
                    prevTenantFinal
            );
        }

        // 5. Fallback to tenancy-scoped INITIAL baseline for water
        RoomUtilityMeterBaseline initialBaseline = scope.baselinesByRoom().getOrDefault(roomId, List.of()).stream()
                .filter(b -> b.getKind() == RoomUtilityMeterBaseline.Kind.INITIAL)
                .filter(b -> {
                    if (b.getTenancyId() != null) {
                        return Objects.equals(b.getTenancyId(), tenancyId);
                    }
                    return !b.getEffectiveDate().isBefore(leaseStart) && !b.getEffectiveDate().isAfter(limit);
                })
                .findFirst()
                .orElse(null);

        if (initialBaseline != null) {
            BigDecimal prevTenantFinal = findPreviousTenantFinalWater(scope, roomId, tenancyId, leaseStart);
            BigDecimal vacancyDelta = (prevTenantFinal != null && initialBaseline.getNewMeterStartReading().compareTo(prevTenantFinal) > 0)
                    ? initialBaseline.getNewMeterStartReading().subtract(prevTenantFinal)
                    : null;
            return new ResolvedPrevious(
                    initialBaseline.getNewMeterStartReading(),
                    "INITIAL_BASELINE",
                    initialBaseline.getReason() != null ? "Nguồn: " + initialBaseline.getReason() : "Nguồn: Biên bản bổ sung chỉ số nước bàn giao",
                    initialBaseline.getEffectiveDate(),
                    contractCode,
                    null,
                    vacancyDelta,
                    prevTenantFinal
            );
        }

        return new ResolvedPrevious(null, "NONE", null, null, contractCode, null, null, null);
    }

    private BigDecimal findPreviousTenantFinalWater(Scope scope, Integer roomId, Long currentTenancyId, LocalDate currentLeaseStart) {
        RoomTenancy prevClosed = scope.savedTenanciesByRoom().getOrDefault(roomId, List.of()).stream()
                .filter(t -> !Objects.equals(t.getId(), currentTenancyId))
                .filter(t -> t.getClosedDate() != null && !t.getClosedDate().isAfter(currentLeaseStart))
                .max(Comparator.comparing(RoomTenancy::getClosedDate).thenComparing(RoomTenancy::getId))
                .orElse(null);
        if (prevClosed == null) return null;
        if (prevClosed.getFinalWaterReading() != null) {
            return prevClosed.getFinalWaterReading();
        }
        BigDecimal fromScope = scope.readings().stream()
                .filter(r -> prevClosed.getId().equals(r.getTenancyId())
                        && r.effectiveWaterStatus() == ReadingStatus.FINALIZED
                        && r.getWaterMode() == WaterMode.METER
                        && r.getWaterEnd() != null)
                .max(Comparator.comparing(RoomUtilityReading::effectiveWaterReadOn).thenComparing(RoomUtilityReading::getBillingMonth))
                .map(RoomUtilityReading::getWaterEnd)
                .orElse(null);
        if (fromScope != null) return fromScope;
        return readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(
                        scope.property().getOwner().getUserId(), roomId).stream()
                .filter(r -> prevClosed.getId().equals(r.getTenancyId())
                        && r.effectiveWaterStatus() == ReadingStatus.FINALIZED
                        && r.getWaterMode() == WaterMode.METER
                        && r.getWaterEnd() != null)
                .map(RoomUtilityReading::getWaterEnd)
                .findFirst()
                .orElse(null);
    }

    private RoomUtilityReading materializeReading(Scope scope, Target target, Integer ownerId, YearMonth month, LocalDate readOn) {
        Long tenancyId = target.tenancyId();
        if (tenancyId == null) {
            RentalContract contract = scope.contractById().get(target.lease().contractId());
            tenancyId = tenancyService.importContract(target.room(), contract).getId();
            if (target.lease().closedDate() != null) {
                scope.closedDates().put(tenancyId, target.lease().closedDate());
            }
        }
        RoomUtilityReading row = new RoomUtilityReading();
        row.setTenancyId(tenancyId);
        row.setRoomId(target.room().getRoomId());
        row.setOwnerId(ownerId);
        row.setBillingMonth(month.atDay(1));
        row.setPeriodStart(target.from());
        row.setReadOn(readOn);
        // Safe non-null placeholders for DB columns while independent status stays UNRECORDED
        row.setElectricityStart(BigDecimal.ZERO);
        row.setElectricityEnd(BigDecimal.ZERO);
        row.setElectricityRate(BigDecimal.ZERO);
        row.setElectricityAmount(BigDecimal.ZERO);
        row.setElectricityStatus(ReadingStatus.UNRECORDED);
        row.setWaterMode(WaterMode.METER);
        row.setWaterRate(BigDecimal.ZERO);
        row.setWaterAmount(BigDecimal.ZERO);
        row.setWaterStatus(ReadingStatus.UNRECORDED);
        scope.readings().add(row);
        return row;
    }

    private RoomUtilityReading findStored(Scope scope, Target target) {
        return target.tenancyId() == null ? null : scope.readings().stream()
                .filter(row -> row.getTenancyId().equals(target.tenancyId()) && row.getBillingMonth().equals(scope.month().atDay(1)))
                .findFirst().orElse(null);
    }

    private int countActiveOccupants(Target target, LocalDate until) {
        return (int) target.lease().occupants().stream()
                .filter(p -> !p.joinedOn().isAfter(until) && (p.leftOn() == null || !p.leftOn().isBefore(target.from())))
                .count();
    }

    private List<String> activeOccupantNames(Target target, LocalDate until) {
        return target.lease().occupants().stream()
                .filter(p -> !p.joinedOn().isAfter(until) && (p.leftOn() == null || !p.leftOn().isBefore(target.from())))
                .map(RoomTenancyService.Occupant::name)
                .toList();
    }

    private boolean hasMidPeriodOccupantChange(Target target) {
        return target.lease().occupants().stream().anyMatch(p ->
                (p.joinedOn().isAfter(target.from()) && !p.joinedOn().isAfter(target.until()))
                        || (p.leftOn() != null && !p.leftOn().isBefore(target.from()) && p.leftOn().isBefore(target.until()))
        );
    }

    private String primaryTenantName(RoomTenancyService.Tenancy lease) {
        return lease.occupants().stream()
                .filter(RoomTenancyService.Occupant::primaryTenant)
                .map(RoomTenancyService.Occupant::name)
                .findFirst().orElse(null);
    }

    private boolean overlaps(RoomTenancyService.Tenancy lease, RoomTenancyService.Tenancy other, LocalDate from, LocalDate until) {
        LocalDate start = later(from, other.startDate());
        LocalDate end = other.closedDate() == null ? until : earlier(until, other.closedDate());
        if (!start.equals(end)) return start.isBefore(end);
        return !Objects.equals(lease.closedDate(), other.startDate()) && !Objects.equals(other.closedDate(), lease.startDate());
    }

    private boolean editable(Property property) {
        return "ACTIVE".equals(property.getStatus()) &&
                (property.getRegistration() == null || property.getRegistration().getStatus() == RegistrationStatus.APPROVED);
    }

    private YearMonth parseMonth(String value) {
        try {
            YearMonth ym = YearMonth.parse(value);
            if (ym.getYear() >= 1900 && ym.getYear() <= 9998) return ym;
        } catch (DateTimeParseException ignored) {}
        throw new BadRequestException("Chọn tháng ghi hợp lệ (YYYY-MM).");
    }

    private LocalDate earlier(LocalDate first, LocalDate second) { return first.isBefore(second) ? first : second; }
    private LocalDate later(LocalDate first, LocalDate second) { return first.isAfter(second) ? first : second; }
    private BadRequestException invalid(String room, String reason) { return new BadRequestException("Phòng " + room + " · " + reason); }
}
