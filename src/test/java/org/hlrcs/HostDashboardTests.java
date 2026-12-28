/*
 * Module Gói chủ trọ và quản trị · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · tổng quan qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «HostApplicationRepository.java», «ModerationLogRepository.java», «PropertyDocumentRepository.java», «PropertyRegistrationRepository.java», «PropertyRepository.java», «RoomRepository.java», «RoomTypeImageRepository.java».
 * Điểm đọc đầu tiên gồm «HostDashboardTests», «publishRooms», «updateRoomVisibility», «createMixedLayout», «mixedRoom», «vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey», «onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant».
 * HostDashboardTests.java · F01913 · docs/modules/M07.md. Bảng liên quan gồm property_registrations, properties, room_types, rooms.
 */
package org.hlrcs;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import tools.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của chủ trọ · tổng quan. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties="app.maps.vietmap.enabled=false")
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class HostDashboardTests {
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.PUT».
     * Đầu vào gồm «jwt» (String), «propertyId» · nhà trọ (Integer), «ids» (java.util.List<Integer>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead».
     */
    private HttpResponse<String> publishRooms(String jwt,Integer propertyId,java.util.List<Integer> ids) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host/rooms/publication")).header("Content-Type","application/json");
        if(jwt!=null)request.header("Authorization","Bearer "+jwt);
        return client.send(request.PUT(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("propertyId",propertyId,"roomIds",ids)))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «HttpRequest.BodyPublishers.ofString», «json.writeValueAsString», «client.send».
     * Đầu vào gồm «jwt» (String), «body» · nội dung gửi (Map<String, ?>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts».
     */
    private HttpResponse<String> updateRoomVisibility(String jwt, Map<String, ?> body) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/rooms/publication"))
                .header("Content-Type", "application/json").header("Authorization", "Bearer " + jwt)
                .method("PATCH", HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body)))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.POST».
     * Đầu vào gồm «jwt» (String), «propertyId» · nhà trọ (Integer), «rows» (java.util.List<Map<String, Object>>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries», «HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations», «HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted».
     */
    private HttpResponse<String> createMixedLayout(String jwt,Integer propertyId,java.util.List<Map<String,Object>> rows) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host/rooms/layout")).header("Content-Type","application/json");
        if(jwt!=null)request.header("Authorization","Bearer "+jwt);
        return client.send(request.POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("propertyId",propertyId,"rooms",rows)))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Xử lý «mixedRoom» trong phạm vi phòng.
     * Đầu vào gồm «type» · loại (Integer), «number» (String), «floor» (String).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries», «HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict», «HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations».
     */
    private Map<String,Object> mixedRoom(Integer type,String number,String floor){return Map.of("roomTypeId",type,"roomNumber",number,"floor",floor);}
    /* Thao tác chính đi qua «assertEquals», «client.send», «HttpRequest.newBuilder», «uri», «HttpResponse.BodyHandlers.ofString». T00892 đối chiếu qua assertEquals, assertFalse. */
    @Test void vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey() throws Exception {
        String path="/api/property-location";
        assertEquals(401,client.send(HttpRequest.newBuilder(uri(path+"/status")).GET().build(),HttpResponse.BodyHandlers.ofString()).statusCode());
        var user=token(account(UserRole.USER));
        var state=client.send(HttpRequest.newBuilder(uri(path+"/status")).header("Authorization","Bearer "+user).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,state.statusCode());assertFalse(json.readTree(state.body()).path("data").path("enabled").asBoolean());assertFalse(state.body().contains("api-key"));
        assertEquals(403,client.send(HttpRequest.newBuilder(uri(path+"/status")).header("Authorization","Bearer "+token(account(UserRole.STAFF))).GET().build(),HttpResponse.BodyHandlers.ofString()).statusCode());
        for(var test:java.util.List.of(Map.of("endpoint","/autocomplete","body",Map.of("text","Nhà trọ Tân Xã"),"status",503),Map.of("endpoint","/reverse","body",Map.of("latitude",21,"longitude",181),"status",400),Map.of("endpoint","/place","body",Map.of("refId","https://127.0.0.1/private"),"status",400))){
            var response=client.send(HttpRequest.newBuilder(uri(path+test.get("endpoint"))).header("Authorization","Bearer "+user).header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(test.get("body")))).build(),HttpResponse.BodyHandlers.ofString());
            assertEquals(test.get("status"),response.statusCode(),response.body());
        }
    }
    /* Thao tác chính đi qua «uri», «json.writeValueAsString», «HttpRequest.newBuilder», «HttpRequest.BodyPublishers.ofString», «assertEquals». T00893 đối chiếu qua assertEquals, assertFalse. */
    @Test void onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant() throws Exception {
        var endpoint = uri("/api/host-onboarding/location/resolve-mobile");
        var input = Map.of("input", "https://maps.google.com?q=Eco+Hostel,+Th%C3%B4n+C%E1%BA%A7u+S%C3%B4ng,+H%E1%BA%A1+B%E1%BA%B1ng,+H%C3%A0+N%E1%BB%99i");
        String body = json.writeValueAsString(input);
        var unauthenticated = HttpRequest.newBuilder(endpoint).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body));
        assertEquals(401, client.send(unauthenticated.build(), HttpResponse.BodyHandlers.ofString()).statusCode());
        var applicant = HttpRequest.newBuilder(endpoint).header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + token(account(UserRole.USER)))
                .POST(HttpRequest.BodyPublishers.ofString(body));
        var response = client.send(applicant.build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(200, response.statusCode(), response.body());
        var data = json.readTree(response.body()).path("data");
        assertEquals("Eco Hostel, Thôn Cầu Sông, Hạ Bằng, Hà Nội", data.path("addressQuery").asString());
        assertFalse(data.hasNonNull("location"));
    }
    /* Thao tác chính đi qua «account», «token», «registrations.save», «PropertyRegistration.builder», «json.writeValueAsString». H09628 · property_registrations, properties, room_types. T00894 đối chiếu qua assertEquals, assertFalse. */
    @Test void multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries() throws Exception {
        var owner=account(UserRole.ROOM_HOST);String jwt=token(owner);
        var registration=registrations.save(PropertyRegistration.builder().user(owner).name("Mixed layout").status(RegistrationStatus.APPROVED).registrationDetails(json.writeValueAsString(registrationDetails())).build());
        var property=properties.save(Property.builder().owner(owner).registration(registration).name("Mixed layout").status("ACTIVE").build());
        var a=roomTypes.save(RoomType.builder().property(property).roomType("Type A").price(new BigDecimal("2000000")).areaSqm(25F).build());
        var b=roomTypes.save(RoomType.builder().property(property).roomType("Type B").price(new BigDecimal("2500000")).areaSqm(30F).build());
        var other=properties.save(Property.builder().owner(account(UserRole.ROOM_HOST)).name("Other property").status("ACTIVE").build());
        var foreign=roomTypes.save(RoomType.builder().property(other).roomType("Foreign type").price(new BigDecimal("1000000")).build());
        var rows=java.util.List.of(mixedRoom(a.getRoomTypeId(),"101","Tầng 1"),mixedRoom(b.getRoomTypeId(),"102","Tầng 1"),mixedRoom(a.getRoomTypeId(),"103","Tầng 1"),mixedRoom(b.getRoomTypeId(),"201","Tầng 2"),mixedRoom(a.getRoomTypeId(),"202","Tầng 2"));
        assertEquals(401,createMixedLayout(null,property.getPropertyId(),rows).statusCode());
        assertEquals(403,createMixedLayout(token(account(UserRole.USER)),property.getPropertyId(),rows).statusCode());
        assertEquals(404,createMixedLayout(token(account(UserRole.ROOM_HOST)),property.getPropertyId(),rows).statusCode());
        var created=createMixedLayout(jwt,property.getPropertyId(),rows);assertEquals(200,created.statusCode(),created.body());
        var result=json.readTree(created.body()).path("data");assertEquals(5,result.size());
        for(int i=0;i<rows.size();i++){assertEquals(rows.get(i).get("roomTypeId"),result.get(i).path("roomTypeId").asInt());assertFalse(result.get(i).path("publicVisible").asBoolean());assertEquals("VACANT",result.get(i).path("status").asString());}
        assertEquals(409,createMixedLayout(jwt,property.getPropertyId(),rows).statusCode());assertEquals(5,physicalRooms.countByProperty_PropertyId(property.getPropertyId()));
        assertEquals(404,createMixedLayout(jwt,property.getPropertyId(),java.util.List.of(mixedRoom(a.getRoomTypeId(),"301","Tầng 3"),mixedRoom(foreign.getRoomTypeId(),"302","Tầng 3"))).statusCode());
        assertEquals(409,createMixedLayout(jwt,property.getPropertyId(),java.util.List.of(mixedRoom(a.getRoomTypeId(),"p.301","Tầng 3"),mixedRoom(b.getRoomTypeId(),"301","Tầng 3"))).statusCode());
        assertEquals(5,physicalRooms.countByProperty_PropertyId(property.getPropertyId()));
        assertEquals(400,createMixedLayout(jwt,property.getPropertyId(),java.util.List.of()).statusCode());
        property.setStatus("INACTIVE");properties.save(property);
        assertEquals(409,createMixedLayout(jwt,property.getPropertyId(),java.util.List.of(mixedRoom(a.getRoomTypeId(),"401","Tầng 4"))).statusCode());
    }
    /* Thao tác chính đi qua «account», «token», «registrations.save», «PropertyRegistration.builder», «json.writeValueAsString». H09629 · property_registrations, properties, room_types. T00895 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var jwt=token(owner);
        var registration=registrations.save(PropertyRegistration.builder().user(owner).name("Publication fixture").status(RegistrationStatus.APPROVED).registrationDetails(json.writeValueAsString(registrationDetails())).build());
        var property=properties.save(Property.builder().owner(owner).registration(registration).name("Publication fixture").status("ACTIVE").build());
        var type=roomTypes.save(RoomType.builder().property(property).roomType("Selected type").price(new BigDecimal("2000000")).areaSqm(25F).capacity(2).build());
        var other=roomTypes.save(RoomType.builder().property(property).roomType("Private type").price(new BigDecimal("1000000")).areaSqm(20F).capacity(2).build());
        String path="/api/properties/"+property.getPropertyId()+"/room-types/"+type.getRoomTypeId();
        assertEquals(404,publicRead(path).statusCode());
        var chosen=physicalRooms.save(Room.builder().property(property).roomType(type).roomNumber("A101").floor("1").status("VACANT").build());
        var privateRoom=physicalRooms.save(Room.builder().property(property).roomType(type).roomNumber("A102").floor("1").status("VACANT").build());
        var otherRoom=physicalRooms.save(Room.builder().property(property).roomType(other).roomNumber("B101").floor("1").status("VACANT").build());
        assertFalse(chosen.isPublicVisible());assertEquals(404,publicRead(path).statusCode());
        assertEquals(401,publishRooms(null,property.getPropertyId(),java.util.List.of(chosen.getRoomId())).statusCode());
        assertEquals(403,publishRooms(token(account(UserRole.USER)),property.getPropertyId(),java.util.List.of(chosen.getRoomId())).statusCode());
        assertEquals(404,publishRooms(token(account(UserRole.ROOM_HOST)),property.getPropertyId(),java.util.List.of(chosen.getRoomId())).statusCode());
        assertEquals(200,publishRooms(jwt,property.getPropertyId(),java.util.List.of(chosen.getRoomId())).statusCode());
        assertTrue(physicalRooms.findById(chosen.getRoomId()).orElseThrow().isPublicVisible());assertFalse(physicalRooms.findById(privateRoom.getRoomId()).orElseThrow().isPublicVisible());
        var publicDetail=publicRead(path);assertEquals(200,publicDetail.statusCode(),publicDetail.body());
        assertEquals(1,json.readTree(publicDetail.body()).path("data").path("availableRooms").asInt());
        assertEquals(404,publicRead("/api/properties/"+property.getPropertyId()+"/room-types/"+other.getRoomTypeId()).statusCode());
        var list=json.readTree(publicRead("/api/public/properties").body()).path("data");
        var listing=java.util.stream.StreamSupport.stream(list.spliterator(),false).filter(row->row.path("propertyId").asInt()==property.getPropertyId()).findFirst().orElseThrow();
        assertEquals(1,listing.path("totalRooms").asInt());assertEquals(1,listing.path("vacantRooms").asInt());assertEquals(1,listing.path("roomTypes").size());assertEquals(2000000,listing.path("minPrice").asInt());
        assertEquals(404,publishRooms(jwt,property.getPropertyId(),java.util.List.of(chosen.getRoomId(),Integer.MAX_VALUE)).statusCode());assertTrue(physicalRooms.findById(chosen.getRoomId()).orElseThrow().isPublicVisible());
        assertEquals(400,publishRooms(jwt,property.getPropertyId(),java.util.List.of(chosen.getRoomId(),chosen.getRoomId())).statusCode());
        assertEquals(200,publishRooms(jwt,property.getPropertyId(),java.util.List.of()).statusCode());assertEquals(404,publicRead(path).statusCode());
        assertEquals(3,physicalRooms.countByProperty_PropertyId(property.getPropertyId()));
    }
    /* Thao tác chính đi qua «account», «token», «registrations.save», «PropertyRegistration.builder», «json.writeValueAsString». H09630 · property_registrations, properties, room_types. T00896 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        var jwt = token(owner);
        var registration = registrations.save(PropertyRegistration.builder().user(owner).name("Visibility fixture")
                .status(RegistrationStatus.APPROVED).registrationDetails(json.writeValueAsString(registrationDetails())).build());
        var property = properties.save(Property.builder().owner(owner).registration(registration)
                .name("Visibility fixture").status("ACTIVE").build());
        var type = roomTypes.save(RoomType.builder().property(property).roomType("Studio")
                .price(new BigDecimal("2000000")).areaSqm(25F).capacity(2).build());
        var today = LocalDate.now();
        var end = today.plusMonths(6);
        var vacant = physicalRooms.save(Room.builder().property(property).roomType(type)
                .roomNumber("A101").floor("1").status("VACANT").build());
        var occupied = physicalRooms.save(Room.builder().property(property).roomType(type)
                .roomNumber("A102").floor("1").status("OCCUPIED").leaseStartDate(today).leaseEndDate(end).build());
        var unselected = physicalRooms.save(Room.builder().property(property).roomType(type)
                .roomNumber("A103").floor("1").status("VACANT").publicVisible(true).build());
        var contract = new RentalContract();
        contract.setRoomId(occupied.getRoomId());
        contract.setOwnerId(owner.getUserId());
        contract.setStatus("ACTIVE");
        contract.setPropertyName(property.getName());
        contract.setRoomNumber(occupied.getRoomNumber());
        contract.setStartDate(today);
        contract.setEndDate(end);
        contract.setDetailsJson("{}");
        rentalContracts.save(contract);

        var propertyId = property.getPropertyId();
        var selected = List.of(vacant.getRoomId(), occupied.getRoomId());
        var publishBody = Map.of("propertyId", propertyId, "roomIds", selected, "publicVisible", true);
        assertEquals(404, updateRoomVisibility(token(account(UserRole.ROOM_HOST)), publishBody).statusCode());
        assertEquals(404, updateRoomVisibility(jwt, Map.of("propertyId", propertyId,
                "roomIds", List.of(vacant.getRoomId(), Integer.MAX_VALUE), "publicVisible", true)).statusCode());
        assertEquals(400, updateRoomVisibility(jwt, Map.of("propertyId", propertyId,
                "roomIds", List.of(vacant.getRoomId(), vacant.getRoomId()), "publicVisible", true)).statusCode());
        assertEquals(400, updateRoomVisibility(jwt, Map.of("propertyId", propertyId, "roomIds", selected)).statusCode());
        assertFalse(physicalRooms.findById(vacant.getRoomId()).orElseThrow().isPublicVisible());

        var published = updateRoomVisibility(jwt, publishBody);
        assertEquals(200, published.statusCode(), published.body());
        var rows = json.readTree(published.body()).path("data");
        assertEquals(2, rows.size());
        assertTrue(rows.get(0).path("publicVisible").asBoolean());
        assertEquals("VACANT", rows.get(0).path("status").asString());
        var occupiedRow = rows.get(1);
        assertTrue(occupiedRow.path("publicVisible").asBoolean());
        assertEquals("OCCUPIED", occupiedRow.path("status").asString());
        assertEquals(contract.getId().longValue(), occupiedRow.path("activeContractId").asLong());
        assertEquals(today.toString(), occupiedRow.path("leaseStartDate").asString());
        assertEquals(end.toString(), occupiedRow.path("leaseEndDate").asString());
        var publicPath = "/api/properties/" + propertyId + "/room-types/" + type.getRoomTypeId();
        assertEquals(2, json.readTree(publicRead(publicPath).body()).path("data").path("availableRooms").asInt());

        var hidden = updateRoomVisibility(jwt, Map.of("propertyId", propertyId, "roomIds", selected, "publicVisible", false));
        assertEquals(200, hidden.statusCode(), hidden.body());
        assertFalse(physicalRooms.findById(vacant.getRoomId()).orElseThrow().isPublicVisible());
        var savedOccupied = physicalRooms.findById(occupied.getRoomId()).orElseThrow();
        assertFalse(savedOccupied.isPublicVisible());
        assertEquals("OCCUPIED", savedOccupied.getStatus());
        assertEquals(today, savedOccupied.getLeaseStartDate());
        assertEquals(end, savedOccupied.getLeaseEndDate());
        assertEquals("ACTIVE", rentalContracts.findById(contract.getId()).orElseThrow().getStatus());
        assertTrue(physicalRooms.findById(unselected.getRoomId()).orElseThrow().isPublicVisible());
        assertEquals(1, json.readTree(publicRead(publicPath).body()).path("data").path("availableRooms").asInt());
    }
    /* Thao tác chính đi qua «account», «token», «registrationDetails», «fields.put», «submitRegistration». T00897 đối chiếu qua assertEquals. */
    @Test void customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel() throws Exception {
        var owner=account(UserRole.ROOM_HOST);String host=token(owner),staff=token(account(UserRole.STAFF));
        var fields=registrationDetails();fields.put("propertyType","Ký túc xá tư nhân");
        var created=submitRegistration(host,fields,true,false);assertEquals(200,created.statusCode(),created.body());int id=json.readTree(created.body()).path("data").path("registrationId").asInt();
        assignFixture(staff,id);assertEquals("Ký túc xá tư nhân",json.readTree(staffGet(staff,"/verifications/"+id).body()).path("data").path("submission").path("propertyType").asString());
        assertEquals(200,staffReview(staff,id,"APPROVE","").statusCode());
        assertEquals("Ký túc xá tư nhân",json.readTree(propertyEdit(host,id).body()).path("data").path("details").path("propertyType").asString());
        fields.put("propertyType","a".repeat(101));assertEquals(400,submitRegistration(host,fields,true,false).statusCode());
        var facts=Map.of("name","","propertyType","","amenities",java.util.List.of(),"rules",java.util.List.of());
        var request=HttpRequest.newBuilder(uri("/api/property-writing/description")).header("Content-Type","application/json").header("Authorization","Bearer "+host).POST(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(facts))).build();
        assertEquals(400,client.send(request,HttpResponse.BodyHandlers.ofString()).statusCode());
    }
    /*
     * Thao tác chính đi qua «applicant», «token», «onboardingSubmit», «hostApplicationFields», «java.util.concurrent.CompletableFuture.supplyAsync».
     * Có nhánh phát sinh «RuntimeException».
     * H09632 · property_registrations. T00898 đối chiếu qua assertEquals.
     */
    @Test void onboardingConcurrentSubmissionsCreateOneCombinedDossier() throws Exception {
        var owner=applicant();String jwt=token(owner);
        java.util.function.Supplier<Integer> call=()->{try{return onboardingSubmit(jwt,hostApplicationFields(),true).statusCode();}catch(Exception e){throw new RuntimeException(e);}};
        var first=java.util.concurrent.CompletableFuture.supplyAsync(call);var second=java.util.concurrent.CompletableFuture.supplyAsync(call);
        var statuses=new java.util.ArrayList<>(java.util.List.of(first.get(),second.get()));statuses.sort(Integer::compareTo);
        assertEquals(java.util.List.of(200,409),statuses);assertEquals(1,registrations.findByUser_UserIdOrderByCreatedAtDesc(owner.getUserId()).size());
    }
    /* Thao tác chính đi qua «token», «account», «HttpRequest.newBuilder», «uri», «HttpRequest.BodyPublishers.ofString». T00899 đối chiếu qua assertEquals. */
    @Test void roomTypeDescriptionEndpointRequiresValidRoomFacts() throws Exception {
        String host = token(account(UserRole.ROOM_HOST));
        var request = HttpRequest.newBuilder(uri("/api/property-writing/room-type-description"))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + host)
                .POST(HttpRequest.BodyPublishers.ofString("{\"name\":\"Studio\",\"areaSqm\":0,\"capacity\":2,\"price\":2000000,\"amenities\":[]}"))
                .build();
        assertEquals(400, client.send(request, HttpResponse.BodyHandlers.ofString()).statusCode());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «jwt» (String), «path» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant».
     */
    private HttpResponse<String> onboardingGet(String jwt,String path) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host-onboarding"+path));if(jwt!=null)request.header("Authorization","Bearer "+jwt);
        return client.send(request.GET().build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «System.nanoTime», «registrationDetails», «out.writeBytes», «entry.getKey», «json.writeValueAsBytes».
     * Đầu vào gồm «jwt» (String), «account» (Map<String, Object>), «validOwnership» (boolean).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant».
     */
    private HttpResponse<String> onboardingSubmit(String jwt,Map<String,Object> account,boolean validOwnership) throws Exception {
        String boundary="onboarding-"+System.nanoTime();var out=new java.io.ByteArrayOutputStream();
        for(var entry:Map.of("account",account,"details",registrationDetails()).entrySet()){
            out.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+entry.getKey()+"\"\r\nContent-Type: application/json\r\n\r\n").getBytes());
            out.writeBytes(json.writeValueAsBytes(entry.getValue()));out.writeBytes("\r\n".getBytes());
        }
        for(var name:java.util.List.of("photos","ownership","fireSafety")){
            boolean photo=name.equals("photos");byte[] bytes=photo?java.util.Base64.getDecoder().decode(identitySample().split(",")[1]):("ownership".equals(name)&&!validOwnership?"invalid-file":"%PDF-test").getBytes();
            out.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+name+"\"; filename=\"sample."+(photo?"png":"pdf")+"\"\r\nContent-Type: "+(photo?"image/png":"application/pdf")+"\r\n\r\n").getBytes());out.writeBytes(bytes);out.writeBytes("\r\n".getBytes());
        }
        out.writeBytes(("--"+boundary+"--\r\n").getBytes());var request=HttpRequest.newBuilder(uri("/api/host-onboarding")).header("Content-Type","multipart/form-data; boundary="+boundary);if(jwt!=null)request.header("Authorization","Bearer "+jwt);
        return client.send(request.POST(HttpRequest.BodyPublishers.ofByteArray(out.toByteArray())).build(),HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «applicant», «token», «account», «onboardingSubmit», «hostApplicationFields». H09636 · property_registrations, users, properties. T00900 đối chiếu qua assertEquals, assertTrue, assertNotEquals. */
    @Test void onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties() throws Exception {
        var owner=applicant();String jwt=token(owner),staff=token(account(UserRole.STAFF));
        var created=onboardingSubmit(jwt,hostApplicationFields(),true);assertEquals(200,created.statusCode(),created.body());
        int id=json.readTree(created.body()).path("data").path("registrationId").asInt();
        assertTrue(registrations.findById(id).orElseThrow().isHostOnboarding());assertEquals(UserRole.USER,users.findById(owner.getUserId()).orElseThrow().getRole());
        assertTrue(properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).isEmpty());
        var account=hostApplications.findByUser_UserId(owner.getUserId()).orElseThrow();assertEquals("MERGED",account.getStatus());
        var queue=json.readTree(hostApplicationGet(staff,"?status=ALL").body()).path("data").path("content");
        for(var row:queue)assertNotEquals(account.getId(),row.path("id").asInt());
        assertEquals(409,onboardingSubmit(jwt,hostApplicationFields(),true).statusCode());
        assertEquals(403,dashboard(jwt,"").statusCode());
        assertEquals(404,onboardingGet(token(applicant()),"/"+id+"/edit").statusCode());
        int photo=retainedPhotos(id).get(0);assertEquals(404,onboardingGet(token(applicant()),"/photos/"+photo).statusCode());
        assertEquals(200,onboardingGet(jwt,"/photos/"+photo).statusCode());
        assignFixture(staff,id);var detail=json.readTree(staffGet(staff,"/verifications/"+id).body()).path("data");
        assertTrue(detail.path("summary").path("hostOnboarding").asBoolean());assertEquals(4,detail.path("documents").size());
        assertEquals(owner.getFullName(),detail.path("hostApplication").path("userName").asString());
        assertEquals(owner.getEmail(),detail.path("hostApplication").path("email").asString());
        assertEquals("USER",detail.path("hostApplication").path("currentRole").asString());
        assertTrue(detail.path("hostApplication").path("agreementAccepted").asBoolean());
        assertFalse(detail.path("hostApplication").has("identityImage"));
        assertEquals(403,staffGet(jwt,"/verifications/"+id).statusCode());
        assertEquals(200,staffReview(staff,id,"APPROVE","").statusCode());
        assertEquals(UserRole.ROOM_HOST,users.findById(owner.getUserId()).orElseThrow().getRole());
        assertEquals("APPROVED",hostApplications.findByUser_UserId(owner.getUserId()).orElseThrow().getStatus());
        assertEquals("ROOM_HOST",json.readTree(staffGet(staff,"/verifications/"+id).body()).path("data").path("hostApplication").path("currentRole").asString());
        assertEquals(1,properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).size());
        assertEquals(409,staffReview(staff,id,"APPROVE","").statusCode());
        var next=registrationDetails();next.put("name","Second property after combined approval");
        String host=token(users.findById(owner.getUserId()).orElseThrow());
        assignQuotaPlan(owner, "FREE");
        assertEquals(400, submitRegistration(host,next,true,false).statusCode());
        assignQuotaPlan(owner, "PAID");
        assertEquals(200,submitRegistration(host,next,true,false).statusCode());
        var edit=json.readTree(propertyEdit(host,id).body()).path("data");
        var updated=registrationDetails();updated.put("description","Updated description after the initial combined property approval.");
        var change=resubmit(host,id,edit.path("versionToken").asString(),updated,retainedPhotos(id),"idCard","%PDF-replacement after onboarding");
        assertEquals(200,change.statusCode(),change.body());int proposal=json.readTree(change.body()).path("data").path("registrationId").asInt();
        assertFalse(registrations.findById(proposal).orElseThrow().isHostOnboarding());
        assertEquals(200,staffReview(staff,proposal,"APPROVE","").statusCode());
        assertEquals(UserRole.ROOM_HOST,users.findById(owner.getUserId()).orElseThrow().getRole());
    }
    /* Thao tác chính đi qua «applicant», «token», «account», «assertEquals», «onboardingSubmit». H09637 · host_applications, property_registrations, users. T00901 đối chiếu qua assertEquals, assertTrue. */
    @Test void onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant() throws Exception {
        var owner=applicant();String jwt=token(owner),staff=token(account(UserRole.STAFF));
        assertEquals(400,onboardingSubmit(jwt,hostApplicationFields(),false).statusCode());
        assertTrue(hostApplications.findByUser_UserId(owner.getUserId()).isEmpty());assertTrue(registrations.findByUser_UserIdOrderByCreatedAtDesc(owner.getUserId()).isEmpty());
        var invalid=hostApplicationFields();invalid.remove("identityBackImage");assertEquals(400,onboardingSubmit(jwt,invalid,true).statusCode());
        var created=onboardingSubmit(jwt,hostApplicationFields(),true);assertEquals(200,created.statusCode(),created.body());int id=json.readTree(created.body()).path("data").path("registrationId").asInt();
        assertEquals(200,staffReview(staff,id,"REQUEST_SUPPLEMENT","Please clarify the property description").statusCode());
        assertEquals(UserRole.USER,users.findById(owner.getUserId()).orElseThrow().getRole());
        var snapshot=onboardingGet(jwt,"/"+id+"/edit");assertEquals(200,snapshot.statusCode(),snapshot.body());String version=json.readTree(snapshot.body()).path("data").path("versionToken").asString();
        var fields=registrationDetails();fields.put("description","Updated property description with complete details for staff approval.");
        String boundary="combined-edit-"+System.nanoTime();String body="--"+boundary+"\r\nContent-Disposition: form-data; name=\"edit\"\r\nContent-Type: application/json\r\n\r\n"+json.writeValueAsString(Map.of("details",fields,"versionToken",version,"retainedPhotoIds",retainedPhotos(id)))+"\r\n--"+boundary+"--\r\n";
        var result=client.send(HttpRequest.newBuilder(uri("/api/host-onboarding/"+id+"/resubmit")).header("Authorization","Bearer "+jwt).header("Content-Type","multipart/form-data; boundary="+boundary).POST(HttpRequest.BodyPublishers.ofString(body)).build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,result.statusCode(),result.body());assertEquals(id,json.readTree(result.body()).path("data").path("registrationId").asInt());assertEquals(1,registrations.findByUser_UserIdOrderByCreatedAtDesc(owner.getUserId()).size());
        assertEquals(200,staffReview(staff,id,"REJECT","The property documents are not acceptable").statusCode());
        assertEquals(UserRole.USER,users.findById(owner.getUserId()).orElseThrow().getRole());assertTrue(properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).isEmpty());
        assertEquals("REJECTED",json.readTree(onboardingGet(jwt,"/current").body()).path("data").path("registration").path("status").asString());
        assertEquals(401,onboardingGet(null,"/current").statusCode());
    }
    @Autowired Environment environment;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired PropertyRepository properties;
    @Autowired PropertyRegistrationRepository registrations;
    @Autowired RoomTypeRepository roomTypes;
    @Autowired BookingRepository bookings;
    @Autowired PasswordEncoder encoder;
    @Autowired PropertyDocumentRepository documents;
    @Autowired ModerationLogRepository moderationLogs;
    @Autowired RoomTypeImageRepository typeImages;
    @Autowired WishlistRepository wishlists;
    @Autowired RoomRepository physicalRooms;
    @Autowired RentalContractRepository rentalContracts;
    @Autowired HostApplicationRepository hostApplications;
    @Autowired HostSubscriptionRepository hostSubscriptions;
    @Autowired org.hlrcs.service.DevelopmentVerificationAssignments fixtureAssignments;
    @Autowired org.hlrcs.security.JwtTokenProvider fixtureTokens;
    private final HttpClient client = HttpClient.newHttpClient();

    // Legacy workflow fixtures now explicitly provision responsibility. Security tests never use this helper.
    /*
     * Thao tác chính đi qua «users.findByEmail», «fixtureTokens.getUsernameFromJWT», «registrations.findById», «staff.getRole», «row.getAssignedStaff».
     * Đầu vào gồm «token» (String), «id» · định danh (int).
     * Điểm gọi trong mã gồm «HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.scopedSupplement».
     * H09638 · users, property_registrations.
     */
    private synchronized void assignFixture(String token, int id) {
        var staff=users.findByEmail(fixtureTokens.getUsernameFromJWT(token)).orElseThrow();
        var row=registrations.findById(id).orElse(null);
        if(row!=null && staff.getRole()==UserRole.STAFF && row.getAssignedStaff()==null)
            fixtureAssignments.apply(new org.hlrcs.service.DevelopmentVerificationAssignments.Command(id,row.getAssignmentVersion(),null,staff.getUserId()),"legacy-tests");
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «id» · định danh (int).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory».
     */
    private HttpResponse<String> propertyEdit(String token,int id) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host/property-registrations/"+id+"/edit"));
        if(token!=null)request.header("Authorization","Bearer "+token);
        return client.send(request.GET().build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «System.nanoTime», «body.writeBytes», «json.writeValueAsBytes», «client.send», «HttpRequest.newBuilder».
     * Đầu vào gồm «token» (String), «id» · định danh (int), «version» (String), «fields» (Map<String, Object>), «retained» (java.util.List<Integer>), «document» (String), «content» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory», «HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory».
     */
    private HttpResponse<String> resubmit(String token,int id,String version,Map<String,Object> fields,java.util.List<Integer> retained,String document,String content) throws Exception {
        String boundary="edit-"+System.nanoTime();var body=new java.io.ByteArrayOutputStream();
        body.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\"edit\"\r\nContent-Type: application/json\r\n\r\n").getBytes());
        body.writeBytes(json.writeValueAsBytes(Map.of("details",fields,"versionToken",version,"retainedPhotoIds",retained)));body.writeBytes("\r\n".getBytes());
        if(document!=null){body.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+document+"\"; filename=\"replacement.pdf\"\r\nContent-Type: application/pdf\r\n\r\n"+content+"\r\n").getBytes());}
        body.writeBytes(("--"+boundary+"--\r\n").getBytes());
        return client.send(HttpRequest.newBuilder(uri("/api/host/property-registrations/"+id+"/resubmit")).header("Authorization","Bearer "+token).header("Content-Type","multipart/form-data; boundary="+boundary).POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «assignFixture», «client.send», «HttpRequest.newBuilder», «uri», «HttpRequest.BodyPublishers.ofByteArray».
     * Đầu vào gồm «staff» (String), «id» · định danh (int), «fields» (java.util.List<String>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory», «HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory», «HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty».
     * H09641 · property_registrations.
     */
    private HttpResponse<String> scopedSupplement(String staff,int id,java.util.List<String> fields) throws Exception {
        assignFixture(staff,id);
        return client.send(HttpRequest.newBuilder(uri("/api/staff/verifications/"+id+"/review")).header("Authorization","Bearer "+staff).header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(Map.of("decision","REQUEST_SUPPLEMENT","note","Vui lòng cập nhật đúng các mục được yêu cầu.","requestedFields",fields,"assignmentVersion",registrations.findById(id).orElseThrow().getAssignmentVersion())))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc», «d.getDocumentType».
     * Đầu vào gồm «id» · định danh (int).
     * Trả về «java.util.List<Integer>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory».
     * H09642 · property_documents.
     */
    private java.util.List<Integer> retainedPhotos(int id){return documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(id).stream().filter(d->d.getDocumentType().startsWith("PHOTO_")).map(PropertyDocumentRepository.Metadata::getDocumentId).toList();}

    /* Thao tác chính đi qua «account», «token», «json.readTree», «submitRegistration», «registrationDetails». H09643 · property_registrations, property_documents, users. T00902 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var host=token(owner);var staff=token(account(UserRole.STAFF));
        int id=json.readTree(submitRegistration(host,registrationDetails(),true,false).body()).path("data").path("registrationId").asInt();
        assertEquals(409,propertyEdit(host,id).statusCode());
        assertEquals(200,scopedSupplement(staff,id,java.util.List.of("description","ID_CARD")).statusCode());
        var response=propertyEdit(host,id);assertEquals(200,response.statusCode(),response.body());
        var snapshot=json.readTree(response.body()).path("data");var version=snapshot.path("versionToken").asString();
        assertFalse(snapshot.path("editableFields").toString().contains("name"));
        assertEquals(404,propertyEdit(token(account(UserRole.ROOM_HOST)),id).statusCode());assertEquals(401,propertyEdit(null,id).statusCode());
        var fields=registrationDetails();fields.put("name","Forbidden title");
        assertEquals(400,resubmit(host,id,version,fields,retainedPhotos(id),null,null).statusCode());
        fields=registrationDetails();
        assertEquals(400,resubmit(host,id,version,fields,retainedPhotos(id),null,null).statusCode());
        fields.put("description","Mô tả đã bổ sung đầy đủ theo yêu cầu staff, không thay đổi các mục đã khóa.");
        assertEquals(400,resubmit(host,id,version,fields,java.util.List.of(Integer.MAX_VALUE),null,null).statusCode());
        assertEquals(400,resubmit(host,id,version,fields,retainedPhotos(id),"idCard","invalid pdf").statusCode());
        assertEquals(RegistrationStatus.NEEDS_SUPPLEMENT,registrations.findById(id).orElseThrow().getStatus());
        assertEquals(4,documents.countByRegistration_RegistrationId(id));
        var result=resubmit(host,id,version,fields,retainedPhotos(id),"idCard","%PDF-1.7 replacement document");
        assertEquals(200,result.statusCode(),result.body());assertEquals("PENDING",json.readTree(result.body()).path("data").path("status").asString());
        assertEquals(1,registrations.findById(id).orElseThrow().getAssignmentVersion(),"Supplement resubmission keeps the explicit current assignment");
        assertEquals(users.findByEmail(fixtureTokens.getUsernameFromJWT(staff)).orElseThrow().getUserId(),json.readTree(staffGet(staff,"/verifications/"+id).body()).path("data").path("assignedStaffId").asInt());
        assertEquals(5,documents.countByRegistration_RegistrationId(id));assertEquals(4,documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(id).size());
        assertEquals(409,propertyEdit(host,id).statusCode());assertEquals(409,resubmit(host,id,version,fields,retainedPhotos(id),null,null).statusCode());
        assertEquals(1,json.readTree(staffGet(staff,"/verifications/"+id).body()).path("data").path("submissionEvents").size());
        assertEquals(200,staffReview(staff,id,"APPROVE","").statusCode());
        assertTrue(properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).get(0).getDescription().contains("Mô tả đã bổ sung"));
    }

    /* Thao tác chính đi qua «account», «token», «registrationDetails», «System.nanoTime», «fields.put». H09644 · properties, room_types, rooms. T00903 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var host=token(owner);var staff=token(account(UserRole.STAFF));
        var fields=registrationDetails();String name="Reverification-"+System.nanoTime();fields.put("name",name);
        int base=json.readTree(submitRegistration(host,fields,true,false).body()).path("data").path("registrationId").asInt();
        assertEquals(200,staffReview(staff,base,"APPROVE","").statusCode());
        var property=properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).get(0);int propertyId=property.getPropertyId();
        var type=roomTypes.save(RoomType.builder().property(property).roomType("Studio").price(new BigDecimal("2200000")).areaSqm(25F).build());
        var room=physicalRooms.save(Room.builder().publicVisible(true).property(property).roomType(type).roomNumber("P101").floor("1").status("VACANT").build());
        var image=typeImages.save(RoomTypeImage.builder().roomType(type).imageUrl("").fileContent(new byte[]{1,2,3}).contentType("image/png").fileName("test.png").build());
        wishlists.save(Wishlist.builder().user(owner).roomType(type).build());
        int photo=retainedPhotos(base).get(0);
        String detail="/api/properties/"+propertyId+"/room-types/"+type.getRoomTypeId();
        assertEquals(200,publicRead(detail).statusCode());
        var edit=json.readTree(propertyEdit(host,base).body()).path("data");
        fields.put("addressDetail","House 99, alley 4, village 2");
        var result=resubmit(host,base,edit.path("versionToken").asString(),fields,retainedPhotos(base),null,null);
        assertEquals(200,result.statusCode(),result.body());int proposal=json.readTree(result.body()).path("data").path("registrationId").asInt();
        assertTrue(properties.findById(propertyId).orElseThrow().isReverificationRequired());
        assertEquals(404,publicRead(detail).statusCode());assertEquals(404,publicRead(detail+"/details").statusCode());
        assertEquals(404,publicRead(detail+"/images/"+image.getImageId()).statusCode());
        assertEquals(404,publicRead("/api/public/properties/photos/"+photo).statusCode());
        assertEquals(404,publicRead("/api/public/properties/room-images/"+image.getImageId()).statusCode());
        assertFalse(publicRead("/api/public/properties").body().contains(name));
        assertEquals(0,json.readTree(publicRead("/api/properties/search?q="+name).body()).path("data").path("totalElements").asInt());
        var favorites=client.send(HttpRequest.newBuilder(uri("/api/favorites")).header("Authorization","Bearer "+host).GET().build(),HttpResponse.BodyHandlers.ofString());
        var favorite=json.readTree(favorites.body()).path("data").path("items").get(0);
        assertFalse(favorite.path("available").asBoolean());assertTrue(favorite.path("accommodation").isNull());
        var owned=json.readTree(propertyDetail(host,"").body()).path("data").path("records").get(0);
        assertTrue(owned.path("reverificationRequired").asBoolean());assertFalse(owned.path("verified").asBoolean());
        assertEquals(404,staffGet(staff,"/verifications/"+proposal).statusCode(),"New proposal needs its own valid assignment");
        assertEquals(200,scopedSupplement(staff,proposal,java.util.List.of("description")).statusCode());
        var staffDetail=json.readTree(staffGet(staff,"/verifications/"+proposal).body()).path("data");
        assertTrue(staffDetail.path("summary").path("reverificationRequired").asBoolean());assertTrue(staffDetail.path("summary").path("publishedPropertyId").isNull());
        assertTrue(staffDetail.path("summary").path("reverificationReasons").toString().contains("Địa chỉ"));
        assertTrue(properties.findById(propertyId).orElseThrow().isReverificationRequired());
        assertEquals(409,propertyEdit(host,base).statusCode(),"Old approved profile cannot bypass pending reverification");
        edit=json.readTree(propertyEdit(host,proposal).body()).path("data");fields.put("description","Đã bổ sung mô tả đầy đủ theo yêu cầu xét duyệt lại nhà trọ.");
        assertEquals(200,resubmit(host,proposal,edit.path("versionToken").asString(),fields,retainedPhotos(proposal),null,null).statusCode());
        assertEquals(200,staffReview(staff,proposal,"REJECT","Vui lòng bổ sung nội dung chính xác hơn.").statusCode());
        assertTrue(properties.findById(propertyId).orElseThrow().isReverificationRequired());assertEquals(404,publicRead(detail).statusCode());
        edit=json.readTree(propertyEdit(host,proposal).body()).path("data");fields.put("description","Đã kiểm tra và hoàn thiện nội dung hồ sơ để xét duyệt lần tiếp theo.");
        assertEquals(200,resubmit(host,proposal,edit.path("versionToken").asString(),fields,retainedPhotos(proposal),null,null).statusCode());
        assertEquals(200,staffReview(staff,proposal,"APPROVE","").statusCode());
        assertFalse(properties.findById(propertyId).orElseThrow().isReverificationRequired());
        assertEquals(200,publicRead(detail).statusCode());assertTrue(publicRead("/api/public/properties").body().contains(name));
        assertEquals(409,staffReview(staff,proposal,"APPROVE","").statusCode());
        assertEquals("VACANT",physicalRooms.findById(room.getRoomId()).orElseThrow().getStatus());
        assertEquals(1,properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).size());
    }
    /*
     * Thao tác chính đi qua «client.send», «HttpRequest.newBuilder», «uri», «HttpResponse.BodyHandlers.ofString».
     * Đầu vào gồm «path» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead», «HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts», «HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory».
     */
    private HttpResponse<String> publicRead(String path) throws Exception {
        return client.send(HttpRequest.newBuilder(uri(path)).GET().build(),HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «account», «token», «registrationDetails», «json.readTree», «submitRegistration». H09646 · properties. T00904 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var host=token(owner);var staff=token(account(UserRole.STAFF));
        var fields=registrationDetails();int base=json.readTree(submitRegistration(host,fields,true,false).body()).path("data").path("registrationId").asInt();
        assertEquals(200,staffReview(staff,base,"APPROVE","").statusCode());
        var edit=json.readTree(propertyEdit(host,base).body()).path("data");
        assertEquals(400,resubmit(host,base,edit.path("versionToken").asString(),fields,retainedPhotos(base),"idCard","invalid pdf").statusCode());
        assertFalse(properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).get(0).isReverificationRequired(),"Rejected upload must roll back the hidden flag");
        var result=resubmit(host,base,edit.path("versionToken").asString(),fields,retainedPhotos(base),"idCard","%PDF-1.7 new identity evidence");
        assertEquals(200,result.statusCode(),result.body());
        var property=properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).get(0);
        assertTrue(property.isReverificationRequired());assertTrue(property.getReverificationReasonsJson().contains("định danh"));
    }

    /*
     * Thao tác chính đi qua «account», «token», «json.readTree», «submitRegistration», «registrationDetails».
     * Có nhánh phát sinh «RuntimeException».
     * H09647 · properties, room_types, rooms. T00905 đối chiếu qua assertEquals, assertNotEquals, assertNull.
     */
    @Test void approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var host=token(owner);var staff=token(account(UserRole.STAFF));
        int base=json.readTree(submitRegistration(host,registrationDetails(),true,false).body()).path("data").path("registrationId").asInt();
        assertEquals(200,staffReview(staff,base,"APPROVE","").statusCode());
        var property=properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).get(0);var propertyId=property.getPropertyId();var oldName=property.getName();
        var type=roomTypes.save(RoomType.builder().property(property).roomType("Preserved studio").price(new BigDecimal("2000000")).build());
        var room=physicalRooms.save(Room.builder().publicVisible(true).property(property).roomType(type).roomNumber("Keep101").floor("Tầng 1").status("VACANT").build());
        var snapshot=json.readTree(propertyEdit(host,base).body()).path("data");var version=snapshot.path("versionToken").asString();
        var fields=registrationDetails();fields.put("name","Updated property title");
        var call=(java.util.function.Supplier<HttpResponse<String>>)()->{try{return resubmit(host,base,version,fields,retainedPhotos(base),null,null);}catch(Exception error){throw new RuntimeException(error);}};
        var first=java.util.concurrent.CompletableFuture.supplyAsync(call);var second=java.util.concurrent.CompletableFuture.supplyAsync(call);
        var a=first.get();var b=second.get();assertEquals(java.util.Set.of(200,409),java.util.Set.of(a.statusCode(),b.statusCode()));
        int revision=json.readTree((a.statusCode()==200?a:b).body()).path("data").path("registrationId").asInt();assertNotEquals(base,revision);
        assertNull(registrations.findById(revision).orElseThrow().getAssignedStaff(),"A new revision must not inherit access from the published registration");
        assertEquals(404,staffGet(staff,"/verifications/"+revision).statusCode());
        assertEquals(oldName,properties.findById(propertyId).orElseThrow().getName());assertEquals(RegistrationStatus.APPROVED,registrations.findById(base).orElseThrow().getStatus());
        assertEquals(1,json.readTree(propertyDetail(host,"").body()).path("data").path("records").size());
        assertEquals(revision,json.readTree(propertyDetail(host,"").body()).path("data").path("records").get(0).path("changeRequest").path("registrationId").asInt());
        assertEquals(409,propertyEdit(host,base).statusCode());
        assertEquals(200,scopedSupplement(staff,revision,java.util.List.of("address")).statusCode());
        var edit=json.readTree(propertyEdit(host,revision).body()).path("data");fields.put("addressDetail","Số 20, thôn 2, Tân Xã");
        assertEquals(200,resubmit(host,revision,edit.path("versionToken").asString(),fields,retainedPhotos(revision),null,null).statusCode());
        assertEquals(200,staffReview(staff,revision,"REJECT","Cần kiểm tra lại thay đổi địa chỉ.").statusCode());
        assertEquals(oldName,properties.findById(propertyId).orElseThrow().getName());
        edit=json.readTree(propertyEdit(host,revision).body()).path("data");fields.put("description","Nội dung đã chỉnh sửa và gửi lại để staff đối chiếu hồ sơ nhà trọ.");
        assertEquals(200,resubmit(host,revision,edit.path("versionToken").asString(),fields,retainedPhotos(revision),null,null).statusCode());
        var approval=staffReview(staff,revision,"APPROVE","");assertEquals(200,approval.statusCode(),approval.body());
        assertEquals("Updated property title",properties.findById(propertyId).orElseThrow().getName());
        assertEquals(1,properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).size());assertTrue(physicalRooms.existsById(room.getRoomId()));assertTrue(roomTypes.existsById(type.getRoomTypeId()));
        assertEquals(1,json.readTree(propertyDetail(host,"").body()).path("data").path("records").size());assertEquals(409,propertyEdit(host,base).statusCode());
        var published=client.send(HttpRequest.newBuilder(uri("/api/public/properties")).GET().build(),HttpResponse.BodyHandlers.ofString());assertTrue(published.body().contains("Updated property title"));
    }

    /* Thao tác chính đi qua «account», «registrationDetails», «details.put», «registrations.save», «PropertyRegistration.builder». H09648 · property_registrations, properties, room_types. T00906 đối chiếu qua assertEquals, assertNotEquals, assertFalse. */
    @Test void publicHomeOnlyExposesPublishedPropertiesAndListingPhotos() throws Exception {
        var owner=account(UserRole.ROOM_HOST);
        var details=registrationDetails();
        details.put("latitude","21.01454");
        details.put("longitude","105.52522");
        var registration=registrations.save(PropertyRegistration.builder().user(owner).name("Public approved test")
            .status(RegistrationStatus.APPROVED).registrationDetails(json.writeValueAsString(details)).build());
        var property=properties.save(Property.builder().owner(owner).registration(registration).name("Public approved test").address("Tân Xã")
            .status("ACTIVE").description("Description for public listing").build());
        var type=roomTypes.save(RoomType.builder().property(property).roomType("Public studio").price(new BigDecimal("2400000")).amenitiesJson("[\"wifi\"]").build());
        physicalRooms.save(Room.builder().publicVisible(true).property(property).roomType(type).roomNumber("Public101").floor("Tầng 1").status("VACANT").customPrice(new BigDecimal("2100000")).build());
        physicalRooms.save(Room.builder().publicVisible(true).property(property).roomType(type).roomNumber("Public102").floor("Tầng 1").status("OCCUPIED").build());
        var photo=documents.save(PropertyDocument.builder().registration(registration).documentType("PHOTO_0").contentType("image/png").fileContent(new byte[]{1,2,3}).build());
        var privateDoc=documents.save(PropertyDocument.builder().registration(registration).documentType("ID_CARD").fileName("private-id.pdf").contentType("application/pdf").fileContent(new byte[]{4,5}).build());
        var pending=registrations.save(PropertyRegistration.builder().user(owner).name("Unapproved property").status(RegistrationStatus.PENDING).registrationDetails(json.writeValueAsString(registrationDetails())).build());
        var hidden=properties.save(Property.builder().owner(owner).registration(pending).name("Unapproved property").status("ACTIVE").build());
        var hiddenImage=documents.save(PropertyDocument.builder().registration(pending).documentType("PHOTO_0").contentType("image/png").fileContent(new byte[]{1}).build());
        var response=client.send(HttpRequest.newBuilder(uri("/api/public/properties")).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,response.statusCode());
        var rows=json.readTree(response.body()).path("data");
        boolean found=false;
        for(var row:rows){
            assertNotEquals(hidden.getPropertyId().intValue(),row.path("propertyId").asInt());
            if(row.path("propertyId").asInt()==property.getPropertyId()){
                found=true;assertEquals(2,row.path("totalRooms").asInt());assertEquals(1,row.path("vacantRooms").asInt());
                assertEquals(111.2,row.path("distanceToFptMeters").asDouble(),0.1);
                assertEquals(2100000,row.path("minPrice").asInt());assertFalse(row.has("phone"));assertFalse(row.has("owner"));
                assertEquals(1,row.path("photos").size());assertFalse(row.toString().contains("private-id.pdf"));
            }
        }
        assertTrue(found);
        assertEquals(200,client.send(HttpRequest.newBuilder(uri("/api/public/properties/photos/"+photo.getDocumentId())).GET().build(),HttpResponse.BodyHandlers.ofByteArray()).statusCode());
        for(var id:java.util.List.of(privateDoc.getDocumentId(),hiddenImage.getDocumentId()))
            assertEquals(404,client.send(HttpRequest.newBuilder(uri("/api/public/properties/photos/"+id)).GET().build(),HttpResponse.BodyHandlers.ofByteArray()).statusCode());
        property.setStatus("INACTIVE");properties.saveAndFlush(property);
        assertEquals(404,client.send(HttpRequest.newBuilder(uri("/api/public/properties/photos/"+photo.getDocumentId())).GET().build(),HttpResponse.BodyHandlers.ofByteArray()).statusCode());
    }

    /*
     * Thao tác chính đi qua «users.save», «User.builder», «System.nanoTime», «encoder.encode».
     * Đầu vào gồm «role» (UserRole).
     * Trả về «User».
     * Điểm gọi trong mã gồm «HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey», «HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant», «HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries».
     * H09649 · users.
     */
    private User account(UserRole role) {
        return users.save(User.builder().email("dashboard-" + System.nanoTime() + "@hlrcs.test")
                .fullName("Dashboard test " + role).passwordHash(encoder.encode("Dashboard@123"))
                .role(role).status(UserStatus.ACTIVE).build());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «HttpRequest.BodyPublishers.ofString», «json.writeValueAsString», «user.getEmail».
     * Đầu vào gồm «user» (User).
     * Trả về «String».
     * Điểm gọi trong mã gồm «HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey», «HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant», «HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries».
     */
    private String token(User user) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/auth/login")).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("email", user.getEmail(), "password", "Dashboard@123")))).build();
        var response = client.send(request, HttpResponse.BodyHandlers.ofString());
        assertEquals(200, response.statusCode());
        return json.readTree(response.body()).path("data").path("accessToken").asString();
    }
    /*
     * Thao tác chính đi qua «URI.create», «environment.getProperty».
     * Đầu vào gồm «path» (String).
     * Trả về «URI».
     * Điểm gọi trong mã gồm «HostDashboardTests.publishRooms», «HostDashboardTests.updateRoomVisibility», «HostDashboardTests.createMixedLayout».
     */
    private URI uri(String path) { return URI.create("http://localhost:" + environment.getProperty("local.server.port") + path); }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory».
     */
    private HttpResponse<String> staffGet(String token, String path) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/staff" + path));
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «assignFixture», «client.send», «HttpRequest.newBuilder», «uri», «HttpRequest.BodyPublishers.ofString».
     * Đầu vào gồm «token» (String), «id» · định danh (int), «decision» (String), «note» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant».
     * H09653 · property_registrations.
     */
    private HttpResponse<String> staffReview(String token, int id, String decision, String note) throws Exception {
        assignFixture(token,id);
        return client.send(HttpRequest.newBuilder(uri("/api/staff/verifications/" + id + "/review"))
                .header("Authorization", "Bearer " + token).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("decision", decision, "note", note,"assignmentVersion",registrations.findById(id).map(PropertyRegistration::getAssignmentVersion).orElse(0L))))).build(), HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «token», «account», «json.readTree», «submitRegistration», «registrationDetails». T00907 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void staffDashboardAndDetailReadTheFullSubmittedRegistration() throws Exception {
        String hostToken = token(account(UserRole.ROOM_HOST));
        int id = json.readTree(submitRegistration(hostToken, registrationDetails(), true, false).body()).path("data").path("registrationId").asInt();
        String staffToken = token(account(UserRole.STAFF));
        assignFixture(staffToken,id);
        var dashboard = staffGet(staffToken, "/dashboard");
        assertEquals(200, dashboard.statusCode(), dashboard.body());
        var dashboardData = json.readTree(dashboard.body()).path("data");
        assertTrue(dashboardData.path("pendingVerifications").asInt() > 0);
        assertTrue(dashboardData.path("pendingFeedback").isNull());
        assertTrue(dashboardData.path("slaPercent").isNull());
        assertTrue(dashboard.body().contains("/staff/verifications/detail?id=" + id));
        assertEquals(200, staffGet(staffToken, "/verifications").statusCode());
        var detail = staffGet(staffToken, "/verifications/" + id);
        assertEquals(200, detail.statusCode(), detail.body());
        var data = json.readTree(detail.body()).path("data");
        assertEquals("New registered property", data.path("submission").path("name").asString());
        assertEquals("21.0188", data.path("submission").path("latitude").asString());
        assertTrue(data.path("submission").path("termsAccepted").asBoolean());
        assertEquals(3, data.path("documents").size());
        assertTrue(data.path("summary").path("ownerId").asInt()>0);
        assertTrue(data.path("documents").get(0).path("fileSize").asLong()>0);
        assertFalse(data.path("documents").get(0).path("uploadedAt").isNull());
        assertEquals("application/pdf",data.path("documents").get(0).path("contentType").asString());
        assertFalse(detail.body().contains("fileContent"));
        int fileId = data.path("documents").get(0).path("documentId").asInt();
        String filePath = "/verifications/" + id + "/files/" + fileId;
        var file = staffGet(staffToken, filePath);
        assertEquals(200, file.statusCode());
        assertTrue(file.body().startsWith("%PDF-"));
        assertEquals("private, no-store", file.headers().firstValue("Cache-Control").orElse(""));
        assertEquals(404, staffGet(staffToken, "/verifications/2147483647/files/" + fileId).statusCode());
        assertEquals(403, staffGet(hostToken, filePath).statusCode());
        assertEquals(401, staffGet(null, "/dashboard").statusCode());
        assertEquals(403, staffGet(token(account(UserRole.USER)), "/verifications").statusCode());
        assertEquals(200, staffGet(token(account(UserRole.ADMIN)), "/dashboard").statusCode());
        assertEquals(404, staffGet(staffToken, "/verifications/2147483647").statusCode());
    }
    /*
     * Thao tác chính đi qua «account», «token», «json.readTree», «submitRegistration», «registrationDetails».
     * Có nhánh phát sinh «RuntimeException».
     * H09655 · property_registrations, properties, moderation_logs. T00908 đối chiếu qua assertEquals.
     */
    @Test void approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        String hostToken = token(owner);
        int id = json.readTree(submitRegistration(hostToken, registrationDetails(), true, false).body()).path("data").path("registrationId").asInt();
        String staffToken = token(account(UserRole.STAFF));
        var operation = (java.util.function.Supplier<Integer>) () -> {
            try { return staffReview(staffToken, id, "APPROVE", "Verified documents").statusCode(); }
            catch (Exception exception) { throw new RuntimeException(exception); }
        };
        var first = java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var second = java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var codes = new java.util.ArrayList<>(java.util.List.of(first.get(), second.get()));
        codes.sort(Integer::compareTo);
        assertEquals(java.util.List.of(200,409), codes);
        assertEquals(RegistrationStatus.APPROVED, registrations.findById(id).orElseThrow().getStatus());
        assertEquals(1, properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).size());
        assertEquals("APPROVED", json.readTree(propertyDetail(hostToken, "").body()).path("data").path("records").get(0).path("displayStatus").asString());
        assertEquals(1, moderationLogs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("PROPERTY_REGISTRATION", id).size());
        assertEquals(409, staffReview(staffToken, id, "REJECT", "Cannot process again").statusCode());
    }
    /* Thao tác chính đi qua «account», «token», «json.readTree», «submitRegistration», «registrationDetails». H09656 · property_registrations, properties. T00909 đối chiếu qua assertEquals. */
    @Test void rejectionRequiresReasonAndDoesNotPublishProperty() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        String hostToken = token(owner);
        int id = json.readTree(submitRegistration(hostToken, registrationDetails(), true, false).body()).path("data").path("registrationId").asInt();
        String staffToken = token(account(UserRole.STAFF));
        assertEquals(403, staffReview(hostToken, id, "APPROVE", "").statusCode());
        assertEquals(400, staffReview(staffToken, id, "REJECT", "short").statusCode());
        assertEquals(400, staffReview(staffToken, id, "INVALID", "not allowed").statusCode());
        assertEquals(RegistrationStatus.PENDING, registrations.findById(id).orElseThrow().getStatus());
        var response = staffReview(staffToken, id, "REJECT", "The identity document is not legible.");
        assertEquals(200, response.statusCode(), response.body());
        assertEquals("REJECTED", json.readTree(response.body()).path("data").path("summary").path("status").asString());
        assertEquals(0, properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).size());
        assertEquals("REJECTED", json.readTree(propertyDetail(hostToken, "").body()).path("data").path("records").get(0).path("displayStatus").asString());
    }
    /* Thao tác chính đi qua «account», «token», «json.readTree», «submitRegistration», «registrationDetails». H09657 · property_registrations, properties, moderation_logs. T00910 đối chiếu qua assertEquals, assertFalse. */
    @Test void supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        String hostToken = token(owner);
        int id = json.readTree(submitRegistration(hostToken, registrationDetails(), true, false).body()).path("data").path("registrationId").asInt();
        String staffToken = token(account(UserRole.STAFF));
        String note = "Please provide a clearer scan of the ownership document.";
        assertEquals(403, staffReview(hostToken, id, "REQUEST_SUPPLEMENT", note).statusCode());
        for (String invalid : java.util.List.of("", "         ", "short", "x".repeat(2001))) {
            assertEquals(400, staffReview(staffToken, id, "REQUEST_SUPPLEMENT", invalid).statusCode());
        }
        assertEquals(RegistrationStatus.PENDING, registrations.findById(id).orElseThrow().getStatus());
        var result = staffReview(staffToken, id, "REQUEST_SUPPLEMENT", "  " + note + "  ");
        assertEquals(200, result.statusCode(), result.body());
        var data = json.readTree(result.body()).path("data");
        assertEquals("NEEDS_SUPPLEMENT", data.path("summary").path("status").asString());
        assertEquals(note, data.path("reasonNote").asString());
        assertFalse(data.path("summary").path("reviewedAt").isNull());
        assertEquals("REQUESTED_SUPPLEMENT", data.path("history").get(0).path("action").asString());
        assertEquals(0, properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).size());
        var hostData = json.readTree(propertyDetail(hostToken, "").body()).path("data").path("records").get(0);
        assertEquals("NEEDS_SUPPLEMENT", hostData.path("displayStatus").asString());
        assertEquals("21.0188",hostData.path("latitude").asString());
        assertEquals("105.5215",hostData.path("longitude").asString());
        assertEquals(note, hostData.path("reasonNote").asString());
        assertEquals(note, json.readTree(currentRegistration(hostToken).body()).path("data").path("reasonNote").asString());
        assertEquals(0, json.readTree(propertyDetail(token(account(UserRole.ROOM_HOST)), "").body()).path("data").path("records").size());
        assertEquals(409, staffReview(staffToken, id, "REQUEST_SUPPLEMENT", note).statusCode());
        assertEquals(409, submitRegistration(hostToken, registrationDetails(), true, false).statusCode());
        assertEquals(1, moderationLogs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("PROPERTY_REGISTRATION", id).size());
        assertEquals(200, staffReview(staffToken, id, "APPROVE", "Verified existing documents").statusCode());
        assertEquals(409, staffReview(staffToken, id, "REQUEST_SUPPLEMENT", note).statusCode());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «query» · truy vấn (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory», «HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty», «HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected».
     */
    private HttpResponse<String> propertyDetail(String token, String query) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/property" + query));
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «token», «account», «propertyDetail», «assertEquals», «response.statusCode». T00911 đối chiếu qua assertEquals. */
    @Test void propertyDetailEmptyAndPermissionsAreReal() throws Exception {
        var hostToken = token(account(UserRole.ROOM_HOST));
        var response = propertyDetail(hostToken, "");
        assertEquals(200, response.statusCode(), response.body());
        assertEquals(0, json.readTree(response.body()).path("data").path("records").size());
        assertEquals(400, propertyDetail(hostToken, "?id=abc").statusCode());
        assertEquals(404, propertyDetail(hostToken, "?id=2147483647").statusCode());
        assertEquals(401, propertyDetail(null, "").statusCode());
        assertEquals(403, propertyDetail(token(account(UserRole.USER)), "").statusCode());
    }
    /* Thao tác chính đi qua «account», «token», «assertEquals», «submitRegistration», «registrationDetails». T00912 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void pendingPropertyRetainsFullInformationAndPhotosStayOwnerPrivate() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        String hostToken = token(host);
        assertEquals(200, submitRegistration(hostToken, registrationDetails(), true, false).statusCode());
        var response = propertyDetail(hostToken, "");
        assertEquals(200, response.statusCode(), response.body());
        var record = json.readTree(response.body()).path("data").path("records").get(0);
        assertEquals("PENDING", record.path("displayStatus").asString());
        assertTrue(record.path("propertyId").isNull());
        assertEquals("Owner name", record.path("managerName").asString());
        assertEquals("wifi", record.path("amenities").get(0).asString());
        assertEquals(1, record.path("photos").size());
        assertEquals(3, record.path("documents").size());
        assertFalse(record.path("verified").asBoolean());
        assertTrue(record.path("totalRooms").isNull());
        assertFalse(response.body().contains("fileContent"));
        assertFalse(response.body().contains("termsAccepted"));
        String photoPath = "/api/host/property/photos/" + record.path("photos").get(0).path("documentId").asInt();
        var photo = client.send(HttpRequest.newBuilder(uri(photoPath)).header("Authorization", "Bearer " + hostToken).GET().build(), HttpResponse.BodyHandlers.ofByteArray());
        assertEquals(200, photo.statusCode());
        assertEquals("image/png", photo.headers().firstValue("Content-Type").orElse(""));
        assertEquals(137, photo.body()[0] & 255);
        var otherToken = token(account(UserRole.ROOM_HOST));
        var denied = client.send(HttpRequest.newBuilder(uri(photoPath)).header("Authorization", "Bearer " + otherToken).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(404, denied.statusCode());
        int privateDocumentId = record.path("documents").get(0).path("documentId").asInt();
        var privateDocument = client.send(HttpRequest.newBuilder(uri("/api/host/property/photos/" + privateDocumentId)).header("Authorization", "Bearer " + hostToken).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(404, privateDocument.statusCode());
        assertEquals(0, json.readTree(propertyDetail(otherToken, "?ownerId=" + host.getUserId()).body()).path("data").path("records").size());
    }
    /* Thao tác chính đi qua «account», «token», «registrations.save», «PropertyRegistration.builder», «json.writeValueAsString». H09661 · property_registrations, properties, room_types. T00913 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void activeApprovedPropertyWithoutPublicRoomsRemainsPrivate() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        String hostToken = token(host);
        var registration = registrations.save(PropertyRegistration.builder().user(host).name("Approved property")
                .status(RegistrationStatus.APPROVED).registrationDetails(json.writeValueAsString(registrationDetails())).build());
        var property = properties.save(Property.builder().owner(host).registration(registration).name("Approved property").status("ACTIVE").build());
        roomTypes.save(RoomType.builder().property(property).roomType("Actual type").price(new BigDecimal("2200000")).build());
        var record = json.readTree(propertyDetail(hostToken, "?id=" + property.getPropertyId()).body()).path("data").path("records").get(0);
        assertEquals("APPROVED", record.path("displayStatus").asString());
        assertTrue(record.path("verified").asBoolean());
        assertEquals(1, record.path("roomTypeCount").asInt());
        assertEquals(404, propertyDetail(token(account(UserRole.ROOM_HOST)), "?id=" + property.getPropertyId()).statusCode());
        registration.setStatus(RegistrationStatus.PENDING);
        registrations.save(registration);
        var pending = json.readTree(propertyDetail(hostToken, "").body()).path("data").path("records").get(0);
        assertEquals("PENDING", pending.path("displayStatus").asString());
        assertFalse(pending.path("verified").asBoolean());
        registration.setStatus(RegistrationStatus.APPROVED);
        registrations.save(registration);
        property.setStatus("INACTIVE");
        properties.save(property);
        assertEquals("APPROVED", json.readTree(propertyDetail(hostToken, "").body()).path("data").path("records").get(0).path("displayStatus").asString());
    }
    /*
     * Thao tác chính đi qua «java.util.List.of».
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries», «HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead», «HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts».
     */
    private Map<String, Object> registrationDetails() {
        return new java.util.HashMap<>(Map.ofEntries(Map.entry("name", "New registered property"),
                Map.entry("propertyType", "Nhà trọ truyền thống / Phòng trọ sinh viên"),
                Map.entry("description", "A clean and secure property with shared parking and good ventilation."),
                Map.entry("managerName", "Owner name"), Map.entry("contactPhone", "0912345678"),
                Map.entry("commune", "Tân Xã"), Map.entry("addressDetail", "House 18, alley 4, village 2"),
                Map.entry("latitude", "21.0188"), Map.entry("longitude", "105.5215"),
                Map.entry("amenities", java.util.List.of("wifi")), Map.entry("selectedRules", java.util.List.of("quietHours")),
                Map.entry("termsAccepted", true)));
    }
    /*
     * Thao tác chính đi qua «submitRegistration».
     * Đầu vào gồm «token» (String), «details» (Map<String, Object>), «includeDocuments» (boolean), «invalidPhoto» (boolean).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory».
     */
    private HttpResponse<String> submitRegistration(String token, Map<String, Object> details, boolean includeDocuments, boolean invalidPhoto) throws Exception {
        return submitRegistration(token, details, includeDocuments, invalidPhoto, true);
    }
    /*
     * Thao tác chính đi qua «System.nanoTime», «body.writeBytes», «json.writeValueAsBytes», «java.util.List.of», «part.equals».
     * Đầu vào gồm «token» (String), «details» (Map<String, Object>), «includeDocuments» (boolean), «invalidPhoto» (boolean), «includeFireSafety» (boolean).
     * Trả về «HttpResponse<String>».
     * Điểm dừng trong thân hàm gồm «(part.equals(…) && !includeFireSafety) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory».
     */
    private HttpResponse<String> submitRegistration(String token, Map<String, Object> details, boolean includeDocuments, boolean invalidPhoto, boolean includeFireSafety) throws Exception {
        String boundary = "hlrcs-" + System.nanoTime();
        var body = new java.io.ByteArrayOutputStream();
        body.writeBytes(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"details\"\r\nContent-Type: application/json\r\n\r\n").getBytes(java.nio.charset.StandardCharsets.UTF_8));
        body.writeBytes(json.writeValueAsBytes(details));
        body.writeBytes("\r\n".getBytes());
        for (String part : includeDocuments ? java.util.List.of("photos", "ownership", "idCard", "fireSafety") : java.util.List.of("photos")) {
            if (part.equals("fireSafety") && !includeFireSafety) continue;
            boolean photo = part.equals("photos");
            body.writeBytes(("--" + boundary + "\r\nContent-Disposition: form-data; name=\"" + part + "\"; filename=\"test." + (photo ? "png" : "pdf") + "\"\r\nContent-Type: " + (photo ? "image/png" : "application/pdf") + "\r\n\r\n").getBytes());
            body.writeBytes(photo ? (invalidPhoto ? "not a photo".getBytes() : java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz2kAAAAASUVORK5CYII=")) : "%PDF-1.7\nTest-only document\n%%EOF".getBytes());
            body.writeBytes("\r\n".getBytes());
        }
        body.writeBytes(("--" + boundary + "--\r\n").getBytes());
        var request = HttpRequest.newBuilder(uri("/api/host/property-registrations")).header("Content-Type", "multipart/form-data; boundary=" + boundary);
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(), HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner», «HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments», «HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced».
     */
    private HttpResponse<String> currentRegistration(String token) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/property-registrations/current"));
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }

    /* Thao tác chính đi qua «account», «token», «registrationDetails», «details.put», «java.util.List.of». H09666 · property_registrations, property_documents. T00914 đối chiếu qua assertEquals, assertTrue. */
    @Test void pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        String hostToken = token(host);
        var details = registrationDetails();
        details.put("amenities", java.util.List.of("security", "emergencyExit", "emergencyLighting", "wasteCollection", "bicycleParking", "commonArea"));
        details.put("selectedRules", java.util.List.of("guestRegistration", "noBlockedExits", "safeCharging", "wasteSorting", "noSubletting", "reportIncidents"));
        var missing = submitRegistration(hostToken, details, true, false, false);
        assertEquals(400, missing.statusCode(), missing.body());
        assertTrue(registrations.findByUser_UserIdOrderByCreatedAtDesc(host.getUserId()).isEmpty());
        var received = submitRegistration(hostToken, details, true, false);
        assertEquals(200, received.statusCode(), received.body());
        int id = json.readTree(received.body()).path("data").path("registrationId").asInt();
        assertTrue(documents.existsByRegistration_RegistrationIdAndDocumentTypeAndFileContentIsNotNull(id, "FIRE_SAFETY"));
        var stored = registrations.findById(id).orElseThrow().getRegistrationDetails();
        assertTrue(stored.contains("emergencyExit"));
        assertTrue(stored.contains("safeCharging"));
    }
    /* Thao tác chính đi qua «account», «token», «submitRegistration», «registrationDetails», «assertEquals». H09667 · property_documents, property_registrations, properties. T00915 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void submittedRegistrationPersistsPendingAndPrivateAttachments() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        String token = token(host);
        var response = submitRegistration(token, registrationDetails(), true, false);
        assertEquals(200, response.statusCode(), response.body());
        var data = json.readTree(response.body()).path("data");
        assertEquals("PENDING", data.path("status").asString());
        int id = data.path("registrationId").asInt();
        assertEquals(4, documents.countByRegistration_RegistrationId(id));
        assertTrue(registrations.findById(id).orElseThrow().getRegistrationDetails().contains("quietHours"));
        assertFalse(response.body().contains("fileContent"));
        assertEquals(id, json.readTree(currentRegistration(token).body()).path("data").path("registrationId").asInt());
        assertEquals(1, json.readTree(dashboard(token, "").body()).path("data").path("pendingRegistrationCount").asInt());
        assertEquals(0, properties.findByOwner_UserIdOrderByPropertyIdAsc(host.getUserId()).size());
        assertEquals(409, submitRegistration(token, registrationDetails(), true, false).statusCode());
        assertTrue(json.readTree(currentRegistration(token(account(UserRole.ROOM_HOST))).body()).path("data").isNull());
    }
    /* Thao tác chính đi qua «java.util.List.of», «account», «registrationDetails», «mode.equals», «details.put». H09668 · property_registrations. T00916 đối chiếu qua assertEquals, assertNull, assertTrue. */
    @Test void registrationAcceptsMissingMapCoordinatesWithoutInventingMapLink() throws Exception {
        for(var mode:java.util.List.of("blank","omitted","null")){
            var host=account(UserRole.ROOM_HOST);var details=registrationDetails();
            if(mode.equals("blank")){details.put("latitude"," ");details.put("longitude","");}
            else if(mode.equals("null")){details.put("latitude",null);details.put("longitude",null);}
            else{details.remove("latitude");details.remove("longitude");}
            var response=submitRegistration(token(host),details,true,false);
            assertEquals(200,response.statusCode(),response.body());
            var row=registrations.findByUser_UserIdOrderByCreatedAtDesc(host.getUserId()).get(0);
            assertNull(row.getGoogleMapLink());assertEquals(RegistrationStatus.PENDING,row.getStatus());
            assertTrue(row.getAddress().contains("Tân Xã"));
        }
    }
    /* Thao tác chính đi qua «account», «token», «registrationDetails», «java.util.List.of», «details.put». H09669 · property_registrations. T00917 đối chiếu qua assertEquals, assertTrue. */
    @Test void optionalCoordinatesRejectPartialPairsAndInvalidNumbersWithoutSaving() throws Exception {
        var host=account(UserRole.ROOM_HOST);var token=token(host);var details=registrationDetails();
        for(var pair:java.util.List.of(new String[]{"21.0188",""},new String[]{"","105.5215"},new String[]{"NaN","105"},new String[]{"91","105"},new String[]{"21","181"})){
            details.put("latitude",pair[0]);details.put("longitude",pair[1]);
            assertEquals(400,submitRegistration(token,details,true,false).statusCode());
        }
        assertTrue(registrations.findByUser_UserIdOrderByCreatedAtDesc(host.getUserId()).isEmpty());
    }
    /* Thao tác chính đi qua «account», «token», «registrationDetails», «details.put», «assertEquals». H09670 · property_registrations. T00918 đối chiếu qua assertEquals. */
    @Test void failedRegistrationDoesNotPersistAnything() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        String token = token(host);
        var details = registrationDetails();
        details.put("termsAccepted", false);
        assertEquals(400, submitRegistration(token, details, true, false).statusCode());
        details.put("termsAccepted", true);
        details.put("latitude", "NaN");
        assertEquals(400, submitRegistration(token, details, true, false).statusCode());
        details.put("latitude", "21.0188");
        assertEquals(400, submitRegistration(token, details, false, false).statusCode());
        assertEquals(400, submitRegistration(token, details, true, true).statusCode());
        assertEquals(0, registrations.countByUser_UserIdAndStatus(host.getUserId(), RegistrationStatus.PENDING));
    }
    /* Thao tác chính đi qua «assertEquals», «submitRegistration», «registrationDetails», «token», «account». H09671 · property_registrations. T00919 đối chiếu qua assertEquals, assertFalse, assertTrue. */
    @Test void registrationPermissionsAndFreePropertyQuotaAreEnforced() throws Exception {
        assertEquals(401, submitRegistration(null, registrationDetails(), true, false).statusCode());
        assertEquals(403, submitRegistration(token(account(UserRole.USER)), registrationDetails(), true, false).statusCode());
        assertEquals(403, currentRegistration(token(account(UserRole.STAFF))).statusCode());
        var host = account(UserRole.ROOM_HOST);
        assignQuotaPlan(host, "FREE");
        String jwt = token(host);
        var first = submitRegistration(jwt, registrationDetails(), true, false);
        assertEquals(200, first.statusCode(), first.body());
        var free = json.readTree(hostGet(jwt, "/plan").body()).path("data");
        assertEquals("FREE", free.path("type").asString());
        assertEquals(1, free.path("maxProperties").asInt());
        assertEquals(20, free.path("maxRooms").asInt());
        assertEquals(1, free.path("usage").path("properties").asInt());
        var eligibility = json.readTree(hostGet(jwt, "/property-registrations/eligibility").body()).path("data");
        assertFalse(eligibility.path("canRegister").asBoolean());
        assertEquals("PLAN_LIMIT", eligibility.path("reason").asString());
        var second = registrationDetails();
        second.put("name", "Second property blocked by Free");
        assertEquals(400, submitRegistration(jwt, second, true, false).statusCode());
        assertEquals(1, registrations.countByUser_UserIdAndStatus(host.getUserId(), RegistrationStatus.PENDING));

        int registrationId = json.readTree(first.body()).path("data").path("registrationId").asInt();
        assertEquals(200, staffReview(token(account(UserRole.STAFF)), registrationId, "REJECT", "Missing ownership proof").statusCode());
        assertTrue(json.readTree(hostGet(jwt, "/property-registrations/eligibility").body()).path("data").path("canRegister").asBoolean());
        assertEquals(200, submitRegistration(jwt, second, true, false).statusCode());
    }

    /*
     * Thao tác chính đi qua «subscription.setHostId», «host.getUserId», «subscription.setPlanName», «subscription.setPlanType», «subscription.setStartsAt».
     * Đầu vào gồm «host» (User), «type» · loại (String).
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced», «HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms».
     */
    private void assignQuotaPlan(User host, String type) {
        var subscription = new HostSubscription();
        subscription.setHostId(host.getUserId());
        subscription.setPlanName("Quota test plan");
        subscription.setPlanType(type);
        subscription.setStartsAt(java.time.Instant.now());
        subscription.setExpiresAt(java.time.Instant.now().plusSeconds(3600));
        hostSubscriptions.save(subscription);
    }
    /*
     * Thao tác chính đi qua «account», «token», «submitRegistration», «registrationDetails», «java.util.concurrent.CompletableFuture.supplyAsync».
     * Có nhánh phát sinh «RuntimeException».
     * H09673 · property_registrations. T00920 đối chiếu qua assertEquals.
     */
    @Test void concurrentRegistrationRequestsCreateOnlyOnePendingRecord() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        String token = token(host);
        var operation = (java.util.function.Supplier<Integer>) () -> {
            try { return submitRegistration(token, registrationDetails(), true, false).statusCode(); }
            catch (Exception exception) { throw new RuntimeException(exception); }
        };
        var first = java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var second = java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var statuses = new java.util.ArrayList<>(java.util.List.of(first.get(), second.get()));
        statuses.sort(Integer::compareTo);
        assertEquals(java.util.List.of(200, 409), statuses);
        assertEquals(1, registrations.countByUser_UserIdAndStatus(host.getUserId(), RegistrationStatus.PENDING));
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «query» · truy vấn (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments», «HostDashboardTests.newHostReceivesVerifiedEmptyData».
     */
    private HttpResponse<String> dashboard(String token, String query) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/dashboard" + query));
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «dashboard», «token», «account», «assertEquals», «response.statusCode». T00921 đối chiếu qua assertEquals. */
    @Test void newHostReceivesVerifiedEmptyData() throws Exception {
        var response = dashboard(token(account(UserRole.ROOM_HOST)), "");
        assertEquals(200, response.statusCode(), response.body());
        var data = json.readTree(response.body()).path("data");
        assertEquals(0, data.path("properties").size());
        assertEquals(0, data.path("roomTypeCount").asInt());
        assertEquals(0, data.path("recentViewings").size());
        assertEquals(0, data.path("pendingRegistrationCount").asInt());
    }
    /* Thao tác chính đi qua «account», «registrations.save», «PropertyRegistration.builder», «dashboard», «token». H09676 · property_registrations. T00922 đối chiếu qua assertEquals. */
    @Test void pendingRegistrationIsNotTreatedAsNoRegistration() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        registrations.save(PropertyRegistration.builder().user(host).name("Pending test property").status(RegistrationStatus.PENDING).build());
        var response = dashboard(token(host), "");
        assertEquals(200, response.statusCode());
        var data = json.readTree(response.body()).path("data");
        assertEquals(0, data.path("properties").size());
        assertEquals(1, data.path("pendingRegistrationCount").asInt());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «roomTypes.save», «RoomType.builder». H09677 · properties, room_types, bookings. T00923 đối chiếu qua assertEquals, assertFalse. */
    @Test void dashboardIsScopedToAuthenticatedOwner() throws Exception {
        var hostA = account(UserRole.ROOM_HOST);
        var hostB = account(UserRole.ROOM_HOST);
        var renter = account(UserRole.USER);
        var property = properties.save(Property.builder().owner(hostA).name("Private property A").address("Owner A address").status("ACTIVE").build());
        var type = roomTypes.save(RoomType.builder().property(property).roomType("Private room type A").price(new BigDecimal("2500000")).build());
        bookings.save(Booking.builder().renter(renter).roomType(type).status(BookingStatus.PENDING).scheduledDate(LocalDateTime.now().plusDays(1)).build());
        var a = dashboard(token(hostA), "");
        assertEquals(200, a.statusCode(), a.body());
        var dataA = json.readTree(a.body()).path("data");
        assertEquals("Private property A", dataA.path("properties").get(0).path("name").asString());
        assertEquals(2500000, dataA.path("properties").get(0).path("minimumPrice").asInt());
        assertEquals(1, dataA.path("roomTypeCount").asInt());
        assertEquals(1, dataA.path("pendingViewingCount").asInt());
        assertEquals(1, dataA.path("recentViewings").size());
        var b = dashboard(token(hostB), "?ownerId=" + hostA.getUserId());
        assertEquals(200, b.statusCode());
        var dataB = json.readTree(b.body()).path("data");
        assertEquals(0, dataB.path("properties").size());
        assertEquals(0, dataB.path("recentViewings").size());
        assertEquals(0, dataB.path("roomTypeCount").asInt());
        assertEquals(0, dataB.path("pendingViewingCount").asInt());
        assertFalse(b.body().contains("Private property A"));
    }
    /*
     * Thao tác chính đi qua «client.send», «HttpRequest.newBuilder», «uri», «HttpResponse.BodyHandlers.ofString».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced», «HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection», «HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms».
     */
    private HttpResponse<String> hostGet(String token, String path) throws Exception {
        return client.send(HttpRequest.newBuilder(uri("/api/host" + path)).header("Authorization", "Bearer " + token).GET().build(), HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.POST».
     * Đầu vào gồm «token» (String), «value» (Map<String, Object>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection», «HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner», «HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData».
     */
    private HttpResponse<String> createType(String token, Map<String,Object> value) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/room-types")).header("Content-Type", "application/json");
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(value))).build(), HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «java.util.List.of».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection», «HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms», «HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner».
     */
    private Map<String,Object> typeDetails(Integer propertyId) {
        return new java.util.HashMap<>(Map.ofEntries(Map.entry("propertyId",propertyId), Map.entry("roomType","Studio with balcony"),
                Map.entry("price",2200000), Map.entry("areaSqm",25.5), Map.entry("capacity",2), Map.entry("amenities",java.util.List.of("airConditioner","wifi")),
                Map.entry("description","Actual test description"), Map.entry("electricityPrice",3500), Map.entry("waterPrice",30000), Map.entry("internetPrice",100000), Map.entry("servicePrice",50000)));
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «java.util.List.of». H09681 · properties. T00924 đối chiếu qua assertEquals. */
    @Test void roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        var property = properties.save(Property.builder().owner(owner).name("Water rates").status("ACTIVE").build());
        String jwt = token(owner);
        for (String method : java.util.List.of("METER_BASED", "FIXED_PER_ROOM", "PER_PERSON")) {
            var details = typeDetails(property.getPropertyId());
            details.put("roomType", "Studio " + method);
            details.put("waterCalculationMethod", method);
            details.put("waterPrice", 25000);
            var created = createType(jwt, details);
            assertEquals(200, created.statusCode(), created.body());
            int id = json.readTree(created.body()).path("data").path("roomTypeId").asInt();
            details.remove("waterCalculationMethod");
            assertEquals(200, typeMultipart(jwt, id, details, java.util.List.of()).statusCode());
            var loaded = json.readTree(hostGet(jwt, "/room-types/" + id).body()).path("data");
            assertEquals(method, loaded.path("waterCalculationMethod").asText());
            assertEquals(25000, loaded.path("waterPrice").asInt());
        }
    }
    /* Thao tác chính đi qua «account», «assignQuotaPlan», «token», «assertTrue», «json.readTree». H09682 · properties. T00925 đối chiếu qua assertTrue, assertEquals. */
    @Test void ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        assignQuotaPlan(host, "PAID");
        String hostToken = token(host);
        assertTrue(json.readTree(hostGet(hostToken,"/property-registrations/eligibility").body()).path("data").path("canRegister").asBoolean());
        int id = json.readTree(submitRegistration(hostToken,registrationDetails(),true,false).body()).path("data").path("registrationId").asInt();
        var second=registrationDetails();second.put("name","Second registered property");second.put("addressDetail","House number 22, separate location");
        var secondResponse=submitRegistration(hostToken,second,true,false);assertEquals(200,secondResponse.statusCode(),secondResponse.body());
        int secondId=json.readTree(secondResponse.body()).path("data").path("registrationId").asInt();
        assertEquals(2,json.readTree(propertyDetail(hostToken,"").body()).path("data").path("records").size());
        var staffToken=token(account(UserRole.STAFF));
        assertEquals(200,staffReview(staffToken,id,"APPROVE","").statusCode());
        assertEquals(200,staffReview(staffToken,secondId,"APPROVE","").statusCode());
        assertEquals(409,staffReview(staffToken,secondId,"APPROVE","").statusCode());
        var eligibility = json.readTree(hostGet(hostToken,"/property-registrations/eligibility").body()).path("data");
        assertTrue(eligibility.path("canRegister").asBoolean());
        assertEquals("ELIGIBLE",eligibility.path("reason").asString());
        assertEquals(200,currentRegistration(hostToken).statusCode());
        assertEquals(409,submitRegistration(hostToken,registrationDetails(),true,false).statusCode());
        var owned=properties.findByOwner_UserIdOrderByPropertyIdAsc(host.getUserId());assertEquals(2,owned.size());
        for(var property:owned){
            var created=batchType(hostToken,typeDetails(property.getPropertyId()),java.util.List.of(Map.of("roomNumber","P.101","floor","Tầng 1")),java.util.List.of());
            assertEquals(200,created.statusCode(),created.body());
            assertEquals(property.getPropertyId(),json.readTree(created.body()).path("data").path("rooms").get(0).path("propertyId").asInt());
        }
        var firstTypes=json.readTree(roomTypeList(hostToken,"?propertyId="+owned.get(0).getPropertyId()).body()).path("data");assertEquals(1,firstTypes.path("roomTypes").size());
        var firstRooms=json.readTree(hostGet(hostToken,"/rooms?propertyId="+owned.get(0).getPropertyId()).body()).path("data").path("rooms");assertEquals(1,firstRooms.size());assertEquals(owned.get(0).getPropertyId(),firstRooms.get(0).path("propertyId").asInt());
        var third=registrationDetails();third.put("name","Third pending property");
        var thirdResponse=submitRegistration(hostToken,third,true,false);assertEquals(200,thirdResponse.statusCode());
        int thirdId=json.readTree(thirdResponse.body()).path("data").path("registrationId").asInt();
        assertEquals(200,staffReview(staffToken,thirdId,"REQUEST_SUPPLEMENT","Please add more ownership documents").statusCode());
        var fourth=registrationDetails();fourth.put("name","Fourth independent property");assertEquals(200,submitRegistration(hostToken,fourth,true,false).statusCode());
        var records=json.readTree(propertyDetail(hostToken,"").body()).path("data").path("records");assertEquals(4,records.size());
        assertEquals("NEEDS_SUPPLEMENT",records.get(3).path("displayStatus").asString());
        assertEquals(0,json.readTree(propertyDetail(token(account(UserRole.ROOM_HOST)),"").body()).path("data").path("records").size());
        assertTrue(json.readTree(hostGet(hostToken,"/property-registrations/eligibility").body()).path("data").path("canRegister").asBoolean());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «typeDetails». H09683 · properties, room_types. T00926 đối chiếu qua assertEquals. */
    @Test void roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        var property = properties.save(Property.builder().owner(owner).name("Owned property").status("ACTIVE").build());
        String ownerToken = token(owner);
        var details = typeDetails(property.getPropertyId());
        details.put("imageUrl","https://example.test/real-image.jpg");
        var result = createType(ownerToken,details);
        assertEquals(200,result.statusCode(),result.body());
        var data = json.readTree(result.body()).path("data");
        assertEquals(2200000,data.path("deposit").asInt());
        assertEquals(2,data.path("capacity").asInt());
        assertEquals(3500,data.path("electricityPrice").asInt());
        assertEquals(30000,data.path("waterPrice").asInt());
        assertEquals(100000,data.path("internetPrice").asInt());
        assertEquals(50000,data.path("servicePrice").asInt());
        assertEquals(2,data.path("amenities").size());
        assertEquals("https://example.test/real-image.jpg",data.path("imageUrl").asString());
        assertEquals(0,data.path("totalRooms").asInt());
        assertEquals(data.path("roomTypeId").asInt(),json.readTree(roomTypeList(ownerToken,"").body()).path("data").path("roomTypes").get(0).path("roomTypeId").asInt());
        assertEquals(401,createType(null,details).statusCode());
        assertEquals(403,createType(token(account(UserRole.USER)),details).statusCode());
        assertEquals(404,createType(token(account(UserRole.ROOM_HOST)),details).statusCode());
        assertEquals(409,createType(ownerToken,details).statusCode());
        assertEquals(1,roomTypes.findByProperty_Owner_UserId(owner.getUserId()).size());
    }

    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «typeDetails». H09684 · properties, room_types. T00927 đối chiếu qua assertEquals, assertTrue. */
    @Test void expandedRoomAmenitiesPersistThroughBatchCreationAndEditing() throws Exception {
        var owner=account(UserRole.ROOM_HOST);
        var property=properties.save(Property.builder().owner(owner).name("Amenity fixture property").status("ACTIVE").build());
        String auth=token(owner);
        var details=typeDetails(property.getPropertyId());
        var keys=java.util.List.of("airConditioner","waterHeater","balcony","kitchen","loft","refrigerator","washingMachine","bed","wardrobe","desk","wifi","privateBathroom","ceilingFan","window","curtains","smartLock","television","sofa","diningTable","inductionCooker","microwave","kitchenHood","privateDrying");
        details.put("amenities",keys);
        var created=batchType(auth,details,java.util.List.of(Map.of("roomNumber","A.101","floor","Tầng 1")),java.util.List.of());
        assertEquals(200,created.statusCode(),created.body());
        int id=json.readTree(created.body()).path("data").path("roomTypeId").asInt();
        var stored=json.readTree(hostGet(auth,"/room-types/"+id).body()).path("data");
        assertEquals(keys.size(),stored.path("amenities").size());
        assertEquals(keys.size(),stored.path("rooms").get(0).path("amenities").size());
        details.put("amenities",java.util.List.of("ceilingFan","smartLock","microwave"));
        var updated=typeMultipart(auth,id,details,java.util.List.of());
        assertEquals(200,updated.statusCode(),updated.body());
        assertTrue(roomTypes.findById(id).orElseThrow().getAmenitiesJson().contains("smartLock"));
        details.put("amenities",java.util.List.of("unknown"));
        assertEquals(400,typeMultipart(auth,id,details,java.util.List.of()).statusCode());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «java.util.List.of». H09685 · properties, room_types. T00928 đối chiếu qua assertEquals. */
    @Test void roomTypeValidationAndPendingPropertyCannotCreateData() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        var property = properties.save(Property.builder().owner(owner).name("Validation property").status("ACTIVE").build());
        String ownerToken = token(owner);
        for (var invalid : java.util.List.of(Map.entry("roomType",(Object)"  "), Map.entry("areaSqm",(Object)0), Map.entry("capacity",(Object)21),
                Map.entry("price",(Object)(-1)), Map.entry("deposit",(Object)(-1)), Map.entry("electricityPrice",(Object)"free"),
                Map.entry("imageUrl",(Object)"javascript:alert(1)"), Map.entry("imageUrl",(Object)"https://user:pass@example.test/a.jpg"),
                Map.entry("amenities",(Object)java.util.List.of("invalid")), Map.entry("description",(Object)"x".repeat(2001)))) {
            var data = typeDetails(property.getPropertyId()); data.put(invalid.getKey(),invalid.getValue());
            assertEquals(400,createType(ownerToken,data).statusCode(),invalid.getKey());
        }
        assertEquals(0,roomTypes.findByProperty_Owner_UserId(owner.getUserId()).size());
        property.setStatus("PENDING");properties.save(property);
        assertEquals(409,createType(ownerToken,typeDetails(property.getPropertyId())).statusCode());
        var fresh = account(UserRole.ROOM_HOST);
        assertEquals(404,createType(token(fresh),typeDetails(property.getPropertyId())).statusCode());
    }
    /*
     * Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «createType».
     * Có nhánh phát sinh «RuntimeException».
     * H09686 · properties, room_types. T00929 đối chiếu qua assertEquals.
     */
    @Test void concurrentTypeRequestsCannotDuplicateTheSameName() throws Exception {
        var owner=account(UserRole.ROOM_HOST);
        var property=properties.save(Property.builder().owner(owner).name("Concurrent property").status("ACTIVE").build());
        String ownerToken=token(owner);
        var operation=(java.util.function.Supplier<Integer>)()->{try{return createType(ownerToken,typeDetails(property.getPropertyId())).statusCode();}catch(Exception error){throw new RuntimeException(error);}};
        var first=java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var second=java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var codes=new java.util.ArrayList<>(java.util.List.of(first.get(),second.get()));codes.sort(Integer::compareTo);
        assertEquals(java.util.List.of(200,409),codes);
        assertEquals(1,roomTypes.findByProperty_Owner_UserId(owner.getUserId()).size());
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «TestImage». */
    private record TestImage(String name,String mime,byte[] bytes) {}
    /*
     * Thao tác chính đi qua «java.util.Base64.getDecoder».
     * Trả về «TestImage».
     * Điểm gọi trong mã gồm «HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict», «HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts», «HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages».
     */
    private TestImage testImage() {
        return new TestImage("room.png","image/png",java.util.Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz2kAAAAASUVORK5CYII="));
    }
    /*
     * Thao tác chính đi qua «hostMultipart».
     * Đầu vào gồm «token» (String), «id» · định danh (Integer), «value» (Map<String, Object>), «files» · các tệp (java.util.List<TestImage>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection», «HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing», «HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages».
     */
    private HttpResponse<String> typeMultipart(String token,Integer id,Map<String,Object> value,java.util.List<TestImage> files) throws Exception {
        return hostMultipart(token, "/api/host/room-types" + (id == null ? "" : "/" + id), id == null ? "POST" : "PUT",
                "details", value, files);
    }
    /*
     * Thao tác chính đi qua «System.nanoTime», «body.writeBytes», «json.writeValueAsBytes», «file.name», «file.mime».
     * Đầu vào gồm «token» (String), «path» (String), «method» (String), «partName» (String), «value» (Map<String, Object>), «files» · các tệp (java.util.List<TestImage>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.typeMultipart», «HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict».
     */
    private HttpResponse<String> hostMultipart(String token, String path, String method, String partName,
            Map<String,Object> value, java.util.List<TestImage> files) throws Exception {
        String boundary="room-type-"+System.nanoTime();var body=new java.io.ByteArrayOutputStream();
        body.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+partName+"\"; filename=\"blob\"\r\nContent-Type: application/json\r\n\r\n").getBytes());
        body.writeBytes(json.writeValueAsBytes(value));body.writeBytes("\r\n".getBytes());
        for(var file:files){
            body.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\"photos\"; filename=\""+file.name()+"\"\r\nContent-Type: "+file.mime()+"\r\n\r\n").getBytes());
            body.writeBytes(file.bytes());body.writeBytes("\r\n".getBytes());
        }
        body.writeBytes(("--"+boundary+"--\r\n").getBytes());
        return client.send(HttpRequest.newBuilder(uri(path)).header("Authorization","Bearer "+token).header("Content-Type","multipart/form-data; boundary="+boundary)
                .method(method,HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(),HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «account», «token», «properties.save», «Property.builder», «roomTypes.save». H09690 · properties, room_types, rooms. T00930 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        String jwt = token(owner);
        var property = properties.save(Property.builder().owner(owner).name("Unified setup").status("ACTIVE").build());
        var existing = roomTypes.save(RoomType.builder().property(property).roomType("Existing studio").price(new BigDecimal("2000000")).build());
        physicalRooms.save(Room.builder().property(property).roomType(existing).roomNumber("P.101").floor("Tầng 1").status("VACANT").build());
        var typeA = typeDetails(property.getPropertyId());
        typeA.put("roomType", "Studio A");
        var typeB = typeDetails(property.getPropertyId());
        typeB.put("roomType", "Studio B");
        var payload = new java.util.HashMap<String,Object>();
        payload.put("propertyId", property.getPropertyId());
        payload.put("types", java.util.List.of(Map.of("localId", -1, "details", typeA, "photoCount", 0),
                Map.of("localId", -2, "details", typeB, "photoCount", 1)));
        payload.put("rooms", java.util.List.of(mixedRoom(-1, "P.102", "Tầng 1"), mixedRoom(-2, "101", "Tầng 01")));
        long imageCount = typeImages.count();
        String path = "/api/host/rooms/setup";
        var rejected = hostMultipart(jwt, path, "POST", "setup", payload, java.util.List.of(testImage()));
        assertEquals(409, rejected.statusCode(), rejected.body());
        assertEquals(1, roomTypes.findByProperty_PropertyId(property.getPropertyId()).size());
        assertEquals(1, physicalRooms.countByProperty_PropertyId(property.getPropertyId()));
        assertEquals(imageCount, typeImages.count());

        payload.put("rooms", java.util.List.of(mixedRoom(-1, "P.102", "Tầng 1"), mixedRoom(-2, "P.103", "Tầng 1"),
                mixedRoom(existing.getRoomTypeId(), "P.104", "Tầng 1")));
        var response = hostMultipart(jwt, path, "POST", "setup", payload, java.util.List.of(testImage()));
        assertEquals(200, response.statusCode(), response.body());
        var result = json.readTree(response.body()).path("data");
        int idA = result.path("createdTypes").path("-1").asInt();
        int idB = result.path("createdTypes").path("-2").asInt();
        assertTrue(idA > 0 && idB > 0 && idA != idB);
        assertEquals(idA, result.path("rooms").path(0).path("roomTypeId").asInt());
        assertEquals(idB, result.path("rooms").path(1).path("roomTypeId").asInt());
        assertEquals(existing.getRoomTypeId().intValue(), result.path("rooms").path(2).path("roomTypeId").asInt());
        assertFalse(result.path("rooms").path(0).path("publicVisible").asBoolean());
        assertTrue(typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc(idA).isEmpty());
        assertEquals(1, typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc(idB).size());
        assertEquals(409, hostMultipart(jwt, path, "POST", "setup", payload, java.util.List.of(testImage())).statusCode());
        assertEquals(4, physicalRooms.countByProperty_PropertyId(property.getPropertyId()));
    }
    /*
     * Thao tác chính đi qua «client.send», «HttpRequest.newBuilder», «uri», «HttpResponse.BodyHandlers.ofString».
     * Đầu vào gồm «token» (String), «id» · định danh (int).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages», «HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory», «HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted».
     */
    private HttpResponse<String> deleteType(String token,int id) throws Exception {
        return client.send(HttpRequest.newBuilder(uri("/api/host/room-types/"+id)).header("Authorization","Bearer "+token).DELETE().build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «System.nanoTime», «body.writeBytes», «part.getKey», «json.writeValueAsBytes», «part.getValue».
     * Đầu vào gồm «auth» (String), «details» (Map<String, Object>), «drafts» (java.util.List<Map<String, String>>), «photos» (java.util.List<TestImage>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms», «HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing», «HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts».
     */
    private HttpResponse<String> batchType(String auth,Map<String,Object> details,java.util.List<Map<String,String>> drafts,java.util.List<TestImage> photos) throws Exception {
        String boundary="batch-"+System.nanoTime();var body=new java.io.ByteArrayOutputStream();
        for(var part:Map.of("details",(Object)details,"layout",(Object)Map.of("rooms",drafts)).entrySet()){
            body.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+part.getKey()+"\"\r\nContent-Type: application/json\r\n\r\n").getBytes());
            body.writeBytes(json.writeValueAsBytes(part.getValue()));body.writeBytes("\r\n".getBytes());
        }
        for(var photo:photos){body.writeBytes(("--"+boundary+"\r\nContent-Disposition: form-data; name=\"photos\"; filename=\""+photo.name()+"\"\r\nContent-Type: "+photo.mime()+"\r\n\r\n").getBytes());body.writeBytes(photo.bytes());body.writeBytes("\r\n".getBytes());}
        body.writeBytes(("--"+boundary+"--\r\n").getBytes());
        return client.send(HttpRequest.newBuilder(uri("/api/host/room-types/with-rooms")).header("Authorization","Bearer "+auth).header("Content-Type","multipart/form-data; boundary="+boundary).POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray())).build(),HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «account», «token», «properties.save», «Property.builder», «java.util.List.of». H09693 · properties, room_type_images, room_types. T00931 đối chiếu qua assertEquals. */
    @Test void batchTypePersistsFinalPreviewAndRollsBackConflicts() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var auth=token(owner);
        var property=properties.save(Property.builder().owner(owner).name("Batch owned property").status("ACTIVE").build());
        var drafts=java.util.List.of(Map.of("roomNumber"," p.301 ","floor"," Tầng 3 "),Map.of("roomNumber","P.302","floor","Tầng 3"));
        var result=batchType(auth,typeDetails(property.getPropertyId()),drafts,java.util.List.of(testImage()));
        assertEquals(200,result.statusCode(),result.body());var created=json.readTree(result.body()).path("data");
        assertEquals(2,created.path("totalRooms").asInt());assertEquals(2,created.path("vacantRooms").asInt());assertEquals(1,created.path("images").size());
        assertEquals("P.301",created.path("rooms").get(0).path("roomNumber").asString());
        for(var room:created.path("rooms")){assertEquals("VACANT",room.path("status").asString());assertEquals(2200000,room.path("price").asInt());assertEquals(created.path("roomTypeId").asInt(),room.path("roomTypeId").asInt());}
        var conflict=typeDetails(property.getPropertyId());conflict.put("roomType","Must rollback batch");
        long imagesBefore=typeImages.count();
        assertEquals(409,batchType(auth,conflict,java.util.List.of(Map.of("roomNumber","301","floor","Tầng 03")),java.util.List.of(testImage())).statusCode());
        assertEquals(1,roomTypes.findByProperty_Owner_UserId(owner.getUserId()).size());assertEquals(imagesBefore,typeImages.count());
        assertEquals(2,physicalRooms.findByProperty_Owner_UserIdOrderByRoomNumberAsc(owner.getUserId()).size());
        assertEquals(404,batchType(token(account(UserRole.ROOM_HOST)),conflict,drafts,java.util.List.of()).statusCode());
        assertEquals(403,batchType(token(account(UserRole.USER)),conflict,drafts,java.util.List.of()).statusCode());
    }
    /* Thao tác chính đi qua «account», «token», «properties.save», «Property.builder», «assertEquals». H09694 · properties, room_types, rooms. T00932 đối chiếu qua assertEquals. */
    @Test void invalidBatchCannotLeavePartialTypesOrRooms() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var auth=token(owner);var property=properties.save(Property.builder().owner(owner).name("Invalid batch property").status("ACTIVE").build());
        var draft=Map.of("roomNumber","A.1","floor","Tầng 1");
        assertEquals(400,batchType(auth,typeDetails(property.getPropertyId()),java.util.List.of(),java.util.List.of()).statusCode());
        assertEquals(400,batchType(auth,typeDetails(property.getPropertyId()),java.util.List.of(draft,Map.of("roomNumber","a.1","floor","2")),java.util.List.of()).statusCode());
        assertEquals(400,batchType(auth,typeDetails(property.getPropertyId()),java.util.List.of(Map.of("roomNumber","P.101","floor","1"),Map.of("roomNumber","0101","floor","2")),java.util.List.of()).statusCode());
        assertEquals(400,batchType(auth,typeDetails(property.getPropertyId()),java.util.Collections.nCopies(201,draft),java.util.List.of()).statusCode());
        assertEquals(400,batchType(auth,typeDetails(property.getPropertyId()),java.util.List.of(draft),java.util.List.of(new TestImage("bad.jpg","image/jpeg","bad".getBytes()))).statusCode());
        assertEquals(0,roomTypes.findByProperty_Owner_UserId(owner.getUserId()).size());assertEquals(0,physicalRooms.findByProperty_Owner_UserIdOrderByRoomNumberAsc(owner.getUserId()).size());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «typeMultipart». H09695 · properties, room_types, wishlists. T00933 đối chiếu qua assertEquals, assertFalse. */
    @Test void multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Image property").status("ACTIVE").build());String auth=token(owner);
        var result=typeMultipart(auth,null,typeDetails(property.getPropertyId()),java.util.List.of(testImage(),testImage()));
        assertEquals(200,result.statusCode(),result.body());var data=json.readTree(result.body()).path("data");
        int id=data.path("roomTypeId").asInt();int imageId=data.path("images").get(0).path("imageId").asInt();int removedId=data.path("images").get(1).path("imageId").asInt();
        assertEquals(2,data.path("images").size());assertFalse(result.body().contains("fileContent"));
        var binary=hostGet(auth,"/room-types/"+id+"/images/"+imageId);assertEquals(200,binary.statusCode());
        assertEquals("image/png",binary.headers().firstValue("Content-Type").orElse(""));
        assertEquals("private, no-store",binary.headers().firstValue("Cache-Control").orElse(""));
        assertEquals(404,hostGet(token(account(UserRole.ROOM_HOST)),"/room-types/"+id+"/images/"+imageId).statusCode());
        assertEquals(403,hostGet(token(account(UserRole.STAFF)),"/room-types/"+id).statusCode());
        var secondData=typeDetails(property.getPropertyId());secondData.put("roomType","Another type");
        int otherId=json.readTree(typeMultipart(auth,null,secondData,java.util.List.of(testImage())).body()).path("data").path("roomTypeId").asInt();
        assertEquals(404,hostGet(auth,"/room-types/"+otherId+"/images/"+imageId).statusCode());
        var edited=typeDetails(property.getPropertyId());edited.put("roomType","Edited studio");edited.put("retainedImageIds",java.util.List.of(imageId));edited.put("price",2600000);
        var changed=typeMultipart(auth,id,edited,java.util.List.of(testImage()));assertEquals(200,changed.statusCode(),changed.body());
        assertEquals(2,json.readTree(changed.body()).path("data").path("images").size());
        assertEquals(2600000,json.readTree(hostGet(auth,"/room-types/"+id).body()).path("data").path("price").asInt());
        assertEquals(404,hostGet(auth,"/room-types/"+id+"/images/"+removedId).statusCode());
        var duplicate=new java.util.HashMap<>(edited);duplicate.put("roomType","Another type");
        assertEquals(409,typeMultipart(auth,id,duplicate,java.util.List.of()).statusCode());
        assertEquals("Edited studio",roomTypes.findById(id).orElseThrow().getRoomType());
        edited.put("roomType","Different edited name");edited.put("retainedImageIds",java.util.List.of(imageId));assertEquals(400,typeMultipart(auth,otherId,edited,java.util.List.of()).statusCode());
        assertEquals(404,typeMultipart(token(account(UserRole.ROOM_HOST)),id,edited,java.util.List.of()).statusCode());
        var viewer=account(UserRole.USER);wishlists.save(Wishlist.builder().user(viewer).roomType(roomTypes.findById(id).orElseThrow()).build());
        assertEquals(404,deleteType(token(account(UserRole.ROOM_HOST)),id).statusCode());
        assertEquals(200,deleteType(auth,id).statusCode());assertFalse(roomTypes.existsById(id));assertFalse(typeImages.existsById(imageId));
        assertEquals(404,hostGet(auth,"/room-types/"+id).statusCode());
        assertEquals(1,typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc(otherId).size());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «typeDetails». H09696 · properties, room_types, bookings. T00934 đối chiếu qua assertEquals, assertTrue. */
    @Test void invalidImagesRollBackChangesAndDeletionPreservesBookingHistory() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Validation images").status("ACTIVE").build());String auth=token(owner);
        var details=typeDetails(property.getPropertyId());
        assertEquals(400,typeMultipart(auth,null,details,java.util.Collections.nCopies(11,testImage())).statusCode());
        assertEquals(400,typeMultipart(auth,null,details,java.util.List.of(new TestImage("bad.jpg","image/jpeg","not an image".getBytes()))).statusCode());
        assertEquals(400,typeMultipart(auth,null,details,java.util.List.of(new TestImage("huge.png","image/png",new byte[5*1024*1024+1]))).statusCode());
        assertEquals(0,roomTypes.findByProperty_Owner_UserId(owner.getUserId()).size());
        int id=json.readTree(typeMultipart(auth,null,details,java.util.List.of(testImage())).body()).path("data").path("roomTypeId").asInt();
        var type=roomTypes.findById(id).orElseThrow();var renter=account(UserRole.USER);
        bookings.save(Booking.builder().renter(renter).roomType(type).status(BookingStatus.CANCELLED).scheduledDate(LocalDateTime.now().plusDays(1)).build());
        assertEquals(409,deleteType(auth,id).statusCode());assertTrue(roomTypes.existsById(id));assertEquals(1,typeImages.findByRoomType_RoomTypeIdOrderByImageIdAsc(id).size());
        details.put("roomType","Must rollback");assertEquals(400,typeMultipart(auth,id,details,java.util.List.of(new TestImage("bad.png","image/png","bad".getBytes()))).statusCode());
        assertEquals("Studio with balcony",roomTypes.findById(id).orElseThrow().getRoomType());
    }
    /*
     * Xử lý «roomDetails» trong phạm vi phòng.
     * Đầu vào gồm «typeId» (int), «number» (String).
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations», «HostDashboardTests.createQuotaRoom», «HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory».
     */
    private Map<String,Object> roomDetails(int typeId,String number) {
        return new java.util.HashMap<>(Map.of("roomTypeId",typeId,"roomNumber",number,"floor","Tầng 1","status","VACANT"));
    }

    /* Thao tác chính đi qua «account», «assignQuotaPlan», «token», «properties.save», «Property.builder». H09698 · properties, room_types, rooms. T00935 đối chiếu qua assertEquals. */
    @Test void freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations() throws Exception {
        var owner = account(UserRole.ROOM_HOST);
        assignQuotaPlan(owner, "FREE");
        String jwt = token(owner);
        var property = properties.save(Property.builder().owner(owner).name("Quota test property").status("ACTIVE").build());
        var type = roomTypes.save(RoomType.builder().property(property).roomType("Standard").price(new BigDecimal("2000000")).build());
        int typeId = type.getRoomTypeId();
        var initial = java.util.stream.IntStream.rangeClosed(1, 19)
                .mapToObj(number -> mixedRoom(typeId, "Quota-" + number, "Tầng 1")).toList();
        assertEquals(200, createMixedLayout(jwt, property.getPropertyId(), initial).statusCode());
        assertEquals(400, createMixedLayout(jwt, property.getPropertyId(), java.util.List.of(
                mixedRoom(typeId, "Quota-20", "Tầng 1"), mixedRoom(typeId, "Quota-21", "Tầng 1"))).statusCode());
        assertEquals(19, physicalRooms.countByProperty_Owner_UserId(owner.getUserId()));

        var first = java.util.concurrent.CompletableFuture.supplyAsync(() -> createQuotaRoom(jwt, typeId, "Quota-20"));
        var second = java.util.concurrent.CompletableFuture.supplyAsync(() -> createQuotaRoom(jwt, typeId, "Quota-21"));
        var results = java.util.stream.Stream.of(first.get(), second.get()).toList();
        assertEquals(java.util.List.of(200, 400), results.stream().map(HttpResponse::statusCode).sorted().toList());
        var usage = json.readTree(hostGet(jwt, "/plan").body()).path("data").path("usage");
        assertEquals(20, usage.path("rooms").asInt());

        var saved = results.stream().filter(response -> response.statusCode() == 200).findFirst().orElseThrow();
        var room = json.readTree(saved.body()).path("data");
        int id = room.path("roomId").asInt();
        assertEquals(200, roomWrite(jwt, "PUT", id, roomDetails(typeId, room.path("roomNumber").asString())).statusCode());
        assertEquals(200, roomWrite(jwt, "DELETE", id, null).statusCode());
        assertEquals(200, createQuotaRoom(jwt, typeId, "Quota-reopened").statusCode());
        assertEquals(20, physicalRooms.countByProperty_Owner_UserId(owner.getUserId()));
    }

    /*
     * Thao tác chính đi qua «roomWrite», «roomDetails».
     * Đầu vào gồm «jwt» (String), «typeId» (int), «number» (String).
     * Trả về «HttpResponse<String>».
     * Có nhánh phát sinh «java.util.concurrent.CompletionException».
     * Điểm gọi trong mã gồm «HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations».
     */
    private HttpResponse<String> createQuotaRoom(String jwt, int typeId, String number) {
        try {
            return roomWrite(jwt, "POST", null, roomDetails(typeId, number));
        } catch (Exception e) {
            throw new java.util.concurrent.CompletionException(e);
        }
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.method».
     * Đầu vào gồm «auth» (String), «method» (String), «id» · định danh (Integer), «data» (Map<String, Object>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations», «HostDashboardTests.createQuotaRoom», «HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory».
     */
    private HttpResponse<String> roomWrite(String auth,String method,Integer id,Map<String,Object> data) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host/rooms"+(id==null?"":"/"+id))).header("Content-Type","application/json");
        if(auth!=null)request.header("Authorization","Bearer "+auth);
        return client.send(request.method(method,data==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(json.writeValueAsString(data))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.method».
     * Đầu vào gồm «token» (String), «data» (Map<String, Object>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory», «HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites», «HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload».
     */
    private HttpResponse<String> bulkRooms(String token,Map<String,Object> data) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host/rooms/status")).header("Content-Type","application/json");
        if(token!=null)request.header("Authorization","Bearer "+token);
        return client.send(request.method("PATCH",HttpRequest.BodyPublishers.ofString(json.writeValueAsString(data))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «json.readTree». H09702 · properties, room_types, rooms. T00936 đối chiếu qua assertEquals, assertNull. */
    @Test void bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Bulk rooms").status("ACTIVE").build());String auth=token(owner);
        int typeId=json.readTree(createType(auth,typeDetails(property.getPropertyId())).body()).path("data").path("roomTypeId").asInt();
        int first=json.readTree(roomWrite(auth,"POST",null,roomDetails(typeId,"P.101")).body()).path("data").path("roomId").asInt();
        int second=json.readTree(roomWrite(auth,"POST",null,roomDetails(typeId,"P.102")).body()).path("data").path("roomId").asInt();
        var type=roomTypes.findById(typeId).orElseThrow();type.setAvailabilityConfirmedAt(java.time.Instant.now());roomTypes.save(type);
        var contractA = Map.<String, Object>ofEntries(
                Map.entry("roomId", first), Map.entry("template", "BASIC"),
                Map.entry("landlordName", "Chủ nhà"), Map.entry("landlordPhone", "0901234567"),
                Map.entry("tenantName", "Người thuê 1"), Map.entry("tenantPhone", "0912345678"),
                Map.entry("rent", 2200000), Map.entry("deposit", 2200000),
                Map.entry("paymentDay", 5), Map.entry("terms", "Điều khoản thuê phòng"), Map.entry("reviewed", true));
        var contractB = Map.<String, Object>ofEntries(
                Map.entry("roomId", second), Map.entry("template", "BASIC"),
                Map.entry("landlordName", "Chủ nhà"), Map.entry("landlordPhone", "0901234567"),
                Map.entry("tenantName", "Người thuê 2"), Map.entry("tenantPhone", "0912345679"),
                Map.entry("rent", 2200000), Map.entry("deposit", 2200000),
                Map.entry("paymentDay", 5), Map.entry("terms", "Điều khoản thuê phòng"), Map.entry("reviewed", true));
        var payload=new java.util.HashMap<String,Object>(Map.of("propertyId",property.getPropertyId(),"roomIds",java.util.List.of(first,second),"status","OCCUPIED","leaseStartDate","2026-11-14","leaseEndDate","2027-11-14","contracts",java.util.List.of(contractA,contractB)));
        var response=bulkRooms(auth,payload);assertEquals(200,response.statusCode(),response.body());
        var saved=json.readTree(response.body()).path("data");assertEquals(2,saved.size());
        for(var id:java.util.List.of(first,second)){
            var room=physicalRooms.findById(id).orElseThrow();assertEquals("OCCUPIED",room.getStatus());
            assertEquals(java.time.LocalDate.of(2026,11,14),room.getLeaseStartDate());assertEquals(java.time.LocalDate.of(2027,11,14),room.getLeaseEndDate());
        }
        assertEquals("2026-11-14",saved.get(0).path("leaseStartDate").asString());
        assertNull(roomTypes.findById(typeId).orElseThrow().getAvailabilityConfirmedAt());
        assertEquals(0,physicalRooms.countByProperty_PropertyIdAndStatus(property.getPropertyId(),"VACANT"));
        var reloaded=json.readTree(hostGet(auth,"/rooms?propertyId="+property.getPropertyId()).body()).path("data").path("rooms");
        assertEquals("2027-11-14",reloaded.get(0).path("leaseEndDate").asString());
        payload.remove("contracts");
        payload.put("status","VACANT");
        assertEquals(400,bulkRooms(auth,payload).statusCode());
        payload.put("handovers",java.util.List.of(
                Map.of("roomId",first,"previousElectricityReading",0,"previousWaterReading",0,"finalElectricityReading",100,"finalWaterReading",15),
                Map.of("roomId",second,"previousElectricityReading",0,"previousWaterReading",0,"finalElectricityReading",110,"finalWaterReading",20)));
        assertEquals(200,bulkRooms(auth,payload).statusCode());
        assertEquals(2,physicalRooms.countByProperty_PropertyIdAndStatus(property.getPropertyId(),"VACANT"));
        for(var id:java.util.List.of(first,second)){var room=physicalRooms.findById(id).orElseThrow();assertNull(room.getLeaseStartDate());assertNull(room.getLeaseEndDate());}
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «json.readTree». H09703 · properties, rooms. T00937 đối chiếu qua assertEquals, assertNull. */
    @Test void bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Bulk authorization").status("ACTIVE").build());String auth=token(owner);
        int typeId=json.readTree(createType(auth,typeDetails(property.getPropertyId())).body()).path("data").path("roomTypeId").asInt();
        int id=json.readTree(roomWrite(auth,"POST",null,roomDetails(typeId,"P.101")).body()).path("data").path("roomId").asInt();
        var payload=new java.util.HashMap<String,Object>(Map.of("propertyId",property.getPropertyId(),"roomIds",java.util.List.of(id),"status","OCCUPIED"));
        assertEquals(401,bulkRooms(null,payload).statusCode());assertEquals(403,bulkRooms(token(account(UserRole.STAFF)),payload).statusCode());
        assertEquals(404,bulkRooms(token(account(UserRole.ROOM_HOST)),payload).statusCode());
        assertEquals(400,bulkRooms(auth,payload).statusCode());
        payload.put("leaseStartDate","2026-11-14");payload.put("leaseEndDate","2026-11-13");assertEquals(400,bulkRooms(auth,payload).statusCode());
        payload.put("leaseEndDate","2027-11-14");payload.put("roomIds",java.util.List.of(id,Integer.MAX_VALUE));assertEquals(404,bulkRooms(auth,payload).statusCode());
        payload.put("roomIds",java.util.List.of(id,id));assertEquals(400,bulkRooms(auth,payload).statusCode());
        payload.put("roomIds",java.util.List.of());assertEquals(400,bulkRooms(auth,payload).statusCode());
        payload.put("roomIds",java.util.List.of(id));property.setStatus("INACTIVE");properties.save(property);assertEquals(409,bulkRooms(auth,payload).statusCode());
        var untouched=physicalRooms.findById(id).orElseThrow();assertEquals("VACANT",untouched.getStatus());assertNull(untouched.getLeaseStartDate());
        property.setStatus("ACTIVE");properties.save(property);
        var invalidSingle=roomDetails(typeId,"P.101");invalidSingle.put("status","OCCUPIED");assertEquals(400,roomWrite(auth,"PUT",id,invalidSingle).statusCode());
        assertEquals("VACANT",physicalRooms.findById(id).orElseThrow().getStatus());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «json.readTree». H09704 · properties, room_types, rooms. T00938 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Rooms property").status("ACTIVE").build());String auth=token(owner);
        int typeId=json.readTree(createType(auth,typeDetails(property.getPropertyId())).body()).path("data").path("roomTypeId").asInt();
        assertEquals(0,json.readTree(hostGet(auth,"/rooms").body()).path("data").path("rooms").size());
        var created=roomWrite(auth,"POST",null,roomDetails(typeId," p.101 "));assertEquals(200,created.statusCode(),created.body());
        var value=json.readTree(created.body()).path("data");int id=value.path("roomId").asInt();
        assertEquals("P.101",value.path("roomNumber").asString());assertEquals(typeId,value.path("roomTypeId").asInt());
        assertEquals(2200000,value.path("price").asInt());assertTrue(value.path("customPrice").isNull());assertEquals(25.5,value.path("areaSqm").asDouble());
        assertEquals(2,value.path("capacity").asInt());assertEquals(2,value.path("amenities").size());assertFalse(value.path("confirmedAt").isNull());
        var rows=json.readTree(hostGet(auth,"/rooms?propertyId="+property.getPropertyId()).body()).path("data").path("rooms");assertEquals(1,rows.size());assertEquals(id,rows.get(0).path("roomId").asInt());
        var type=roomTypes.findById(typeId).orElseThrow();type.setPrice(new BigDecimal("2600000"));roomTypes.save(type);
        assertEquals(2600000,json.readTree(hostGet(auth,"/rooms").body()).path("data").path("rooms").get(0).path("price").asInt());
        var typeData=json.readTree(hostGet(auth,"/room-types/"+typeId).body()).path("data");assertEquals(1,typeData.path("totalRooms").asInt());assertEquals(1,typeData.path("vacantRooms").asInt());assertEquals(id,typeData.path("rooms").get(0).path("roomId").asInt());
        var propertyData=json.readTree(propertyDetail(auth,"").body()).path("data").path("records").get(0);assertEquals(1,propertyData.path("totalRooms").asInt());assertEquals(1,propertyData.path("vacantRooms").asInt());
        assertEquals(1,json.readTree(dashboard(auth,"").body()).path("data").path("availableRoomCount").asInt());
        var custom=roomDetails(typeId,"P.102");custom.put("customPrice",2800000);
        var second=roomWrite(auth,"POST",null,custom);assertEquals(200,second.statusCode());assertEquals(2800000,json.readTree(second.body()).path("data").path("price").asInt());
        int secondId=json.readTree(second.body()).path("data").path("roomId").asInt();
        var secondContract = Map.<String, Object>ofEntries(
                Map.entry("roomId", secondId), Map.entry("template", "BASIC"),
                Map.entry("landlordName", "Chủ nhà"), Map.entry("landlordPhone", "0901234567"),
                Map.entry("tenantName", "Người thuê P102"), Map.entry("tenantPhone", "0912345678"),
                Map.entry("rent", 2800000), Map.entry("deposit", 2800000),
                Map.entry("paymentDay", 5), Map.entry("terms", "Điều khoản thuê phòng"), Map.entry("reviewed", true));
        assertEquals(200, bulkRooms(auth, Map.of("propertyId", property.getPropertyId(), "roomIds", java.util.List.of(secondId),
                "status", "OCCUPIED", "leaseStartDate", "2026-11-14", "leaseEndDate", "2027-11-14",
                "contracts", java.util.List.of(secondContract))).statusCode());
        assertEquals(2,physicalRooms.countByProperty_PropertyId(property.getPropertyId()));assertEquals(1,physicalRooms.countByProperty_PropertyIdAndStatus(property.getPropertyId(),"VACANT"));
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «json.readTree». H09705 · properties, rooms, room_types. T00939 đối chiếu qua assertEquals. */
    @Test void roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Room validation").status("ACTIVE").build());String auth=token(owner);
        int typeId=json.readTree(createType(auth,typeDetails(property.getPropertyId())).body()).path("data").path("roomTypeId").asInt();
        var details=roomDetails(typeId,"P.101");
        assertEquals(401,roomWrite(null,"POST",null,details).statusCode());assertEquals(403,roomWrite(token(account(UserRole.STAFF)),"POST",null,details).statusCode());
        assertEquals(404,roomWrite(token(account(UserRole.ROOM_HOST)),"POST",null,details).statusCode());
        for(var invalid:java.util.List.of(Map.entry("roomTypeId",(Object)2147483647),Map.entry("roomNumber",(Object)"<bad>"),Map.entry("roomNumber",(Object)" "),Map.entry("floor",(Object)" "),Map.entry("status",(Object)"PENDING"),Map.entry("customPrice",(Object)(-1)),Map.entry("customPrice",(Object)1.5))){
            var data=new java.util.HashMap<>(details);data.put(invalid.getKey(),invalid.getValue());assertEquals(invalid.getKey().equals("roomTypeId")?404:400,roomWrite(auth,"POST",null,data).statusCode());
        }
        assertEquals(0,physicalRooms.countByProperty_PropertyId(property.getPropertyId()));
        assertEquals(200,roomWrite(auth,"POST",null,details).statusCode());assertEquals(409,roomWrite(auth,"POST",null,roomDetails(typeId," p.101 ")).statusCode());
        assertEquals(409, roomWrite(auth, "POST", null, roomDetails(typeId,"0101")).statusCode());
        var second = roomWrite(auth, "POST", null, roomDetails(typeId,"P.102"));
        assertEquals(200, second.statusCode(), second.body());
        var secondId = json.readTree(second.body()).path("data").path("roomId").asInt();
        assertEquals(409, roomWrite(auth, "PUT", secondId, roomDetails(typeId,"101")).statusCode());
        var otherProperty = properties.save(Property.builder().owner(owner).name("Separate inventory").status("ACTIVE").build());
        var otherType = roomTypes.save(RoomType.builder().property(otherProperty).roomType("Studio").price(new BigDecimal("2000000")).build());
        assertEquals(200, roomWrite(auth, "POST", null, roomDetails(otherType.getRoomTypeId(), "101")).statusCode());
        var type = roomTypes.findById(typeId).orElseThrow();
        var legacy = physicalRooms.save(Room.builder().property(property).roomType(type).roomNumber("101").floor("Tầng 01").status("VACANT").build());
        assertEquals(200, roomWrite(auth, "PUT", legacy.getRoomId(), roomDetails(typeId,"101")).statusCode());
        assertEquals(200, roomWrite(auth, "PUT", legacy.getRoomId(), roomDetails(typeId,"P.103")).statusCode());
        assertEquals(404,hostGet(token(account(UserRole.ROOM_HOST)),"/rooms?roomTypeId="+typeId).statusCode());
        assertEquals(400,hostGet(auth,"/rooms?roomTypeId=abc").statusCode());
        property.setStatus("INACTIVE");properties.save(property);assertEquals(409,roomWrite(auth,"POST",null,roomDetails(typeId,"P.102")).statusCode());
    }
    /*
     * Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «json.readTree».
     * Có nhánh phát sinh «RuntimeException».
     * H09706 · properties, rooms. T00940 đối chiếu qua assertEquals.
     */
    @Test void simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Concurrent rooms").status("ACTIVE").build());String auth=token(owner);
        int typeId=json.readTree(createType(auth,typeDetails(property.getPropertyId())).body()).path("data").path("roomTypeId").asInt();
        var operation=(java.util.function.Supplier<Integer>)()->{try{return roomWrite(auth,"POST",null,roomDetails(typeId,"P.101")).statusCode();}catch(Exception error){throw new RuntimeException(error);}};
        var first=java.util.concurrent.CompletableFuture.supplyAsync(operation);
        var second=java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            try {
                return createMixedLayout(auth, property.getPropertyId(), java.util.List.of(mixedRoom(typeId,"101","Tầng 1"))).statusCode();
            } catch (Exception error) { throw new RuntimeException(error); }
        });
        var codes=new java.util.ArrayList<>(java.util.List.of(first.get(),second.get()));codes.sort(Integer::compareTo);assertEquals(java.util.List.of(200,409),codes);
        assertEquals(1,physicalRooms.countByProperty_PropertyId(property.getPropertyId()));assertEquals(409,deleteType(auth,typeId).statusCode());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «token», «json.readTree». H09707 · properties, bookings, room_types. T00941 đối chiếu qua assertEquals, assertFalse. */
    @Test void roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var property=properties.save(Property.builder().owner(owner).name("Room status").status("ACTIVE").build());String auth=token(owner);
        int typeId=json.readTree(createType(auth,typeDetails(property.getPropertyId())).body()).path("data").path("roomTypeId").asInt();
        int id=json.readTree(roomWrite(auth,"POST",null,roomDetails(typeId,"P.101")).body()).path("data").path("roomId").asInt();
        var values=roomDetails(typeId,"P.101");values.put("status","OCCUPIED");values.put("leaseStartDate","2026-11-14");values.put("leaseEndDate","2027-11-14");
        // Direct PUT VACANT -> OCCUPIED without contract is forbidden (400)
        assertEquals(400,roomWrite(auth,"PUT",id,values).statusCode());
        var roomContract = Map.<String, Object>ofEntries(
                Map.entry("roomId", id), Map.entry("template", "BASIC"),
                Map.entry("landlordName", "Chủ nhà"), Map.entry("landlordPhone", "0901234567"),
                Map.entry("tenantName", "Người thuê P101"), Map.entry("tenantPhone", "0912345678"),
                Map.entry("rent", 2200000), Map.entry("deposit", 2200000),
                Map.entry("paymentDay", 5), Map.entry("terms", "Điều khoản thuê phòng"), Map.entry("reviewed", true));
        assertEquals(200,bulkRooms(auth,Map.of("propertyId",property.getPropertyId(),"roomIds",java.util.List.of(id),"status","OCCUPIED","leaseStartDate","2026-11-14","leaseEndDate","2027-11-14","contracts",java.util.List.of(roomContract))).statusCode());
        assertEquals(409,roomWrite(auth,"DELETE",id,null).statusCode());
        var other=token(account(UserRole.ROOM_HOST));assertEquals(404,roomWrite(other,"PUT",id,values).statusCode());assertEquals(404,roomWrite(other,"DELETE",id,null).statusCode());
        bookings.save(Booking.builder().renter(account(UserRole.USER)).roomType(roomTypes.findById(typeId).orElseThrow()).status(BookingStatus.PENDING).scheduledDate(LocalDateTime.now().plusDays(1)).build());
        assertEquals("OCCUPIED",physicalRooms.findById(id).orElseThrow().getStatus());
        values.put("status","VACANT");assertEquals(400,roomWrite(auth,"PUT",id,values).statusCode());
        assertEquals("OCCUPIED",physicalRooms.findById(id).orElseThrow().getStatus());
        assertEquals(200,bulkRooms(auth,Map.of("propertyId",property.getPropertyId(),"roomIds",java.util.List.of(id),"status","VACANT",
                "handovers",java.util.List.of(Map.of("roomId",id,"previousElectricityReading",0,"previousWaterReading",0,"finalElectricityReading",150,"finalWaterReading",27)))).statusCode());
        assertEquals(200,roomWrite(auth,"DELETE",id,null).statusCode());assertFalse(physicalRooms.existsById(id));
        assertEquals(0,json.readTree(hostGet(auth,"/room-types/"+typeId).body()).path("data").path("totalRooms").asInt());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «query» · truy vấn (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms», «HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner», «HostDashboardTests.roomTypeListEmptyAndPermissionsAreReal».
     */
    private HttpResponse<String> roomTypeList(String token, String query) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/room-types" + query));
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «roomTypeList», «token», «account», «assertEquals», «response.statusCode». T00942 đối chiếu qua assertEquals. */
    @Test void roomTypeListEmptyAndPermissionsAreReal() throws Exception {
        var response = roomTypeList(token(account(UserRole.ROOM_HOST)), "");
        assertEquals(200, response.statusCode(), response.body());
        var data = json.readTree(response.body()).path("data");
        assertEquals(0, data.path("properties").size());
        assertEquals(0, data.path("roomTypes").size());
        assertEquals(0, data.path("pendingRegistrationCount").asInt());
        assertEquals(401, roomTypeList(null, "").statusCode());
        assertEquals(403, roomTypeList(token(account(UserRole.USER)), "").statusCode());
        assertEquals(403, roomTypeList(token(account(UserRole.STAFF)), "").statusCode());
        assertEquals(200, roomTypeList(token(account(UserRole.ADMIN)), "").statusCode());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «roomTypes.save», «RoomType.builder». H09710 · properties, room_types. T00943 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void roomTypeListDoesNotExposeOtherOwnersOrInventRoomData() throws Exception {
        var hostA = account(UserRole.ROOM_HOST);
        var hostB = account(UserRole.ROOM_HOST);
        var property = properties.save(Property.builder().owner(hostA).name("Private room types property").status("ACTIVE").build());
        roomTypes.save(RoomType.builder().property(property).roomType("Database room type").price(new BigDecimal("2700000")).areaSqm(24f).description("Database description").build());
        var a = roomTypeList(token(hostA), "?propertyId=" + property.getPropertyId());
        assertEquals(200, a.statusCode(), a.body());
        var dataA = json.readTree(a.body()).path("data");
        assertEquals(1, dataA.path("properties").size());
        var type = dataA.path("roomTypes").get(0);
        assertEquals("Database room type", type.path("roomType").asString());
        assertEquals(2700000, type.path("price").asInt());
        assertEquals(24, type.path("areaSqm").asInt());
        assertTrue(type.path("servicePrice").isNull());
        String tokenB = token(hostB);
        var b = roomTypeList(tokenB, "?ownerId=" + hostA.getUserId());
        assertEquals(200, b.statusCode());
        assertEquals(0, json.readTree(b.body()).path("data").path("roomTypes").size());
        assertFalse(b.body().contains("Database room type"));
        assertEquals(404, roomTypeList(tokenB, "?propertyId=" + property.getPropertyId()).statusCode());
        assertEquals(400, roomTypeList(tokenB, "?propertyId=abc").statusCode());
        assertEquals(400, roomTypeList(tokenB, "?propertyId=0").statusCode());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «json.readTree», «roomTypeList». H09711 · properties, property_registrations. T00944 đối chiếu qua assertEquals. */
    @Test void missingRoomTypesAndPendingRegistrationAreDifferentStates() throws Exception {
        var existingHost = account(UserRole.ROOM_HOST);
        properties.save(Property.builder().owner(existingHost).name("Property without types").build());
        var existing = json.readTree(roomTypeList(token(existingHost), "").body()).path("data");
        assertEquals(1, existing.path("properties").size());
        assertEquals(0, existing.path("roomTypes").size());
        var pendingHost = account(UserRole.ROOM_HOST);
        registrations.save(PropertyRegistration.builder().user(pendingHost).name("Waiting property").status(RegistrationStatus.PENDING).build());
        var pending = json.readTree(roomTypeList(token(pendingHost), "").body()).path("data");
        assertEquals(0, pending.path("properties").size());
        assertEquals(1, pending.path("pendingRegistrationCount").asInt());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «query» · truy vấn (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.viewingListEmptyAndAccessControl», «HostDashboardTests.viewingListIsCompleteAndScopedToAuthenticatedOwner», «HostDashboardTests.viewingListDistinguishesPendingRegistrationFromEmptyBookings».
     */
    private HttpResponse<String> viewingList(String token, String query) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/host/viewings" + query));
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «viewingList», «token», «account», «assertEquals», «response.statusCode». T00945 đối chiếu qua assertEquals. */
    @Test void viewingListEmptyAndAccessControl() throws Exception {
        var response = viewingList(token(account(UserRole.ROOM_HOST)), "");
        assertEquals(200, response.statusCode(), response.body());
        var data = json.readTree(response.body()).path("data");
        assertEquals(0, data.path("properties").size());
        assertEquals(0, data.path("viewings").size());
        assertEquals(0, data.path("pendingRegistrationCount").asInt());
        assertEquals(401, viewingList(null, "").statusCode());
        assertEquals(403, viewingList(token(account(UserRole.USER)), "").statusCode());
        assertEquals(403, viewingList(token(account(UserRole.STAFF)), "").statusCode());
        assertEquals(200, viewingList(token(account(UserRole.ADMIN)), "").statusCode());
    }
    /* Thao tác chính đi qua «account», «properties.save», «Property.builder», «roomTypes.save», «RoomType.builder». H09714 · properties, room_types, bookings. T00946 đối chiếu qua assertEquals, assertFalse. */
    @Test void viewingListIsCompleteAndScopedToAuthenticatedOwner() throws Exception {
        var hostA = account(UserRole.ROOM_HOST);
        var hostB = account(UserRole.ROOM_HOST);
        var renter = account(UserRole.USER);
        var property = properties.save(Property.builder().owner(hostA).name("Private viewing property").build());
        var type = roomTypes.save(RoomType.builder().property(property).roomType("Viewing room type").price(new BigDecimal("2400000")).build());
        for (int i = 0; i < 7; i++) bookings.save(Booking.builder().renter(renter).roomType(type)
                .scheduledDate(LocalDateTime.of(2027, 1, 10, 9, 0).plusDays(i)).status(BookingStatus.APPROVED).note("Database note").build());
        var response = viewingList(token(hostA), "");
        assertEquals(200, response.statusCode(), response.body());
        var rows = json.readTree(response.body()).path("data").path("viewings");
        assertEquals(7, rows.size());
        assertEquals("APPROVED", rows.get(0).path("status").asString());
        assertEquals("Database note", rows.get(0).path("note").asString());
        assertEquals(property.getPropertyId(), rows.get(0).path("propertyId").asInt());
        var other = viewingList(token(hostB), "?ownerId=" + hostA.getUserId());
        assertEquals(200, other.statusCode());
        assertEquals(0, json.readTree(other.body()).path("data").path("viewings").size());
        assertFalse(other.body().contains("Private viewing property"));
    }
    /* Thao tác chính đi qua «account», «registrations.save», «PropertyRegistration.builder», «json.readTree», «viewingList». H09715 · property_registrations, properties. T00947 đối chiếu qua assertEquals. */
    @Test void viewingListDistinguishesPendingRegistrationFromEmptyBookings() throws Exception {
        var host = account(UserRole.ROOM_HOST);
        registrations.save(PropertyRegistration.builder().user(host).name("Pending viewing property").status(RegistrationStatus.PENDING).build());
        var pending = json.readTree(viewingList(token(host), "").body()).path("data");
        assertEquals(1, pending.path("pendingRegistrationCount").asInt());
        assertEquals(0, pending.path("properties").size());
        properties.save(Property.builder().owner(host).name("Property without bookings").build());
        var owned = json.readTree(viewingList(token(host), "").body()).path("data");
        assertEquals(1, owned.path("properties").size());
        assertEquals(0, owned.path("viewings").size());
    }
    /* Thao tác chính đi qua «assertEquals», «dashboard», «token», «account». T00948 đối chiếu qua assertEquals. */
    @Test void nonHostAccessIsRejectedByBackend() throws Exception {
        assertEquals(401, dashboard(null, "").statusCode());
        assertEquals(403, dashboard(token(account(UserRole.USER)), "").statusCode());
        assertEquals(403, dashboard(token(account(UserRole.STAFF)), "").statusCode());
        assertEquals(200, dashboard(token(account(UserRole.ADMIN)), "").statusCode());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.PUT».
     * Đầu vào gồm «token» (String), «fields» (Map<String, Object>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.profileFieldsAndAvatarPersistOnlyForAuthenticatedUser», «HostDashboardTests.profileRejectsUnsafeAvatarAndInvalidFieldsWithoutSaving».
     */
    private HttpResponse<String> profileUpdate(String token, Map<String,Object> fields) throws Exception {
        var request = HttpRequest.newBuilder(uri("/api/auth/profile")).header("Content-Type", "application/json");
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.PUT(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(fields))).build(), HttpResponse.BodyHandlers.ofString());
    }
    /* Thao tác chính đi qua «account», «token», «profileUpdate», «assertEquals», «response.statusCode». H09718 · users. T00949 đối chiếu qua assertEquals, assertNull. */
    @Test void profileFieldsAndAvatarPersistOnlyForAuthenticatedUser() throws Exception {
        var owner = account(UserRole.USER);var other = account(UserRole.USER);var jwt = token(owner);
        String image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1WQAAAAASUVORK5CYII=";
        var response = profileUpdate(jwt, Map.of("fullName","Updated profile","phoneNumber","0981234098","organization"," FPT Campus ","preferredArea"," Tan Xa ","avatar",image));
        assertEquals(200,response.statusCode(),response.body());
        var body=json.readTree(response.body()).path("data");
        assertEquals("FPT Campus",body.path("organization").asString());
        assertEquals("Tan Xa",body.path("preferredArea").asString());
        assertEquals(image,body.path("avatar").asString());
        var reloaded=users.findById(owner.getUserId()).orElseThrow();
        assertEquals("FPT Campus",reloaded.getOrganization());assertEquals(image,reloaded.getAvatar());
        assertNull(users.findById(other.getUserId()).orElseThrow().getOrganization());
        var me=client.send(HttpRequest.newBuilder(uri("/api/auth/me")).header("Authorization","Bearer "+jwt).GET().build(),HttpResponse.BodyHandlers.ofString());
        assertEquals("Tan Xa",json.readTree(me.body()).path("data").path("preferredArea").asString());
        assertEquals(200,profileUpdate(jwt,Map.of("fullName","Legacy client update")).statusCode());
        assertEquals(image,users.findById(owner.getUserId()).orElseThrow().getAvatar());
    }
    /* Thao tác chính đi qua «account», «token», «assertEquals», «profileUpdate», «owner.getFullName». H09719 · users. T00950 đối chiếu qua assertEquals. */
    @Test void profileRejectsUnsafeAvatarAndInvalidFieldsWithoutSaving() throws Exception {
        var owner=account(UserRole.USER);var jwt=token(owner);
        assertEquals(400,profileUpdate(jwt,Map.of("fullName","Changed","phoneNumber","not-a-phone")).statusCode());
        assertEquals(400,profileUpdate(jwt,Map.of("fullName","Changed","organization","a".repeat(256))).statusCode());
        assertEquals(400,profileUpdate(jwt,Map.of("fullName","Changed","avatar","data:image/svg+xml;base64,PHN2Zz4=" )).statusCode());
        assertEquals(400,profileUpdate(jwt,Map.of("fullName","Changed","avatar","data:image/png;base64,bm90LWFuLWltYWdl" )).statusCode());
        assertEquals(owner.getFullName(),users.findById(owner.getUserId()).orElseThrow().getFullName());
        assertEquals(401,profileUpdate(null,Map.of("fullName","Anonymous update")).statusCode());
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.POST».
     * Đầu vào gồm «token» (String), «path» (String), «fields» (Map<String, Object>).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses», «HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit», «HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate».
     */
    private HttpResponse<String> hostApplicationPost(String token,String path,Map<String,Object> fields) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host-applications"+path)).header("Content-Type","application/json");
        if(token!=null)request.header("Authorization","Bearer "+token);
        return client.send(request.POST(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(fields))).build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «HttpResponse<String>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses», «HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit».
     */
    private HttpResponse<String> hostApplicationGet(String token,String path) throws Exception {
        var request=HttpRequest.newBuilder(uri("/api/host-applications"+path));if(token!=null)request.header("Authorization","Bearer "+token);
        return client.send(request.GET().build(),HttpResponse.BodyHandlers.ofString());
    }
    /*
     * Thao tác chính đi qua «account», «user.setPhoneNumber», «System.nanoTime», «users.save».
     * Trả về «User».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant».
     * H09722 · users.
     */
    private User applicant(){var user=account(UserRole.USER);user.setPhoneNumber(String.format("09%08d",Math.floorMod(System.nanoTime(),100000000)));return users.save(user);}
    /*
     * Thao tác chính đi qua «javax.imageio.ImageIO.write», «java.util.Base64.getEncoder», «out.toByteArray».
     * Trả về «String».
     * Có nhánh phát sinh «RuntimeException».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingSubmit», «HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses», «HostDashboardTests.hostApplicationFields».
     */
    private String identitySample(){try{var out=new java.io.ByteArrayOutputStream();javax.imageio.ImageIO.write(new java.awt.image.BufferedImage(12,8,java.awt.image.BufferedImage.TYPE_INT_RGB),"png",out);return "data:image/png;base64,"+java.util.Base64.getEncoder().encodeToString(out.toByteArray());}catch(Exception ex){throw new RuntimeException(ex);}}
    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «uri», «request.header», «client.send», «request.GET».
     * Đầu vào gồm «jwt» (String), «id» · định danh (int).
     * Trả về «HttpResponse<byte[]>».
     * Điểm gọi trong mã gồm «HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses», «HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit».
     */
    private HttpResponse<byte[]> identityImage(String jwt,int id)throws Exception{
        var request=HttpRequest.newBuilder(uri("/api/host-applications/"+id+"/identity-image"));if(jwt!=null)request.header("Authorization","Bearer "+jwt);
        return client.send(request.GET().build(),HttpResponse.BodyHandlers.ofByteArray());
    }
    /* Thao tác chính đi qua «applicant», «token», «hostApplicationFields», «fields.remove», «hostApplicationPost». H09725 · properties. T00951 đối chiếu qua assertEquals, assertTrue, assertFalse. */
    @Test void hostApplicationIdentityIsAtomicPrivateAndNotInListResponses()throws Exception{
        var owner=applicant();String jwt=token(owner);var fields=hostApplicationFields();fields.remove("introduction");
        var response=hostApplicationPost(jwt,"",fields);assertEquals(200,response.statusCode(),response.body());
        int id=json.readTree(response.body()).path("data").path("id").asInt();assertTrue(json.readTree(response.body()).path("data").path("hasIdentityImage").asBoolean());
        assertFalse(response.body().contains("base64"));assertFalse(response.body().contains("identityImage\""));
        var photo=identityImage(jwt,id);assertEquals(200,photo.statusCode());assertTrue(photo.headers().firstValue("Cache-Control").orElse("").contains("no-store"));assertEquals("image/png",photo.headers().firstValue("Content-Type").orElse(""));
        assertArrayEquals(java.util.Base64.getDecoder().decode(identitySample().split(",")[1]),photo.body());
        assertEquals(401,identityImage(null,id).statusCode());assertEquals(403,identityImage(token(applicant()),id).statusCode());assertEquals(403,identityImage(token(account(UserRole.ROOM_HOST)),id).statusCode());
        String staff=token(account(UserRole.STAFF));assertEquals(200,identityImage(staff,id).statusCode());assertEquals(200,identityImage(token(account(UserRole.ADMIN)),id).statusCode());
        var queue=hostApplicationGet(staff,"");assertFalse(queue.body().contains("data:image"));assertFalse(queue.body().contains("fileContent"));
        long version=json.readTree(response.body()).path("data").path("version").asLong();
        assertEquals(200,hostApplicationPost(staff,"/"+id+"/review",Map.of("decision","NEEDS_CHANGES","version",version,"note","Ảnh mờ, thay mặt trước.","requestedFields",java.util.List.of("identityImage"))).statusCode());
        var current=json.readTree(hostApplicationGet(jwt,"/current").body()).path("data");fields.put("version",current.path("version").asLong());
        var replaced=hostApplicationPost(jwt,"",fields);assertEquals(200,replaced.statusCode(),replaced.body());assertEquals(200,identityImage(staff,id).statusCode());
        assertTrue(properties.findByOwner_UserIdOrderByPropertyIdAsc(owner.getUserId()).isEmpty());
    }
    /* Thao tác chính đi qua «applicant», «legacy.setUser», «legacy.setStatus», «legacy.setTargetCommune», «legacy.setExpectedScale». H09726 · host_applications. T00952 đối chiếu qua assertEquals, assertFalse. */
    @Test void hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit()throws Exception{
        var owner=applicant();var legacy=new HostApplication();legacy.setUser(owner);legacy.setStatus("NEEDS_CHANGES");legacy.setTargetCommune("Tân Xã");legacy.setExpectedScale("5 - 15 phòng");legacy.setApplicantCapacity("OWNER");legacy.setRentalExperience("FIRST_TIME");legacy.setIntroduction("Lời giới thiệu lịch sử");legacy.setAgreementAccepted(true);legacy.setSubmittedAt(LocalDateTime.now());hostApplications.saveAndFlush(legacy);
        String jwt=token(owner),staff=token(account(UserRole.STAFF));assertEquals(404,identityImage(staff,legacy.getId()).statusCode());
        var detail=hostApplicationGet(staff,"/"+legacy.getId());assertEquals(200,detail.statusCode());assertFalse(json.readTree(detail.body()).path("data").path("application").path("hasIdentityImage").asBoolean());
        var fields=hostApplicationFields();fields.put("version",legacy.getVersion());assertEquals(200,hostApplicationPost(jwt,"",fields).statusCode());
        var stored=hostApplications.findById(legacy.getId()).orElseThrow();assertEquals("Tân Xã",stored.getTargetCommune());assertEquals("OWNER",stored.getApplicantCapacity());
    }
    /*
     * Thao tác chính đi qua «identitySample».
     * Trả về «Map<String, Object>».
     * Điểm gọi trong mã gồm «HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier», «HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties», «HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant».
     */
    private Map<String,Object> hostApplicationFields(){return new java.util.HashMap<>(Map.of("introduction","","agreementAccepted",true,"identityImage",identitySample(),"identityBackImage",identitySample()));}
    /* Thao tác chính đi qua «applicant», «token», «hostApplicationFields», «fields.remove», «assertEquals». H09728 · host_applications. T00953 đối chiếu qua assertEquals, assertTrue, assertArrayEquals. */
    @Test void hostApplicationRequiresBothSidesAndBackImageRemainsPrivate()throws Exception{
        var owner=applicant();String jwt=token(owner);var fields=hostApplicationFields();fields.remove("identityBackImage");
        assertEquals(400,hostApplicationPost(jwt,"",fields).statusCode());assertTrue(hostApplications.findByUser_UserId(owner.getUserId()).isEmpty());
        fields.put("identityBackImage","data:image/png;base64,bm90YW5pbWFnZQ==");assertEquals(400,hostApplicationPost(jwt,"",fields).statusCode());
        fields.put("identityBackImage",identitySample());var response=hostApplicationPost(jwt,"",fields);assertEquals(200,response.statusCode(),response.body());
        var data=json.readTree(response.body()).path("data");assertTrue(data.path("hasIdentityBackImage").asBoolean());int id=data.path("id").asInt();
        var endpoint=uri("/api/host-applications/"+id+"/identity-image?side=back");
        var image=client.send(HttpRequest.newBuilder(endpoint).header("Authorization","Bearer "+jwt).GET().build(),HttpResponse.BodyHandlers.ofByteArray());
        assertEquals(200,image.statusCode());assertArrayEquals(java.util.Base64.getDecoder().decode(identitySample().split(",")[1]),image.body());
        assertTrue(image.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertEquals(401,client.send(HttpRequest.newBuilder(endpoint).GET().build(),HttpResponse.BodyHandlers.ofString()).statusCode());
        assertEquals(403,client.send(HttpRequest.newBuilder(endpoint).header("Authorization","Bearer "+token(applicant())).GET().build(),HttpResponse.BodyHandlers.ofString()).statusCode());
        assertEquals(200,client.send(HttpRequest.newBuilder(endpoint).header("Authorization","Bearer "+token(account(UserRole.STAFF))).GET().build(),HttpResponse.BodyHandlers.ofString()).statusCode());
    }
    /* Thao tác chính đi qua «applicant», «token», «assertEquals», «hostApplicationGet», «assertTrue». H09729 · users, host_applications. T00954 đối chiếu qua assertEquals, assertTrue, assertNull. */
    @Test void hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole() throws Exception {
        var owner=applicant();var jwt=token(owner);var other=token(applicant());
        assertEquals(401,hostApplicationGet(null,"/current").statusCode());
        assertTrue(json.readTree(hostApplicationGet(jwt,"/current").body()).path("data").isNull());
        var invalid=hostApplicationFields();invalid.put("agreementAccepted",false);assertEquals(400,hostApplicationPost(jwt,"",invalid).statusCode());
        invalid=hostApplicationFields();invalid.remove("identityImage");assertEquals(400,hostApplicationPost(jwt,"",invalid).statusCode());
        invalid=hostApplicationFields();invalid.put("identityImage","data:image/png;base64,bm90YW5pbWFnZQ==");assertEquals(400,hostApplicationPost(jwt,"",invalid).statusCode());
        invalid=hostApplicationFields();invalid.put("introduction","x".repeat(1001));assertEquals(400,hostApplicationPost(jwt,"",invalid).statusCode());
        var response=hostApplicationPost(jwt,"",hostApplicationFields());assertEquals(200,response.statusCode(),response.body());
        assertEquals("PENDING_REVIEW",json.readTree(response.body()).path("data").path("status").asString());
        assertEquals(UserRole.USER,users.findById(owner.getUserId()).orElseThrow().getRole());
        assertEquals(409,hostApplicationPost(jwt,"",hostApplicationFields()).statusCode());
        assertEquals(403,hostApplicationGet(jwt,"").statusCode());
        assertTrue(json.readTree(hostApplicationGet(other,"/current?userId="+owner.getUserId()).body()).path("data").isNull());
        assertNull(hostApplications.findByUser_UserId(owner.getUserId()).orElseThrow().getTargetCommune());
        int id=json.readTree(response.body()).path("data").path("id").asInt();var staff=token(account(UserRole.STAFF));
        assertEquals(403,hostApplicationGet(other,"/"+id).statusCode());
        var detail=json.readTree(hostApplicationGet(staff,"/"+id).body()).path("data");assertEquals(owner.getUserId(),detail.path("application").path("userId").asInt());
        assertEquals(hostApplicationFields().get("introduction"),detail.path("application").path("introduction").asString());
        assertTrue(detail.path("application").path("hasIdentityImage").asBoolean());
        assertTrue(detail.path("application").path("rentalExperience").isNull());
        assertTrue(json.readTree(hostApplicationGet(jwt,"/current").body()).path("data").path("applicantCapacity").isNull());
        var queue=json.readTree(hostApplicationGet(staff,"?search=HREG-"+id+"&size=1&sort=NAME_ASC").body()).path("data");
        assertEquals(1,queue.path("totalElements").asInt());assertEquals(id,queue.path("content").get(0).path("id").asInt());assertTrue(queue.path("stats").path("pending").asLong()>=1);
        assertEquals(400,hostApplicationGet(staff,"?status=INVALID").statusCode());

    }
    /* Thao tác chính đi qua «applicant», «token», «account», «json.readTree», «hostApplicationPost». T00955 đối chiếu qua assertEquals, assertTrue. */
    @Test void hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules() throws Exception {
        var owner=applicant();var jwt=token(owner);var reviewer=token(account(UserRole.STAFF));
        var first=json.readTree(hostApplicationPost(jwt,"",hostApplicationFields()).body()).path("data");int id=first.path("id").asInt();long version=first.path("version").asLong();
        assertEquals(403,hostApplicationPost(jwt,"/"+id+"/review",Map.of("decision","APPROVED","version",version)).statusCode());
        assertEquals(400,hostApplicationPost(reviewer,"/"+id+"/review",Map.of("decision","NEEDS_CHANGES","version",version)).statusCode());
        assertEquals(200,hostApplicationPost(reviewer,"/"+id+"/review",Map.of("decision","NEEDS_CHANGES","note","Vui lòng mô tả rõ kinh nghiệm quản lý.","version",version,"requestedFields",java.util.List.of("introduction","applicantCapacity","rentalExperience"))).statusCode());
        var fields=hostApplicationFields();fields.put("version",version);assertEquals(409,hostApplicationPost(jwt,"",fields).statusCode());
        var current=json.readTree(hostApplicationGet(jwt,"/current").body()).path("data");fields.put("version",current.path("version").asLong());fields.put("applicantCapacity","AUTHORIZED_MANAGER");fields.put("rentalExperience","UNDER_TWO_YEARS");
        assertEquals("introduction",current.path("requestedFields").get(0).asString());
        var resubmitted=hostApplicationPost(jwt,"",fields);assertEquals(200,resubmitted.statusCode(),resubmitted.body());
        var pending=json.readTree(resubmitted.body()).path("data");assertEquals(id,pending.path("id").asInt());assertTrue(pending.path("applicantCapacity").isNull());assertTrue(pending.path("rentalExperience").isNull());
        assertEquals(200,hostApplicationPost(reviewer,"/"+id+"/review",Map.of("decision","REJECTED","note","Thông tin không hợp lệ.","allowResubmit",false,"version",pending.path("version").asLong())).statusCode());
        fields.put("version",json.readTree(hostApplicationGet(jwt,"/current").body()).path("data").path("version").asLong());assertEquals(409,hostApplicationPost(jwt,"",fields).statusCode());
    }
    /* Thao tác chính đi qua «applicant», «token», «account», «json.readTree», «hostApplicationPost». H09731 · users. T00956 đối chiếu qua assertEquals. */
    @Test void hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview() throws Exception {
        var owner=applicant();var jwt=token(owner);var reviewer=token(account(UserRole.STAFF));
        var application=json.readTree(hostApplicationPost(jwt,"",hostApplicationFields()).body()).path("data");int id=application.path("id").asInt();
        assertEquals(403,dashboard(jwt,"").statusCode());
        var fields=Map.<String,Object>of("decision","APPROVED","version",application.path("version").asLong());
        var result=hostApplicationPost(reviewer,"/"+id+"/review",fields);assertEquals(200,result.statusCode(),result.body());
        assertEquals(UserRole.ROOM_HOST,users.findById(owner.getUserId()).orElseThrow().getRole());
        assertEquals(200,dashboard(jwt,"").statusCode());
        assertEquals(409,hostApplicationPost(reviewer,"/"+id+"/review",fields).statusCode());
        assertEquals(403,hostApplicationPost(jwt,"",hostApplicationFields()).statusCode());
        assertEquals(200,hostApplicationGet(reviewer,"?status=PENDING_REVIEW").statusCode());
    }
    /* Thao tác chính đi qua «account», «token», «registrationDetails», «badTime.put», «java.util.List.of». H09732 · property_registrations. T00957 đối chiếu qua assertEquals. */
    @Test void customQuietHoursAndInlineFieldNotesPersistAcrossRegistrationHostDetailAndEditSnapshot() throws Exception {
        var owner=account(UserRole.ROOM_HOST);var host=token(owner);var staff=token(account(UserRole.STAFF));
        var badTime=registrationDetails();badTime.put("selectedRules",java.util.List.of("quietHours:25:00"));
        assertEquals(400,submitRegistration(host,badTime,true,false).statusCode());
        var dupQuiet=registrationDetails();dupQuiet.put("selectedRules",java.util.List.of("quietHours","quietHours:22:00"));
        assertEquals(400,submitRegistration(host,dupQuiet,true,false).statusCode());

        var details=registrationDetails();details.put("selectedRules",java.util.List.of("quietHours:22:30","noSmoking"));
        var created=submitRegistration(host,details,true,false);
        assertEquals(200,created.statusCode(),created.body());
        int id=json.readTree(created.body()).path("data").path("registrationId").asInt();

        assignFixture(staff,id);
        long version=registrations.findById(id).orElseThrow().getAssignmentVersion();
        var reviewPayload=Map.of(
            "decision","REQUEST_SUPPLEMENT",
            "note","Yêu cầu bổ sung thông tin / hồ sơ:\n\nThông tin cơ bản:\n- Mô tả nhà trọ: Bổ sung giờ đóng mở cổng\n\nHồ sơ xác minh & Giấy tờ pháp lý:\n- Giấy phép kinh doanh: Tải lại bản chụp rõ nét",
            "requestedFields",java.util.List.of("description","OWNERSHIP"),
            "fieldNotes",Map.of("description","Bổ sung giờ đóng mở cổng","OWNERSHIP","Tải lại bản chụp rõ nét"),
            "assignmentVersion",version
        );
        var supplementResp=client.send(HttpRequest.newBuilder(uri("/api/staff/verifications/"+id+"/review"))
            .header("Authorization","Bearer "+staff).header("Content-Type","application/json")
            .POST(HttpRequest.BodyPublishers.ofByteArray(json.writeValueAsBytes(reviewPayload))).build(),HttpResponse.BodyHandlers.ofString());
        assertEquals(200,supplementResp.statusCode(),supplementResp.body());

        var hostProp=json.readTree(propertyDetail(host,"").body()).path("data").path("records").get(0);
        assertEquals("quietHours:22:30",hostProp.path("selectedRules").get(0).asString());
        assertEquals("Bổ sung giờ đóng mở cổng",hostProp.path("fieldNotes").path("description").asString());
        assertEquals("Tải lại bản chụp rõ nét",hostProp.path("fieldNotes").path("OWNERSHIP").asString());
        assertEquals(2,hostProp.path("requestedFields").size());

        var editSnap=json.readTree(propertyEdit(host,id).body()).path("data");
        assertEquals("Bổ sung giờ đóng mở cổng",editSnap.path("fieldNotes").path("description").asString());
        assertEquals("Tải lại bản chụp rõ nét",editSnap.path("fieldNotes").path("OWNERSHIP").asString());
        assertEquals("quietHours:22:30",editSnap.path("details").path("selectedRules").get(0).asString());
    }
}
