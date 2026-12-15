package org.hlrcs.service;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomRequest;
import org.hlrcs.dto.request.RoomLayoutRequest;
import org.hlrcs.dto.request.RoomSetupRequest;
import org.hlrcs.dto.request.RoomTenancyRequest;
import org.hlrcs.dto.request.RoomVisibilityRequest;
import org.hlrcs.dto.response.HostRoomsResponse;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;

@Service @RequiredArgsConstructor
public class HostRoomsService {
    @org.springframework.beans.factory.annotation.Autowired private HostPlanService hostPlans;
    @org.springframework.beans.factory.annotation.Autowired private RoomRealtime realtime;
    @org.springframework.beans.factory.annotation.Autowired private RoomDepositReservations reservations;
    @org.springframework.beans.factory.annotation.Autowired private DepositLogRepository deposits;
    private final AuthService auth;
    private final UserRepository users;
    private final RoomRepository rooms;
    private final PropertyRepository properties;
    private final RoomTypeRepository types;
    private final HostRoomTypeService typeService;
    private final RoomMapping mapper;
    private final RentalContractService rentalContracts;
    private final RoomTenancyService tenancies;
    private final UtilityModuleService utilityModuleService;

    public record SetupResult(Map<Integer, Integer> createdTypes, List<HostRoomsResponse.RoomSummary> rooms) { }
    public record TenancyResult(HostRoomsResponse.RoomSummary room, RoomTenancyService.Profile profile) { }

