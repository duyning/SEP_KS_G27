/*
 * Module Điện, nước và phí dịch vụ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho điện nước · dịch vụ.
 * Phụ thuộc nội bộ gồm «RentalContractRequest.java», «UtilityModuleRequest.java», «PropertyUtilityConfig.java», «RoomUtilityMeterBaseline.java», «RoomUtilityReading.java», «Service.java», «RegistrationStatus.java».
 * Được tham chiếu từ «UtilityModuleController.java», «HostRoomsService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityModuleService», «readingChanged», «Stats», «ElectricityRow», «ElectricityLedger», «WaterRow», «WaterLedger».
 * UtilityModuleService.java · F01868 · docs/modules/M01.md. Bảng liên quan gồm users, properties, rooms, room_tenancies.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RoomStatusRequest;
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

/* Cung cấp «UtilityModuleService» trong phạm vi điện nước · dịch vụ. */
@Service
@RequiredArgsConstructor
public class UtilityModuleService {
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    /*
     * Thao tác chính đi qua «realtime.record», «row.getId», «java.util.List.of», «row.getOwnerId».
     * Đầu vào gồm «row» (RoomUtilityReading).
     * Điểm gọi trong mã gồm «UtilityModuleService.finalizeCheckoutElectricityIfPossible», «UtilityModuleService.finalizeCheckoutWaterIfPossible».
     */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Stats». */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện. */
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
            Long billedInBillId,
            String pricingSource
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nước. */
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
            Long billedInBillId,
            BigDecimal minimumCubicMeters,
            String pricingSource
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nước. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chỉ số. */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BaselineLogItem». */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện nước. */
    public record UtilityHistory(
            Integer propertyId,
            String propertyName,
            UtilityType utilityType,
            List<HistoryReadingItem> readings,
            List<BaselineLogItem> meterLogs
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Target». */
    private record Target(
            Room room,
            RoomTenancyService.Tenancy lease,
            Long tenancyId,
            LocalDate from,
            LocalDate until,
            LocalDate limit,
            boolean handover,
            String roomState,
            String issue,
            CalendarCharges.Term term
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Scope». */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện. */
    record ElectricityTerms(BigDecimal unitPrice, String source) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý nước. */
    record WaterTerms(WaterCalculationMethod method, BigDecimal unitPrice, BigDecimal minimum, String source) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ResolvedPrevious». */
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «loadScope», «parseMonth», «buildElectricityLedger».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «monthParam» (String).
     * Trả về «ElectricityLedger».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «UtilityModuleController.electricityLedger».
     */
    @Transactional(readOnly = true)
    public ElectricityLedger electricityLedger(Integer propertyId, String monthParam) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Scope scope = loadScope(propertyId, parseMonth(monthParam), ownerId, UtilityType.ELECTRICITY);
        return buildElectricityLedger(scope);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «parseMonth», «request.month», «month.isAfter», «YearMonth.from».
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.ElectricitySave).
     * Trả về «ElectricityLedger».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(month.isAfter(YearMonth.from(RoomTenancyService.today()))) → dừng bằng ngoại lệ», «(!editable(scope.property())) → dừng bằng ngoại lệ», «(!seen.add(entry.tenancyKey())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «UtilityModuleController.saveElectricity».
     * H09120 · users.
     */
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
            /* Ràng buộc về phiên bản dữ liệu. Nếu nhánh này chạy, ngoại lệ ngăn bước row.setPeriodStart phía dưới. */
            if (!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) {
                throw new AppException("Phòng " + roomNo + " vừa được cập nhật. Vui lòng tải lại danh sách.", HttpStatus.CONFLICT);
            }

            LocalDate readOn = entry.readOn() != null ? entry.readOn() : target.limit();
            if (readOn.isBefore(target.from()) || readOn.isAfter(target.limit())) {
                throw invalid(roomNo, "Ngày ghi chỉ số điện phải nằm trong kỳ thuê.");
            }

            ElectricityTerms terms = electricityTerms(scope, target);
            if (terms == null) throw invalid(roomNo, "Hợp đồng chưa có đơn giá điện hợp lệ.");
            BigDecimal unitPrice = terms.unitPrice();
            ResolvedPrevious prev = resolvePreviousReading(scope, target, row, UtilityType.ELECTRICITY);
            if (prev.reading() == null) {
                throw invalid(roomNo, "Thiếu chỉ số điện ban đầu. Hãy thiết lập chỉ số ban đầu trước khi ghi.");
            }
            if (prev.date() != null && readOn.isBefore(prev.date())) {
                throw invalid(roomNo, "Ngày ghi điện không được trước ngày ghi chỉ số đầu kỳ.");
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «loadScope», «parseMonth», «buildWaterLedger».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «monthParam» (String).
     * Trả về «WaterLedger».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «UtilityModuleController.waterLedger».
     */
    @Transactional(readOnly = true)
    public WaterLedger waterLedger(Integer propertyId, String monthParam) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Scope scope = loadScope(propertyId, parseMonth(monthParam), ownerId, UtilityType.WATER);
        return buildWaterLedger(scope);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «parseMonth», «request.month», «month.isAfter», «YearMonth.from».
     * Đầu vào gồm «request» · yêu cầu (UtilityModuleRequest.WaterSave).
     * Trả về «WaterLedger».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(month.isAfter(YearMonth.from(RoomTenancyService.today()))) → dừng bằng ngoại lệ», «(!editable(scope.property())) → dừng bằng ngoại lệ», «(!seen.add(entry.tenancyKey())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «UtilityModuleController.saveWater».
     * H09122 · users.
     */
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
            /* Ràng buộc về phiên bản dữ liệu. Nếu nhánh này chạy, ngoại lệ ngăn bước unitPrice.setScale phía dưới. */
            if (!Objects.equals(row == null ? null : row.getRevision(), entry.revision())) {
                throw new AppException("Phòng " + roomNo + " vừa được cập nhật. Vui lòng tải lại danh sách.", HttpStatus.CONFLICT);
            }

            LocalDate readOn = entry.readOn() != null ? entry.readOn() : target.limit();
            if (readOn.isBefore(target.from()) || readOn.isAfter(target.limit())) {
                throw invalid(roomNo, "Ngày ghi nước phải nằm trong kỳ thuê.");
            }

            WaterTerms terms = waterTerms(scope, target);
            if (terms == null) throw invalid(roomNo, "Hợp đồng chưa có cách tính hoặc đơn giá nước hợp lệ.");
            WaterCalculationMethod method = terms.method();
            BigDecimal unitPrice = terms.unitPrice();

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
                if (prev.date() != null && readOn.isBefore(prev.date())) {
                    throw invalid(roomNo, "Ngày ghi nước không được trước ngày ghi chỉ số đầu kỳ.");
                }
                if (entry.currentReading().compareTo(prev.reading()) < 0) {
                    throw invalid(roomNo, "Chỉ số nước mới (" + entry.currentReading().stripTrailingZeros().toPlainString()
                            + ") không được nhỏ hơn chỉ số cũ (" + prev.reading().stripTrailingZeros().toPlainString() + ").");
                }
                waterStart = prev.reading();
                waterEnd = entry.currentReading();
                waterConsumption = waterEnd.subtract(waterStart);
                amount = waterConsumption.max(terms.minimum()).multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);
            } else if (method == WaterCalculationMethod.PER_PERSON) {
                occupantSnapshot = countActiveOccupants(target, readOn);
                amount = target.term().fixedWater(scope.month(), unitPrice, occupantSnapshot);
            } else {
                amount = target.term().fixedWater(scope.month(), unitPrice, 1);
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

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «properties.findById», «request.propertyId», «p.getOwner», «editable».
     * Đầu vào gồm «utilityType» (UtilityType), «request» · yêu cầu (UtilityModuleRequest.MeterBaselineSave).
     * Trả về «BaselineLogItem».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!editable(property)) → dừng bằng ngoại lệ», «(request.kind() != RoomUtilityMeterBaseline.Kind.INITIAL && (request.reason() == null || request.reason().isBlank())) → dừng bằng ngoại lệ», «(hasFinalized) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «UtilityModuleController.recordElectricityBaseline», «UtilityModuleController.recordWaterBaseline».
     * H09123 · properties, rooms, room_tenancies.
     */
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

    public record CheckoutReadings(Integer roomId, BigDecimal previousElectricityReading,
                                   boolean waterMetered, BigDecimal previousWaterReading) {}

    List<CheckoutReadings> checkoutReadings(Integer propertyId, Integer ownerId, LocalDate date) {
        if (date.isAfter(RoomTenancyService.today())) throw new BadRequestException("Ngày trả phòng không được sau hôm nay.");
        Scope scope = loadScope(propertyId, YearMonth.from(date), ownerId, null, date);
        return scope.targets().stream()
                .filter(t -> t.lease() != null && t.lease().closedDate() == null && !t.from().isAfter(date))
                .map(t -> checkoutReadings(scope, t)).toList();
    }

    private CheckoutReadings checkoutReadings(Scope scope, Target target) {
        var details = contractDetails(scope, target);
        var unit = details == null ? null : WaterCalculationMethod.fromContractUnit(details.waterUnit());
        if (unit == null && (details == null || details.waterUnit() == null || details.waterUnit().isBlank())) {
            unit = scope.activeConfig() == null ? null : scope.activeConfig().getWaterCalculationMethod();
            if (unit == null) unit = target.room().getRoomType().getWaterCalculationMethod();
        }
        boolean metered = unit == WaterCalculationMethod.METER_BASED;
        return new CheckoutReadings(target.room().getRoomId(), checkoutStart(scope, target, UtilityType.ELECTRICITY),
                metered, metered ? checkoutStart(scope, target, UtilityType.WATER) : null);
    }

    private BigDecimal checkoutStart(Scope scope, Target target, UtilityType type) {
        boolean power = type == UtilityType.ELECTRICITY;
        var current = findStored(scope, target);
        if (current != null && (power ? current.effectiveElectricityStatus() == ReadingStatus.FINALIZED
                : current.effectiveWaterStatus() == ReadingStatus.FINALIZED && current.getWaterMode() == WaterMode.METER)) {
            return power ? current.getElectricityStart() : current.getWaterStart();
        }
        // A fresh handover or replacement takes precedence over a different meter's end reading.
        var resolved = resolvePreviousReading(scope, target, current, type);
        if (resolved.date() != null && !resolved.date().isBefore(scope.month().atDay(1))
                && !resolved.date().isAfter(target.limit())) return resolved.reading();
        var previousMonth = scope.month().minusMonths(1).atDay(1);
        if (target.tenancyId() != null) {
            for (var row : scope.readings()) {
                if (!target.tenancyId().equals(row.getTenancyId()) || !previousMonth.equals(row.getBillingMonth())) continue;
                if (power && row.effectiveElectricityStatus() != ReadingStatus.UNRECORDED) return row.getElectricityEnd();
                if (!power && row.effectiveWaterStatus() != ReadingStatus.UNRECORDED && row.getWaterMode() == WaterMode.METER)
                    return row.getWaterEnd();
            }
        }
        // An explicitly dated baseline from last month is valid. Older readings must not span a missing month.
        return resolved.date() != null && !resolved.date().isBefore(previousMonth)
                && !resolved.date().isAfter(target.limit()) ? resolved.reading() : null;
    }

    private BigDecimal confirmedStart(String utility, BigDecimal known, BigDecimal supplied, BigDecimal end) {
        if (end == null) throw new BadRequestException("Hãy nhập chỉ số " + utility + " khi trả phòng.");
        if (known != null && supplied != null && known.compareTo(supplied) != 0)
            throw new BadRequestException("Chỉ số " + utility + " đã thay đổi. Hãy mở lại màn hình trả phòng để kiểm tra.");
        var start = known != null ? known : supplied;
        if (start == null || start.signum() < 0)
            throw new BadRequestException("Hãy nhập chỉ số " + utility + " tháng trước.");
        if (end.compareTo(start) < 0)
            throw new BadRequestException("Chỉ số " + utility + " khi trả phòng không được nhỏ hơn chỉ số đầu kỳ.");
        return start;
    }

    void finalizeCheckouts(Integer propertyId, Integer ownerId, LocalDate date, List<RoomTenancy> leases,
                           Map<Integer, RoomStatusRequest.Handover> handovers) {
        var pending = leases.stream().collect(Collectors.toMap(RoomTenancy::getId, Function.identity()));
        var scope = loadScope(propertyId, YearMonth.from(date), ownerId, null, date);
        var billedWater = bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(
                        ownerId, propertyId, date.withDayOfMonth(1)).stream()
                .filter(b -> b.getIssuedAt() != null && !b.isCancelled() && b.effectiveIncludesWater())
                .map(RoomBill::getTenancyId).collect(Collectors.toSet());
        for (var target : scope.targets()) {
            var lease = pending.remove(target.tenancyId());
            if (lease == null) continue;
            var values = handovers.get(lease.getRoomId());
            try {
                var known = checkoutReadings(scope, target);
                var electricity = confirmedStart("điện", known.previousElectricityReading(),
                        values.previousElectricityReading(), lease.getFinalElectricityReading());
                finalizeElectricity(scope, target, date, lease.getFinalElectricityReading(), electricity);
                if (known.waterMetered()) {
                    var water = confirmedStart("nước", known.previousWaterReading(),
                            values.previousWaterReading(), lease.getFinalWaterReading());
                    finalizeWater(scope, target, date, lease.getFinalWaterReading(), water);
                } else {
                    lease.setFinalWaterReading(null);
                    // An early checkout shortens even a previously recorded flat fee. Keep issued amounts intact.
                    var row = findStored(scope, target);
                    if (!billedWater.contains(lease.getId()) && row != null) {
                        if (row.effectiveWaterStatus() == ReadingStatus.UNRECORDED) {
                            var terms = waterTerms(scope, target);
                            if (terms == null || terms.method() == WaterCalculationMethod.METER_BASED) continue;
                            row.setWaterMode(terms.method().toLegacyMode());
                            row.setWaterRate(terms.unitPrice());
                            row.setOccupantCount(terms.method() == WaterCalculationMethod.PER_PERSON
                                    ? countActiveOccupants(target, date) : null);
                        }
                        if (row.getWaterMode() == WaterMode.METER) continue;
                        int units = row.getWaterMode() == WaterMode.PER_PERSON
                                ? Objects.requireNonNullElse(row.getOccupantCount(), 0) : 1;
                        row.setWaterAmount(target.term().fixedWater(scope.month(), row.getWaterRate(), units));
                        row.setWaterReadOn(date);
                        row.setWaterStatus(ReadingStatus.FINALIZED);
                        row.setWaterFinalizedAt(Instant.now());
                        readings.saveAndFlush(row);
                        readingChanged(row);
                    }
                }
            } catch (BadRequestException error) {
                throw new BadRequestException("Phòng " + target.room().getRoomNumber() + " · " + error.getMessage());
            }
        }
        if (!pending.isEmpty()) throw new BadRequestException("Không tìm thấy đợt thuê tại ngày trả phòng. Hãy kiểm tra lại ngày.");
    }

    private void finalizeElectricity(Scope scope, Target target, LocalDate checkoutDate, BigDecimal finalReading, BigDecimal startReading) {
        RoomUtilityReading row = findStored(scope, target);
        if (row != null && row.effectiveElectricityStatus() != ReadingStatus.UNRECORDED
                && row.getElectricityEnd() != null && finalReading.compareTo(row.getElectricityEnd()) < 0) {
            throw new BadRequestException("Chỉ số điện bàn giao thấp hơn chỉ số đã ghi trong kỳ.");
        }
        if (row != null && row.effectiveElectricityStatus() == ReadingStatus.FINALIZED) {
            return;
        }
        ElectricityTerms terms = electricityTerms(scope, target);
        BigDecimal unitPrice = terms == null ? BigDecimal.ZERO : terms.unitPrice();
        if (row == null) {
            row = materializeReading(scope, target, target.room().getProperty().getOwner().getUserId(), scope.month(), checkoutDate);
        }
        BigDecimal consumption = finalReading.subtract(startReading);
        BigDecimal amount = consumption.multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);
        row.setPeriodStart(target.from());
        row.setReadOn(checkoutDate);
        row.setElectricityReadOn(checkoutDate);
        row.setElectricityStart(startReading);
        row.setElectricityEnd(finalReading);
        row.setElectricityRate(unitPrice);
        row.setElectricityConsumption(consumption);
        row.setElectricityAmount(amount);
        row.setElectricityStatus(terms == null ? ReadingStatus.SAVED : ReadingStatus.FINALIZED);
        row.setElectricityFinalizedAt(terms == null ? null : Instant.now());
        readings.saveAndFlush(row);
        readingChanged(row);
    }

    private void finalizeWater(Scope scope, Target target, LocalDate checkoutDate, BigDecimal finalReading, BigDecimal startReading) {
        WaterTerms terms = waterTerms(scope, target);
        RoomUtilityReading row = findStored(scope, target);
        if (row != null && row.effectiveWaterStatus() != ReadingStatus.UNRECORDED
                && row.getWaterEnd() != null && finalReading.compareTo(row.getWaterEnd()) < 0) {
            throw new BadRequestException("Chỉ số nước bàn giao thấp hơn chỉ số đã ghi trong kỳ.");
        }
        if (row != null && row.effectiveWaterStatus() == ReadingStatus.FINALIZED) {
            return;
        }
        BigDecimal unitPrice = terms == null ? BigDecimal.ZERO : terms.unitPrice();
        if (row == null) {
            row = materializeReading(scope, target, target.room().getProperty().getOwner().getUserId(), scope.month(), checkoutDate);
        }
        BigDecimal consumption = finalReading.subtract(startReading);
        BigDecimal amount = consumption.max(terms == null ? BigDecimal.ZERO : terms.minimum()).multiply(unitPrice).setScale(0, RoundingMode.HALF_UP);

        row.setPeriodStart(target.from());
        if (row.effectiveElectricityStatus() == ReadingStatus.UNRECORDED) {
            row.setReadOn(checkoutDate);
        }
        row.setWaterReadOn(checkoutDate);
        row.setWaterMode(WaterMode.METER);
        row.setWaterStart(startReading);
        row.setWaterEnd(finalReading);
        row.setWaterConsumption(consumption);
        row.setWaterRate(unitPrice);
        row.setWaterAmount(amount);
        row.setWaterStatus(terms == null ? ReadingStatus.SAVED : ReadingStatus.FINALIZED);
        row.setWaterFinalizedAt(terms == null ? null : Instant.now());
        readings.saveAndFlush(row);
        readingChanged(row);
    }

    // ===================== HISTORY =====================

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «properties.findById», «p.getOwner», «rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc», «roomList.stream».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «roomId» · phòng cần xử lý (Integer), «utilityType» (UtilityType).
     * Trả về «UtilityHistory».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(roomId != null && !roomNames.containsKey(roomId)) → dừng bằng ngoại lệ», «(st == ReadingStatus.UNRECORDED) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «UtilityModuleController.electricityHistory», «UtilityModuleController.waterHistory».
     * H09126 · properties, rooms, room_utility_meter_baselines.
     */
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

    /*
     * Thao tác chính đi qua «properties.findById», «p.getOwner», «RoomTenancyService.today», «rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc», «configService.resolveForMonth».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «month» · kỳ tháng (YearMonth), «ownerId» · chủ sở hữu (Integer), «utilityType» (UtilityType).
     * Trả về «Scope».
     * Điểm dừng trong thân hàm gồm «(inventory.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.electricityLedger», «UtilityModuleService.saveElectricity», «UtilityModuleService.waterLedger».
     * H09127 · properties, rooms, room_tenancies.
     */
    private Scope loadScope(Integer propertyId, YearMonth month, Integer ownerId, UtilityType utilityType) {
        return loadScope(propertyId, month, ownerId, utilityType, RoomTenancyService.today());
    }

    // A checkout shares one inventory and both meter histories, limited to the actual checkout date.
    private Scope loadScope(Integer propertyId, YearMonth month, Integer ownerId, UtilityType utilityType, LocalDate today) {
        Property property = properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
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
        var finalizedWater = CalendarCharges.finalizedWater(stored);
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
            targets.addAll(buildTargets(room, leases, month, today, finalizedWater));
        }

        List<Long> tenancyIds = targets.stream().map(Target::tenancyId).filter(Objects::nonNull).distinct().toList();
        if (!tenancyIds.isEmpty()) {
            List<RoomUtilityReading> outside = readings.findOutsideWindow(tenancyIds, first, last);
            Set<Long> existingIds = stored.stream().map(RoomUtilityReading::getId).collect(Collectors.toSet());
            for (RoomUtilityReading r : outside) {
                if (existingIds.add(r.getId())) stored.add(r);
            }
        }

        Map<Integer, List<RoomUtilityMeterBaseline>> baselinesByRoom = (utilityType == null
                ? baselines.findByOwnerIdAndRoomIdInOrderByEffectiveDateDescIdDesc(ownerId, ids)
                : baselines.findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc(ownerId, ids, utilityType))
                .stream()
                .collect(Collectors.groupingBy(RoomUtilityMeterBaseline::getRoomId));

        Map<Long, RoomBill> billsByTenancy = new HashMap<>();
        if (utilityType != null) for (RoomBill b : bills.findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc(ownerId, propertyId, month.atDay(1))) {
            boolean usesThisUtility = utilityType == UtilityType.ELECTRICITY
                    ? b.effectiveIncludesElectricity()
                    : b.effectiveIncludesWater();
            if (usesThisUtility && b.getIssuedAt() != null) {
                billsByTenancy.putIfAbsent(b.getTenancyId(), b);
            }
        }

        return new Scope(property, month, today, targets, contractById, tenancyById, savedByRoom, closedDates, stored, baselinesByRoom, billsByTenancy, activeConfig);
    }

