/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · phòng · dịch vụ.
 * Phụ thuộc nội bộ gồm «RoomLayoutRequest.java», «RoomRequest.java», «RoomSetupRequest.java», «RoomTenancyRequest.java», «RoomVisibilityRequest.java», «HostRoomsResponse.java», «Room.java».
 * Được tham chiếu từ «HostRoomsController.java», «RoomSheetSyncService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostRoomsService», «SetupResult», «TenancyResult», «tenancyProfile», «startTenancy», «addOccupant», «markOccupantLeft».
 * HostRoomsService.java · F01782 · docs/modules/M05.md. Bảng liên quan gồm users, room_types, properties, deposit_logs.
 */
package org.hlrcs.service;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomRequest;
import org.hlrcs.dto.request.RoomStatusRequest;
import org.hlrcs.dto.request.RoomLayoutRequest;
import org.hlrcs.dto.request.RoomSetupRequest;
import org.hlrcs.dto.request.RoomTenancyRequest;
import org.hlrcs.dto.request.RoomVisibilityRequest;
import org.hlrcs.dto.response.HostRoomsResponse;
import org.hlrcs.entity.Room;
import org.hlrcs.entity.RoomTenancy;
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

/* Cung cấp «HostRoomsService» trong phạm vi chủ trọ · phòng · dịch vụ. */
@Service @RequiredArgsConstructor
public class HostRoomsService {
    @org.springframework.beans.factory.annotation.Autowired private ContractRenewals renewals;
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
    private final CheckoutSettlements settlements;
    @org.springframework.beans.factory.annotation.Autowired private jakarta.persistence.EntityManager roomResetEntityManager;

