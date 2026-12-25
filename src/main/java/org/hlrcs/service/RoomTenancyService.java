/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho phòng · đợt thuê · dịch vụ.
 * Phụ thuộc nội bộ gồm «RentalContractRequest.java», «RoomTenancyRequest.java», «RentalContract.java», «Room.java», «RoomTenancy.java», «Service.java», «AppException.java».
 * Được tham chiếu từ «DevelopmentVerificationAssignmentRunner.java», «DevelopmentVerificationAssignments.java», «HostRoomsService.java», «RentalContractService.java», «RoomBillingService.java», «RoomSheetSyncService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomTenancyService», «Profile», «Tenancy», «Occupant», «today», «profile», «versions».
 * RoomTenancyService.java · F01845 · docs/modules/M03.md. Bảng liên quan gồm rental_contracts, room_tenancies, room_bills, room_utility_readings.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RoomTenancyRequest;
import org.hlrcs.entity.RentalContract;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomTenancy;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.RentalContractRepository;
import org.hlrcs.repository.RoomBillRepository;
import org.hlrcs.repository.RoomTenancyRepository;
import org.hlrcs.repository.RoomUtilityReadingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/* Cung cấp «RoomTenancyService» trong phạm vi phòng · đợt thuê · dịch vụ. */
@Service
@RequiredArgsConstructor
public class RoomTenancyService {
    private final RoomTenancyRepository tenancies;
    private final RoomUtilityReadingRepository utilityReadings;
    private final RentalContractRepository contracts;
    private final RoomBillRepository bills;
    private final ObjectMapper json;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Profile». */
    public record Profile(LocalDate today, Tenancy current, List<Tenancy> history) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý đợt thuê. */
    public record Tenancy(String key, LocalDate startDate, LocalDate endDate, LocalDate closedDate,
                          BigDecimal monthlyRent, BigDecimal deposit, Long contractId,
                          boolean landlordSigned, boolean tenantSigned, String contractSource,
                          boolean externalSignedConfirmed, String contractStatus,
                          BigDecimal initialElectricityReading, BigDecimal finalElectricityReading,
                          BigDecimal initialWaterReading, BigDecimal finalWaterReading,
                          List<Occupant> occupants, boolean managementOnly) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý người ở. */
    public record Occupant(Long id, String name, String phone, LocalDate joinedOn, LocalDate leftOn, boolean primaryTenant) {}

    /*
     * Thao tác chính đi qua «LocalDate.now», «ZoneId.of».
     * Trả về «LocalDate».
     * Điểm gọi trong mã gồm «RoomTenancyService.profile», «RoomTenancyService.attachAdditionalOccupants», «RoomTenancyService.checkClose».
     */
    static LocalDate today() {
        return LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
    }

