package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RentalContractSignatureRequest;
import org.hlrcs.entity.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.*;
import java.util.*;

@Service @RequiredArgsConstructor
public class RentalContractService {
    private final RentalContractRepository contracts;
    private final RoomRepository rooms;
    private final UserRepository users;
    private final AuthService auth;
    private final ObjectMapper json;
    private final RoomTenancyService tenancies;
    private static final SecureRandom SIGNING_RANDOM = new SecureRandom();
    private static final String HOUSE_RENTAL = "HOUSE_RENTAL";

    public record Template(String id,String name,String description,String terms) { }
    public record View(Long id,String status,String propertyName,String propertyAddress,String roomNumber,
                       LocalDate startDate, LocalDate endDate, LocalDateTime createdAt, LocalDateTime closedAt,
                       RentalContractRequest details, String documentHash,
                       SignatureView ownerSignature, SignatureView tenantSignature,
                       boolean managementOnly, RoomSheetManagementData.Metadata sheetMetadata) { }
    public record SignatureView(String name, Instant signedAt, String method,
                                List<List<RentalContractSignatureRequest.SignaturePoint>> strokes) { }
    private record SignatureAudit(Integer signerUserId, String documentHash, SignatureView signature) { }
    public record SigningLink(String token, Instant expiresAt) { }
    public static List<Template> templates(){return List.of(
        new Template("BASIC","Mẫu 1 · Hợp đồng thuê phòng trọ","Trách nhiệm bên A, bên B và các thỏa thuận chung.",
            "1. Trách nhiệm của bên A\n"
            +"- Tạo mọi điều kiện thuận lợi để bên B thực hiện theo hợp đồng.\n"
            +"- Cung cấp nguồn điện, nước, wifi cho bên B sử dụng.\n\n"
            +"2. Trách nhiệm của bên B\n"
            +"- Thanh toán đầy đủ các khoản tiền theo đúng thỏa thuận.\n"
            +"- Bảo quản các trang thiết bị và cơ sở vật chất của bên A trang bị cho ban đầu (làm hỏng phải sửa, mất phải đền).\n"
            +"- Không được tự ý sửa chữa, cải tạo cơ sở vật chất khi chưa được sự đồng ý của bên A.\n"
            +"- Giữ gìn vệ sinh trong và ngoài khuôn viên của phòng trọ.\n"
            +"- Bên B phải chấp hành mọi quy định của pháp luật Nhà nước và quy định của địa phương.\n"
            +"- Nếu bên B cho khách ở qua đêm thì phải báo và được sự đồng ý của chủ nhà đồng thời phải chịu trách nhiệm về các hành vi vi phạm pháp luật của khách trong thời gian ở lại.\n\n"
            +"3. Trách nhiệm chung\n"
            +"- Hai bên phải tạo điều kiện cho nhau thực hiện hợp đồng.\n"
            +"- Trong thời gian hợp đồng còn hiệu lực nếu bên nào vi phạm các điều khoản đã thỏa thuận thì bên còn lại có quyền đơn phương chấm dứt hợp đồng; nếu sự vi phạm hợp đồng đó gây tổn thất cho bên bị vi phạm hợp đồng thì bên vi phạm hợp đồng phải bồi thường thiệt hại.\n"
            +"- Một trong hai bên muốn chấm dứt hợp đồng trước thời hạn thì phải báo trước cho bên kia ít nhất 30 ngày và hai bên phải có sự thống nhất.\n"
            +"- Bên A phải trả lại tiền đặt cọc cho bên B.\n"
            +"- Bên nào vi phạm điều khoản chung thì phải chịu trách nhiệm trước pháp luật.\n"
            +"- Hợp đồng được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ một bản."),
        new Template(HOUSE_RENTAL, "Mẫu 2 · Hợp đồng thuê nhà trọ", "Bốn điều về nội dung thuê, quyền và nghĩa vụ, chấm dứt và cam kết.",
            """
            ĐIỀU 1: NỘI DUNG HỢP ĐỒNG
            1.2 Mục đích thuê nhà
            Bên thuê nhà thuê nhà để ở.

            1.4 Thời hạn cho thuê
            Trong trường hợp gia hạn Hợp đồng thuê, hai bên sẽ cùng nhau thoả thuận về việc gia hạn.
            Trong bất cứ trường hợp nào, đề xuất về việc gia hạn sẽ được đưa ra trước 30 (ba mươi) ngày trước khi hết hạn.

            ĐIỀU 2: QUYỀN VÀ NGHĨA VỤ CÁC BÊN
            Quyền và nghĩa vụ của bên cho thuê
            - Yêu cầu bên thuê trả đủ tiền thuê đúng thời hạn và sửa chữa, bồi thường thiệt hại do lỗi của bên thuê gây ra.
            - Thực hiện quyền chấm dứt hợp đồng theo thỏa thuận và quy định áp dụng.
            - Bảo trì, cải tạo nơi thuê khi được bên thuê đồng ý và kiểm tra tình trạng nhà, trang thiết bị sau khi đã thông báo.
            - Nhận lại nơi thuê khi hợp đồng chấm dứt.
            Quyền và nghĩa vụ của bên thuê
            - Nhận nơi thuê và trang thiết bị, nếu có, theo ngày đã thỏa thuận.
            - Bảo quản nhà và trang thiết bị, thanh toán tiền thuê đúng hạn.
            - Không cho bên thứ ba thuê lại. Bồi thường hư hỏng hoặc mất mát do mình gây ra, trừ hao mòn tự nhiên.
            - Giữ vệ sinh, an ninh và trật tự trong thời gian thuê.

            ĐIỀU 3: CHẤM DỨT HỢP ĐỒNG
            - Hợp đồng chấm dứt khi hết thời hạn hoặc khi hai bên thỏa thuận chấm dứt.
            - Khi đơn phương chấm dứt, các bên thông báo trước 02 tháng và thực hiện đầy đủ các nghĩa vụ theo hợp đồng.
            - Hợp đồng chấm dứt khi nơi thuê phải sửa chữa do hư hỏng nặng hoặc do thực hiện quy hoạch xây dựng.

            ĐIỀU 4: CAM KẾT CỦA CÁC BÊN
            - Hai bên cam kết thực hiện đúng nội dung đã ký. Nội dung bổ sung có thể được ghi trong phụ lục do hai bên thống nhất.
            - Hợp đồng được lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.
            """.strip()),
        new Template("SHARED","Hợp đồng thuê phòng có người ở cùng","Bổ sung trách nhiệm đại diện bên thuê và người ở cùng.",
            "1. Trách nhiệm của bên A\n"
            +"- Tạo mọi điều kiện thuận lợi để bên B và người ở cùng thực hiện theo hợp đồng.\n"
            +"- Cung cấp nguồn điện, nước, wifi cho bên B sử dụng.\n\n"
            +"2. Trách nhiệm của bên B và người ở cùng\n"
            +"- Bên B là người đại diện chịu trách nhiệm khai báo danh sách người ở cùng và thanh toán đầy đủ các khoản tiền theo đúng thỏa thuận.\n"
            +"- Bảo quản các trang thiết bị và cơ sở vật chất của bên A trang bị cho ban đầu (làm hỏng phải sửa, mất phải đền).\n"
            +"- Không được tự ý sửa chữa, cải tạo cơ sở vật chất hoặc thêm/đổi người ở khi chưa được sự đồng ý của bên A.\n"
            +"- Giữ gìn vệ sinh trong và ngoài khuôn viên của phòng trọ; chấp hành mọi quy định của pháp luật Nhà nước và quy định của địa phương.\n"
            +"- Nếu cho khách ở qua đêm phải báo và được sự đồng ý của chủ nhà đồng thời chịu trách nhiệm về mọi hành vi của khách.\n\n"
            +"3. Trách nhiệm chung\n"
            +"- Hai bên phải tạo điều kiện cho nhau thực hiện hợp đồng.\n"
            +"- Trong thời gian hợp đồng còn hiệu lực nếu bên nào vi phạm các điều khoản đã thỏa thuận thì bên còn lại có quyền đơn phương chấm dứt hợp đồng và yêu cầu bồi thường thiệt hại nếu có.\n"
            +"- Một trong hai bên muốn chấm dứt hợp đồng trước thời hạn thì phải báo trước cho bên kia ít nhất 30 ngày và hai bên phải có sự thống nhất.\n"
            +"- Bên A phải trả lại tiền đặt cọc cho bên B khi hoàn tất bàn giao và đối soát chi phí.\n"
            +"- Hợp đồng được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ một bản."));}
    @Transactional(readOnly=true)
    public Room owned(Integer id){
        return rooms.findByRoomIdAndProperty_Owner_UserId(id,auth.getCurrentUser().getUserId())
            .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ của bạn."));
    }
    @Transactional(readOnly=true) public List<View> list(Integer roomId){var r=owned(roomId);return contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(roomId,r.getProperty().getOwner().getUserId()).stream().map(this::view).toList();}
    @Transactional public View create(Integer roomId,RentalContractRequest request){
        users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var room=owned(roomId);
        if(!roomId.equals(request.roomId()))throw new BadRequestException("Hợp đồng không khớp phòng đang chọn.");
        if(!"OCCUPIED".equals(room.getStatus())||room.getLeaseStartDate()==null||room.getLeaseEndDate()==null)throw new BadRequestException("Cập nhật phòng sang Đang thuê và nhập đầy đủ ngày thuê trước khi tạo hợp đồng.");
        validateDates(room,room.getStatus(),room.getLeaseStartDate(),room.getLeaseEndDate());
        return view(record(room,request));
    }
    // Called from the same transaction/owner lock as room status changes.
    public void validateDates(Room room,String status,LocalDate start,LocalDate end){
        if(!"OCCUPIED".equals(status))return;
        var active=contracts.findByRoomIdAndOwnerIdAndStatus(room.getRoomId(),room.getProperty().getOwner().getUserId(),"ACTIVE");
        if(active.stream().anyMatch(c->start!=null&&!start.equals(c.getStartDate())||end!=null&&!end.equals(c.getEndDate())))
            throw new AppException("Phòng "+room.getRoomNumber()+" đã có hợp đồng. Kết thúc đợt thuê hiện tại trước khi đổi khoảng ngày thuê.",HttpStatus.CONFLICT);
    }
    public void close(Room room){
        var active=contracts.lockActiveForRoom(room.getRoomId(),room.getProperty().getOwner().getUserId());
        active.forEach(c->{c.setStatus("CLOSED");c.setClosedAt(LocalDateTime.now());});contracts.saveAll(active);
    }
    public RentalContract record(Room room,RentalContractRequest request){
        if(!request.reviewed())throw new BadRequestException("Vui lòng kiểm tra và xác nhận nội dung hợp đồng.");
        var owner=room.getProperty().getOwner().getUserId();
        if(!contracts.findByRoomIdAndOwnerIdAndStatus(room.getRoomId(),owner,"ACTIVE").isEmpty())throw new AppException("Phòng "+room.getRoomNumber()+" đã có hợp đồng đang quản lý. Tải lại để xem hợp đồng đã lưu.",HttpStatus.CONFLICT);
        var c=new RentalContract();c.setRoomId(room.getRoomId());c.setOwnerId(owner);c.setStatus("ACTIVE");
        c.setPropertyName(room.getProperty().getName());c.setPropertyAddress(room.getProperty().getAddress());c.setRoomNumber(room.getRoomNumber());
        var details = (ObjectNode) json.valueToTree(request);
        if (HOUSE_RENTAL.equals(request.template())) {
            details.put("contractDate", LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString());
        }
        c.setStartDate(room.getLeaseStartDate());c.setEndDate(room.getLeaseEndDate());c.setDetailsJson(json.writeValueAsString(details));
        var saved = contracts.saveAndFlush(c);
        tenancies.attach(room, saved, request);
        return saved;
    }

