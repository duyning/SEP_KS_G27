package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.UtilityModuleRequest;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.PropertyUtilityConfig;
import org.hlrcs.entity.PropertyUtilityConfig.WaterCalculationMethod;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.RoomUtilityReading;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PropertyUtilityConfigService {
    private final AuthService auth;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RoomTypeRepository roomTypes;
    private final PropertyUtilityConfigRepository configs;
    private final RoomUtilityReadingRepository readings;

    public record ConfigItem(
            Long id,
            Integer propertyId,
            BigDecimal electricityUnitPrice,
            WaterCalculationMethod waterCalculationMethod,
            BigDecimal waterUnitPrice,
            BigDecimal waterMinimumCubicMeters,
            String effectiveFromMonth,
            String effectiveToMonth,
            LocalDateTime updatedAt
    ) {}

    public record LegacyRateHint(
            BigDecimal suggestedElectricityPrice,
            BigDecimal suggestedWaterPrice,
            boolean hasMixedRoomTypeRates
    ) {}

    public record ConfigView(
            Integer propertyId,
            String propertyName,
            boolean editable,
            String currentMonth,
            String nextMonth,
            int totalRooms,
            int unfinalizedElectricityCount,
            int unfinalizedWaterCount,
            ConfigItem activeConfig,
            ConfigItem latestConfig,
            List<ConfigItem> history,
            LegacyRateHint legacyHint
    ) {}

    @Transactional(readOnly = true)
    public ConfigView getConfig(Integer propertyId, String monthParam) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        return buildView(propertyId, monthParam, ownerId);
    }

    @Transactional(readOnly = true)
    public ConfigItem activeConfigSummary(Integer propertyId, Integer ownerId, YearMonth month) {
        return resolveForMonth(propertyId, ownerId, month).map(this::toItem).orElse(null);
    }

    @Transactional(readOnly = true)
    public Optional<PropertyUtilityConfig> resolveForMonth(Integer propertyId, Integer ownerId, YearMonth month) {
        return configs.findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc(
                propertyId, ownerId, month.atDay(1));
    }

    @Transactional
    public ConfigView saveConfig(UtilityModuleRequest.ConfigSave request) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        Property property = ownedProperty(request.propertyId(), ownerId);
        if (!editable(property)) {
            throw new AppException("Nhà trọ cần đang hoạt động để cập nhật cấu hình điện nước.", HttpStatus.CONFLICT);
        }

        YearMonth currentMonth = YearMonth.from(RoomTenancyService.today());
        YearMonth effectiveMonth = (request.effectiveFromMonth() == null || request.effectiveFromMonth().isBlank())
                ? currentMonth
                : parseMonth(request.effectiveFromMonth());

        if (effectiveMonth.isBefore(currentMonth)) {
            throw new BadRequestException("Không được áp dụng hồi tố cho các kỳ quá khứ. Chọn từ tháng hiện tại trở đi.");
        }

        LocalDate effectiveDate = effectiveMonth.atDay(1);

        boolean updatingElectricity = request.electricityUnitPrice() != null;
        boolean updatingWater = request.waterCalculationMethod() != null || request.waterUnitPrice() != null || request.waterMinimumCubicMeters() != null;
        if (!updatingElectricity && !updatingWater) {
            throw new BadRequestException("Cần cung cấp đơn giá điện hoặc cấu hình thu nước để lưu.");
        }
        if (updatingWater && (request.waterCalculationMethod() == null || request.waterUnitPrice() == null)) {
            throw new BadRequestException("Vui lòng chọn phương thức tính nước và nhập đơn giá nước hợp lệ.");
        }

        PropertyUtilityConfig priorActive = resolveForMonth(property.getPropertyId(), ownerId, effectiveMonth).orElse(null);

        PropertyUtilityConfig target = configs
                .findByPropertyIdAndOwnerIdAndEffectiveFrom(property.getPropertyId(), ownerId, effectiveDate)
                .orElseGet(() -> {
                    PropertyUtilityConfig created = new PropertyUtilityConfig();
                    created.setPropertyId(property.getPropertyId());
                    created.setOwnerId(ownerId);
                    created.setEffectiveFrom(effectiveDate);
                    if (priorActive != null) {
                        created.setElectricityUnitPrice(priorActive.getElectricityUnitPrice());
                        created.setWaterCalculationMethod(priorActive.getWaterCalculationMethod());
                        created.setWaterUnitPrice(priorActive.getWaterUnitPrice());
                        created.setWaterMinimumCubicMeters(priorActive.getWaterMinimumCubicMeters());
                    }
                    return created;
                });

        if (updatingElectricity) {
            target.setElectricityUnitPrice(request.electricityUnitPrice());
        }
        if (updatingWater) {
            target.setWaterCalculationMethod(request.waterCalculationMethod());
            target.setWaterUnitPrice(request.waterUnitPrice());
            target.setWaterMinimumCubicMeters(
                    request.waterCalculationMethod() == WaterCalculationMethod.METER_BASED
                            ? (request.waterMinimumCubicMeters() == null ? BigDecimal.ZERO : request.waterMinimumCubicMeters())
                            : null
            );
        }
        configs.saveAndFlush(target);

        // Recompute effectiveTo boundaries cleanly across chronological history
        List<PropertyUtilityConfig> all = configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc(property.getPropertyId(), ownerId);
        List<PropertyUtilityConfig> chronological = new ArrayList<>(all);
        chronological.sort(Comparator.comparing(PropertyUtilityConfig::getEffectiveFrom).thenComparing(PropertyUtilityConfig::getId));
        for (int i = 0; i < chronological.size(); i++) {
            PropertyUtilityConfig cur = chronological.get(i);
            LocalDate nextStart = (i + 1 < chronological.size()) ? chronological.get(i + 1).getEffectiveFrom() : null;
            cur.setEffectiveTo(nextStart == null ? null : nextStart.minusDays(1));
        }
        configs.saveAllAndFlush(chronological);

        return buildView(property.getPropertyId(), effectiveMonth.toString(), ownerId);
    }

    private ConfigView buildView(Integer propertyId, String monthParam, Integer ownerId) {
        Property property = ownedProperty(propertyId, ownerId);
        YearMonth currentMonth = YearMonth.from(RoomTenancyService.today());
        YearMonth targetMonth = (monthParam == null || monthParam.isBlank()) ? currentMonth : parseMonth(monthParam);

        List<Room> roomList = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(propertyId, ownerId);
        List<Integer> roomIds = roomList.stream().map(Room::getRoomId).toList();

        int unfinalizedElec = 0;
        int unfinalizedWater = 0;
        if (!roomIds.isEmpty()) {
            List<RoomUtilityReading> currentMonthReadings = readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween(
                    ownerId, roomIds, currentMonth.atDay(1), currentMonth.atDay(1));
            for (RoomUtilityReading r : currentMonthReadings) {
                if (r.effectiveElectricityStatus() == RoomUtilityReading.ReadingStatus.SAVED) unfinalizedElec++;
                if (r.effectiveWaterStatus() == RoomUtilityReading.ReadingStatus.SAVED) unfinalizedWater++;
            }
        }

        List<PropertyUtilityConfig> historyEntities = configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc(propertyId, ownerId);
        ConfigItem active = resolveForMonth(propertyId, ownerId, targetMonth).map(this::toItem).orElse(null);
        ConfigItem latest = historyEntities.isEmpty() ? null : toItem(historyEntities.get(0));
        List<ConfigItem> history = historyEntities.stream().map(this::toItem).toList();

        return new ConfigView(
                property.getPropertyId(),
                property.getName(),
                editable(property),
                currentMonth.toString(),
                currentMonth.plusMonths(1).toString(),
                roomList.size(),
                unfinalizedElec,
                unfinalizedWater,
                active,
                latest,
                history,
                buildLegacyHint(propertyId)
        );
    }

    private LegacyRateHint buildLegacyHint(Integer propertyId) {
        List<RoomType> types = roomTypes.findByProperty_PropertyId(propertyId);
        Set<BigDecimal> elecRates = new LinkedHashSet<>();
        Set<BigDecimal> waterRates = new LinkedHashSet<>();
        for (RoomType rt : types) {
            if (rt.getElectricityPrice() != null) elecRates.add(rt.getElectricityPrice().stripTrailingZeros());
            if (rt.getWaterPrice() != null) waterRates.add(rt.getWaterPrice().stripTrailingZeros());
        }
        BigDecimal suggestedElec = elecRates.size() == 1 ? elecRates.iterator().next().setScale(0, java.math.RoundingMode.HALF_UP) : null;
        BigDecimal suggestedWater = waterRates.size() == 1 ? waterRates.iterator().next().setScale(0, java.math.RoundingMode.HALF_UP) : null;
        boolean mixed = elecRates.size() > 1 || waterRates.size() > 1;
        return new LegacyRateHint(suggestedElec, suggestedWater, mixed);
    }

    public ConfigItem toItem(PropertyUtilityConfig c) {
        return new ConfigItem(
                c.getId(),
                c.getPropertyId(),
                c.getElectricityUnitPrice(),
                c.getWaterCalculationMethod(),
                c.getWaterUnitPrice(),
                c.getWaterMinimumCubicMeters(),
                YearMonth.from(c.getEffectiveFrom()).toString(),
                c.getEffectiveTo() == null ? null : YearMonth.from(c.getEffectiveTo()).toString(),
                c.getUpdatedAt()
        );
    }

    private Property ownedProperty(Integer propertyId, Integer ownerId) {
        return properties.findById(propertyId)
                .filter(p -> p.getOwner().getUserId().equals(ownerId))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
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
        throw new BadRequestException("Chọn một tháng hợp lệ (YYYY-MM).");
    }
}