    @Transactional(readOnly = true)
    public RoomTenancyService.Profile tenancyProfile(Integer id) {
        return tenancies.profile(owned(id));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TenancyResult startTenancy(Integer id, RoomTenancyRequest request) {
        var room = ownedForTenancyUpdate(id);
        applyLease(room, "OCCUPIED", request.startDate(), request.endDate(), true);
        tenancies.start(room, request);
        if (!"OCCUPIED".equals(room.getStatus())) invalidate(room.getRoomType());
        room.setStatus("OCCUPIED");
        if(reservations!=null)reservations.completeWhenOccupied(room);
        room.setConfirmedAt(LocalDateTime.now());
        realtime.room(room);
        return new TenancyResult(mapper.summary(room), tenancies.profile(room));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public RoomTenancyService.Profile addOccupant(Integer id, String key, RoomTenancyRequest.Occupant request) {
        var room = ownedForTenancyUpdate(id);
        tenancies.addOccupant(room, key, request);
        realtime.room(room);
        return tenancies.profile(room);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public RoomTenancyService.Profile markOccupantLeft(Integer id, String key, Long occupantId, RoomTenancyRequest.Dated request) {
        var room = ownedForTenancyUpdate(id);
        tenancies.markLeft(room, key, occupantId, request.date());
        realtime.room(room);
        return tenancies.profile(room);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TenancyResult closeTenancy(Integer id, String key, RoomTenancyRequest.Dated request) {
        var room = ownedForTenancyUpdate(id);
        tenancies.checkClose(room, key, request.date());
        finishLease(room, request.date(), request.finalElectricityReading(), request.finalWaterReading());
        invalidate(room.getRoomType());
        applyLease(room, "VACANT", null, null, false);
        room.setStatus(reservations==null?"VACANT":reservations.afterCheckout(room));
        room.setConfirmedAt(LocalDateTime.now());
        realtime.room(room);
        return new TenancyResult(mapper.summary(room), tenancies.profile(room));
    }

    private Room ownedForTenancyUpdate(Integer id) {
        users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var room = owned(id);
        active(room.getProperty());
        return room;
    }

    private void finishLease(Room room, java.time.LocalDate date) {
        finishLease(room, date, null, null);
    }

    private void finishLease(Room room, java.time.LocalDate date, java.math.BigDecimal finalElectricityReading, java.math.BigDecimal finalWaterReading) {
        if(reservations!=null)reservations.completeWhenOccupied(room);
        var closedLease = tenancies.close(room, date, finalElectricityReading, finalWaterReading);
        rentalContracts.close(room);
        if (closedLease != null && finalElectricityReading != null) {
            utilityModuleService.finalizeCheckoutElectricityIfPossible(room, closedLease, date, finalElectricityReading);
        }
        if (closedLease != null && finalWaterReading != null) {
            utilityModuleService.finalizeCheckoutWaterIfPossible(room, closedLease, date, finalWaterReading);
        }
    }

    @Transactional(isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class)
    public SetupResult createSetup(RoomSetupRequest request, List<MultipartFile> photos) {
        int photoCount = request.types().stream().mapToInt(RoomSetupRequest.NewType::photoCount).sum();
        if (photoCount != photos.size() || photoCount > 40 ||
                photos.stream().mapToLong(MultipartFile::getSize).sum() > 80L * 1024 * 1024) {
            throw new BadRequestException("Kiểm tra số ảnh đã chọn. Mỗi đợt tối đa 40 ảnh và tổng 80 MB.");
        }
        var localIds = new HashSet<Integer>();
        for (var draft : request.types()) {
            if (!localIds.add(draft.localId()) || !request.propertyId().equals(draft.details().propertyId())) {
                throw new BadRequestException("Loại phòng bị lặp hoặc không khớp nhà trọ đang thiết lập.");
            }
        }
        for (var draft : request.rooms()) {
            if (draft.roomTypeId() == 0 || (draft.roomTypeId() < 0 && !localIds.contains(draft.roomTypeId()))) {
                throw new BadRequestException("Chưa gán loại phòng hợp lệ cho phòng " + draft.roomNumber() + ".");
            }
        }

        var createdTypes = new HashMap<Integer, Integer>();
        int photoOffset = 0;
        for (var draft : request.types()) {
            int nextOffset = photoOffset + draft.photoCount();
            try {
                var created = typeService.save(draft.details(), null, photos.subList(photoOffset, nextOffset));
                createdTypes.put(draft.localId(), created.roomTypeId());
            } catch (AppException error) {
                throw new AppException(draft.details().roomType().trim() + " · " + error.getMessage(), error.getStatus());
            }
            photoOffset = nextOffset;
        }
        if (request.rooms().isEmpty()) return new SetupResult(createdTypes, List.of());

        var roomDrafts = request.rooms().stream().map(draft -> new RoomLayoutRequest.Draft(
                createdTypes.getOrDefault(draft.roomTypeId(), draft.roomTypeId()), draft.roomNumber(), draft.floor())).toList();
        return new SetupResult(createdTypes, layout(new RoomLayoutRequest(request.propertyId(), roomDrafts)));
    }

    @Transactional(readOnly=true)
    public HostRoomsResponse list(Integer propertyId,Integer typeId) {
        return list(propertyId,typeId,false);
    }
    @Transactional(readOnly=true)
    public HostRoomsResponse list(Integer propertyId,Integer typeId,boolean compact) {
        var data=typeService.getRoomTypes(propertyId);
        if(typeId!=null&&data.roomTypes().stream().noneMatch(type->type.roomTypeId().equals(typeId)))throw new ResourceNotFoundException("Không tìm thấy loại phòng trong nhà trọ của bạn.");
        var rows=data.roomTypes().stream().flatMap(type->type.rooms().stream()).sorted(java.util.Comparator.comparing(org.hlrcs.dto.response.HostRoomsResponse.RoomSummary::roomNumber)).toList();
        return new HostRoomsResponse(data.properties(),data.pendingRegistrationCount(),compact?data.roomTypes().stream().map(org.hlrcs.dto.response.HostRoomTypesResponse.RoomTypeSummary::withoutNestedRooms).toList():data.roomTypes(),rows);
    }
    private Room owned(Integer id) {
        return rooms.findById(id).filter(room->room.getProperty().getOwner().getUserId().equals(auth.getCurrentUser().getUserId()))
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ của bạn."));
    }
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public HostRoomsResponse.RoomSummary save(Integer id,RoomRequest value) {
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var type=types.findById(value.roomTypeId()).filter(row->row.getProperty().getOwner().getUserId().equals(owner.getUserId()))
                .orElseThrow(()->new ResourceNotFoundException("Loại phòng liên kết không tồn tại hoặc không thuộc nhà trọ của bạn."));
        var property=type.getProperty();
        if(!"ACTIVE".equalsIgnoreCase(property.getStatus())||(property.getRegistration()!=null&&property.getRegistration().getStatus()!=RegistrationStatus.APPROVED))throw new AppException("Nhà trọ chưa được phê duyệt hoặc chưa hoạt động.",HttpStatus.CONFLICT);
        if (id == null) hostPlans.checkRooms(owner.getUserId(), 1);
        if(value.customPrice()==null&&(type.getPrice()==null||type.getPrice().signum()<=0))throw new BadRequestException("Loại phòng chưa có giá hợp lệ. Hãy cập nhật loại phòng hoặc nhập giá riêng.");
        var room=id==null?Room.builder().property(property).build():owned(id);
        if(!room.getProperty().getPropertyId().equals(property.getPropertyId()))throw new BadRequestException("Không được chuyển phòng sang nhà trọ khác.");
        String number=RoomRules.number(value.roomNumber());
        String floor=RoomRules.floor(value.floor());
        // Existing duplicates can still be edited without changing their room numbers.
        if (id == null || !number.equalsIgnoreCase(room.getRoomNumber())) {
            RoomRules.reserveNumber(RoomRules.numberKeys(rooms.findRoomNumbers(property.getPropertyId(), id == null ? -1 : id)), number);
        }
        if("DEPOSITED".equals(value.status())&&id==null)throw new BadRequestException("Chỉ đơn cọc đã xác nhận mới tạo trạng thái Đã đặt cọc.");
        if(id!=null&&reservations!=null)reservations.checkEdit(room,value.status());
        if (id == null && "OCCUPIED".equals(value.status())) {
            throw new BadRequestException("Không thể tạo phòng ở trạng thái Đang thuê khi chưa có hợp đồng. Hãy tạo phòng ở trạng thái Còn trống rồi lập hoặc tải lên hợp đồng thuê phòng.");
        }
        if (id != null && !"OCCUPIED".equals(room.getStatus()) && "OCCUPIED".equals(value.status())) {
            throw new BadRequestException("Mọi phòng chuyển sang Đang thuê bắt buộc phải có hợp đồng thuê phòng hợp lệ. Vui lòng sử dụng chức năng Cập nhật trạng thái phòng.");
        }
        var oldType = room.getRoomType();
        boolean inventoryChanged = id == null || oldType == null || !oldType.getRoomTypeId().equals(type.getRoomTypeId()) || !java.util.Objects.equals(room.getStatus(),value.status());
        if (inventoryChanged) {
            invalidate(type);
            if (oldType != null && !oldType.getRoomTypeId().equals(type.getRoomTypeId())) invalidate(oldType);
        }
        if(id!=null){
            rentalContracts.validateDates(room,value.status(),value.leaseStartDate(),value.leaseEndDate());
            if("VACANT".equals(value.status()))finishLease(room, RoomTenancyService.today());
        }
        room.setConfirmedAt(LocalDateTime.now());
        applyLease(room,value.status(),value.leaseStartDate(),value.leaseEndDate(),false);
        if (id != null && "OCCUPIED".equals(value.status()) && room.getLeaseStartDate() != null && room.getLeaseEndDate() != null) {
            tenancies.syncDates(room);
        }
        room.setRoomType(type);room.setRoomNumber(number);room.setFloor(floor);room.setStatus("VACANT".equals(value.status())&&reservations!=null?reservations.afterCheckout(room):value.status());room.setCustomPrice(value.customPrice());
        try{rooms.saveAndFlush(room);}catch(org.springframework.dao.DataIntegrityViolationException error){throw new AppException("Số phòng đã tồn tại. Vui lòng tải lại và chọn ký hiệu khác.",HttpStatus.CONFLICT);}
        if (id == null) hostPlans.quotaChanged(owner.getUserId());
        realtime.room(room);
        return mapper.summary(room);
    }
    private void invalidate(org.hlrcs.entity.RoomType type) {
        type.setAvailabilityConfirmedAt(null);
        type.setAvailabilityConfirmedBy(null);
    }
    void active(org.hlrcs.entity.Property property){
        if(!"ACTIVE".equalsIgnoreCase(property.getStatus())||(property.getRegistration()!=null&&property.getRegistration().getStatus()!=RegistrationStatus.APPROVED))
            throw new AppException("Nhà trọ chưa được phê duyệt hoặc chưa hoạt động.",HttpStatus.CONFLICT);
    }
    static void applyLease(Room room,String status,java.time.LocalDate start,java.time.LocalDate end,boolean requireDates){
        if("VACANT".equals(status)||"DEPOSITED".equals(status)){room.setLeaseStartDate(null);room.setLeaseEndDate(null);return;}
        if(!"OCCUPIED".equals(status))throw new BadRequestException("Trạng thái phòng không hợp lệ.");
        // Legacy occupied rooms may still be edited/reconfirmed without inventing dates.
        if(!requireDates&&"OCCUPIED".equals(room.getStatus())&&start==null&&end==null)return;
        if(start==null||end==null)throw new BadRequestException("Vui lòng nhập ngày bắt đầu và ngày kết thúc thuê.");
        if(start.getYear()<1||start.getYear()>9999||end.getYear()<1||end.getYear()>9999)throw new BadRequestException("Ngày thuê không hợp lệ.");
        if(end.isBefore(start))throw new BadRequestException("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu thuê.");
        room.setLeaseStartDate(start);room.setLeaseEndDate(end);
    }

    void checkSheetStatusChange(Room room) {
        if("DEPOSITED".equals(room.getStatus()))throw new AppException("Phòng đã đặt cọc; cần nhận phòng trên NestHub trước khi đồng bộ trạng thái.",HttpStatus.CONFLICT);
        active(room.getProperty());
        // A roster edit cannot close a managed tenancy or contract.
        tenancies.requireNoCurrent(room);
    }

    void applySheetStatus(Room room, String status, java.time.LocalDate start, java.time.LocalDate end) {
        if("DEPOSITED".equals(room.getStatus()))throw new AppException("Phòng đã đặt cọc; không ghi đè từ bảng tính.",HttpStatus.CONFLICT);
        if ("OCCUPIED".equals(status) && start == null && end == null) {
            // The roster confirms occupancy alone. No lease dates or tenant records are fabricated.
            room.setLeaseStartDate(null);
            room.setLeaseEndDate(null);
        } else {
            applyLease(room, status, start, end, true);
        }
        invalidate(room.getRoomType());
        room.setStatus(status);
        room.setConfirmedAt(null);
        realtime.room(room);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED, rollbackFor=Exception.class)
    public java.util.List<HostRoomsResponse.RoomSummary> updateStatuses(org.hlrcs.dto.request.RoomStatusRequest value){
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var ids=new java.util.LinkedHashSet<>(value.roomIds());
        if(ids.isEmpty()||ids.size()>200||ids.size()!=value.roomIds().size())throw new BadRequestException("Chọn từ 1 đến 200 phòng khác nhau.");
        var selected=rooms.findForStatusUpdate(ids,owner.getUserId(),value.propertyId());
        if(selected.size()!=ids.size()||selected.stream().anyMatch(room->!room.getProperty().getOwner().getUserId().equals(owner.getUserId())||!room.getProperty().getPropertyId().equals(value.propertyId())))
            throw new ResourceNotFoundException("Có phòng không tồn tại hoặc không thuộc nhà trọ của bạn. Chưa cập nhật phòng nào.");
        // Validate all targets before mutating the managed entities.
        for(var room:selected){active(room.getProperty());if(reservations!=null)reservations.checkEdit(room,value.status());}
        var drafts=new java.util.HashMap<Integer,org.hlrcs.dto.request.RentalContractRequest>();
        if ("OCCUPIED".equals(value.status())) {
            if (value.contracts() == null || value.contracts().isEmpty()) {
                throw new BadRequestException("Mọi phòng chuyển sang Đang thuê bắt buộc phải được liên kết với một hợp đồng thuê phòng hợp lệ trên NestHub.");
            }
            if (value.contracts().size() != ids.size()) {
                throw new BadRequestException("Cần một hợp đồng riêng hợp lệ cho mỗi phòng chuyển sang Đang thuê.");
            }
            for (var draft : value.contracts()) {
                if (!ids.contains(draft.roomId()) || drafts.put(draft.roomId(), draft) != null) {
                    throw new BadRequestException("Danh sách hợp đồng có phòng không khớp hoặc bị trùng.");
                }
            }
        } else if (value.contracts() != null && !value.contracts().isEmpty()) {
            throw new BadRequestException("Không gửi kèm hợp đồng khi chuyển phòng sang Còn trống.");
        }

        var roomDates = new java.util.HashMap<Integer, java.time.LocalDate[]>();
        if ("OCCUPIED".equals(value.status())) {
            for (var room : selected) {
                var draft = drafts.get(room.getRoomId());
                var start = draft.startDate() != null ? draft.startDate() : value.leaseStartDate();
                var end = draft.endDate() != null ? draft.endDate() : value.leaseEndDate();
                applyLease(new Room(), "OCCUPIED", start, end, true);
                rentalContracts.validateDates(room, "OCCUPIED", start, end);
                tenancies.checkNoOverlappingPeriod(room, start, end);
                roomDates.put(room.getRoomId(), new java.time.LocalDate[]{start, end});
            }
        }

        var confirmed = LocalDateTime.now();
        var today = RoomTenancyService.today();
        for (var room : selected) {
            if ("VACANT".equals(value.status())) {
                if (!java.util.Objects.equals(room.getStatus(), "VACANT")) invalidate(room.getRoomType());
                finishLease(room, today);
                applyLease(room, "VACANT", null, null, false);
                room.setStatus(reservations==null?"VACANT":reservations.afterCheckout(room));
                room.setConfirmedAt(confirmed);
            } else {
                var draft = drafts.get(room.getRoomId());
                var dates = roomDates.get(room.getRoomId());
                var start = dates[0];
                var end = dates[1];
                boolean scheduled = start.isAfter(today) && !"OCCUPIED".equals(room.getStatus());
                if (!scheduled) {
                    if (!java.util.Objects.equals(room.getStatus(), "OCCUPIED")) invalidate(room.getRoomType());
                    applyLease(room, "OCCUPIED", start, end, true);
                    room.setStatus("OCCUPIED");
                    room.setConfirmedAt(confirmed);
                    tenancies.syncDates(room);
                }
                rentalContracts.record(room, draft, start, end);
            }
        }
        rooms.saveAllAndFlush(selected);
        selected.forEach(realtime::room);
        return mapper.summaries(owner.getUserId(), selected);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public java.util.List<HostRoomsResponse.RoomSummary> layout(org.hlrcs.dto.request.RoomLayoutRequest request) {
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var property=properties.findById(request.propertyId()).filter(p->p.getOwner().getUserId().equals(owner.getUserId()))
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        active(property);
        hostPlans.checkRooms(owner.getUserId(), request.rooms().size());
        var available=types.findByProperty_PropertyId(property.getPropertyId()).stream().collect(java.util.stream.Collectors.toMap(org.hlrcs.entity.RoomType::getRoomTypeId,t->t));
        var existing = RoomRules.numberKeys(rooms.findRoomNumbers(property.getPropertyId(), -1));
        var created=new java.util.ArrayList<Room>();
        for(var row:request.rooms()) {
            var type=available.get(row.roomTypeId());
            if(type==null)throw new ResourceNotFoundException("Loại phòng không thuộc nhà trọ này. Chưa tạo phòng nào.");
            if(type.getPrice()==null||type.getPrice().signum()<=0)throw new BadRequestException("Loại phòng phải có giá hợp lệ trước khi tạo phòng.");
            var number=RoomRules.number(row.roomNumber());var floor=RoomRules.floor(row.floor());
            RoomRules.reserveNumber(existing, number);
            created.add(Room.builder().property(property).roomType(type).roomNumber(number).floor(floor).status("VACANT").publicVisible(false).build());
        }
        created.stream().map(Room::getRoomType).distinct().forEach(this::invalidate);
        try{rooms.saveAllAndFlush(created);}catch(org.springframework.dao.DataIntegrityViolationException e){throw new AppException("Có số phòng đã tồn tại. Tải lại dữ liệu và kiểm tra danh sách.",HttpStatus.CONFLICT);}
        hostPlans.quotaChanged(owner.getUserId());
        created.forEach(realtime::room);
        return mapper.summaries(owner.getUserId(), created);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public java.util.List<HostRoomsResponse.RoomSummary> publish(org.hlrcs.dto.request.RoomPublicationRequest request) {
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var property=properties.findById(request.propertyId()).filter(p->p.getOwner().getUserId().equals(owner.getUserId()))
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        active(property);
        var ids=new java.util.HashSet<>(request.roomIds());
        if(ids.size()!=request.roomIds().size())throw new BadRequestException("Danh sách phòng bị trùng.");
        var inventory=rooms.findByProperty_Owner_UserIdOrderByRoomNumberAsc(owner.getUserId()).stream()
                .filter(r->r.getProperty().getPropertyId().equals(property.getPropertyId())).toList();
        if(!inventory.stream().map(Room::getRoomId).collect(java.util.stream.Collectors.toSet()).containsAll(ids))
            throw new ResourceNotFoundException("Có phòng không thuộc nhà trọ của bạn. Chưa cập nhật phòng nào.");
        for (var room : inventory) setRoomVisibility(room, ids.contains(room.getRoomId()));
        rooms.saveAllAndFlush(inventory);
        inventory.forEach(realtime::room);
        return mapper.summaries(owner.getUserId(), inventory);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public List<HostRoomsResponse.RoomSummary> updateVisibility(RoomVisibilityRequest request) {
        var owner = users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var ids = new HashSet<>(request.roomIds());
        if (ids.size() != request.roomIds().size()) {
            throw new BadRequestException("Danh sách phòng bị trùng.");
        }
        var selected = rooms.findForStatusUpdate(ids, owner.getUserId(), request.propertyId());
        if (selected.size() != ids.size()) {
            throw new ResourceNotFoundException("Có phòng không thuộc nhà trọ của bạn. Chưa cập nhật phòng nào.");
        }
        active(selected.get(0).getProperty());
        for (var room : selected) setRoomVisibility(room, request.publicVisible());
        rooms.flush();
        return mapper.summaries(owner.getUserId(), selected);
    }

    private void setRoomVisibility(Room room, boolean visible) {
        if (room.isPublicVisible() != visible) {
            invalidate(room.getRoomType());
            realtime.room(room); // Notify previous public viewers before hiding.
            room.setPublicVisible(visible);
            realtime.room(room);
        }
    }

    @Transactional(isolation=Isolation.READ_COMMITTED)
    public void delete(Integer id) {
        var owner = users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();var room=owned(id);
        if("OCCUPIED".equals(room.getStatus())||"DEPOSITED".equals(room.getStatus())||deposits!=null&&deposits.existsByActiveRoomId(id))throw new AppException("Phòng đang có người thuê hoặc đang giữ cọc. Cần xử lý hồ sơ trước khi xóa.",HttpStatus.CONFLICT);
        invalidate(room.getRoomType());
        realtime.room(room);
        rooms.delete(room);rooms.flush();
        hostPlans.quotaChanged(owner.getUserId());
    }
}