    static String sheetLeaseKey(Room room, LocalDate start) {
        return room.getRoomId() + ":" + start;
    }

    boolean alreadyImported(Room room, LocalDate start) {
        return contracts.existsBySheetLeaseKey(sheetLeaseKey(room, start));
    }

    void recordSheetManagement(Room room, RoomSheetManagementData.Draft draft) {
        var property = room.getProperty();
        var owner = property.getOwner();
        var type = room.getRoomType();
        var primary = draft.primary();
        var details = json.createObjectNode();
        details.put("roomId", room.getRoomId());
        details.put("template", "SHEET_MANAGEMENT");
        details.put("reviewed", false);
        details.put("landlordName", owner.getFullName());
        details.put("landlordPhone", owner.getPhoneNumber());
        details.put("tenantName", primary.name());
        details.put("tenantPhone", primary.phone());
        details.put("tenantIdentity", primary.identity());
        details.put("tenantAddress", primary.address());
        details.put("tenantBirthDate", Objects.toString(primary.birthDate(), null));
        details.put("occupantCount", draft.companions().size() + 1);
        details.put("rent", room.getCustomPrice() == null ? type.getPrice() : room.getCustomPrice());
        details.put("deposit", type.getDeposit());
        details.put("electricityPrice", type.getElectricityPrice());
        details.put("waterPrice", type.getWaterPrice());
        details.put("internetPrice", type.getInternetPrice());
        details.put("servicePrice", type.getServicePrice());
        details.put("terms", RoomSheetManagementData.NOTICE);

        var contract = new RentalContract();
        contract.setRoomId(room.getRoomId());
        contract.setOwnerId(owner.getUserId());
        contract.setStatus("ACTIVE");
        contract.setPropertyName(property.getName());
        contract.setPropertyAddress(property.getAddress());
        contract.setRoomNumber(room.getRoomNumber());
        contract.setStartDate(draft.start());
        contract.setEndDate(draft.end());
        contract.setSheetLeaseKey(sheetLeaseKey(room, draft.start()));
        contract.setDetailsJson(json.writeValueAsString(details));
        contract.setSheetMetadataJson(json.writeValueAsString(new RoomSheetManagementData.Metadata(
                primary.email(), primary.emergencyPhone(), draft.electricity(), draft.water(), draft.meterDate())));
        tenancies.attachSheetManagement(room, contracts.saveAndFlush(contract), draft);
    }

