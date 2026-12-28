package org.hlrcs;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.service.*;
import org.hlrcs.exception.AppException;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.hlrcs.security.JwtTokenProvider;
import java.io.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:room-roster;MODE=MySQL;DB_CLOSE_DELAY=-1","spring.jpa.show-sql=false","app.contracts.activation-interval=PT1H","app.deposits.email.enabled=false","app.push.expo.enabled=false","app.sepay.poll-enabled=false"})
@ActiveProfiles("test") @AutoConfigureMockMvc
class RoomRosterWorkflowTests {
    @Autowired org.hlrcs.service.RentalContractService rentalContracts;
    @Autowired MockMvc mvc;@Autowired JwtTokenProvider jwt;@Autowired tools.jackson.databind.ObjectMapper json;
    @Autowired RoomRosterService service;@Autowired HostRoomsService host;@Autowired RoomRosterWorkbook codec;
    @Autowired UserRepository users;@Autowired PropertyRepository properties;@Autowired PropertyRegistrationRepository registrations;
    @Autowired RoomTypeRepository types;@Autowired RoomRepository rooms;@Autowired RentalContractRepository contracts;@Autowired RoomTenancyRepository tenancies;
    @Autowired DepositLogRepository deposits;
    @Autowired UtilityModuleService utilities;
    @MockitoBean AuthService auth;@MockitoBean HostPlanService plans;@MockitoBean PropertyGroupLifecycleService groups;
    record Fixture(User owner,Property property,List<Room> rooms) {}
    Fixture fixture(){
        var owner=users.saveAndFlush(User.builder().email(UUID.randomUUID()+"@example.test").fullName("Chủ trọ kiểm thử").phoneNumber("0912345670").passwordHash("unused").role(UserRole.ROOM_HOST).status(UserStatus.ACTIVE).build());when(auth.getCurrentUser()).thenReturn(owner);
        var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(owner).name("Nhà trọ nhập Excel").status(RegistrationStatus.APPROVED).build());
        var property=properties.saveAndFlush(Property.builder().owner(owner).registration(registration).name("Nhà trọ nhập Excel").status("ACTIVE").build());
        var type=types.saveAndFlush(RoomType.builder().property(property).roomType("Studio").price(new BigDecimal("2500000")).deposit(new BigDecimal("500000")).capacity(4).build());
        var inventory=List.of("101","102").stream().map(number->rooms.saveAndFlush(Room.builder().property(property).roomType(type).roomNumber(number).floor("1").status("VACANT").build())).toList();return new Fixture(owner,property,inventory);
    }
    MockMultipartFile data(Fixture f,boolean secondInvalid)throws Exception{
        try(var book=new XSSFWorkbook(new ByteArrayInputStream(service.template(f.property.getPropertyId())));var out=new ByteArrayOutputStream()){
            var row=book.getSheetAt(0).getRow(1);row.getCell(1).setCellValue("Người thuê chính");row.getCell(3).setCellValue("001234567890");row.getCell(4).setCellValue("Địa chỉ thử");row.getCell(5).setCellValue(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")));row.getCell(6).setCellValue("12 tháng");row.getCell(7).setCellValue("tenant@example.test");row.getCell(8).setCellValue("0912345678");
            if(secondInvalid)book.getSheetAt(0).getRow(2).getCell(1).setCellValue("Thiếu dữ liệu");book.write(out);return new MockMultipartFile("file","people.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",out.toByteArray());
        }
    }
    RoomRosterService.Options options(){return new RoomRosterService.Options(true,"Các bên kiểm tra thông tin, giá thuê và điều khoản trước khi ký.",5);}
    @Test void browserMultipartImportPersistsOccupiedRoomAndLinkedContract()throws Exception{
        var f=fixture();var file=data(f,false);var bearer="Bearer "+jwt.generateTokenFromUser(f.owner);
        var payload=new MockMultipartFile("options","blob","application/json",json.writeValueAsBytes(options()));
        var path="/api/host/room-roster/"+f.property.getPropertyId();
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart(path+"/preview").file(file).header("Authorization",bearer))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.data.issues.length()").value(0));
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart(path+"/import").file(file).file(payload).header("Authorization",bearer))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.data.created").value(1))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.data.createdRooms[0].status").value("OCCUPIED"))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.data.createdRooms[0].contractStatus").value("ACTIVE"));
        assertEquals("OCCUPIED",rooms.findById(f.rooms.get(0).getRoomId()).orElseThrow().getStatus());
        var contract=contracts.findByRoomIdOrderByCreatedAtDesc(f.rooms.get(0).getRoomId()).get(0);
        assertEquals("ACTIVE",contract.getStatus());assertTrue(contract.getDetailsJson().contains(options().terms()));
        var response=mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/host/rooms?propertyId="+f.property.getPropertyId()+"&compact=true").header("Authorization",bearer))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk()).andReturn().getResponse();
        var listed=json.readTree(response.getContentAsString()).path("data").path("rooms");boolean found=false;
        for(var room:listed)if(room.path("roomId").asInt()==f.rooms.get(0).getRoomId()){
            assertEquals("OCCUPIED",room.path("status").asText());assertEquals(contract.getId().longValue(),room.path("activeContractId").asLong());found=true;
        }
        assertTrue(found);
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/host/rental-contracts/rooms/"+f.rooms.get(0).getRoomId()).header("Authorization",bearer))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.data[0].externalSignedConfirmed").value(true))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.data[0].signingLinkMode").value("UNAVAILABLE"));
    }
    @Test void futureArrivalCannotBeImportedAsACurrentTenant()throws Exception{
        var f=fixture();var original=data(f,false);
        try(var book=new XSSFWorkbook(original.getInputStream());var out=new ByteArrayOutputStream()){
            book.getSheetAt(0).getRow(1).getCell(5).setCellValue(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).plusDays(5));book.write(out);
            var file=new MockMultipartFile("file","people.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",out.toByteArray());
            var preview=service.preview(f.property.getPropertyId(),file);
            assertTrue(preview.issues().stream().anyMatch(i->i.message().contains("Ngày đến")));
            assertThrows(AppException.class,()->service.importFile(f.property.getPropertyId(),file,options()));
            assertTrue(contracts.findByRoomIdOrderByCreatedAtDesc(f.rooms.get(0).getRoomId()).isEmpty());
            assertEquals("VACANT",rooms.findById(f.rooms.get(0).getRoomId()).orElseThrow().getStatus());
        }
    }
    @Test void previewIsReadOnlyImportRecordsDeclaredSignedContractsAndRepeatIsIdempotent()throws Exception{
        var f=fixture();var file=data(f,false);var preview=service.preview(f.property.getPropertyId(),file);assertTrue(preview.issues().isEmpty());assertEquals(1,preview.rooms().size());
        assertTrue(contracts.findByRoomIdOrderByCreatedAtDesc(f.rooms.get(0).getRoomId()).isEmpty());
        assertThrows(AppException.class,()->service.importFile(f.property.getPropertyId(),file,new RoomRosterService.Options(false,"",5)));
        var imported=service.importFile(f.property.getPropertyId(),file,options());assertEquals(1,imported.created());var contract=contracts.findById(imported.contractIds().get(0)).orElseThrow();
        assertNull(contract.getOwnerSignatureJson());assertNull(contract.getTenantSignatureJson());assertEquals(ContractSource.SYSTEM_CREATED,contract.effectiveSourceType());
        verify(groups,never()).syncContract(any());
        assertEquals(1,tenancies.findByRoomIdAndOwnerIdOrderByIdDesc(f.rooms.get(0).getRoomId(),f.owner.getUserId()).size());
        var repeated=service.importFile(f.property.getPropertyId(),file,options());assertEquals(0,repeated.created());assertEquals(1,repeated.skipped());
        assertTrue(contract.getExternalSignedConfirmed());
        assertTrue(assertThrows(AppException.class,()->rentalContracts.createSigningLink(contract.getId(),"tenant@example.test",null,null)).getMessage().contains("đã xác nhận"));
        assertTrue(assertThrows(AppException.class,()->rentalContracts.sendOwnerSigningOtp(contract.getId(),null)).getMessage().contains("đã xác nhận"));
        assertThrows(AppException.class,()->host.resetInventory(f.property.getPropertyId(),new HostRoomsService.ResetInventory(f.property.getName(),2)));
        assertEquals(2,rooms.findManagedRooms(f.owner.getUserId(),f.property.getPropertyId()).size());
    }
    @Test void invalidRowsPreventPartialCreationAndCrossOwnerAccessIsDenied()throws Exception{
        var f=fixture();var file=data(f,true);assertFalse(service.preview(f.property.getPropertyId(),file).issues().isEmpty());assertThrows(AppException.class,()->service.importFile(f.property.getPropertyId(),file,options()));
        assertTrue(contracts.findByRoomIdOrderByCreatedAtDesc(f.rooms.get(0).getRoomId()).isEmpty());
        fixture();assertThrows(AppException.class,()->service.template(f.property.getPropertyId()));assertThrows(AppException.class,()->service.importFile(f.property.getPropertyId(),file,options()));assertThrows(AppException.class,()->host.resetInventory(f.property.getPropertyId(),new HostRoomsService.ResetInventory(f.property.getName(),2)));
    }
    @Test void groupsCompanionsAndPreservesTheirContactDetails()throws Exception{
        var f=fixture();var original=data(f,false);
        try(var book=new XSSFWorkbook(original.getInputStream());var out=new ByteArrayOutputStream()){
            var primary=book.getSheetAt(0).getRow(1);var companion=book.getSheetAt(0).getRow(2);
            for(int col=0;col<14;col++)if(primary.getCell(col).getCellType()!=org.apache.poi.ss.usermodel.CellType.BLANK){
                if(primary.getCell(col).getCellType()==org.apache.poi.ss.usermodel.CellType.NUMERIC)companion.getCell(col).setCellValue(primary.getCell(col).getNumericCellValue());
                else companion.getCell(col).setCellValue(primary.getCell(col).getStringCellValue());
            }
            companion.getCell(1).setCellValue("Người ở cùng");companion.getCell(3).setCellValue("001234567891");companion.getCell(7).setCellValue("companion@example.test");companion.getCell(9).setCellValue("0912345679");book.write(out);
            var file=new MockMultipartFile("file","people.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",out.toByteArray());
            assertEquals(2,service.preview(f.property.getPropertyId(),file).rooms().get(0).occupants());
            var imported=service.importFile(f.property.getPropertyId(),file,options());assertEquals(1,imported.created());
            var contract=contracts.findById(imported.contractIds().get(0)).orElseThrow();
            assertTrue(contract.getDetailsJson().contains("001234567891"));assertTrue(contract.getSheetMetadataJson().contains("companion@example.test"));assertTrue(contract.getSheetMetadataJson().contains("0912345679"));
        }
    }
    @Test void resetNeedsExactConfirmationAndCurrentCountAndOnlyDeletesEmptyRooms(){
        var f=fixture();assertThrows(AppException.class,()->host.resetInventory(f.property.getPropertyId(),new HostRoomsService.ResetInventory("Sai nhà trọ",2)));
        assertThrows(AppException.class,()->host.resetInventory(f.property.getPropertyId(),new HostRoomsService.ResetInventory(f.property.getName(),1)));
        assertEquals(2,host.resetInventory(f.property.getPropertyId(),new HostRoomsService.ResetInventory(f.property.getName(),2)));
        assertTrue(rooms.findManagedRooms(f.owner.getUserId(),f.property.getPropertyId()).isEmpty());assertTrue(properties.existsById(f.property.getPropertyId()));
    }
    @Test void cancelledDepositHistoryAlsoBlocksReset(){
        var f=fixture();var d=new DepositLog();d.setOrderCode("COC"+UUID.randomUUID().toString().replace("-",""));d.setRoomId(f.rooms.get(0).getRoomId());d.setHouseId(f.property.getPropertyId());d.setOwnerId(f.owner.getUserId());d.setTenantName("Khách kiểm thử");d.setTenantPhone("0912345678");d.setAmount(new BigDecimal("500000"));d.setPaymentMethod("CASH");d.setStatus("CANCELLED");d.setReceiptHash("a".repeat(64));deposits.saveAndFlush(d);
        assertThrows(AppException.class,()->host.resetInventory(f.property.getPropertyId(),new HostRoomsService.ResetInventory(f.property.getName(),2)));
        assertEquals(2,rooms.findManagedRooms(f.owner.getUserId(),f.property.getPropertyId()).size());assertTrue(deposits.existsById(d.getId()));
    }
    @Test void checkoutWithMissingMeterReadingsIsAtomicAndComputesConsumption() throws Exception {
        var f=fixture();
        var type=f.rooms.get(0).getRoomType();
        type.setElectricityPrice(new BigDecimal("3500"));
        type.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.METER_BASED);
        type.setWaterPrice(new BigDecimal("18000"));
        types.saveAndFlush(type);
        var date=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var property=f.property.getPropertyId();
        var contract=service.importFile(property,data(f,false),options()).contractIds().get(0);
        var room=f.rooms.get(0).getRoomId();
        var hint=host.checkoutReadings(property,date).get(0);
        assertTrue(hint.waterMetered());
        assertNull(hint.previousElectricityReading());
        assertNull(hint.previousWaterReading());
        var key="t-"+tenancies.findByContractId(contract).orElseThrow().getId();
        var missing=new org.hlrcs.dto.request.RoomTenancyRequest.Dated(date,BigDecimal.TEN,BigDecimal.ONE,BigDecimal.ONE,null);
        assertThrows(AppException.class,()->host.closeTenancy(room,key,missing));
        assertEquals("OCCUPIED",rooms.findById(room).orElseThrow().getStatus());
        assertNull(tenancies.findByContractId(contract).orElseThrow().getClosedDate());
        var valid=new org.hlrcs.dto.request.RoomTenancyRequest.Dated(date,BigDecimal.TEN,BigDecimal.ONE,BigDecimal.ONE,BigDecimal.ZERO);
        host.closeTenancy(room,key,valid);
        var month=YearMonth.from(date).toString();
        assertEquals(0,BigDecimal.valueOf(9).compareTo(utilities.electricityLedger(property,month).rows().get(0).consumption()));
        assertEquals(0,BigDecimal.ONE.compareTo(utilities.waterLedger(property,month).rows().get(0).consumption()));
    }

    @Test void importUsesHouseTermsAndDatedBaselinesForContractTenancyAndLedgers()throws Exception{
        var f=fixture();var original=data(f,false);
        var type=f.rooms.get(0).getRoomType();
        type.setAreaSqm(25.5f);
        type.setElectricityPrice(new BigDecimal("3500"));
        type.setWaterCalculationMethod(PropertyUtilityConfig.WaterCalculationMethod.METER_BASED);
        type.setWaterPrice(new BigDecimal("18000"));
        types.saveAndFlush(type);
        var today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        var propertyId=f.property.getPropertyId();
        try(var book=new XSSFWorkbook(original.getInputStream());var out=new ByteArrayOutputStream()){
            var row=book.getSheetAt(0).getRow(1);
            row.getCell(5).setCellValue(today.minusMonths(1));
            row.getCell(10).setCellValue(125.625d);
            row.getCell(11).setCellValue(0d);
            row.getCell(13).setCellValue(today);
            book.write(out);
            var file=new MockMultipartFile("file","people.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",out.toByteArray());
            var preview=service.preview(propertyId,file);
            assertEquals("HOUSE_RENTAL",preview.template().id());
            var group=preview.rooms().get(0);
            assertEquals(today,group.meterReadOn());
            var result=service.importFile(propertyId,file,new RoomRosterService.Options(true,"",5));
            var contract=contracts.findById(result.contractIds().get(0)).orElseThrow();
            var details=json.readTree(contract.getDetailsJson());
            assertEquals("HOUSE_RENTAL",details.path("template").asText());
            String terms=details.path("terms").asText();
            for(int i=1;i<=4;i++)assertTrue(terms.contains("ĐIỀU "+i+":"));
            assertTrue(terms.contains(today.format(java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy"))));
            assertEquals("25,5 m²",details.path("rentalScope").asText());
            assertEquals("m³",details.path("waterUnit").asText());
            var lease=tenancies.findByContractId(contract.getId()).orElseThrow();
            var month=YearMonth.from(today);
            var electricity=utilities.electricityLedger(propertyId,month.toString()).rows().get(0);
            var water=utilities.waterLedger(propertyId,month.toString()).rows().get(0);
            assertEquals(today,electricity.previousReadOn());
            assertEquals(today,water.previousReadOn());
            for(var value:List.of(group.initialElectricityReading(),details.path("initialElectricityReading").decimalValue(),
                    contract.getInitialElectricityReading(),lease.getInitialElectricityReading(),electricity.previousReading()))
                assertEquals(0,new BigDecimal("125.625").compareTo(value));
            for(var value:List.of(group.initialWaterReading(),details.path("initialWaterReading").decimalValue(),
                    contract.getInitialWaterReading(),lease.getInitialWaterReading(),water.previousReading()))
                assertEquals(0,value.signum());
            assertNull(utilities.electricityLedger(propertyId,month.minusMonths(1).toString()).rows().get(0).previousReading());
            assertNull(utilities.waterLedger(propertyId,month.minusMonths(1).toString()).rows().get(0).previousReading());
            var roomId=contract.getRoomId();
            var invalid=new org.hlrcs.dto.request.RoomStatusRequest.Handover(roomId,new BigDecimal("123"),BigDecimal.TEN);
            assertThrows(AppException.class,()->host.updateStatuses(new org.hlrcs.dto.request.RoomStatusRequest(
                    propertyId,List.of(roomId),"VACANT",null,null,null,List.of(invalid))));
            assertEquals("OCCUPIED",rooms.findById(roomId).orElseThrow().getStatus());
            assertNull(tenancies.findByContractId(contract.getId()).orElseThrow().getClosedDate());
            var valid=new org.hlrcs.dto.request.RoomStatusRequest.Handover(roomId,new BigDecimal("130"),BigDecimal.TEN);
            host.updateStatuses(new org.hlrcs.dto.request.RoomStatusRequest(propertyId,List.of(roomId),"VACANT",null,null,null,List.of(valid)));
            assertEquals("VACANT",rooms.findById(roomId).orElseThrow().getStatus());
            assertEquals(0,new BigDecimal("130").compareTo(utilities.electricityLedger(propertyId,month.toString()).rows().get(0).currentReading()));
            assertEquals(0,BigDecimal.TEN.compareTo(utilities.waterLedger(propertyId,month.toString()).rows().get(0).currentReading()));
        }
    }
}