    public record ResetInventory(@jakarta.validation.constraints.NotBlank String propertyName,
                                 @jakarta.validation.constraints.Min(1) int expectedCount) {}
    @Transactional(isolation=Isolation.READ_COMMITTED,rollbackFor=Exception.class)
    public int resetInventory(Integer propertyId,ResetInventory confirmation){
        int owner=auth.getCurrentUser().getUserId();users.findForRegistrationUpdate(owner).orElseThrow();
        var property=properties.findById(propertyId).filter(p->p.getOwner().getUserId().equals(owner))
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));
        if(!property.getName().strip().equals(confirmation.propertyName().strip()))throw new BadRequestException("Nhập đúng tên nhà trọ để xác nhận xóa toàn bộ phòng.");
        var inventory=rooms.findManagedRooms(owner,propertyId);if(inventory.isEmpty())throw new BadRequestException("Nhà trọ chưa có phòng để xóa.");
        if(inventory.size()!=confirmation.expectedCount())throw new AppException("Danh sách phòng đã thay đổi. Hãy mở lại xác nhận và kiểm tra số phòng.",HttpStatus.CONFLICT);
        var ids=new java.util.HashSet<>(inventory.stream().map(Room::getRoomId).toList());
        inventory=rooms.findForStatusUpdate(ids,owner,propertyId);
        if(inventory.stream().anyMatch(r->!"VACANT".equals(r.getStatus())))throw new AppException("Có phòng đang thuê hoặc đã đặt cọc. Không xóa phòng nào.",HttpStatus.CONFLICT);
        // Check every mapped room reference, including closed contracts, cancelled deposits and settled bills.
        // A configuration reset must never erase tenancy or financial history.
        for(var entity:roomResetEntityManager.getMetamodel().getEntities()){
            if(entity.getJavaType()==Room.class)continue;
            for(var attribute:entity.getSingularAttributes()){
                String path=attribute.getJavaType()==Room.class?attribute.getName()+".roomId"
                        :attribute.getName().equals("roomId")?attribute.getName():null;
                if(path!=null&&roomResetEntityManager.createQuery("select count(e) from "+entity.getName()+" e where e."+path+" in :ids",Long.class).setParameter("ids",ids).getSingleResult()>0)
                    throw new AppException("Danh sách phòng đã có dữ liệu liên quan (hợp đồng, người thuê, cọc, công nợ hoặc lịch sử). Không xóa phòng nào; vui lòng xử lý từng hồ sơ.",HttpStatus.CONFLICT);
            }
        }
        inventory.stream().map(Room::getRoomType).distinct().forEach(this::invalidate);
        inventory.forEach(realtime::room);
        try{rooms.deleteAll(inventory);rooms.flush();}catch(org.springframework.dao.DataIntegrityViolationException error){throw new AppException("Phòng còn dữ liệu liên quan trong hệ thống. Không xóa phòng nào.",HttpStatus.CONFLICT);}
        hostPlans.quotaChanged(owner);
        return ids.size();
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SetupResult». */
    public record SetupResult(Map<Integer, Integer> createdTypes, List<HostRoomsResponse.RoomSummary> rooms) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý đợt thuê. */
    public record TenancyResult(HostRoomsResponse.RoomSummary room, RoomTenancyService.Profile profile) { }

    /*
     * Thao tác chính đi qua «tenancies.profile», «owned».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «RoomTenancyService.Profile».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostRoomsController.tenancyProfile».
     */
    @Transactional(readOnly = true)
    public RoomTenancyService.Profile tenancyProfile(Integer id) {
        return tenancies.profile(owned(id));
    }

    /*
     * Thao tác chính đi qua «ownedForTenancyUpdate», «applyLease», «request.startDate», «request.endDate», «tenancies.start».
     * Đầu vào gồm «id» · định danh (Integer), «request» · yêu cầu (RoomTenancyRequest).
     * Trả về «TenancyResult».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostRoomsController.startTenancy».
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TenancyResult startTenancy(Integer id, RoomTenancyRequest request) {
        var room = ownedForTenancyUpdate(id);
        if(reservations!=null)reservations.checkEdit(room,"OCCUPIED");
        applyLease(room, "OCCUPIED", request.startDate(), request.endDate(), true);
        tenancies.start(room, request);
        if (!"OCCUPIED".equals(room.getStatus())) invalidate(room.getRoomType());
        room.setStatus("OCCUPIED");
        if(reservations!=null)reservations.completeWhenOccupied(room);
        room.setConfirmedAt(LocalDateTime.now());
        realtime.room(room);
        return new TenancyResult(mapper.summary(room), tenancies.profile(room));
    }

    /*
     * Thao tác chính đi qua «ownedForTenancyUpdate», «tenancies.addOccupant», «realtime.room», «tenancies.profile».
     * Đầu vào gồm «id» · định danh (Integer), «key» (String), «request» · yêu cầu (RoomTenancyRequest.Occupant).
     * Trả về «RoomTenancyService.Profile».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostRoomsController.addOccupant».
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public RoomTenancyService.Profile addOccupant(Integer id, String key, RoomTenancyRequest.Occupant request) {
        var room = ownedForTenancyUpdate(id);
        tenancies.addOccupant(room, key, request);
        realtime.room(room);
        return tenancies.profile(room);
    }

    /*
     * Thao tác chính đi qua «ownedForTenancyUpdate», «tenancies.markLeft», «request.date», «realtime.room», «tenancies.profile».
     * Đầu vào gồm «id» · định danh (Integer), «key» (String), «occupantId» (Long), «request» · yêu cầu (RoomTenancyRequest.Dated).
     * Trả về «RoomTenancyService.Profile».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostRoomsController.markOccupantLeft».
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public RoomTenancyService.Profile markOccupantLeft(Integer id, String key, Long occupantId, RoomTenancyRequest.Dated request) {
        var room = ownedForTenancyUpdate(id);
        tenancies.markLeft(room, key, occupantId, request.date());
        realtime.room(room);
        return tenancies.profile(room);
    }

    /*
     * Kiểm tra khóa đợt thuê và ngày đóng trước khi chốt chỉ số. Trạng thái sau trả phòng còn phụ thuộc giữ chỗ, nên không phải lúc nào cũng là VACANT. Thao tác chính đi qua «ownedForTenancyUpdate», «tenancies.checkClose», «request.date», «finishLease», «request.finalElectricityReading».
     * Đầu vào gồm «id» · định danh (Integer), «key» (String), «request» · yêu cầu (RoomTenancyRequest.Dated).
     * Trả về «TenancyResult».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «HostRoomsController.closeTenancy».
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TenancyResult closeTenancy(Integer id, String key, RoomTenancyRequest.Dated request) {
        var room = ownedForTenancyUpdate(id);
        tenancies.checkClose(room, key, request.date());
        var lease = closeLease(room, request.date(), request.finalElectricityReading(), request.finalWaterReading());
        var readings = new RoomStatusRequest.Handover(id, request.finalElectricityReading(), request.finalWaterReading(),
                request.previousElectricityReading(), request.previousWaterReading());
        utilityModuleService.finalizeCheckouts(room.getProperty().getPropertyId(), room.getProperty().getOwner().getUserId(),
                request.date(), List.of(lease), Map.of(id, readings));
        settlements.prepare(room.getProperty().getPropertyId(), auth.getCurrentUser().getUserId(), request.date(), List.of(lease));
        invalidate(room.getRoomType());
        applyLease(room, "VACANT", null, null, false);
        room.setStatus(reservations==null?"VACANT":reservations.afterCheckout(room));
        room.setConfirmedAt(LocalDateTime.now());
        realtime.room(room);
        return new TenancyResult(mapper.summary(room), tenancies.profile(room));
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «owned», «active», «room.getProperty».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Room» với các giá trị trực tiếp như «room».
     * Điểm gọi trong mã gồm «HostRoomsService.startTenancy», «HostRoomsService.addOccupant», «HostRoomsService.markOccupantLeft».
     * H08114 · users.
     */
    private Room ownedForTenancyUpdate(Integer id) {
        users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var room = owned(id);
        active(room.getProperty());
        return room;
    }

    private RoomTenancy closeLease(Room room, java.time.LocalDate date, java.math.BigDecimal finalElectricityReading, java.math.BigDecimal finalWaterReading) {
        if(reservations!=null)reservations.completeWhenOccupied(room);
        var closedLease = tenancies.close(room, date, finalElectricityReading, finalWaterReading);
        if (closedLease == null) throw new BadRequestException("Phòng " + room.getRoomNumber() + " chưa có hồ sơ đợt thuê để lưu chỉ số bàn giao. Hãy bổ sung hồ sơ trước khi trả phòng.");
        rentalContracts.close(room);
        return closedLease;
    }

    @Transactional(readOnly = true)
    public List<UtilityModuleService.CheckoutReadings> checkoutReadings(Integer propertyId, java.time.LocalDate date) {
        return utilityModuleService.checkoutReadings(propertyId, auth.getCurrentUser().getUserId(),
                date == null ? RoomTenancyService.today() : date);
    }

    /*
     * Thao tác chính đi qua «request.types», «photos.size», «photos.stream», «localIds.add», «draft.localId».
     * Đầu vào gồm «request» · yêu cầu (RoomSetupRequest), «photos» (List<MultipartFile>).
     * Trả về «SetupResult».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(!localIds.add(draft.localId()) || !request.propertyId().equals(draft.details().propertyId())) → dừng bằng ngoại lệ», «(draft.roomTypeId() == 0 || (draft.roomTypeId() < 0 && !localIds.contains(draft.roomTypeId()))) → dừng bằng ngoại lệ», «(request.rooms().isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «HostRoomsController.setup».
     */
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

    /*
     * Thao tác chính đi qua «list».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «typeId» (Integer).
     * Trả về «HostRoomsResponse».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostRoomsController.list», «HostRoomsService.list».
     */
    @Transactional(readOnly=true)
    public HostRoomsResponse list(Integer propertyId,Integer typeId) {
        return list(propertyId,typeId,false);
    }
    /*
     * Thao tác chính đi qua «typeService.getRoomTypes», «data.roomTypes», «type.roomTypeId», «type.rooms», «java.util.Comparator.comparing».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «typeId» (Integer), «compact» (boolean).
     * Trả về «HostRoomsResponse».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(typeId != null && data.roomTypes().stream().noneMatch((type)->type.roomTypeId().equals(typeId))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.list», «HostRoomsService.list».
     */
    @Transactional(readOnly=true)
    public HostRoomsResponse list(Integer propertyId,Integer typeId,boolean compact) {
        var data=typeService.getRoomTypes(propertyId);
        if(typeId!=null&&data.roomTypes().stream().noneMatch(type->type.roomTypeId().equals(typeId)))throw new ResourceNotFoundException("Không tìm thấy loại phòng trong nhà trọ của bạn.");
        var rows=data.roomTypes().stream().flatMap(type->type.rooms().stream()).sorted(java.util.Comparator.comparing(org.hlrcs.dto.response.HostRoomsResponse.RoomSummary::roomNumber)).toList();
        return new HostRoomsResponse(data.properties(),data.pendingRegistrationCount(),compact?data.roomTypes().stream().map(org.hlrcs.dto.response.HostRoomTypesResponse.RoomTypeSummary::withoutNestedRooms).toList():data.roomTypes(),rows);
    }
    /*
     * Thao tác chính đi qua «rooms.findById», «room.getProperty», «auth.getCurrentUser».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Room».
     * Điểm gọi trong mã gồm «HostRoomsService.tenancyProfile», «HostRoomsService.ownedForTenancyUpdate», «HostRoomsService.save».
     */
    private Room owned(Integer id) {
        return rooms.findById(id).filter(room->room.getProperty().getOwner().getUserId().equals(auth.getCurrentUser().getUserId()))
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ của bạn."));
    }
    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «types.findById», «value.roomTypeId», «row.getProperty».
     * Đầu vào gồm «id» · định danh (Integer), «value» (RoomRequest).
     * Trả về «HostRoomsResponse.RoomSummary».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(value.customPrice() == null && (type.getPrice() == null || type.getPrice().signum() <= 0)) → dừng bằng ngoại lệ», «(!room.getProperty().getPropertyId().equals(property.getPropertyId())) → dừng bằng ngoại lệ», «(….equals(value.status()) && id == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.create», «HostRoomsController.update».
     * H08121 · users, room_types.
     */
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
        if (id != null && !java.util.Objects.equals(room.getStatus(),value.status())) {
            throw new BadRequestException("Không thể đổi trạng thái khi sửa thông tin phòng. Hãy dùng Đổi trạng thái để ghi chỉ số bàn giao.");
        }
        var oldType = room.getRoomType();
        boolean inventoryChanged = id == null || oldType == null || !oldType.getRoomTypeId().equals(type.getRoomTypeId());
        if (inventoryChanged) {
            invalidate(type);
            if (oldType != null && !oldType.getRoomTypeId().equals(type.getRoomTypeId())) invalidate(oldType);
        }
        if(id!=null){
            rentalContracts.validateDates(room,value.status(),value.leaseStartDate(),value.leaseEndDate());
        }
        room.setConfirmedAt(LocalDateTime.now());
        applyLease(room,value.status(),value.leaseStartDate(),value.leaseEndDate(),false);
        if (id != null && "OCCUPIED".equals(value.status()) && room.getLeaseStartDate() != null && room.getLeaseEndDate() != null) {
            tenancies.syncDates(room);
        }
        if(id==null)room.setStatus("VACANT");
        room.setRoomType(type);room.setRoomNumber(number);room.setFloor(floor);room.setCustomPrice(value.customPrice());
        try{rooms.saveAndFlush(room);}catch(org.springframework.dao.DataIntegrityViolationException error){throw new AppException("Số phòng đã tồn tại. Vui lòng tải lại và chọn ký hiệu khác.",HttpStatus.CONFLICT);}
        if (id == null) hostPlans.quotaChanged(owner.getUserId());
        realtime.room(room);
        return mapper.summary(room);
    }
    /*
     * Thao tác chính đi qua «type.setAvailabilityConfirmedAt», «type.setAvailabilityConfirmedBy».
     * Đầu vào gồm «type» · loại (org.hlrcs.entity.RoomType).
     * Điểm gọi trong mã gồm «HostRoomsService.startTenancy», «HostRoomsService.closeTenancy», «HostRoomsService.save».
     */
    private void invalidate(org.hlrcs.entity.RoomType type) {
        type.setAvailabilityConfirmedAt(null);
        type.setAvailabilityConfirmedBy(null);
    }
    /*
     * Thao tác chính đi qua «property.getStatus», «property.getRegistration».
     * Đầu vào gồm «property» (org.hlrcs.entity.Property).
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «HostRoomsService.ownedForTenancyUpdate», «HostRoomsService.checkSheetStatusChange», «HostRoomsService.updateStatuses».
     */
    void active(org.hlrcs.entity.Property property){
        if(!"ACTIVE".equalsIgnoreCase(property.getStatus())||(property.getRegistration()!=null&&property.getRegistration().getStatus()!=RegistrationStatus.APPROVED))
            throw new AppException("Nhà trọ chưa được phê duyệt hoặc chưa hoạt động.",HttpStatus.CONFLICT);
    }
    /*
     * Thao tác chính đi qua «room.setLeaseStartDate», «room.setLeaseEndDate», «room.getStatus», «start.getYear», «end.getYear».
     * Đầu vào gồm «room» (Room), «status» · trạng thái (String), «start» (java.time.LocalDate), «end» (java.time.LocalDate), «requireDates» (boolean).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!….equals(status)) → dừng bằng ngoại lệ», «(!requireDates && ….equals(room.getStatus()) && start == null && end == null) → trả về sớm», «(start == null || end == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.startTenancy», «HostRoomsService.closeTenancy», «HostRoomsService.save».
     */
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

    @Transactional(isolation=Isolation.READ_COMMITTED, rollbackFor=Exception.class)
    public java.util.List<HostRoomsResponse.RoomSummary> updateStatuses(org.hlrcs.dto.request.RoomStatusRequest value){
        return applyStatuses(value,false);
    }
    /** Trusted XLSX import, called inside RoomRosterService's transaction; never exposed as a client flag. */
    java.util.List<HostRoomsResponse.RoomSummary> importRosterStatus(org.hlrcs.dto.request.RoomStatusRequest value){
        return applyStatuses(value,true);
    }
    private java.util.List<HostRoomsResponse.RoomSummary> applyStatuses(org.hlrcs.dto.request.RoomStatusRequest value,boolean roster){
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var ids=new java.util.LinkedHashSet<>(value.roomIds());
        if(ids.isEmpty()||ids.size()>200||ids.size()!=value.roomIds().size())throw new BadRequestException("Chọn từ 1 đến 200 phòng khác nhau.");
        var selected=rooms.findForStatusUpdate(ids,owner.getUserId(),value.propertyId());
        if(selected.size()!=ids.size()||selected.stream().anyMatch(room->!room.getProperty().getOwner().getUserId().equals(owner.getUserId())||!room.getProperty().getPropertyId().equals(value.propertyId())))
            throw new ResourceNotFoundException("Có phòng không tồn tại hoặc không thuộc nhà trọ của bạn. Chưa cập nhật phòng nào.");
        // Validate all targets before mutating the managed entities.
        for(var room:selected){active(room.getProperty());if(reservations!=null)reservations.checkEdit(room,value.status());}
        var drafts=new java.util.HashMap<Integer,org.hlrcs.dto.request.RentalContractRequest>();
        var handovers = new HashMap<Integer, RoomStatusRequest.Handover>();
        if (value.handovers() != null) {
            for (var reading : value.handovers()) {
                if (!"VACANT".equals(value.status()) || !ids.contains(reading.roomId())
                        || handovers.put(reading.roomId(), reading) != null) {
                    throw new BadRequestException("Danh sách chỉ số bàn giao có phòng không khớp hoặc bị trùng.");
                }
            }
        }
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
        } else {
            for (var room : selected) {
                if (!"OCCUPIED".equals(room.getStatus())) {
                    throw new AppException("Phòng " + room.getRoomNumber() + " không còn đang thuê. Hãy kiểm tra lại danh sách.", HttpStatus.CONFLICT);
                }
                var reading = handovers.get(room.getRoomId());
                if (reading == null || reading.finalElectricityReading() == null) {
                    throw new BadRequestException("Phòng " + room.getRoomNumber() + " cần chỉ số điện bàn giao trước khi trả phòng.");
                }
            }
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
        var checkedOut = new java.util.ArrayList<RoomTenancy>();
        for (var room : selected) {
            if ("VACANT".equals(value.status())) {
                var reading = handovers.get(room.getRoomId());
                checkedOut.add(closeLease(room, today, reading.finalElectricityReading(), reading.finalWaterReading()));
                invalidate(room.getRoomType());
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
                if(roster)rentalContracts.recordRoster(room,draft,start,end);
                else rentalContracts.record(room, draft, start, end);
            }
        }
        if (!checkedOut.isEmpty()) {
            utilityModuleService.finalizeCheckouts(value.propertyId(), owner.getUserId(), today, checkedOut, handovers);
            settlements.prepare(value.propertyId(), owner.getUserId(), today, checkedOut);
        }
        rooms.saveAllAndFlush(selected);
        selected.forEach(realtime::room);
        return mapper.summaries(owner.getUserId(), selected);
    }
    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «properties.findById», «request.propertyId», «p.getOwner».
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.RoomLayoutRequest).
     * Trả về «java.util.List<HostRoomsResponse.RoomSummary>».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException», «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(type == null) → dừng bằng ngoại lệ», «(type.getPrice() == null || type.getPrice().signum() <= 0) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.layout», «HostRoomsService.createSetup».
     * H08128 · users, properties, room_types.
     */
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
    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «properties.findById», «request.propertyId», «p.getOwner».
     * Đầu vào gồm «request» · yêu cầu (org.hlrcs.dto.request.RoomPublicationRequest).
     * Trả về «java.util.List<HostRoomsResponse.RoomSummary>».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(ids.size() != request.roomIds().size()) → dừng bằng ngoại lệ», «(!inventory.stream().map(Room::getRoomId).collect(java.util.stream.Collectors.toSet()).containsAll(ids)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.publish».
     * H08129 · users, properties.
     */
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

    /*
     * Loại yêu cầu lặp ID và kiểm tra đủ số phòng thuộc cùng chủ, cùng nhà trước khi cập nhật mức hiển thị. Trạng thái sử dụng phòng được quản lý riêng. Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «request.roomIds», «ids.size», «rooms.findForStatusUpdate».
     * Đầu vào gồm «request» · yêu cầu (RoomVisibilityRequest).
     * Trả về «List<HostRoomsResponse.RoomSummary>».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(ids.size() != request.roomIds().size()) → dừng bằng ngoại lệ», «(selected.size() != ids.size()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.updateVisibility».
     * H08130 · users.
     */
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

    /*
     * Thao tác chính đi qua «room.isPublicVisible», «invalidate», «room.getRoomType», «realtime.room», «room.setPublicVisible».
     * Đầu vào gồm «room» (Room), «visible» (boolean).
     * Điểm gọi trong mã gồm «HostRoomsService.publish», «HostRoomsService.updateVisibility».
     */
    private void setRoomVisibility(Room room, boolean visible) {
        if(visible)renewals.requirePublicationAllowed(room);
        if (room.isPublicVisible() != visible) {
            invalidate(room.getRoomType());
            realtime.room(room); // Notify previous public viewers before hiding.
            room.setPublicVisible(visible);
            realtime.room(room);
        }
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «owned», «room.getStatus», «deposits.existsByActiveRoomId».
     * Đầu vào gồm «id» · định danh (Integer).
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(….equals(room.getStatus()) || ….equals(room.getStatus()) || deposits != null && deposits.existsByActiveRoomId(id)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsController.delete».
     * H08132 · users, deposit_logs.
     */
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