    static RoomSheetManagementData.Metadata sheetMetadata(RentalContract contract, ObjectMapper json) {
        return contract == null || contract.getSheetMetadataJson() == null ? null
                : json.readValue(contract.getSheetMetadataJson(), RoomSheetManagementData.Metadata.class);
    }
    @Transactional
    public SigningLink createSigningLink(Long contractId) {
        var contract = ownedContractForUpdate(contractId);
        requireActive(contract);
        if (contract.getTenantSignatureJson() != null) {
            throw new AppException("Người thuê đã ký hợp đồng.", HttpStatus.CONFLICT);
        }
        tenantPhone(json.readValue(contract.getDetailsJson(), RentalContractRequest.class));

        var randomBytes = new byte[32];
        SIGNING_RANDOM.nextBytes(randomBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        Instant expiresAt = Instant.now().plus(Duration.ofDays(7));
        contract.setSigningTokenHash(hash(token));
        contract.setSigningLinkExpiresAt(expiresAt);
        return new SigningLink(token, expiresAt);
    }

    @Transactional
    public View signAsOwner(Long id, RentalContractSignatureRequest request) {
        var contract = ownedContractForUpdate(id);
        if (contract.getOwnerSignatureJson() == null) {
            var details = json.readValue(contract.getDetailsJson(), RentalContractRequest.class);
            contract.setOwnerSignatureJson(sign(contract, contract.getOwnerId(), details.landlordName(), request));
        }
        return view(contract);
    }

    @Transactional(readOnly = true)
    public View openAsTenant(String token) {
        var contract = contracts.findBySigningTokenHash(hash(token)).orElseThrow(this::unavailableSigningLink);
        var details = tenantDetails(contract);
        requireTenant(contract, details);
        return view(contract, details);
    }

    @Transactional
    public View signAsTenant(String token, RentalContractSignatureRequest request) {
        var contract = contracts.findForUpdateBySigningTokenHash(hash(token)).orElseThrow(this::unavailableSigningLink);
        var details = tenantDetails(contract);
        Integer signerId = requireTenant(contract, details);
        if (contract.getTenantSignatureJson() == null) {
            contract.setTenantSignatureJson(sign(contract, signerId, details.tenantName(), request));
        }
        return view(contract, details);
    }

    private RentalContract ownedContractForUpdate(Long id) {
        return contracts.findByIdAndOwnerId(id, auth.getCurrentUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hợp đồng của bạn."));
    }

    private Integer requireTenant(RentalContract contract, RentalContractRequest details) {
        User user = auth.getCurrentUser();
        if (Objects.equals(user.getUserId(), contract.getOwnerId())) throw unavailableSigningLink();
        SignatureAudit existing = signatureAudit(contract.getTenantSignatureJson());
        if (existing != null) {
            if (!Objects.equals(existing.signerUserId(), user.getUserId())) throw unavailableSigningLink();
            return user.getUserId();
        }
        if (!"ACTIVE".equals(contract.getStatus()) || contract.getSigningLinkExpiresAt() == null
                || !contract.getSigningLinkExpiresAt().isAfter(Instant.now())) throw unavailableSigningLink();
        if (user.getPhoneVerifiedAt() == null) {
            throw new AppException("Hãy xác minh số điện thoại đã ghi trên hợp đồng để tiếp tục.", HttpStatus.FORBIDDEN);
        }
        String phone = user.getPhoneNumber();
        if (phone == null || !tenantPhone(details).equals(phone.replaceAll("[() .-]", "").replaceFirst("^\\+84", "0"))) {
            throw unavailableSigningLink();
        }
        return user.getUserId();
    }

    private String tenantPhone(RentalContractRequest details) {
        String phone = PhoneVerificationService.normalize(details.tenantPhone().replaceAll("[()]", ""));
        if (phone.isEmpty()) throw new BadRequestException("Hợp đồng cần có số điện thoại Việt Nam của người thuê để gửi liên kết ký.");
        return phone;
    }

    private ResourceNotFoundException unavailableSigningLink() {
        return new ResourceNotFoundException("Liên kết ký không khả dụng cho tài khoản này. Hãy kiểm tra tài khoản hoặc xin chủ trọ liên kết mới.");
    }

    private void requireActive(RentalContract contract) {
        if (contract.getSheetLeaseKey() != null) {
            throw new AppException("Hợp đồng tạm từ Google Sheets chỉ dùng để quản lý.", HttpStatus.CONFLICT);
        }
        if (!"ACTIVE".equals(contract.getStatus())) {
            throw new AppException("Hợp đồng đã kết thúc và không thể ký thêm.", HttpStatus.CONFLICT);
        }
    }

    private String sign(RentalContract contract, Integer signerId, String name, RentalContractSignatureRequest request) {
        requireActive(contract);
        String documentHash = documentHash(contract);
        if (!documentHash.equals(request.documentHash())) {
            throw new AppException("Phiên bản hợp đồng đã thay đổi. Vui lòng mở lại hợp đồng trước khi ký.", HttpStatus.CONFLICT);
        }
        var strokes = request.strokes() == null ? List.<List<RentalContractSignatureRequest.SignaturePoint>>of() : request.strokes();
        if ("DRAWN".equals(request.method())) {
            boolean hasInk = strokes.stream().anyMatch(stroke -> stroke.stream().anyMatch(point -> !point.equals(stroke.get(0))));
            if (!hasInk) throw new BadRequestException("Vui lòng vẽ chữ ký trong khung.");
        } else if (!strokes.isEmpty()) {
            throw new BadRequestException("Chữ ký họ tên không nhận nét vẽ.");
        }
        var signature = new SignatureView(name.trim(), Instant.now(), request.method(), strokes);
        return json.writeValueAsString(new SignatureAudit(signerId, documentHash, signature));
    }

    private String documentHash(RentalContract contract) {
        return hash(json.writeValueAsString(Arrays.asList(contract.getId(), contract.getRoomNumber(), contract.getPropertyName(),
                contract.getPropertyAddress(), contract.getStartDate(), contract.getEndDate(), contract.getCreatedAt(),
                contract.getDetailsJson())));
    }

    private static String hash(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private SignatureAudit signatureAudit(String value) {
        return value == null ? null : json.readValue(value, SignatureAudit.class);
    }

    private SignatureView signatureView(String value) {
        var audit = signatureAudit(value);
        return audit == null ? null : audit.signature();
    }

    private RentalContractRequest tenantDetails(RentalContract contract) {
        if (contract.getSheetLeaseKey() != null) throw unavailableSigningLink();
        ObjectNode details = (ObjectNode) json.readTree(contract.getDetailsJson());
        details.remove("fullScannedTranscript");
        details.remove("sourceName");
        return json.treeToValue(details, RentalContractRequest.class);
    }

    private View view(RentalContract contract) {
        if (contract.getSheetLeaseKey() == null) {
            return view(contract, json.readValue(contract.getDetailsJson(), RentalContractRequest.class));
        }
        var template = templates().stream().filter(candidate -> HOUSE_RENTAL.equals(candidate.id())).findFirst().orElseThrow();
        var details = (ObjectNode) json.readTree(contract.getDetailsJson());
        details.put("template", template.id());
        details.put("terms", template.terms());
        return view(contract, json.treeToValue(details, RentalContractRequest.class));
    }

    private View view(RentalContract contract, RentalContractRequest details) {
        return new View(contract.getId(), contract.getStatus(), contract.getPropertyName(), contract.getPropertyAddress(),
                contract.getRoomNumber(), contract.getStartDate(), contract.getEndDate(), contract.getCreatedAt(),
                contract.getClosedAt(), details, documentHash(contract), signatureView(contract.getOwnerSignatureJson()),
                signatureView(contract.getTenantSignatureJson()), contract.getSheetLeaseKey() != null, sheetMetadata(contract, json));
    }
}