    private List<Target> buildTargets(Room room, List<RoomTenancyService.Tenancy> leases, YearMonth month, LocalDate today,
                                 java.util.Set<CalendarCharges.WaterPeriod> finalizedWater) {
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
            result.add(new Target(room, lease, tenancyId, from, until, limit, closed != null && closed.equals(until), roomState, issue, CalendarCharges.term(lease, leases, tenancyId, finalizedWater)));
        }

        if ("OCCUPIED".equals(room.getStatus())
                && leases.stream().noneMatch(lease -> lease.closedDate() == null)
                && (room.getLeaseStartDate() == null ? YearMonth.from(today).equals(month) : !room.getLeaseStartDate().isAfter(last))) {
            result.add(new Target(room, null, null, null, null, null, false, "MISSING_TENANCY",
                    "Bổ sung hồ sơ đợt thuê và hợp đồng để ghi chỉ số.", null));
        }
        return result;
    }

    /*
     * Thao tác chính đi qua «YearMonth.from», «scope.today», «scope.month», «editable», «scope.property».
     * Đầu vào gồm «scope» (Scope).
     * Trả về «ElectricityLedger».
     * Điểm gọi trong mã gồm «UtilityModuleService.electricityLedger», «UtilityModuleService.saveElectricity».
     */
    private ElectricityLedger buildElectricityLedger(Scope scope) {
        YearMonth currentMonth = YearMonth.from(scope.today());
        boolean canEdit = !scope.month().isAfter(currentMonth) && editable(scope.property());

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
                        null, null, null, null, null, null, null, null, null));
                continue;
            }
            String tenantName = primaryTenantName(target.lease());
            String contractCode = formatContractCode(scope.contractById().get(target.lease().contractId()));
            if ("FUTURE_LEASE".equals(target.roomState())) {
                futureLease++;
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), target.issue(), "FUTURE_LEASE",
                        null, "NONE", null, null, contractCode, null, null, null,
                        null, null, null, null, null, null, null, null, null));
                continue;
            }
            RoomUtilityReading stored = findStored(scope, target);
            ReadingStatus storedStatus = stored == null ? ReadingStatus.UNRECORDED : stored.effectiveElectricityStatus();
            boolean isFinalized = storedStatus == ReadingStatus.FINALIZED;
            boolean active = "ACTIVE".equals(target.roomState());
            ElectricityTerms terms = isFinalized ? new ElectricityTerms(stored.getElectricityRate(), "FINALIZED")
                    : active ? electricityTerms(scope, target) : null;
            if (terms == null) {
                needsAttention++;
                String issue = active ? "Hợp đồng chưa có đơn giá điện hợp lệ." : target.issue();
                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), issue, "ISSUE",
                        null, "NONE", null, null, contractCode, null, null, null,
                        null, null, null, null, null, null, null, null, null));
                continue;
            }

            RoomBill billed = target.tenancyId() == null ? null : scope.billsByTenancy().get(target.tenancyId());
            BigDecimal rate = terms.unitPrice();
            ResolvedPrevious prev = resolvePreviousReading(scope, target, stored, UtilityType.ELECTRICITY);

            if (isFinalized || (storedStatus == ReadingStatus.SAVED && prev.reading() != null)) {
                BigDecimal start = isFinalized ? stored.getElectricityStart() : prev.reading();
                BigDecimal end = stored.getElectricityEnd();
                BigDecimal cons = isFinalized ? stored.effectiveElectricityConsumption()
                        : end != null && end.compareTo(start) >= 0 ? end.subtract(start) : null;
                BigDecimal amt = isFinalized
                        ? stored.getElectricityAmount()
                        : cons == null ? null : cons.multiply(rate).setScale(0, RoundingMode.HALF_UP);

                if (cons != null) totalKwh = totalKwh.add(cons);
                if (isFinalized) {
                    finalized++;
                    if (amt != null) totalFinalized = totalFinalized.add(amt);
                } else {
                    saved++;
                    if (amt != null) totalEstimated = totalEstimated.add(amt);
                }

                rows.add(new ElectricityRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), target.lease().key(), tenantName,
                        target.from(), target.until(), target.limit(), target.handover(), target.roomState(), null, storedStatus.name(),
                        start, prev.source(), prev.sourceDetail(), prev.date(), prev.contractCode() != null ? prev.contractCode() : contractCode,
                        prev.gapWarning(), prev.vacancyConsumption(), prev.previousTenantFinalReading(),
                        end, cons, rate, amt == null ? null : amt.toPlainString(),
                        stored.effectiveElectricityReadOn(), stored.getRevision(), stored.getElectricityFinalizedAt(),
                        billed == null ? null : billed.getId(), terms.source()));
            } else {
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
                        null, null, rate, null,
                        target.limit(), stored == null ? null : stored.getRevision(), null,
                        billed == null ? null : billed.getId(), terms.source()));
            }
        }

        Stats stats = new Stats(
                rows.size(), unrecorded, saved, finalized, needsAttention, futureLease,
                totalKwh, totalEstimated.toPlainString(), totalFinalized.toPlainString()
        );
        var pricedRows = rows.stream().filter(row -> row.unitPrice() != null).toList();
        BigDecimal firstPrice = pricedRows.isEmpty() ? null : pricedRows.get(0).unitPrice();
        BigDecimal commonPrice = firstPrice != null && pricedRows.stream()
                .allMatch(row -> firstPrice.compareTo(row.unitPrice()) == 0) ? firstPrice : null;
        String configFrom = !pricedRows.isEmpty() && pricedRows.stream().allMatch(row -> "LEGACY_PROPERTY".equals(row.pricingSource()))
                ? YearMonth.from(scope.activeConfig().getEffectiveFrom()).toString() : null;
        return new ElectricityLedger(
                scope.property().getPropertyId(),
                scope.property().getName(),
                scope.month().toString(),
                currentMonth.toString(),
                canEdit,
                !pricedRows.isEmpty(),
                commonPrice,
                configFrom,
                stats,
                rows
        );
    }

    /*
     * Thao tác chính đi qua «resolveElectricityTerms», «contractDetails», «scope.activeConfig».
     * Đầu vào gồm «scope» (Scope), «target» (Target).
     * Trả về «ElectricityTerms».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveElectricity», «UtilityModuleService.finalizeCheckoutElectricityIfPossible», «UtilityModuleService.buildElectricityLedger».
     */
    private ElectricityTerms electricityTerms(Scope scope, Target target) {
        return resolveElectricityTerms(contractDetails(scope, target), scope.activeConfig());
    }

    /*
     * Thao tác chính đi qua «details.electricityPrice», «rate.signum», «cfg.getElectricityUnitPrice».
     * Đầu vào gồm «details» (RentalContractRequest), «cfg» (PropertyUtilityConfig).
     * Trả về «ElectricityTerms».
     * Điểm gọi trong mã gồm «UtilityModuleService.electricityTerms».
     */
    static ElectricityTerms resolveElectricityTerms(RentalContractRequest details, PropertyUtilityConfig cfg) {
        if (details != null && details.electricityPrice() != null) {
            BigDecimal rate = details.electricityPrice();
            return rate.signum() < 0 ? null : new ElectricityTerms(rate, "CONTRACT");
        }
        return cfg == null || cfg.getElectricityUnitPrice() == null ? null
                : new ElectricityTerms(cfg.getElectricityUnitPrice(), "LEGACY_PROPERTY");
    }

    /*
     * Thao tác chính đi qua «resolveWaterTerms», «contractDetails», «scope.activeConfig».
     * Đầu vào gồm «scope» (Scope), «target» (Target).
     * Trả về «WaterTerms».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveWater», «UtilityModuleService.finalizeCheckoutWaterIfPossible», «UtilityModuleService.buildWaterRow».
     */
    private WaterTerms waterTerms(Scope scope, Target target) {
        return resolveWaterTerms(contractDetails(scope, target), scope.activeConfig());
    }

    /*
     * Thao tác chính đi qua «target.lease», «contractDetails», «scope.contractById».
     * Đầu vào gồm «scope» (Scope), «target» (Target).
     * Trả về «RentalContractRequest» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(target.lease() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.electricityTerms», «UtilityModuleService.waterTerms», «UtilityModuleService.contractDetails».
     */
    private RentalContractRequest contractDetails(Scope scope, Target target) {
        if (target.lease() == null) return null;
        return contractDetails(scope.contractById().get(target.lease().contractId()));
    }

    /*
     * Thao tác chính đi qua «contract.getStatus», «contract.getDetailsJson», «tenancyService.details».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «RentalContractRequest».
     * Điểm gọi trong mã gồm «UtilityModuleService.electricityTerms», «UtilityModuleService.waterTerms», «UtilityModuleService.contractDetails».
     */
    private RentalContractRequest contractDetails(RentalContract contract) {
        return contract != null && !"DRAFT".equalsIgnoreCase(contract.getStatus()) && contract.getDetailsJson() != null
                ? tenancyService.details(contract) : null;
    }

    /*
     * Thao tác chính đi qua «details.waterPrice», «details.waterUnit», «WaterCalculationMethod.fromContractUnit», «cfg.getWaterCalculationMethod», «cfg.getWaterUnitPrice».
     * Đầu vào gồm «details» (RentalContractRequest), «cfg» (PropertyUtilityConfig).
     * Trả về «WaterTerms» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(method == null || details.waterPrice() == null || details.waterPrice().signum() < 0) → trả về sớm», «(cfg == null || cfg.getWaterCalculationMethod() == null || cfg.getWaterUnitPrice() == null) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.waterTerms».
     */
    static WaterTerms resolveWaterTerms(RentalContractRequest details, PropertyUtilityConfig cfg) {
        if (details != null && (details.waterPrice() != null || (details.waterUnit() != null && !details.waterUnit().isBlank()))) {
            var method = WaterCalculationMethod.fromContractUnit(details.waterUnit());
            if (method == null || details.waterPrice() == null || details.waterPrice().signum() < 0) return null;
            return new WaterTerms(method, details.waterPrice(), BigDecimal.ZERO, "CONTRACT");
        }
        // Older leases may already use a property-level rate.
        if (cfg == null || cfg.getWaterCalculationMethod() == null || cfg.getWaterUnitPrice() == null) return null;
        BigDecimal minimum = cfg.getWaterMinimumCubicMeters() == null ? BigDecimal.ZERO : cfg.getWaterMinimumCubicMeters();
        return new WaterTerms(cfg.getWaterCalculationMethod(), cfg.getWaterUnitPrice(), minimum, "LEGACY_PROPERTY");
    }

    /*
     * Thao tác chính đi qua «YearMonth.from», «scope.today», «scope.month», «editable», «scope.property».
     * Đầu vào gồm «scope» (Scope).
     * Trả về «WaterLedger».
     * Điểm gọi trong mã gồm «UtilityModuleService.waterLedger», «UtilityModuleService.saveWater».
     */
    private WaterLedger buildWaterLedger(Scope scope) {
        YearMonth currentMonth = YearMonth.from(scope.today());
        boolean canEdit = !scope.month().isAfter(currentMonth) && editable(scope.property());
        List<WaterRow> rows = scope.targets().stream().map(target -> buildWaterRow(scope, target)).toList();
        int unrecorded = 0, saved = 0, finalized = 0, needsAttention = 0, futureLease = 0;
        BigDecimal totalM3 = BigDecimal.ZERO;
        BigDecimal totalEstimated = BigDecimal.ZERO;
        BigDecimal totalFinalized = BigDecimal.ZERO;
        for (WaterRow row : rows) {
            switch (row.status()) {
                case "UNRECORDED" -> unrecorded++;
                case "SAVED" -> saved++;
                case "FINALIZED" -> finalized++;
                case "FUTURE_LEASE" -> futureLease++;
                default -> needsAttention++;
            }
            if (row.consumption() != null) totalM3 = totalM3.add(row.consumption());
            if (row.amount() != null) {
                BigDecimal amount = new BigDecimal(row.amount());
                if ("FINALIZED".equals(row.status())) totalFinalized = totalFinalized.add(amount);
                else totalEstimated = totalEstimated.add(amount);
            }
        }

        List<WaterRow> pricedRows = rows.stream().filter(row -> row.calculationMethod() != null).toList();
        WaterCalculationMethod method = pricedRows.stream().map(WaterRow::calculationMethod).distinct().count() == 1
                ? pricedRows.get(0).calculationMethod() : null;
        BigDecimal rate = method != null && pricedRows.stream().map(WaterRow::unitPrice).distinct().count() == 1
                ? pricedRows.get(0).unitPrice() : null;
        BigDecimal minimum = method == WaterCalculationMethod.METER_BASED
                && pricedRows.stream().map(WaterRow::minimumCubicMeters).distinct().count() == 1
                ? pricedRows.get(0).minimumCubicMeters() : null;
        String configFrom = pricedRows.stream().anyMatch(row -> "LEGACY_PROPERTY".equals(row.pricingSource()))
                ? YearMonth.from(scope.activeConfig().getEffectiveFrom()).toString() : null;
        Stats stats = new Stats(rows.size(), unrecorded, saved, finalized, needsAttention, futureLease,
                totalM3, totalEstimated.toPlainString(), totalFinalized.toPlainString());
        return new WaterLedger(scope.property().getPropertyId(), scope.property().getName(), scope.month().toString(),
                currentMonth.toString(), canEdit, !pricedRows.isEmpty(), method, rate, minimum, configFrom, stats, rows);
    }

    /*
     * Thao tác chính đi qua «target.room», «target.lease», «room.getRoomId», «room.getRoomNumber», «room.getFloor».
     * Đầu vào gồm «scope» (Scope), «target» (Target).
     * Trả về «WaterRow».
     * Điểm dừng trong thân hàm gồm «(lease == null) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildWaterLedger».
     */
    private WaterRow buildWaterRow(Scope scope, Target target) {
        Room room = target.room();
        var lease = target.lease();
        if (lease == null) {
            return new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), null, null,
                    null, null, null, false, target.roomState(), target.issue(), "ISSUE",
                    null, null, "NONE", null, null, null, null, null, null,
                    null, null, null, 0, false, List.of(), null, null, null, null, null, null, null, null);
        }

        String contractCode = formatContractCode(scope.contractById().get(lease.contractId()));
        int activeOccupants = countActiveOccupants(target, target.limit());
        RoomUtilityReading stored = findStored(scope, target);
        boolean finalized = stored != null && stored.effectiveWaterStatus() == ReadingStatus.FINALIZED;
        boolean active = "ACTIVE".equals(target.roomState());
        WaterTerms terms = finalized
                ? new WaterTerms(WaterCalculationMethod.fromLegacyMode(stored.getWaterMode()), stored.getWaterRate(), null, "FINALIZED")
                : waterTerms(scope, target);
        WaterCalculationMethod method = terms == null ? null : terms.method();
        boolean metered = method == WaterCalculationMethod.METER_BASED;
        boolean saved = stored != null && stored.effectiveWaterStatus() == ReadingStatus.SAVED
                && method != null && method.toLegacyMode() == stored.getWaterMode();
        boolean recorded = finalized || (active && saved);
        ResolvedPrevious previous = metered && (active || finalized)
                ? resolvePreviousReading(scope, target, stored, UtilityType.WATER)
                : new ResolvedPrevious(null, "NONE", null, null, contractCode, null, null, null);
        BigDecimal start = metered ? (recorded ? stored.getWaterStart() : previous.reading()) : null;
        BigDecimal end = metered && recorded ? stored.getWaterEnd() : null;
        BigDecimal usage = metered && recorded ? stored.effectiveWaterConsumption() : null;
        Integer occupants = method == WaterCalculationMethod.PER_PERSON
                ? (finalized ? stored.getOccupantCount() : Integer.valueOf(activeOccupants)) : null;
        BigDecimal amount = null;
        if (finalized) {
            amount = stored.getWaterAmount();
            if (!metered && !scope.billsByTenancy().containsKey(target.tenancyId())) {
                amount = target.term().fixedWater(scope.month(), stored.getWaterRate(), occupants == null ? 1 : occupants);
            }
        } else if (active && terms != null) {
            amount = switch (method) {
                case METER_BASED -> usage == null ? null : usage.max(terms.minimum()).multiply(terms.unitPrice());
                case PER_PERSON -> target.term().fixedWater(scope.month(), terms.unitPrice(), activeOccupants);
                case FIXED_PER_ROOM -> target.term().fixedWater(scope.month(), terms.unitPrice(), 1);
            };
            if (amount != null) amount = amount.setScale(0, RoundingMode.HALF_UP);
        }

        String issue = target.issue();
        String status;
        if (finalized) status = "FINALIZED";
        else if ("FUTURE_LEASE".equals(target.roomState())) status = "FUTURE_LEASE";
        else if (!active) status = "ISSUE";
        else if (terms == null) {
            status = "ISSUE";
            issue = "Hợp đồng chưa có cách tính hoặc đơn giá nước hợp lệ.";
        } else if (saved) status = "SAVED";
        else if (metered && start == null) status = "MISSING_INITIAL";
        else status = "UNRECORDED";
        RoomBill billed = target.tenancyId() == null ? null : scope.billsByTenancy().get(target.tenancyId());
        return new WaterRow(room.getRoomId(), room.getRoomNumber(), room.getFloor(), lease.key(), primaryTenantName(lease),
                metered ? target.from() : target.term().waterFrom(scope.month()), metered ? target.until() : target.term().through(scope.month()),
                target.limit(), target.handover(), target.roomState(), issue, status,
                method, start, previous.source(), previous.sourceDetail(), previous.date(), contractCode,
                previous.gapWarning(), previous.vacancyConsumption(), previous.previousTenantFinalReading(),
                end, usage, occupants, activeOccupants, hasMidPeriodOccupantChange(target), activeOccupantNames(target, target.limit()),
                terms == null ? null : terms.unitPrice(), amount == null ? null : amount.toPlainString(),
                recorded ? stored.effectiveWaterReadOn() : target.limit(), stored == null ? null : stored.getRevision(),
                finalized ? stored.getWaterFinalizedAt() : null, billed == null ? null : billed.getId(),
                metered ? terms.minimum() : null, terms == null ? null : terms.source());
    }

    /*
     * Thao tác chính đi qua «resolvePreviousElectricity», «resolvePreviousWater».
     * Đầu vào gồm «scope» (Scope), «target» (Target), «current» (RoomUtilityReading), «utilityType» (UtilityType).
     * Trả về «ResolvedPrevious».
     * Điểm dừng trong thân hàm gồm «(utilityType == UtilityType.ELECTRICITY) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveElectricity», «UtilityModuleService.saveWater», «UtilityModuleService.finalizeCheckoutElectricityIfPossible».
     */
    private ResolvedPrevious resolvePreviousReading(Scope scope, Target target, RoomUtilityReading current, UtilityType utilityType) {
        // Keep the opening reading confirmed at checkout even if the rate was missing at that time.
        if (current != null && target.handover()) {
            boolean power = utilityType == UtilityType.ELECTRICITY;
            boolean recorded = power ? current.effectiveElectricityStatus() != ReadingStatus.UNRECORDED
                    : current.effectiveWaterStatus() != ReadingStatus.UNRECORDED && current.getWaterMode() == WaterMode.METER;
            var finalValue = power ? target.lease().finalElectricityReading() : target.lease().finalWaterReading();
            var start = power ? current.getElectricityStart() : current.getWaterStart();
            var end = power ? current.getElectricityEnd() : current.getWaterEnd();
            if (recorded && start != null && end != null && finalValue != null && end.compareTo(finalValue) == 0) {
                return new ResolvedPrevious(start, "HANDOVER", "Chỉ số đầu kỳ đã xác nhận khi trả phòng",
                        null, formatContractCode(scope.contractById().get(target.lease().contractId())), null, null, null);
            }
        }
        if (utilityType == UtilityType.ELECTRICITY) {
            return resolvePreviousElectricity(scope, target, current);
        }
        return resolvePreviousWater(scope, target, current);
    }

    private ResolvedPrevious importedBaseline(BigDecimal reading, LocalDate recordedOn, LocalDate limit, String contractCode) {
        String source = "Nguồn: Chỉ số ban đầu từ file người thuê";
        if (recordedOn.isAfter(limit)) {
            return new ResolvedPrevious(null, "NONE", source, recordedOn, contractCode,
                    "Kỳ này kết thúc trước ngày ghi chỉ số trong file người thuê.", null, null);
        }
        return new ResolvedPrevious(reading, "CONTRACT_HANDOVER", source, recordedOn, contractCode, null, null, null);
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
                .filter(b -> b.getUtilityType() == UtilityType.ELECTRICITY)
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
        BigDecimal contractReading = null;
        if (contract != null && !"DRAFT".equalsIgnoreCase(contract.getStatus())) {
            contractReading = contract.getInitialElectricityReading();
            if (contractReading == null) {
                var details = contractDetails(contract);
                if (details != null) contractReading = details.initialElectricityReading();
            }
        }
        if (contractReading != null) {
            handoverReading = contractReading;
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
            LocalDate recordedOn = tenancyService.importedReadingDate(contract, true);
            if (recordedOn != null && recordedOn.isAfter(leaseStart)) {
                return importedBaseline(handoverReading, recordedOn, limit, contractCode);
            }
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
                .filter(b -> b.getUtilityType() == UtilityType.ELECTRICITY)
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

    /*
     * Thao tác chính đi qua «scope.savedTenanciesByRoom», «t.getId», «t.getClosedDate», «Comparator.comparing», «prevClosed.getFinalElectricityReading».
     * Đầu vào gồm «scope» (Scope), «roomId» · phòng cần xử lý (Integer), «currentTenancyId» (Long), «currentLeaseStart» (LocalDate).
     * Trả về «BigDecimal» với các giá trị trực tiếp như «null», «fromScope».
     * Điểm dừng trong thân hàm gồm «(prevClosed == null) → trả về sớm», «(prevClosed.getFinalElectricityReading() != null) → trả về sớm», «(fromScope != null) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.resolvePreviousElectricity».
     */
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

    /*
     * Thao tác chính đi qua «contract.getContractNumber», «contract.getId».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(contract == null) → trả về sớm», «(contract.getContractNumber() != null && !contract.getContractNumber().isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildElectricityLedger», «UtilityModuleService.buildWaterRow», «UtilityModuleService.resolvePreviousElectricity».
     */
    private String formatContractCode(RentalContract contract) {
        if (contract == null) return null;
        if (contract.getContractNumber() != null && !contract.getContractNumber().isBlank()) {
            return contract.getContractNumber().trim();
        }
        return String.format("HD-%05d", contract.getId());
    }

    /*
     * Thao tác chính đi qua «target.room», «target.from», «target.limit», «target.lease», «target.tenancyId».
     * Đầu vào gồm «scope» (Scope), «target» (Target), «current» (RoomUtilityReading).
     * Trả về «ResolvedPrevious».
     * Điểm dừng trong thân hàm gồm «(latestReplacement != null && (priorDate == null || !latestReplacement.getEffectiveDate().isBefore(priorDate))) → trả về sớm», «(b.getTenancyId() != null) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.resolvePreviousReading».
     */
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
                .filter(b -> b.getUtilityType() == UtilityType.WATER)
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
            LocalDate recordedOn = tenancyService.importedReadingDate(contract, false);
            if (recordedOn != null && recordedOn.isAfter(leaseStart)) {
                return importedBaseline(handoverReading, recordedOn, limit, contractCode);
            }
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
                .filter(b -> b.getUtilityType() == UtilityType.WATER)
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

    /*
     * Thao tác chính đi qua «scope.savedTenanciesByRoom», «t.getId», «t.getClosedDate», «Comparator.comparing», «prevClosed.getFinalWaterReading».
     * Đầu vào gồm «scope» (Scope), «roomId» · phòng cần xử lý (Integer), «currentTenancyId» (Long), «currentLeaseStart» (LocalDate).
     * Trả về «BigDecimal» với các giá trị trực tiếp như «null», «fromScope».
     * Điểm dừng trong thân hàm gồm «(prevClosed == null) → trả về sớm», «(prevClosed.getFinalWaterReading() != null) → trả về sớm», «(fromScope != null) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.resolvePreviousWater».
     */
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

    /*
     * Thao tác chính đi qua «target.tenancyId», «scope.contractById», «target.lease», «tenancyService.importContract», «target.room».
     * Đầu vào gồm «scope» (Scope), «target» (Target), «ownerId» · chủ sở hữu (Integer), «month» · kỳ tháng (YearMonth), «readOn» (LocalDate).
     * Trả về «RoomUtilityReading» với các giá trị trực tiếp như «row».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveElectricity», «UtilityModuleService.saveWater», «UtilityModuleService.finalizeCheckoutElectricityIfPossible».
     */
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

    /*
     * Thao tác chính đi qua «target.tenancyId», «scope.readings», «row.getTenancyId», «row.getBillingMonth», «scope.month».
     * Đầu vào gồm «scope» (Scope), «target» (Target).
     * Trả về «RoomUtilityReading».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveElectricity», «UtilityModuleService.saveWater», «UtilityModuleService.finalizeCheckoutElectricityIfPossible».
     */
    private RoomUtilityReading findStored(Scope scope, Target target) {
        return target.tenancyId() == null ? null : scope.readings().stream()
                .filter(row -> row.getTenancyId().equals(target.tenancyId()) && row.getBillingMonth().equals(scope.month().atDay(1)))
                .findFirst().orElse(null);
    }

    /*
     * Thao tác chính đi qua «target.lease», «p.joinedOn», «p.leftOn», «target.from».
     * Đầu vào gồm «target» (Target), «until» (LocalDate).
     * Trả về «int».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveWater», «UtilityModuleService.buildWaterRow».
     */
    private int countActiveOccupants(Target target, LocalDate until) {
        return (int) target.lease().occupants().stream()
                .filter(p -> !p.joinedOn().isAfter(until) && (p.leftOn() == null || !p.leftOn().isBefore(target.from())))
                .count();
    }

    /*
     * Thao tác chính đi qua «target.lease», «p.joinedOn», «p.leftOn», «target.from».
     * Đầu vào gồm «target» (Target), «until» (LocalDate).
     * Trả về «List<String>».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildWaterRow».
     */
    private List<String> activeOccupantNames(Target target, LocalDate until) {
        return target.lease().occupants().stream()
                .filter(p -> !p.joinedOn().isAfter(until) && (p.leftOn() == null || !p.leftOn().isBefore(target.from())))
                .map(RoomTenancyService.Occupant::name)
                .toList();
    }

    /*
     * Thao tác chính đi qua «target.lease», «p.joinedOn», «target.from», «target.until», «p.leftOn».
     * Đầu vào gồm «target» (Target).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildWaterRow».
     */
    private boolean hasMidPeriodOccupantChange(Target target) {
        return target.lease().occupants().stream().anyMatch(p ->
                (p.joinedOn().isAfter(target.from()) && !p.joinedOn().isAfter(target.until()))
                        || (p.leftOn() != null && !p.leftOn().isBefore(target.from()) && p.leftOn().isBefore(target.until()))
        );
    }

    /*
     * Thao tác chính đi qua «lease.occupants».
     * Đầu vào gồm «lease» (RoomTenancyService.Tenancy).
     * Trả về «String».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildElectricityLedger», «UtilityModuleService.buildWaterRow».
     */
    private String primaryTenantName(RoomTenancyService.Tenancy lease) {
        return lease.occupants().stream()
                .filter(RoomTenancyService.Occupant::primaryTenant)
                .map(RoomTenancyService.Occupant::name)
                .findFirst().orElse(null);
    }

    /*
     * Thao tác chính đi qua «later», «other.startDate», «other.closedDate», «earlier», «start.equals».
     * Đầu vào gồm «lease» (RoomTenancyService.Tenancy), «other» (RoomTenancyService.Tenancy), «from» (LocalDate), «until» (LocalDate).
     * Trả về «boolean».
     * Điểm dừng trong thân hàm gồm «(!start.equals(end)) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildTargets».
     */
    private boolean overlaps(RoomTenancyService.Tenancy lease, RoomTenancyService.Tenancy other, LocalDate from, LocalDate until) {
        LocalDate start = later(from, other.startDate());
        LocalDate end = other.closedDate() == null ? until : earlier(until, other.closedDate());
        if (!start.equals(end)) return start.isBefore(end);
        return !Objects.equals(lease.closedDate(), other.startDate()) && !Objects.equals(other.closedDate(), lease.startDate());
    }

    /*
     * Thao tác chính đi qua «property.getStatus», «property.getRegistration».
     * Đầu vào gồm «property» (Property).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveElectricity», «UtilityModuleService.saveWater», «UtilityModuleService.recordMeterBaseline».
     */
    private boolean editable(Property property) {
        return "ACTIVE".equals(property.getStatus()) &&
                (property.getRegistration() == null || property.getRegistration().getStatus() == RegistrationStatus.APPROVED);
    }

    /*
     * Thao tác chính đi qua «YearMonth.parse», «ym.getYear».
     * Đầu vào gồm «value» (String).
     * Trả về «YearMonth» với các giá trị trực tiếp như «ym».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(ym.getYear() >= 1900 && ym.getYear() <= 9998) → trả về sớm».
     * Điểm gọi trong mã gồm «UtilityModuleService.electricityLedger», «UtilityModuleService.saveElectricity», «UtilityModuleService.waterLedger».
     */
    private YearMonth parseMonth(String value) {
        try {
            YearMonth ym = YearMonth.parse(value);
            if (ym.getYear() >= 1900 && ym.getYear() <= 9998) return ym;
        } catch (DateTimeParseException ignored) {}
        throw new BadRequestException("Chọn tháng ghi hợp lệ (YYYY-MM).");
    }

    /*
     * Thao tác chính đi qua «first.isBefore».
     * Đầu vào gồm «first» (LocalDate), «second» (LocalDate).
     * Trả về «LocalDate».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildTargets», «UtilityModuleService.overlaps».
     */
    private LocalDate earlier(LocalDate first, LocalDate second) { return first.isBefore(second) ? first : second; }
    /*
     * Thao tác chính đi qua «first.isAfter».
     * Đầu vào gồm «first» (LocalDate), «second» (LocalDate).
     * Trả về «LocalDate».
     * Điểm gọi trong mã gồm «UtilityModuleService.buildTargets», «UtilityModuleService.overlaps».
     */
    private LocalDate later(LocalDate first, LocalDate second) { return first.isAfter(second) ? first : second; }
    /*
     * Xử lý «invalid» trong phạm vi điện nước · dịch vụ.
     * Đầu vào gồm «room» (String), «reason» · lý do (String).
     * Trả về «BadRequestException».
     * Điểm gọi trong mã gồm «UtilityModuleService.saveElectricity», «UtilityModuleService.saveWater».
     */
    private BadRequestException invalid(String room, String reason) { return new BadRequestException("Phòng " + room + " · " + reason); }
}
