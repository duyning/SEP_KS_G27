package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.hlrcs.dto.request.*;
import org.hlrcs.exception.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Service @RequiredArgsConstructor
public class RoomRosterService {
    private static final RentalContractService.Template HOUSE = RentalContractService.templates().stream()
            .filter(template -> "HOUSE_RENTAL".equals(template.id())).findFirst().orElseThrow();
    private final RoomRosterWorkbook workbook;
    private final AuthService auth;
    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RentalContractRepository contracts;
    private final HostRoomsService hostRooms;
    private final RoomTenancyRepository tenancies;
    private final DepositLogRepository deposits;
    private final LandlordIdentityReader landlordIdentities;
    private final tools.jackson.databind.ObjectMapper json;
    public record Options(@jakarta.validation.constraints.AssertTrue(message="Vui lòng xác nhận các hợp đồng đã được hai bên ký đầy đủ.") boolean existingContractsSigned,
                          @jakarta.validation.constraints.Size(max=30000) String terms,
                          @jakarta.validation.constraints.Min(1) @jakarta.validation.constraints.Max(28) int paymentDay) {}
    public record Group(Integer roomId,String roomNumber,String tenantName,int occupants,LocalDate start,LocalDate end,
                        Long existingContract,String currentStatus,String targetStatus,String contractStatus,
                        BigDecimal initialElectricityReading,BigDecimal initialWaterReading,LocalDate meterReadOn) {}
    public record Preview(List<Group> rooms,List<RoomRosterWorkbook.Issue> issues,int people,RentalContractService.Template template) {}
    public record ImportedRoom(Integer roomId,String roomNumber,String status,Long contractId,String contractStatus) {}
    public record Imported(int created,int skipped,List<Long> contractIds,List<ImportedRoom> createdRooms) {}
    private record Resolved(Room room,List<RoomRosterWorkbook.Person> people,String key,Long existing) {}
    private record Analysis(List<Resolved> groups,List<RoomRosterWorkbook.Issue> issues) {}