    /*
     * Thao tác chính đi qua «contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc», «room.getRoomId», «ownerId», «Collectors.toMap», «Function.identity».
     * Đầu vào gồm «room» (Room).
     * Trả về «Profile».
     * Điểm gọi trong mã gồm «HostRoomsService.tenancyProfile», «HostRoomsService.startTenancy», «HostRoomsService.addOccupant».
     * H08874 · rental_contracts, room_tenancies.
     */
    Profile profile(Room room) {
        var contractById = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), ownerId(room))
                .stream().collect(Collectors.toMap(RentalContract::getId, Function.identity()));
        var saved = tenancies.findByRoomIdAndOwnerIdOrderByIdDesc(room.getRoomId(), ownerId(room));
        var versions = versions(saved, contractById);
        var current = versions.stream().filter(lease -> lease.closedDate() == null).findFirst().orElse(null);
        var history = versions.stream().filter(lease -> lease.closedDate() != null)
                .sorted(Comparator.comparing(Tenancy::closedDate).thenComparing(Tenancy::startDate).reversed()).toList();
        return new Profile(today(), current, history);
    }

    /*
     * Thao tác chính đi qua «saved.stream», «Collectors.toSet», «Stream.concat», «view», «tenancy.getContractId».
     * Đầu vào gồm «saved» (List<RoomTenancy>), «contractById» (Map<Long, RentalContract>).
     * Trả về «List<Tenancy>».
     * Điểm gọi trong mã gồm «RoomTenancyService.profile», «RoomUtilityService.scope», «UtilityModuleService.loadScope».
     */
    List<Tenancy> versions(List<RoomTenancy> saved, Map<Long, RentalContract> contractById) {
        var attached = saved.stream().map(RoomTenancy::getContractId).filter(Objects::nonNull).collect(Collectors.toSet());
        return Stream.concat(
                saved.stream().map(tenancy -> view(tenancy,
                        tenancy.getContractId() == null ? null : contractById.get(tenancy.getContractId()))),
                contractById.values().stream().filter(contract -> !attached.contains(contract.getId())).map(this::fromContract)
        ).toList();
    }

    // Room and contract writers hold the same owner lock before changing a tenancy.
    /*
     * Thao tác chính đi qua «requireNoCurrent», «newTenancy», «lease.addOccupant», «checkedName», «request.name».
     * Đầu vào gồm «room» (Room), «request» · yêu cầu (RoomTenancyRequest).
     * Điểm gọi trong mã gồm «HostRoomsService.startTenancy».
     * H08876 · room_tenancies.
     */
    void start(Room room, RoomTenancyRequest request) {
        requireNoCurrent(room);
        var lease = newTenancy(room);
        lease.addOccupant(checkedName(request.name()), checkedPhone(request.phone()), room.getLeaseStartDate(), true);
        tenancies.saveAndFlush(lease);
    }

    /*
     * Thao tác chính đi qua «current», «contracts.findByRoomIdAndOwnerIdAndStatusIn», «room.getRoomId», «ownerId».
     * Đầu vào gồm «room» (Room).
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «HostRoomsService.checkSheetStatusChange», «RoomSheetSyncService.managementAvailable», «RoomTenancyService.start».
     * H08877 · rental_contracts.
     */
    void requireNoCurrent(Room room) {
        if (current(room) != null || !contracts.findByRoomIdAndOwnerIdAndStatusIn(
                room.getRoomId(), ownerId(room), List.of("ACTIVE", "SCHEDULED")).isEmpty()) {
            throw new AppException("Phòng đã có hồ sơ đợt thuê hoặc hợp đồng hiệu lực. Vui lòng tải lại thông tin phòng.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «tenancies.findByRoomIdAndOwnerIdOrderByIdDesc», «room.getRoomId», «ownerId», «lease.getClosedDate», «lease.getContractId».
     * Đầu vào gồm «room» (Room), «start» (LocalDate), «end» (LocalDate).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(start == null || end == null) → trả về sớm», «(!end.isBefore(lease.getStartDate()) && !start.isAfter(lease.getEndDate())) → dừng bằng ngoại lệ», «(!end.isBefore(c.getStartDate()) && !start.isAfter(c.getEndDate())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.updateStatuses», «RentalContractService.createExternal», «RentalContractService.record».
     * H08878 · room_tenancies, rental_contracts.
     */
    void checkNoOverlappingPeriod(Room room, LocalDate start, LocalDate end) {
        if (start == null || end == null) return;
        var existing = tenancies.findByRoomIdAndOwnerIdOrderByIdDesc(room.getRoomId(), ownerId(room));
        for (var lease : existing) {
            if (lease.getClosedDate() == null && lease.getContractId() != null) {
                if (!end.isBefore(lease.getStartDate()) && !start.isAfter(lease.getEndDate())) {
                    throw new AppException("Phòng " + room.getRoomNumber() + " đã có đợt thuê trùng khoảng thời gian ("
                            + lease.getStartDate() + " – " + lease.getEndDate() + ").", HttpStatus.CONFLICT);
                }
            }
        }
        var openContracts = contracts.findByRoomIdAndOwnerIdAndStatusIn(room.getRoomId(), ownerId(room), List.of("ACTIVE", "SCHEDULED"));
        for (var c : openContracts) {
            if (!end.isBefore(c.getStartDate()) && !start.isAfter(c.getEndDate())) {
                throw new AppException("Phòng " + room.getRoomNumber() + " đã có hợp đồng trùng thời gian thuê ("
                        + c.getStartDate() + " – " + c.getEndDate() + ").", HttpStatus.CONFLICT);
            }
        }
    }

    /* Tập giá trị được dùng cho bảng tính trong các phép so sánh hoặc chuyển trạng thái. */
    /* SheetHistory · CLEAR — không bị đánh dấu · NEEDS_CONFIRMATION — cần xác nhận · PROTECTED — được bảo vệ. */
    enum SheetHistory { CLEAR, NEEDS_CONFIRMATION, PROTECTED }

    /*
     * Thao tác chính đi qua «contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc», «room.getRoomId», «ownerId», «Collectors.toMap», «Function.identity».
     * Đầu vào gồm «room» (Room), «start» (LocalDate), «end» (LocalDate).
     * Trả về «SheetHistory» với các giá trị trực tiếp như «SheetHistory.PROTECTED», «result».
     * Điểm dừng trong thân hàm gồm «(lease.getClosedDate() == null || !start.isBefore(lease.getClosedDate()) || end.isBefore(lease.getStartDate())) → bỏ qua lượt này», «(!canReviewSheetHistory(lease, contract)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.plan».
     * H08879 · rental_contracts, room_tenancies.
     */
    SheetHistory checkSheetHistory(Room room, LocalDate start, LocalDate end) {
        var oldContracts = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(room.getRoomId(), ownerId(room))
                .stream().collect(Collectors.toMap(RentalContract::getId, Function.identity()));
        var result = SheetHistory.CLEAR;
        for (var lease : tenancies.findByRoomIdAndOwnerIdOrderByIdDesc(room.getRoomId(), ownerId(room))) {
            var contract = lease.getContractId() == null ? null : oldContracts.remove(lease.getContractId());
            if (lease.getClosedDate() == null || !start.isBefore(lease.getClosedDate()) || end.isBefore(lease.getStartDate())) continue;
            if (!canReviewSheetHistory(lease, contract)) return SheetHistory.PROTECTED;
            // An unused management record may have been closed after its planned term.
            if (!start.isAfter(lease.getEndDate())) result = SheetHistory.NEEDS_CONFIRMATION;
        }
        for (var contract : oldContracts.values()) {
            if (contract.getClosedAt() != null && start.isBefore(contract.getClosedAt().toLocalDate())
                    && !end.isBefore(contract.getStartDate())) return SheetHistory.PROTECTED;
        }
        return result;
    }

    /*
     * Thao tác chính đi qua «contract.getSheetLeaseKey», «contract.getStatus», «contract.getOwnerSignatureJson», «contract.getTenantSignatureJson», «lease.getFinalElectricityReading».
     * Đầu vào gồm «lease» (RoomTenancy), «contract» (RentalContract).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.checkSheetHistory».
     * H08880 · room_bills, room_utility_readings.
     */
    private boolean canReviewSheetHistory(RoomTenancy lease, RentalContract contract) {
        return contract != null && contract.getSheetLeaseKey() != null && "CLOSED".equals(contract.getStatus())
                && contract.getOwnerSignatureJson() == null && contract.getTenantSignatureJson() == null
                && lease.getFinalElectricityReading() == null && lease.getFinalWaterReading() == null
                && !bills.existsByTenancyId(lease.getId()) && !utilityReadings.existsByTenancyId(lease.getId());
    }

    /*
     * Thao tác chính đi qua «requireNoCurrentTenancy», «newTenancy», «lease.setContractId», «contract.getId», «draft.primary».
     * Đầu vào gồm «room» (Room), «contract» (RentalContract), «draft» (RoomSheetManagementData.Draft).
     * Điểm gọi trong mã gồm «RentalContractService.recordSheetManagement».
     * H08881 · room_tenancies.
     */
    void attachSheetManagement(Room room, RentalContract contract, RoomSheetManagementData.Draft draft) {
        requireNoCurrentTenancy(room);
        var lease = newTenancy(room);
        lease.setContractId(contract.getId());
        var primary = draft.primary();
        lease.addOccupant(primary.name(), primary.phone(), draft.start(), true);
        for (var person : draft.companions()) {
            lease.addOccupant(person.name(), person.phone(), person.arrival(), false);
        }
        tenancies.saveAndFlush(lease);
    }

    /*
     * Thao tác chính đi qua «current».
     * Đầu vào gồm «room» (Room).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(current(room) != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomTenancyService.attachSheetManagement».
     */
    private void requireNoCurrentTenancy(Room room) {
        if (current(room) != null) throw new AppException("Phòng đã có hồ sơ đợt thuê.", HttpStatus.CONFLICT);
    }

    /*
     * Thao tác chính đi qua «contract.getStartDate», «contract.getEndDate», «details.tenantName», «details.tenantPhone», «current».
     * Đầu vào gồm «room» (Room), «contract» (RentalContract), «details» (RentalContractRequest).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(lease.getContractId() != null && !lease.getContractId().equals(contract.getId())) → dừng bằng ngoại lệ», «(!primary.getName().equalsIgnoreCase(tenantName) || !phoneDigits(primary.getPhone()).equals(phoneDigits(tenantPhone))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.record».
     * H08883 · room_tenancies.
     */
    void attach(Room room, RentalContract contract, RentalContractRequest details) {
        var startDate = contract.getStartDate();
        var endDate = contract.getEndDate();
        var tenantName = details.tenantName().trim();
        var tenantPhone = details.tenantPhone().trim();
        var lease = current(room);
        if (lease == null) {
            lease = newTenancy(room, startDate, endDate);
            lease.addOccupant(tenantName, tenantPhone, startDate, true);
        } else {
            if (lease.getContractId() != null && !lease.getContractId().equals(contract.getId())) {
                throw new AppException("Đợt thuê hiện tại của phòng " + room.getRoomNumber() + " đã được liên kết với một hợp đồng khác.", HttpStatus.CONFLICT);
            }
            var primary = lease.getOccupants().get(0);
            if (!primary.getName().equalsIgnoreCase(tenantName) ||
                    !phoneDigits(primary.getPhone()).equals(phoneDigits(tenantPhone))) {
                throw new AppException("Tên hoặc số điện thoại người thuê trong hợp đồng chưa khớp với hồ sơ đợt thuê.", HttpStatus.CONFLICT);
            }
            if (startDate != null && endDate != null) {
                lease.setStartDate(startDate);
                lease.setEndDate(endDate);
            }
        }
        if (!details.additionalOccupants().isEmpty()) {
            attachAdditionalOccupants(lease, details.additionalOccupants());
        }
        lease.setContractId(contract.getId());
        lease.setMonthlyRent(details.rent());
        lease.setDeposit(details.deposit());
        var initialElectricityReading = details.initialElectricityReading() != null
                ? details.initialElectricityReading() : contract.getInitialElectricityReading();
        var initialWaterReading = details.initialWaterReading() != null
                ? details.initialWaterReading() : contract.getInitialWaterReading();
        if (initialElectricityReading != null) {
            lease.setInitialElectricityReading(initialElectricityReading);
        }
        if (initialWaterReading != null) {
            lease.setInitialWaterReading(initialWaterReading);
        }
        if (lease.getId() == null) tenancies.save(lease);
        tenancies.flush();
    }

    /*
     * Thao tác chính đi qua «occupant.occupantId», «lease.getOccupants», «person.getId», «person.isPrimaryTenant», «person.getLeftOn».
     * Đầu vào gồm «lease» (RoomTenancy), «occupants» (List<RentalContractRequest.AdditionalOccupant>).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(joinedOn.isAfter(lease.getEndDate())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomTenancyService.attach».
     */
    private void attachAdditionalOccupants(RoomTenancy lease, List<RentalContractRequest.AdditionalOccupant> occupants) {
        for (var occupant : occupants) {
            if (occupant.occupantId() != null) {
                var existing = lease.getOccupants().stream()
                        .filter(person -> occupant.occupantId().equals(person.getId())
                                && !person.isPrimaryTenant() && person.getLeftOn() == null)
                        .findFirst().orElseThrow(() -> new BadRequestException("Danh sách người ở đã thay đổi. Vui lòng mở lại hợp đồng."));
                existing.setName(checkedName(occupant.name()));
                if (occupant.phone() != null) existing.setPhone(checkedPhone(occupant.phone()));
            } else {
                var joinedOn = lease.getId() == null || lease.getStartDate().isAfter(today()) ? lease.getStartDate() : today();
                if (joinedOn.isAfter(lease.getEndDate())) throw new BadRequestException("Kỳ thuê đã kết thúc, không thể thêm người ở.");
                lease.addOccupant(checkedName(occupant.name()),
                        occupant.phone() == null ? null : checkedPhone(occupant.phone()), joinedOn, false);
            }
        }
    }

    /*
     * Thao tác chính đi qua «current», «lease.getStartDate», «room.getLeaseStartDate», «lease.getEndDate», «room.getLeaseEndDate».
     * Đầu vào gồm «room» (Room).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(lease == null) → trả về sớm», «(lease.getStartDate().equals(room.getLeaseStartDate()) && lease.getEndDate().equals(room.getLeaseEndDate())) → trả về sớm», «(invalid) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.save», «HostRoomsService.updateStatuses», «RentalContractService.activateScheduledContract».
     * H08885 · room_utility_readings.
     */
    void syncDates(Room room) {
        var lease = current(room);
        if (lease == null) return;
        if (lease.getStartDate().equals(room.getLeaseStartDate()) && lease.getEndDate().equals(room.getLeaseEndDate())) return;
        boolean invalid = lease.getOccupants().stream().filter(person -> !person.isPrimaryTenant())
                .anyMatch(person -> person.getJoinedOn().isAfter(room.getLeaseEndDate())
                        || person.getJoinedOn().isBefore(room.getLeaseStartDate()));
        if (invalid) throw new BadRequestException("Kỳ thuê mới phải bao gồm các mốc vào và rời phòng đã ghi nhận.");
        if (!lease.getStartDate().equals(room.getLeaseStartDate()) &&
                utilityReadings.existsByTenancyId(lease.getId())) {
            throw new BadRequestException("Đợt thuê đã có chỉ số điện nước. Không thể đổi ngày bắt đầu thuê.");
        }
        lease.setStartDate(room.getLeaseStartDate());
        lease.setEndDate(room.getLeaseEndDate());
        lease.getOccupants().get(0).setJoinedOn(lease.getStartDate());
    }

    /*
     * Thao tác chính đi qua «close».
     * Đầu vào gồm «room» (Room), «date» · ngày (LocalDate).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «HostRoomsService.finishLease», «RoomTenancyService.close».
     */
    RoomTenancy close(Room room, LocalDate date) {
        return close(room, date, null, null);
    }

    /*
     * Thao tác chính đi qua «current», «lockLegacyContract», «importContract», «lease.getOccupants», «person.getLeftOn».
     * Đầu vào gồm «room» (Room), «date» · ngày (LocalDate), «finalElectricityReading» (BigDecimal), «finalWaterReading» (BigDecimal).
     * Trả về «RoomTenancy» với các giá trị trực tiếp như «null», «lease».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(legacy == null) → trả về sớm», «(lease.getOccupants().stream().anyMatch((person)->person.getLeftOn() != null && person.getLeftOn().isAfter(date))) → dừng bằng ngoại lệ», «(utilityReadings.existsByTenancyIdAndReadOnAfter(lease.getId(), date)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.finishLease», «RoomTenancyService.close».
     * H08887 · room_utility_readings, room_tenancies.
     */
    RoomTenancy close(Room room, LocalDate date, BigDecimal finalElectricityReading, BigDecimal finalWaterReading) {
        var lease = current(room);
        if (lease == null) {
            var legacy = lockLegacyContract(room);
            if (legacy == null) return null;
            lease = importContract(room, legacy);
        }
        if (lease.getOccupants().stream().anyMatch(person -> person.getLeftOn() != null && person.getLeftOn().isAfter(date))) {
            throw new BadRequestException("Ngày trả phòng phải từ ngày rời phòng đã ghi nhận gần nhất.");
        }
        if (utilityReadings.existsByTenancyIdAndReadOnAfter(lease.getId(), date)) {
            throw new BadRequestException("Ngày trả phòng sớm hơn chỉ số điện nước đã ghi. Kiểm tra lại ngày trả phòng hoặc chỉnh ngày ghi chỉ số.");
        }
        if (finalElectricityReading != null) {
            if (finalElectricityReading.signum() < 0) {
                throw new BadRequestException("Chỉ số điện cuối khi trả phòng phải lớn hơn hoặc bằng 0.");
            }
            lease.setFinalElectricityReading(finalElectricityReading);
        }
        if (finalWaterReading != null) {
            if (finalWaterReading.signum() < 0) {
                throw new BadRequestException("Chỉ số nước cuối khi trả phòng phải lớn hơn hoặc bằng 0.");
            }
            lease.setFinalWaterReading(finalWaterReading);
        }
        lease.setActiveRoomId(null);
        lease.setClosedDate(date);
        for (var person : lease.getOccupants()) {
            if (person.getLeftOn() == null && !person.getJoinedOn().isAfter(date)) person.setLeftOn(date);
        }
        tenancies.flush();
        return lease;
    }

    /*
     * Thao tác chính đi qua «resolveCurrent», «today», «lease.getStartDate», «date.isAfter», «date.isBefore».
     * Đầu vào gồm «room» (Room), «key» (String), «date» · ngày (LocalDate).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(date.isAfter(today) || date.isBefore(earliest)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.closeTenancy».
     */
    void checkClose(Room room, String key, LocalDate date) {
        var lease = resolveCurrent(room, key);
        var today = today();
        var earliest = lease.getStartDate().isAfter(today) ? today : lease.getStartDate();
        if (date.isAfter(today) || date.isBefore(earliest)) {
            throw new BadRequestException("Chọn ngày trả phòng từ ngày bắt đầu thuê đến hôm nay.");
        }
    }

    /*
     * Thao tác chính đi qua «resolveCurrent», «request.joinedOn», «date.isBefore», «lease.getStartDate», «date.isAfter».
     * Đầu vào gồm «room» (Room), «key» (String), «request» · yêu cầu (RoomTenancyRequest.Occupant).
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(date.isBefore(lease.getStartDate()) || date.isAfter(lease.getEndDate())) → dừng bằng ngoại lệ», «(exists) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.addOccupant».
     * H08889 · room_tenancies.
     */
    void addOccupant(Room room, String key, RoomTenancyRequest.Occupant request) {
        var lease = resolveCurrent(room, key);
        var date = request.joinedOn();
        if (date.isBefore(lease.getStartDate()) || date.isAfter(lease.getEndDate())) {
            throw new BadRequestException("Ngày vào ở phải nằm trong kỳ thuê.");
        }
        var name = checkedName(request.name());
        var phone = request.phone() == null ? null : checkedPhone(request.phone());
        boolean exists = lease.getOccupants().stream().anyMatch(person -> person.getLeftOn() == null
                && person.getName().equalsIgnoreCase(name) && Objects.equals(phoneDigits(person.getPhone()), phoneDigits(phone)));
        if (exists) throw new AppException("Người này đã có trong danh sách đang ở.", HttpStatus.CONFLICT);
        lease.addOccupant(name, phone, date, false);
        tenancies.flush();
    }

    /*
     * Thao tác chính đi qua «resolveCurrent», «lease.getOccupants», «occupantId.equals», «occupant.getId», «occupant.isPrimaryTenant».
     * Đầu vào gồm «room» (Room), «key» (String), «occupantId» (Long), «date» · ngày (LocalDate).
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(person.getLeftOn() != null) → dừng bằng ngoại lệ», «(date.isBefore(person.getJoinedOn()) || date.isAfter(today())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.markOccupantLeft».
     */
    void markLeft(Room room, String key, Long occupantId, LocalDate date) {
        var lease = resolveCurrent(room, key);
        var person = lease.getOccupants().stream().filter(occupant -> occupantId.equals(occupant.getId()) && !occupant.isPrimaryTenant())
                .findFirst().orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người ở cùng."));
        if (person.getLeftOn() != null) throw new AppException("Người này đã được ghi nhận rời phòng.", HttpStatus.CONFLICT);
        if (date.isBefore(person.getJoinedOn()) || date.isAfter(today())) {
            throw new BadRequestException("Chọn ngày rời phòng từ ngày vào ở đến hôm nay.");
        }
        person.setLeftOn(date);
    }

    /*
     * Thao tác chính đi qua «current», «tenancyKey», «lockLegacyContract», «contractKey», «importContract».
     * Đầu vào gồm «room» (Room), «key» (String).
     * Trả về «RoomTenancy» với các giá trị trực tiếp như «lease».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(lease != null && tenancyKey(lease).equals(key)) → trả về sớm», «(contract != null && contractKey(contract).equals(key)) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomTenancyService.checkClose», «RoomTenancyService.addOccupant», «RoomTenancyService.markLeft».
     */
    private RoomTenancy resolveCurrent(Room room, String key) {
        var lease = current(room);
        if (lease != null && tenancyKey(lease).equals(key)) return lease;
        var contract = lease == null ? lockLegacyContract(room) : null;
        if (contract != null && contractKey(contract).equals(key)) return importContract(room, contract);
        throw new AppException("Đợt thuê hiện tại đã thay đổi. Vui lòng tải lại hồ sơ.", HttpStatus.CONFLICT);
    }

    /*
     * Thao tác chính đi qua «details», «newTenancy», «lease.setStartDate», «contract.getStartDate», «lease.setEndDate».
     * Đầu vào gồm «room» (Room), «contract» (RentalContract).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «RoomBillingService.materialize», «RoomTenancyService.close», «RoomTenancyService.resolveCurrent».
     * H08892 · room_tenancies.
     */
    RoomTenancy importContract(Room room, RentalContract contract) {
        var details = details(contract);
        var lease = newTenancy(room);
        lease.setStartDate(contract.getStartDate());
        lease.setEndDate(contract.getEndDate());
        lease.setContractId(contract.getId());
        lease.setMonthlyRent(details.rent());
        lease.setDeposit(details.deposit());
        BigDecimal handoverElec = contract.getInitialElectricityReading() != null
                ? contract.getInitialElectricityReading()
                : details.initialElectricityReading();
        if (handoverElec != null) {
            lease.setInitialElectricityReading(handoverElec);
        }
        BigDecimal handoverWater = contract.getInitialWaterReading() != null
                ? contract.getInitialWaterReading()
                : details.initialWaterReading();
        if (handoverWater != null) {
            lease.setInitialWaterReading(handoverWater);
        }
        lease.addOccupant(details.tenantName(), details.tenantPhone(), lease.getStartDate(), true);
        if (contract.getClosedAt() != null) {
            lease.setActiveRoomId(null);
            lease.setClosedDate(contract.getClosedAt().toLocalDate());
            lease.getOccupants().get(0).setLeftOn(lease.getClosedDate());
        }
        return tenancies.save(lease);
    }

    /*
     * Thao tác chính đi qua «newTenancy», «room.getLeaseStartDate», «room.getLeaseEndDate».
     * Đầu vào gồm «room» (Room).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «RoomTenancyService.start», «RoomTenancyService.attachSheetManagement», «RoomTenancyService.attach».
     */
    private RoomTenancy newTenancy(Room room) {
        return newTenancy(room, room.getLeaseStartDate(), room.getLeaseEndDate());
    }

    /*
     * Thao tác chính đi qua «lease.setRoomId», «room.getRoomId», «lease.setOwnerId», «ownerId», «lease.setActiveRoomId».
     * Đầu vào gồm «room» (Room), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate).
     * Trả về «RoomTenancy» với các giá trị trực tiếp như «lease».
     * Điểm gọi trong mã gồm «RoomTenancyService.start», «RoomTenancyService.attachSheetManagement», «RoomTenancyService.attach».
     */
    private RoomTenancy newTenancy(Room room, LocalDate startDate, LocalDate endDate) {
        var lease = new RoomTenancy();
        lease.setRoomId(room.getRoomId());
        lease.setOwnerId(ownerId(room));
        lease.setActiveRoomId(room.getRoomId());
        lease.setStartDate(startDate);
        lease.setEndDate(endDate);
        lease.setMonthlyRent(room.getCustomPrice() == null ? room.getRoomType().getPrice() : room.getCustomPrice());
        lease.setDeposit(room.getRoomType().getDeposit());
        return lease;
    }

    /*
     * Thao tác chính đi qua «tenancies.findByActiveRoomIdAndOwnerId», «room.getRoomId», «ownerId».
     * Đầu vào gồm «room» (Room).
     * Trả về «RoomTenancy».
     * Điểm gọi trong mã gồm «RoomTenancyService.requireNoCurrent», «RoomTenancyService.requireNoCurrentTenancy», «RoomTenancyService.attach».
     * H08895 · room_tenancies.
     */
    private RoomTenancy current(Room room) {
        return tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(), ownerId(room)).orElse(null);
    }

    /*
     * Thao tác chính đi qua «contracts.lockActiveForRoom», «room.getRoomId», «ownerId».
     * Đầu vào gồm «room» (Room).
     * Trả về «RentalContract».
     * Điểm gọi trong mã gồm «RoomTenancyService.close», «RoomTenancyService.resolveCurrent».
     * H08896 · rental_contracts.
     */
    private RentalContract lockLegacyContract(Room room) {
        return contracts.lockActiveForRoom(room.getRoomId(), ownerId(room)).stream().findFirst().orElse(null);
    }

    /*
     * Thao tác chính đi qua «room.getProperty».
     * Đầu vào gồm «room» (Room).
     * Trả về «Integer».
     * Điểm gọi trong mã gồm «RoomTenancyService.profile», «RoomTenancyService.requireNoCurrent», «RoomTenancyService.checkNoOverlappingPeriod».
     */
    private Integer ownerId(Room room) {
        return room.getProperty().getOwner().getUserId();
    }

    /*
     * Thao tác chính đi qua «json.readValue», «contract.getDetailsJson».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «RentalContractRequest».
     * Điểm gọi trong mã gồm «RoomTenancyService.importContract», «RoomTenancyService.fromContract», «UtilityModuleService.contractDetails».
     */
    RentalContractRequest details(RentalContract contract) {
        return json.readValue(contract.getDetailsJson(), RentalContractRequest.class);
    }

    /*
     * Thao tác chính đi qua «lease.getInitialElectricityReading», «contract.getInitialElectricityReading», «lease.getInitialWaterReading», «contract.getInitialWaterReading», «tenancyKey».
     * Đầu vào gồm «lease» (RoomTenancy), «contract» (RentalContract).
     * Trả về «Tenancy».
     * Điểm gọi trong mã gồm «RoomTenancyService.versions».
     */
    private Tenancy view(RoomTenancy lease, RentalContract contract) {
        BigDecimal handoverElec = lease.getInitialElectricityReading();
        if (handoverElec == null && contract != null) {
            handoverElec = contract.getInitialElectricityReading();
        }
        BigDecimal handoverWater = lease.getInitialWaterReading();
        if (handoverWater == null && contract != null) {
            handoverWater = contract.getInitialWaterReading();
        }
        return new Tenancy(tenancyKey(lease), lease.getStartDate(), lease.getEndDate(), lease.getClosedDate(),
                lease.getMonthlyRent(), lease.getDeposit(), lease.getContractId(), signedByOwner(contract), signedByTenant(contract),
                contract == null ? null : contract.effectiveSourceType().name(),
                contract != null && Boolean.TRUE.equals(contract.getExternalSignedConfirmed()),
                contract == null ? null : contract.getStatus(),
                handoverElec,
                lease.getFinalElectricityReading(),
                handoverWater,
                lease.getFinalWaterReading(),
                lease.getOccupants().stream().map(person -> new Occupant(person.getId(), person.getName(), person.getPhone(),
                        person.getJoinedOn(), person.getLeftOn(), person.isPrimaryTenant())).toList(), managementOnly(contract));
    }

    /*
     * Thao tác chính đi qua «details», «contract.getClosedAt», «contract.getInitialElectricityReading», «details.initialElectricityReading», «contract.getInitialWaterReading».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «Tenancy».
     */
    private Tenancy fromContract(RentalContract contract) {
        var details = details(contract);
        var closed = contract.getClosedAt() == null ? null : contract.getClosedAt().toLocalDate();
        BigDecimal handoverElec = contract.getInitialElectricityReading() != null
                ? contract.getInitialElectricityReading()
                : details.initialElectricityReading();
        BigDecimal handoverWater = contract.getInitialWaterReading() != null
                ? contract.getInitialWaterReading()
                : details.initialWaterReading();
        return new Tenancy(contractKey(contract), contract.getStartDate(), contract.getEndDate(), closed,
                details.rent(), details.deposit(), contract.getId(), signedByOwner(contract), signedByTenant(contract),
                contract.effectiveSourceType().name(),
                Boolean.TRUE.equals(contract.getExternalSignedConfirmed()),
                contract.getStatus(),
                handoverElec,
                null,
                handoverWater,
                null,
                List.of(new Occupant(null, details.tenantName(), details.tenantPhone(), contract.getStartDate(), closed, true)), managementOnly(contract));
    }

    /*
     * Thao tác chính đi qua «contract.getSheetLeaseKey».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.view», «RoomTenancyService.fromContract».
     */
    private boolean managementOnly(RentalContract contract) {
        return contract != null && contract.getSheetLeaseKey() != null;
    }

    /*
     * Thao tác chính đi qua «contract.getOwnerSignatureJson».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.view», «RoomTenancyService.fromContract».
     */
    private boolean signedByOwner(RentalContract contract) {
        return contract != null && contract.getOwnerSignatureJson() != null;
    }

    /*
     * Thao tác chính đi qua «contract.getTenantSignatureJson».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomTenancyService.view», «RoomTenancyService.fromContract».
     */
    private boolean signedByTenant(RentalContract contract) {
        return contract != null && contract.getTenantSignatureJson() != null;
    }

    /*
     * Thao tác chính đi qua «tenancy.getId».
     * Đầu vào gồm «tenancy» (RoomTenancy).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomTenancyService.resolveCurrent», «RoomTenancyService.view».
     */
    private String tenancyKey(RoomTenancy tenancy) { return "t-" + tenancy.getId(); }
    /*
     * Thao tác chính đi qua «contract.getId».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomTenancyService.resolveCurrent», «RoomTenancyService.fromContract».
     */
    private String contractKey(RentalContract contract) { return "c-" + contract.getId(); }

    /*
     * Thao tác chính đi qua «value.trim», «name.length».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «name».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(name.length() < 2) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomTenancyService.start», «RoomTenancyService.attachAdditionalOccupants», «RoomTenancyService.addOccupant».
     */
    private String checkedName(String value) {
        var name = value.trim();
        if (name.length() < 2) throw new BadRequestException("Nhập họ tên có ít nhất 2 ký tự.");
        return name;
    }

    /*
     * Thao tác chính đi qua «phoneDigits», «value.trim».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(phoneDigits(value).length() < 8) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomTenancyService.start», «RoomTenancyService.attachAdditionalOccupants», «RoomTenancyService.addOccupant».
     */
    private String checkedPhone(String value) {
        if (phoneDigits(value).length() < 8) throw new BadRequestException("Nhập số điện thoại hợp lệ.");
        return value.trim();
    }

    /*
     * Thao tác chính đi qua «value.replaceAll», «digits.startsWith», «digits.length», «digits.substring».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RoomTenancyService.attach», «RoomTenancyService.addOccupant», «RoomTenancyService.checkedPhone».
     */
    static String phoneDigits(String value) {
        var digits = value == null ? "" : value.replaceAll("\\D", "");
        return digits.startsWith("84") && digits.length() == 11 ? "0" + digits.substring(2) : digits;
    }
}
