package org.hlrcs.service;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import jakarta.persistence.EntityManager;
import java.time.*;
import java.math.BigDecimal;
import java.util.*;
@Service @lombok.RequiredArgsConstructor
public class RoomDepositService {
 private final RoomRepository rooms;private final RoomTenancyRepository tenancies;private final DepositLogRepository deposits;private final SepayConnectionRepository links;
 private final AuthService auth;private final NoticeService notices;private final ApplicationEventPublisher events;private final SepayLinkService sepay;private final EntityManager em;
 private static final ZoneId ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
 private final DepositTransactionLogRepository transactionLogs;
 private final RentalContractRepository contracts;
 private final PropertyRepository properties;
 private final UserRepository users;
 private final HostPlanService hostPlans;
 private final RoomTypeImageRepository roomImages;
 private final tools.jackson.databind.ObjectMapper json;
 public record PublicRoom(Integer roomId,String number,String type,String floor,String status,Long daysUntilAvailable,BigDecimal price,BigDecimal deposit,boolean held){}
 private PublicRoom publicRoom(Room r){var type=r.getRoomType();return new PublicRoom(r.getRoomId(),r.getRoomNumber(),type.getRoomType(),r.getFloor(),"VACANT".equals(r.getStatus())?"AVAILABLE":"SOON_AVAILABLE",remaining(r),r.getCustomPrice()==null?type.getPrice():r.getCustomPrice(),type.getDeposit(),deposits.existsByActiveRoomId(r.getRoomId()));}
 @Transactional(readOnly=true) public Object detail(int house,int room){
  var r=rooms.findById(room).orElseThrow(()->new AppException("Không tìm thấy phòng.",HttpStatus.NOT_FOUND));visible(r);
  if(!r.getProperty().getPropertyId().equals(house)||!eligible(r))throw new AppException("Phòng hiện không còn trong danh sách đặt cọc.",HttpStatus.NOT_FOUND);
  var type=r.getRoomType();var result=new LinkedHashMap<String,Object>();result.put("room",publicRoom(r));
  result.put("description",type.getDescription());result.put("area",type.getAreaSqm());result.put("capacity",type.getCapacity());
  result.put("electricityPrice",type.getElectricityPrice());result.put("waterPrice",type.getWaterPrice());result.put("waterCalculationMethod",type.getWaterCalculationMethod());result.put("internetPrice",type.getInternetPrice());result.put("servicePrice",type.getServicePrice());
  List<String> amenities=List.of();try{if(type.getAmenitiesJson()!=null)amenities=Arrays.asList(json.readValue(type.getAmenitiesJson(),String[].class));}catch(Exception ignored){}
  result.put("amenities",amenities);var photos=new ArrayList<>(roomImages.findPublicImageMetadata(List.of(type.getRoomTypeId())).stream().filter(i->Set.of("image/jpeg","image/png","image/webp").contains(Objects.toString(i.getContentType(),""))).map(i->"/api/public/properties/room-images/"+i.getImageId()).toList());
  if(type.getImageUrl()!=null&&!type.getImageUrl().isBlank())try{var image=java.net.URI.create(type.getImageUrl().strip());if("https".equals(image.getScheme())&&image.getHost()!=null&&image.getUserInfo()==null)photos.add(image.toString());}catch(IllegalArgumentException ignored){}
  result.put("photos",photos);
  return result;
 }
 private void visible(Room r){var p=r.getProperty();if(!Objects.equals(r.getRoomType().getProperty().getPropertyId(),p.getPropertyId())||!r.isPublicVisible()||!"ACTIVE".equals(p.getStatus())||p.isReverificationRequired()||p.getRegistration()==null||p.getRegistration().getStatus()!=RegistrationStatus.APPROVED||p.getOwner().getStatus()!=UserStatus.ACTIVE)throw bad("Phòng không được công khai.");}
 private Long remaining(Room r){var t=tenancies.findByActiveRoomIdAndOwnerId(r.getRoomId(),r.getProperty().getOwner().getUserId()).orElse(null);if(t==null||t.getContractId()==null)return null;var c=contracts.findById(t.getContractId()).orElse(null);if(c==null||!"ACTIVE".equals(c.getStatus())||!Objects.equals(c.getRoomId(),r.getRoomId())||!Objects.equals(c.getOwnerId(),r.getProperty().getOwner().getUserId()))return null;long days=java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(ZONE),c.getEndDate());return days>=0&&days<=7?days:null;}
 private boolean eligible(Room room) {
  if (contracts.existsByRoomIdAndOwnerIdAndStatus(
          room.getRoomId(), room.getProperty().getOwner().getUserId(), "SCHEDULED")) return false;
  return "VACANT".equals(room.getStatus()) || ("OCCUPIED".equals(room.getStatus()) && remaining(room) != null);
 }
 @Transactional(readOnly=true) public Object list(int house){var p=properties.findById(house).orElseThrow(()->new AppException("Không tìm thấy nhà trọ.",HttpStatus.NOT_FOUND));if(!"ACTIVE".equals(p.getStatus())||p.isReverificationRequired()||p.getRegistration()==null||p.getRegistration().getStatus()!=RegistrationStatus.APPROVED||p.getOwner().getStatus()!=UserStatus.ACTIVE)throw new AppException("Nhà trọ chưa được công khai.",HttpStatus.NOT_FOUND);var source=rooms.findByProperty_PropertyIdAndPublicVisibleTrueOrderByRoomNumberAsc(house);var result=new ArrayList<PublicRoom>();String name=p.getName();boolean transfer=links.findById(p.getOwner().getUserId()).map(SepayLinkService::availableForDeposits).orElse(false);for(var r:source){if(Objects.equals(r.getRoomType().getProperty().getPropertyId(),house)&&eligible(r)){result.add(publicRoom(r));}}
 return Map.of("houseId",house,"name",name,"rooms",result,"transferEnabled",transfer&&hostPlans.has(p.getOwner().getUserId(),HostPlanService.Feature.ROOM_DEPOSIT),"depositEnabled",hostPlans.has(p.getOwner().getUserId(),HostPlanService.Feature.ROOM_DEPOSIT));}
 @Transactional(isolation=Isolation.READ_COMMITTED) public Object create(int house,int room,String name,String phone,String method){
  Integer bankOwner=null;if("SEPAY_TRANSFER".equals(method)){var source=rooms.findById(room).orElseThrow(()->bad("Không tìm thấy phòng."));bankOwner=source.getProperty().getOwner().getUserId();links.locked(bankOwner).orElseThrow(()->bad("Chưa liên kết SePay."));}
  var r=rooms.lockDepositRoom(room).orElseThrow(()->bad("Không tìm thấy phòng."));em.refresh(r);visible(r);hostPlans.require(r.getProperty().getOwner().getUserId(),HostPlanService.Feature.ROOM_DEPOSIT);if(bankOwner!=null&&!bankOwner.equals(r.getProperty().getOwner().getUserId()))throw conflict("Chủ trọ đã thay đổi, vui lòng tải lại.");
  if(!r.getProperty().getPropertyId().equals(house)||!eligible(r))throw bad("Phòng không còn đủ điều kiện đặt cọc.");
  var held=deposits.findByActiveRoomId(room).orElse(null);if(held!=null){expire(held);deposits.flush();if(held.getActiveRoomId()!=null)throw conflict("Phòng đang có đơn cọc khác. Vui lòng chọn phòng khác.");}
  if(!Set.of("CASH","SEPAY_TRANSFER").contains(method))throw bad("Phương thức không hợp lệ.");
  phone=PhoneVerificationService.normalize(phone);if(phone.isBlank()||name==null||name.strip().length()<2||name.length()>120)throw bad("Nhập họ tên và số điện thoại hợp lệ.");
  if(deposits.countByTenantPhoneAndCreatedAtAfter(phone,Instant.now().minusSeconds(3600))>=5)throw new AppException("Bạn đã tạo nhiều đơn cọc. Vui lòng thử lại sau.",HttpStatus.TOO_MANY_REQUESTS);
  var amount=r.getRoomType().getDeposit();if(amount==null||amount.signum()<=0||amount.stripTrailingZeros().scale()>0)throw bad("Chủ trọ chưa cấu hình tiền cọc VND nguyên dương.");
  var row=new DepositLog();row.setHouseId(house);row.setRoomId(room);row.setActiveRoomId(room);row.setOwnerId(r.getProperty().getOwner().getUserId());row.setTenantName(name.strip());row.setTenantPhone(phone);row.setAmount(amount);row.setPaymentMethod(method);row.setStatus(method.equals("CASH")?"PENDING_CASH_CONFIRM":"WAITING_TRANSFER");row.setCreatedAt(Instant.now());row.setOrderCode("COC"+UUID.randomUUID().toString().replace("-","").substring(0,20).toUpperCase(Locale.ROOT));
  if(method.equals("SEPAY_TRANSFER")){var bank=links.findById(row.getOwnerId()).filter(SepayLinkService::availableForDeposits).orElseThrow(()->bad("Kết nối SePay chưa sẵn sàng. Vui lòng chọn tiền mặt hoặc liên hệ chủ trọ."));row.setAccountNumber(bank.getAccountNumber());row.setBankCode(bank.getBankCode());}
  row.setExpiresAt(Instant.now().plusSeconds(1800));row.setInitialTenancyId(tenancies.findByActiveRoomIdAndOwnerId(room,row.getOwnerId()).map(RoomTenancy::getId).orElse(null));
  String receipt=UUID.randomUUID()+""+UUID.randomUUID();row.setReceiptHash(SepayLinkService.hash(receipt));deposits.saveAndFlush(row);
  notice(row,"DEPOSIT_REQUESTED",method.equals("CASH")?"Khách yêu cầu đặt cọc tiền mặt. Chỉ xác nhận sau khi nhận đủ tiền.":"Có yêu cầu đặt cọc chuyển khoản đang chờ thanh toán.");events.publishEvent(new DepositStreams.Changed(house));return Map.of("order",receipt(row),"receiptToken",receipt);
 }
 private Map<String,Object> receipt(DepositLog d){var data=new LinkedHashMap<String,Object>();data.put("id",d.getId());data.put("orderCode",d.getOrderCode());data.put("roomId",d.getRoomId());data.put("amount",d.getAmount());data.put("status",d.getStatus());data.put("paymentMethod",d.getPaymentMethod());data.put("confirmedAt",d.getConfirmedAt());data.put("expiresAt",d.getExpiresAt());if(d.getAccountNumber()!=null){data.put("accountNumber",d.getAccountNumber());data.put("bank",d.getBankCode());data.put("qrUrl","https://qr.sepay.vn/img?acc="+d.getAccountNumber()+"&bank="+d.getBankCode()+"&amount="+d.getAmount().toPlainString()+"&des="+d.getOrderCode());}return data;}
 @Transactional(readOnly=true) public Object receipt(String code,String token){var d=deposits.findByOrderCode(code).orElseThrow(()->bad("Không tìm thấy đơn."));if(token==null||!java.security.MessageDigest.isEqual(d.getReceiptHash().getBytes(),SepayLinkService.hash(token).getBytes()))throw new AppException("Không có quyền xem đơn.",HttpStatus.NOT_FOUND);return receipt(d);}
 @Transactional(readOnly=true) public Object pending(){return deposits.findByOwnerIdOrderByIdDesc(auth.getCurrentUser().getUserId()).stream().map(d->Map.of("id",d.getId(),"roomId",d.getRoomId(),"houseId",d.getHouseId(),"orderCode",d.getOrderCode(),"tenantName",d.getTenantName(),"tenantPhone",d.getTenantPhone(),"amount",d.getAmount(),"status",d.getStatus(),"paymentMethod",d.getPaymentMethod())).toList();}
 @Transactional(isolation=Isolation.READ_COMMITTED) public Object cash(long id,boolean confirm){var row=deposits.findById(id).orElseThrow(()->bad("Không tìm thấy đơn."));if(!row.getOwnerId().equals(auth.getCurrentUser().getUserId()))throw new AppException("Không tìm thấy đơn.",HttpStatus.NOT_FOUND);var room=rooms.lockDepositRoom(row.getRoomId()).orElseThrow();em.refresh(row);if(expire(row))return receipt(row);if(row.getStatus().equals("PAID")&&confirm)return receipt(row);if(!row.getStatus().equals("PENDING_CASH_CONFIRM"))throw conflict("Đơn đã được xử lý.");if(confirm)paid(row,room,auth.getCurrentUser().getUserId());else{row.setStatus("CANCELLED");row.setActiveRoomId(null);events.publishEvent(new DepositStreams.Changed(row.getHouseId()));}return receipt(row);}
 @Transactional(isolation=Isolation.READ_COMMITTED)
 public void webhook(int owner,String header,tools.jackson.databind.JsonNode body){
  sepay.verify(owner,header);
  var connection=links.locked(owner).orElseThrow();connection.setLastWebhookAt(Instant.now());
  if(!"in".equals(body.path("transferType").asString()))return;
  BigDecimal amount;try{amount=new BigDecimal(body.path("transferAmount").asString());}catch(Exception e){throw bad("Số tiền không hợp lệ.");}
  recordTransfer(owner,body.path("id").asString(""),body.path("accountNumber").asString(""),amount,body.path("content").asString(""),body.path("referenceCode").asString(""));
 }
 @Transactional(isolation=Isolation.READ_COMMITTED)
 public void apiTransfer(int owner,String expectedAccount,tools.jackson.databind.JsonNode body){
  var connection=links.locked(owner).orElseThrow();
  if(!Objects.equals(connection.getPersonalAccountId(),expectedAccount))return;
  if(!expectedAccount.equals(body.path("bank_account_id").asString())||!"in".equals(body.path("transfer_type").asString()))return;
  BigDecimal amount;try{amount=new BigDecimal(body.path("amount_in").asString());}catch(Exception e){throw bad("Số tiền giao dịch SePay không hợp lệ.");}
  recordTransfer(owner,body.path("id").asString(""),body.path("account_number").asString(""),amount,body.path("transaction_content").asString(""),body.path("reference_number").asString(""));
 }
 private void recordTransfer(int owner,String eventId,String account,BigDecimal amount,String content,String bankReference){
  if(!eventId.matches("[A-Za-z0-9-]{1,64}"))throw bad("Mã giao dịch không hợp lệ.");
  if(account.length()>100||bankReference.length()>255||amount.signum()<=0||amount.precision()>18||amount.stripTrailingZeros().scale()>0)throw bad("Giao dịch không hợp lệ.");
  // A bank reference identifies the same payment across numeric webhook IDs and API v2 UUIDs.
  String identity=bankReference.isBlank()?"EVENT:"+eventId:"BANK:"+account+":"+bankReference.strip();
  String ref="SEPAY:"+owner+":"+SepayLinkService.hash(identity);
  if(transactionLogs.existsById(ref))return;
  var matcher=java.util.regex.Pattern.compile("(?<![A-Z0-9])COC[A-F0-9]{20}(?![A-Z0-9])").matcher(content.toUpperCase(Locale.ROOT));if(!matcher.find())return;String code=matcher.group();
  var log=new DepositTransactionLog();log.setReference(ref);log.setOwnerId(owner);log.setReceivedAt(Instant.now());log.setAmount(amount);log.setAccountNumber(account);log.setOrderCode(code);log.setOutcome("UNMATCHED");log=transactionLogs.save(log);
  if(matcher.find()){log.setOutcome("AMBIGUOUS_CODE");return;}
  var d=deposits.findByOrderCode(code).orElse(null);if(d==null||!d.getOwnerId().equals(owner))return;
  var room=rooms.lockDepositRoom(d.getRoomId()).orElseThrow();em.refresh(d);
  if(!"SEPAY_TRANSFER".equals(d.getPaymentMethod())||!Objects.equals(d.getAccountNumber(),account)){log.setOutcome("ACCOUNT_MISMATCH");notice(d,"DEPOSIT_REVIEW","Giao dịch có mã cọc nhưng sai tài khoản hoặc phương thức. Vui lòng đối soát.");return;}
  if(amount.compareTo(d.getAmount())<0){log.setOutcome("UNDERPAID");notice(d,"DEPOSIT_REVIEW","Giao dịch chưa đủ tiền cọc. Không tự xác nhận; vui lòng đối soát và liên hệ khách.");return;}
  expire(d);
  if(!d.getStatus().equals("WAITING_TRANSFER")||!Objects.equals(d.getActiveRoomId(),d.getRoomId())){log.setOutcome("REQUIRES_REVIEW");notice(d,"DEPOSIT_REVIEW","Nhận giao dịch cho đơn đã xử lý hoặc hết hạn. Không tự cập nhật phòng; vui lòng đối soát hoàn tiền với khách.");return;}
  d.setBankRefCode(ref);paid(d,room,null);log.setOutcome(d.getStatus());
 }
 private boolean expire(DepositLog row){if(Set.of("WAITING_TRANSFER","PENDING_CASH_CONFIRM").contains(row.getStatus())&&row.getExpiresAt()!=null&&!row.getExpiresAt().isAfter(Instant.now())){row.setStatus("EXPIRED");row.setActiveRoomId(null);events.publishEvent(new DepositStreams.Changed(row.getHouseId()));return true;}return false;}
 @Transactional(isolation=Isolation.READ_COMMITTED) public void expireOrder(long id){var row=deposits.findById(id).orElse(null);if(row==null)return;rooms.lockDepositRoom(row.getRoomId()).orElseThrow();em.refresh(row);expire(row);}
 @Transactional(isolation=Isolation.READ_COMMITTED) public Object handover(long id){var row=deposits.findById(id).orElseThrow(()->bad("Không tìm thấy đơn."));if(!row.getOwnerId().equals(auth.getCurrentUser().getUserId()))throw new AppException("Không tìm thấy đơn.",HttpStatus.NOT_FOUND);var room=rooms.lockDepositRoom(row.getRoomId()).orElseThrow();em.refresh(row);var tenancy=tenancies.findByActiveRoomIdAndOwnerId(row.getRoomId(),row.getOwnerId()).orElse(null);if(!"PAID".equals(row.getStatus())||tenancy==null||Objects.equals(tenancy.getId(),row.getInitialTenancyId())||!"OCCUPIED".equals(room.getStatus()))throw conflict("Cần hoàn thành hợp đồng và bàn giao cho người thuê mới trước.");row.setActiveRoomId(null);events.publishEvent(new DepositStreams.Changed(row.getHouseId()));return receipt(row);}
 private void paid(DepositLog d,Room r,Integer actor){d.setStatus("PAID");d.setConfirmedAt(Instant.now());d.setConfirmedBy(actor);
  Long lease=tenancies.findByActiveRoomIdAndOwnerId(r.getRoomId(),d.getOwnerId()).map(RoomTenancy::getId).orElse(null);
  if(!Objects.equals(r.getProperty().getOwner().getUserId(),d.getOwnerId())||!Objects.equals(lease,d.getInitialTenancyId())||!eligible(r)){d.setStatus("REQUIRES_REVIEW");notice(d,"DEPOSIT_REVIEW","Đã ghi nhận tiền nhưng tình trạng phòng thay đổi. Cần đối soát và liên hệ khách; chưa tự cập nhật phòng.");}else{r.setStatus("OCCUPIED");notice(d,"DEPOSIT_PAID","Đã nhận đủ tiền cọc cho phòng "+r.getRoomNumber()+". Vui lòng làm thủ tục bàn giao/hợp đồng.");}events.publishEvent(new DepositStreams.Changed(d.getHouseId()));}
 private void notice(DepositLog d,String kind,String content){var owner=users.findById(d.getOwnerId()).orElseThrow();notices.send(owner,"DEPOSIT",kind,"Đặt cọc phòng #"+d.getRoomId(),content,null,"/host/rooms?propertyId="+d.getHouseId()+"&deposits=1",d.getRoomId(),null,null);}
 private static AppException bad(String s){return new AppException(s,HttpStatus.BAD_REQUEST);}private static AppException conflict(String s){return new AppException(s,HttpStatus.CONFLICT);}
}