    @Transactional(readOnly=true) public byte[] template(Integer property){
        int owner=auth.getCurrentUser().getUserId();owned(property,owner);
        return workbook.template(rooms.findManagedRooms(owner,property).stream().map(Room::getRoomNumber).toList());
    }
    @Transactional(readOnly=true) public Preview preview(Integer property,MultipartFile file){
        int owner=auth.getCurrentUser().getUserId();owned(property,owner);var result=analyze(owner,property,file);
        return new Preview(result.groups().stream().map(g->{
            var primary=g.people().get(0);
            return new Group(g.room().getRoomId(),g.room().getRoomNumber(),primary.name(),g.people().size(),primary.start(),primary.end(),
                    g.existing(),g.room().getStatus(),"OCCUPIED","ACTIVE",
                    primary.electricity(),primary.water(),primary.meterDate());
        }).toList(),result.issues(),result.groups().stream().mapToInt(g->g.people().size()).sum(),HOUSE);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED,rollbackFor=Exception.class)
    public Imported importFile(Integer property,MultipartFile file,Options options){
        if(!options.existingContractsSigned())throw new BadRequestException("Vui lòng xác nhận các hợp đồng đã được hai bên ký đầy đủ.");
        if(options.paymentDay()<1||options.paymentDay()>28)throw new BadRequestException("Chọn ngày thu tiền từ ngày 1 đến ngày 28.");
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();owned(property,owner.getUserId());
        var inventory=rooms.findManagedRooms(owner.getUserId(),property);if(!inventory.isEmpty())rooms.findForStatusUpdate(new HashSet<>(inventory.stream().map(Room::getRoomId).toList()),owner.getUserId(),property);
        var result=analyze(owner.getUserId(),property,file);
        if(!result.issues().isEmpty())throw new BadRequestException("File có "+result.issues().size()+" lỗi. "+result.issues().get(0).message()+" (dòng "+result.issues().get(0).row()+"). Chưa tạo hợp đồng nào.");
        if(result.groups().isEmpty())throw new BadRequestException("File chưa có thông tin người thuê để tạo hợp đồng.");
        if(owner.getPhoneNumber()==null||owner.getPhoneNumber().isBlank())throw new BadRequestException("Chủ trọ cần bổ sung số điện thoại trong hồ sơ trước khi tạo hợp đồng.");
        var landlord=landlordIdentities.readApprovedIdentity(owner.getUserId()).orElse(null);
        var ids=new ArrayList<Long>();var createdRooms=new ArrayList<ImportedRoom>();int created=0,skipped=0;
        for(var group:result.groups()){
            if(group.existing()!=null){ids.add(group.existing());skipped++;continue;}
            var request=request(owner,group,options,landlord);
            hostRooms.importRosterStatus(new RoomStatusRequest(property,List.of(group.room().getRoomId()),"OCCUPIED",request.startDate(),request.endDate(),List.of(request)));
            var contract=contracts.findByRoomIdAndOwnerIdAndStatusIn(group.room().getRoomId(),owner.getUserId(),List.of("ACTIVE")).stream().findFirst().orElseThrow();
            contract.setRosterImportKey(group.key());
            var p=group.people().get(0);
            var contacts=group.people().stream().skip(1).map(person->new RentalImportMetadata.Contact(person.name(),person.email(),person.emergency())).toList();
            contract.setSheetMetadataJson(json.writeValueAsString(new RentalImportMetadata(p.email(),p.emergency(),p.electricity(),p.water(),p.meterDate(),contacts)));
            tenancies.findByContractId(contract.getId()).ifPresent(t->t.setBillingEmail(p.email()));
            createdRooms.add(new ImportedRoom(group.room().getRoomId(),group.room().getRoomNumber(),group.room().getStatus(),contract.getId(),contract.getStatus()));
            ids.add(contract.getId());created++;
        }
        contracts.flush();return new Imported(created,skipped,List.copyOf(ids),List.copyOf(createdRooms));
    }
    private Analysis analyze(int owner,Integer property,MultipartFile file){
        var parsed=workbook.parse(file);var issues=new ArrayList<>(parsed.issues());var inventory=rooms.findManagedRooms(owner,property);
        var grouped=new LinkedHashMap<Integer,List<RoomRosterWorkbook.Person>>();var byId=new HashMap<Integer,Room>();
        for(var person:parsed.persons()){
            var exact=inventory.stream().filter(r->r.getRoomNumber().strip().equalsIgnoreCase(person.room().strip())).toList();
            var matches=exact.isEmpty()?inventory.stream().filter(r->RoomRosterWorkbook.alias(r.getRoomNumber()).equals(RoomRosterWorkbook.alias(person.room()))).toList():exact;
            if(matches.size()!=1){issues.add(new RoomRosterWorkbook.Issue(person.row(),person.room(),matches.isEmpty()?"Không tìm thấy phòng trong nhà trọ đang chọn.":"Tên phòng không rõ ràng; cần dùng đúng tên đã cấu hình."));continue;}
            var room=matches.get(0);byId.put(room.getRoomId(),room);grouped.computeIfAbsent(room.getRoomId(),key->new ArrayList<>()).add(person);
        }
        if(grouped.size()>500)throw new BadRequestException("Mỗi lần nhập tối đa 500 phòng.");
        var open=grouped.isEmpty()?Set.<Integer>of():new HashSet<>(contracts.openRosterRooms(owner,grouped.keySet()));
        var keys=new HashMap<Integer,String>();grouped.forEach((id,people)->keys.put(id,SepayLinkService.hash("room-roster-v1:"+owner+":"+id+":"+json.writeValueAsString(people))));
        var imported=new HashMap<String,Long>();if(!keys.isEmpty())for(var reference:contracts.rosterImports(owner,keys.values()))imported.put(reference.getRosterImportKey(),reference.getId());
        var held=grouped.isEmpty()?Set.<Integer>of():new HashSet<>(deposits.roomReservations(owner,grouped.keySet()).stream().map(DepositLogRepository.RoomReservation::getRoomId).toList());
        var result=new ArrayList<Resolved>();
        for(var entry:grouped.entrySet()){
            var room=byId.get(entry.getKey());var people=entry.getValue();var primary=people.get(0);String error=null;
            var identities=new HashSet<String>();
            for(var person:people){
                if(!identities.add(person.identity()))error="CCCD/CMND bị trùng trong cùng phòng.";
                if(!person.start().equals(primary.start())||!person.end().equals(primary.end()))error="Các dòng cùng phòng cần cùng Ngày đến và thời hạn hợp đồng.";
                if(!Objects.equals(person.electricity(),primary.electricity())||!Objects.equals(person.water(),primary.water())||!Objects.equals(person.meterDate(),primary.meterDate()))error="Chỉ số và ngày ghi của các dòng cùng phòng phải giống nhau.";
            }
            if(room.getRoomType().getCapacity()!=null&&people.size()>room.getRoomType().getCapacity())error="Số người vượt sức chứa đã cấu hình.";
            if(people.size()>200)error="Mỗi phòng tối đa 200 người.";
            String key=keys.get(room.getRoomId());
            var existing=imported.get(key);
            if(existing==null&&open.contains(room.getRoomId()))error="Phòng đã có hợp đồng hiệu lực/đặt lịch; không ghi đè hoặc tạo trùng.";
            if(existing==null&&("DEPOSITED".equals(room.getStatus())||held.contains(room.getRoomId())))error="Phòng có đơn cọc. Hãy dùng luồng nhận phòng để đối chiếu đúng người đặt cọc.";
            if(existing==null&&room.getRoomType().getPrice()==null&&room.getCustomPrice()==null)error="Loại phòng chưa có giá thuê.";
            if(error!=null)issues.add(new RoomRosterWorkbook.Issue(primary.row(),room.getRoomNumber(),error));
            result.add(new Resolved(room,List.copyOf(people),key,existing));
        }
        return new Analysis(result,issues);
    }
    private static String contractTerms(RoomRosterWorkbook.Person person, String extra) {
        String terms = HOUSE.terms();
        // Keep the actual baseline date in the signed text, including for existing tenancies.
        if (person.electricity() != null || person.water() != null) {
            String date = person.meterDate().format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            String note = "1.3 Giá cho thuê\nNgày ghi chỉ số ban đầu: " + date + ".";
            terms = terms.replace("\n\n1.4 ", "\n\n" + note + "\n\n1.4 ");
        }
        String supplement = Objects.toString(extra, "").strip();
        if (!supplement.isEmpty() && !supplement.equals(HOUSE.terms())) {
            terms += "\n\nThỏa thuận bổ sung\n" + supplement;
        }
        if (terms.length() > 30000) throw new BadRequestException("Điều khoản Mẫu 2 và phần bổ sung vượt quá 30.000 ký tự. Hãy rút gọn phần bổ sung.");
        return terms;
    }
    private RentalContractRequest request(User owner,Resolved group,Options options,LandlordIdentityReader.Details landlord){
        var p=group.people().get(0);var room=group.room();var type=room.getRoomType();var node=json.createObjectNode();
        node.put("roomId",room.getRoomId());node.put("template",HOUSE.id());node.put("landlordName",owner.getFullName());node.put("landlordPhone",owner.getPhoneNumber());
        if(landlord!=null){
            if(landlord.landlordName()!=null&&!landlord.landlordName().isBlank())node.put("landlordName",landlord.landlordName());
            node.put("landlordIdentity",landlord.landlordIdentity());node.put("landlordAddress",landlord.landlordAddress());
            node.put("landlordBirthDate",Objects.toString(landlord.landlordBirthDate(),null));node.put("landlordIdentityDate",Objects.toString(landlord.landlordIdentityDate(),null));node.put("landlordIdentityPlace",landlord.landlordIdentityPlace());
        }
        node.put("tenantName",p.name());node.put("tenantPhone",p.phone());node.put("tenantEmail",p.email());node.put("tenantIdentity",p.identity());node.put("tenantAddress",p.address());
        node.put("tenantBirthDate",Objects.toString(p.birth(),null));node.put("rent",room.getCustomPrice()==null?type.getPrice():room.getCustomPrice());node.put("deposit",type.getDeposit()==null?BigDecimal.ZERO:type.getDeposit());
        node.put("paymentDay",options.paymentDay());node.put("paymentCycle","1 tháng/lần");
        node.put("terms",contractTerms(p,options.terms()));node.put("reviewed",true);node.put("sourceName","Nhập danh sách người thuê từ Excel");node.put("occupantCount",group.people().size());
        if(type.getAreaSqm()!=null)node.put("rentalScope",java.text.NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN")).format(type.getAreaSqm())+" m²");
        if(type.getAmenitiesJson()!=null){
            try {
                var amenities=json.readValue(type.getAmenitiesJson(),String[].class);
                if(amenities!=null)node.put("includedEquipment",String.join(", ",amenities));
            } catch (tools.jackson.core.JacksonException ignored) { /* Legacy room types may lack structured amenities. */ }
        }
        node.put("startDate",p.start().toString());node.put("endDate",p.end().toString());node.put("contractDate",LocalDate.now(ContractRenewals.VN).toString());
        node.put("initialElectricityReading",p.electricity());node.put("initialWaterReading",p.water());
        node.put("electricityPrice",type.getElectricityPrice());node.put("waterPrice",type.getWaterPrice());
        var method=type.getWaterCalculationMethod();
        if(type.getWaterPrice()!=null)node.put("waterUnit",method==null?(p.water()==null?"người":"m³"):switch(method){
            case METER_BASED -> "m³";
            case FIXED_PER_ROOM -> "phòng";
            case PER_PERSON -> "người";
        });
        node.put("internetPrice",type.getInternetPrice());node.put("servicePrice",type.getServicePrice());
        var companions=node.putArray("additionalOccupants");for(var person:group.people().subList(1,group.people().size())){var c=companions.addObject();c.put("name",person.name());c.put("identity",person.identity());c.put("phone",person.phone());c.put("address",person.address());if(person.birth()!=null)c.put("birthDate",person.birth().toString());}
        return json.treeToValue(node,RentalContractRequest.class);
    }
    private Property owned(Integer property,int owner){return properties.findById(property).filter(p->p.getOwner().getUserId().equals(owner)).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy nhà trọ của bạn."));}
}
