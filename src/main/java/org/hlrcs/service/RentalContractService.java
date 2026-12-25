/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thuê phòng · hợp đồng · dịch vụ.
 * Phụ thuộc nội bộ gồm «ExternalContractRequest.java», «RentalContractRequest.java», «RentalContractSignatureRequest.java», «HostRoomsResponse.java», «Service.java», «ContractSource.java», «RegistrationStatus.java».
 * Được tham chiếu từ «RentalContractController.java», «RentalContractSigningController.java», «DocumentProcessingOrchestrator.java», «HostRoomsService.java», «RentalContractScanService.java», «RoomSheetSyncService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractService», «contractChanged», «Template», «ElectricityHandoverHint», «DocumentSummary», «DocumentFile», «ExternalUploadResult».
 * RentalContractService.java · F01834 · docs/modules/M03.md. Bảng liên quan gồm rooms, room_tenancies, room_utility_readings, rental_contracts. Điểm kích hoạt ngoài HTTP gồm RentalContractService.activateScheduledContracts.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.hlrcs.dto.request.ExternalContractRequest;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RentalContractSignatureRequest;
import org.hlrcs.dto.response.HostRoomsResponse;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.ContractSource;
import org.hlrcs.entity.enums.RegistrationStatus;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import static org.hlrcs.service.ContractSigningOtp.Party.OWNER;
import static org.hlrcs.service.ContractSigningOtp.Party.TENANT;

/* Cung cấp «RentalContractService» trong phạm vi thuê phòng · hợp đồng · dịch vụ. */
@Service
@RequiredArgsConstructor
@Slf4j
public class RentalContractService {
    @org.springframework.beans.factory.annotation.Autowired private RoomRealtime realtimeRooms;
    @org.springframework.beans.factory.annotation.Autowired private RoomDepositReservations reservations;
    @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
    @org.springframework.beans.factory.annotation.Autowired
    @org.springframework.context.annotation.Lazy
    private PropertyGroupLifecycleService propertyGroupLifecycle;
    /*
     * Thao tác chính đi qua «realtime.record», «contract.getId», «java.util.List.of», «contract.getOwnerId», «propertyGroupLifecycle.syncContract».
     * Đầu vào gồm «contract» (RentalContract).
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.activateScheduledContract», «RentalContractService.record».
     */
    private void contractChanged(RentalContract contract) {
        realtime.record("contract.updated",contract.getId(),java.util.List.of("user:"+contract.getOwnerId()));
        try {
            propertyGroupLifecycle.syncContract(contract);
        } catch (Exception ex) {
            log.warn("Property group lifecycle sync deferred for contract {}: {}", contract.getId(), ex.getMessage());
        }
    }
    private static final List<String> OPEN_STATUSES = List.of("ACTIVE", "SCHEDULED");

    private final RentalContractRepository contracts;
    private final RentalContractDocumentRepository documents;
    private final RoomRepository rooms;
    private final UserRepository users;
    private final AuthService auth;
    private final ObjectMapper json;
    private final RoomTenancyService tenancies;
    private final RoomTenancyRepository tenancyRepo;
    private final RoomUtilityReadingRepository utilityReadings;
    private final PropertyUtilityConfigService utilityConfig;
    private final LandlordIdentityReader landlordIdentities;
    private final RoomMapping roomMapping;
    private final ContractSigningOtp signingOtp;
    private final ContractSigningEmail signingEmail;
    private final PlatformTransactionManager transactions;
    private static final SecureRandom SIGNING_RANDOM = new SecureRandom();
    private static final String HOUSE_RENTAL = "HOUSE_RENTAL";

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Template». */
    public record Template(String id, String name, String description, String terms) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý điện. */
    public record ElectricityHandoverHint(
            BigDecimal suggestedReading,
            String sourceLabel,
            LocalDate recordedOn,
            String previousTenantName,
            BigDecimal suggestedWaterReading,
            String waterSourceLabel,
            LocalDate waterRecordedOn,
            String propertyWaterMethod
    ) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài liệu. */
    public record DocumentSummary(Long id, int pageOrder, String fileName, String contentType, long fileSize, LocalDateTime uploadedAt, boolean compiledPdf) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tài liệu. */
    public record DocumentFile(String fileName, String contentType, byte[] content) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ExternalUploadResult». */
    public record ExternalUploadResult(HostRoomsResponse.RoomSummary room, View contract, boolean scheduled) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «View». */
    public record View(Long id, String status, String propertyName, String propertyAddress, String roomNumber,
                       LocalDate startDate, LocalDate endDate, LocalDateTime createdAt, LocalDateTime closedAt,
                       RentalContractRequest details, BigDecimal initialElectricityReading, BigDecimal initialWaterReading, String documentHash,
                       SignatureView ownerSignature, SignatureView tenantSignature,
                       ContractSource sourceType, Boolean externalSignedConfirmed, String contractNumber,
                       LocalDateTime uploadedAt, String ocrRawTranscript, List<DocumentSummary> documents,
                       SigningLink signingInvitation, ContractSigningOtp.LinkMode signingLinkMode,
                       boolean managementOnly, RoomSheetManagementData.Metadata sheetMetadata) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SignatureView». */
    public record SignatureView(String name, Instant signedAt, String method,
                                List<List<RentalContractSignatureRequest.SignaturePoint>> strokes) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SignatureAudit». */
    private record SignatureAudit(Integer signerUserId, String documentHash, SignatureView signature,
                                  String verifiedPhone, String smsReference) { }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SigningLink». */
    public record SigningLink(String maskedEmail, Instant expiresAt, Instant resendAt, String shareUrl, String deliveryError) {
        /*
         * Khởi tạo «SigningLink» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «maskedEmail» (String), «expiresAt» (Instant), «resendAt» (Instant).
         * Thao tác chính đi qua «this».
         */
        SigningLink(String maskedEmail, Instant expiresAt, Instant resendAt) {
            this(maskedEmail, expiresAt, resendAt, null, null);
        }
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý lời mời. */
    private record PendingInvitation(String email, String url, String tokenHash, Instant issuedAt, Instant expiresAt,
                                     boolean local) { }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «LocalSigningLink». */
    public record LocalSigningLink(String token, Instant expiresAt) { }
    public static final String LOCAL_SIGNING_TOKEN_PREFIX = "local.";

    /*
     * Xử lý «templates» trong phạm vi thuê phòng · hợp đồng · dịch vụ.
     * Trả về «List<Template>».
     * Điểm gọi trong mã gồm «RentalContractService.view».
     */
    public static List<Template> templates() {
        return List.of(
                new Template("BASIC", "Mẫu 1 · Hợp đồng thuê phòng trọ", "Trách nhiệm bên A, bên B và các thỏa thuận chung.",
                        "1. Trách nhiệm của bên A\n"
                                + "- Tạo mọi điều kiện thuận lợi để bên B thực hiện theo hợp đồng.\n"
                                + "- Cung cấp nguồn điện, nước, wifi cho bên B sử dụng.\n\n"
                                + "2. Trách nhiệm của bên B\n"
                                + "- Thanh toán đầy đủ các khoản tiền theo đúng thỏa thuận.\n"
                                + "- Bảo quản các trang thiết bị và cơ sở vật chất của bên A trang bị cho ban đầu (làm hỏng phải sửa, mất phải đền).\n"
                                + "- Không được tự ý sửa chữa, cải tạo cơ sở vật chất khi chưa được sự đồng ý của bên A.\n"
                                + "- Giữ gìn vệ sinh trong và ngoài khuôn viên của phòng trọ.\n"
                                + "- Bên B phải chấp hành mọi quy định của pháp luật Nhà nước và quy định của địa phương.\n"
                                + "- Nếu bên B cho khách ở qua đêm thì phải báo và được sự đồng ý của chủ nhà đồng thời phải chịu trách nhiệm về các hành vi vi phạm pháp luật của khách trong thời gian ở lại.\n\n"
                                + "3. Trách nhiệm chung\n"
                                + "- Hai bên phải tạo điều kiện cho nhau thực hiện hợp đồng.\n"
                                + "- Trong thời gian hợp đồng còn hiệu lực nếu bên nào vi phạm các điều khoản đã thỏa thuận thì bên còn lại có quyền đơn phương chấm dứt hợp đồng; nếu sự vi phạm hợp đồng đó gây tổn thất cho bên bị vi phạm hợp đồng thì bên vi phạm hợp đồng phải bồi thường thiệt hại.\n"
                                + "- Một trong hai bên muốn chấm dứt hợp đồng trước thời hạn thì phải báo trước cho bên kia ít nhất 30 ngày và hai bên phải có sự thống nhất.\n"
                                + "- Bên A phải trả lại tiền đặt cọc cho bên B.\n"
                                + "- Bên nào vi phạm điều khoản chung thì phải chịu trách nhiệm trước pháp luật.\n"
                                + "- Hợp đồng được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ một bản."),
                new Template("HOUSE_RENTAL", "Mẫu 2 · Hợp đồng thuê nhà trọ", "Bốn điều về nội dung thuê, quyền và nghĩa vụ, chấm dứt và cam kết.",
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
                new Template("SHARED", "Hợp đồng thuê phòng có người ở cùng", "Bổ sung trách nhiệm đại diện bên thuê và người ở cùng.",
                        "1. Trách nhiệm của bên A\n"
                                + "- Tạo mọi điều kiện thuận lợi để bên B và người ở cùng thực hiện theo hợp đồng.\n"
                                + "- Cung cấp nguồn điện, nước, wifi cho bên B sử dụng.\n\n"
                                + "2. Trách nhiệm của bên B và người ở cùng\n"
                                + "- Bên B là người đại diện chịu trách nhiệm khai báo danh sách người ở cùng và thanh toán đầy đủ các khoản tiền theo đúng thỏa thuận.\n"
                                + "- Bảo quản các trang thiết bị và cơ sở vật chất của bên A trang bị cho ban đầu (làm hỏng phải sửa, mất phải đền).\n"
                                + "- Không được tự ý sửa chữa, cải tạo cơ sở vật chất hoặc thêm/đổi người ở khi chưa được sự đồng ý của bên A.\n"
                                + "- Giữ gìn vệ sinh trong và ngoài khuôn viên của phòng trọ; chấp hành mọi quy định của pháp luật Nhà nước và quy định của địa phương.\n"
                                + "- Nếu cho khách ở qua đêm phải báo và được sự đồng ý của chủ nhà đồng thời phải chịu trách nhiệm về mọi hành vi của khách.\n\n"
                                + "3. Trách nhiệm chung\n"
                                + "- Hai bên phải tạo điều kiện cho nhau thực hiện hợp đồng.\n"
                                + "- Trong thời gian hợp đồng còn hiệu lực nếu bên nào vi phạm các điều khoản đã thỏa thuận thì bên còn lại có quyền đơn phương chấm dứt hợp đồng và yêu cầu bồi thường thiệt hại nếu có.\n"
                                + "- Một trong hai bên muốn chấm dứt hợp đồng trước thời hạn thì phải báo trước cho bên kia ít nhất 30 ngày và hai bên phải có sự thống nhất.\n"
                                + "- Bên A phải trả lại tiền đặt cọc cho bên B khi hoàn tất bàn giao và đối soát chi phí.\n"
                                + "- Hợp đồng được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ một bản.")
        );
    }

    /*
     * Thao tác chính đi qua «rooms.findByRoomIdAndProperty_Owner_UserId», «auth.getCurrentUser».
     * Đầu vào gồm «id» · định danh (Integer).
     * Trả về «Room».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadDocument», «DocumentProcessingOrchestrator.scanIdentityCards», «DocumentProcessingOrchestrator.extractContract».
     * H08623 · rooms.
     */
    @Transactional(readOnly = true)
    public Room owned(Integer id) {
        return ownedBy(id, auth.getCurrentUser().getUserId());
    }

    private Room ownedBy(Integer id, Integer ownerId) {
        return rooms.findByRoomIdAndProperty_Owner_UserId(id, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ của bạn."));
    }

    public LandlordIdentityReader.Details landlordIdentity(Integer roomId) {
        return landlordIdentity(roomId, null);
    }

    LandlordIdentityReader.Details landlordIdentity(Integer roomId,
            java.util.function.Function<List<TenantIdentityVlm.StoredImage>, LandlordIdentityReader.Details> scanner) {
        var ownerId = auth.getCurrentUser().getUserId();
        ownedBy(roomId, ownerId);
        return landlordIdentities.readApprovedIdentity(ownerId, scanner);
    }

    /*
     * Thao tác chính đi qua «owned», «room.getProperty», «utilityConfig.resolveForMonth», «YearMonth.from», «RoomTenancyService.today».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer).
     * Trả về «ElectricityHandoverHint» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(t.getClosedDate() == null) → bỏ qua lượt này», «(elecVal == null && waterVal == null && propertyWaterMethod == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RentalContractController.electricityHandoverHint».
     * H08626 · room_tenancies, room_utility_readings.
     */
    @Transactional(readOnly = true)
    public ElectricityHandoverHint electricityHandoverHint(Integer roomId) {
        Room room = owned(roomId);
        Integer ownerId = room.getProperty().getOwner().getUserId();
        Integer propertyId = room.getProperty().getPropertyId();

        String propertyWaterMethod = utilityConfig
                .resolveForMonth(propertyId, ownerId, YearMonth.from(RoomTenancyService.today()))
                .map(PropertyUtilityConfig::getWaterCalculationMethod)
                .map(Enum::name)
                .orElse(null);

        BigDecimal elecVal = null;
        String elecLabel = null;
        LocalDate elecDate = null;
        BigDecimal waterVal = null;
        String waterLabel = null;
        LocalDate waterDate = null;
        String prevTenant = null;

        List<RoomTenancy> savedTenancies = tenancyRepo.findByRoomIdAndOwnerIdOrderByIdDesc(roomId, ownerId);
        List<RoomUtilityReading> roomReadings = utilityReadings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc(ownerId, roomId);
        for (RoomTenancy t : savedTenancies) {
            if (t.getClosedDate() == null) continue;
            prevTenant = t.getOccupants().stream()
                    .filter(RoomOccupant::isPrimaryTenant)
                    .map(RoomOccupant::getName)
                    .findFirst().orElse(null);

            if (t.getFinalElectricityReading() != null) {
                elecVal = t.getFinalElectricityReading();
                elecLabel = "Chỉ số điện chốt trả phòng đợt thuê trước";
                elecDate = t.getClosedDate();
            } else {
                RoomUtilityReading latestElec = roomReadings.stream()
                        .filter(r -> t.getId().equals(r.getTenancyId()) && r.effectiveElectricityStatus() == RoomUtilityReading.ReadingStatus.FINALIZED)
                        .findFirst().orElse(null);
                if (latestElec != null && latestElec.getElectricityEnd() != null) {
                    elecVal = latestElec.getElectricityEnd();
                    elecLabel = "Chỉ số điện đã chốt kỳ gần nhất của khách trước";
                    elecDate = latestElec.effectiveElectricityReadOn();
                }
            }

            if (t.getFinalWaterReading() != null) {
                waterVal = t.getFinalWaterReading();
                waterLabel = "Chỉ số nước chốt trả phòng đợt thuê trước";
                waterDate = t.getClosedDate();
            } else {
                RoomUtilityReading latestWater = roomReadings.stream()
                        .filter(r -> t.getId().equals(r.getTenancyId())
                                && r.effectiveWaterStatus() == RoomUtilityReading.ReadingStatus.FINALIZED
                                && r.getWaterMode() == RoomUtilityReading.WaterMode.METER
                                && r.getWaterEnd() != null)
                        .findFirst().orElse(null);
                if (latestWater != null) {
                    waterVal = latestWater.getWaterEnd();
                    waterLabel = "Chỉ số nước đã chốt kỳ gần nhất của khách trước";
                    waterDate = latestWater.effectiveWaterReadOn();
                }
            }
            break;
        }
        if (elecVal == null && waterVal == null && propertyWaterMethod == null) {
            return null;
        }
        return new ElectricityHandoverHint(elecVal, elecLabel, elecDate, prevTenant, waterVal, waterLabel, waterDate, propertyWaterMethod);
    }

    /*
     * Thao tác chính đi qua «owned», «contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc», «r.getProperty», «rows.isEmpty», «rows.stream».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer).
     * Trả về «List<View>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(rows.isEmpty()) → trả về sớm».
     * Điểm gọi trong mã gồm «RentalContractController.list».
     * H08627 · rental_contracts.
     */
    @Transactional(readOnly = true)
    public List<View> list(Integer roomId) {
        var r = owned(roomId);
        var rows = contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc(roomId, r.getProperty().getOwner().getUserId());
        if (rows.isEmpty()) return List.of();
        var ids = rows.stream().map(RentalContract::getId).toList();
        var docsByContract = documents.findByContractIdInOrderByContractIdAscPageOrderAscIdAsc(ids).stream()
                .collect(Collectors.groupingBy(RentalContractDocument::getContractId));
        return rows.stream().map(c -> view(c, docsByContract.getOrDefault(c.getId(), List.of()))).toList();
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «owned», «roomId.equals», «request.roomId».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «request» · yêu cầu (RentalContractRequest).
     * Trả về «View».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!roomId.equals(request.roomId())) → dừng bằng ngoại lệ», «(!….equals(room.getStatus()) || start == null || end == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractController.create».
     * H08628 · users.
     */
    @Transactional
    public View create(Integer roomId, RentalContractRequest request) {
        users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var room = owned(roomId);
        if (!roomId.equals(request.roomId())) {
            throw new BadRequestException("Hợp đồng không khớp phòng đang chọn.");
        }
        LocalDate start = request.startDate() != null ? request.startDate() : room.getLeaseStartDate();
        LocalDate end = request.endDate() != null ? request.endDate() : room.getLeaseEndDate();
        if (!"OCCUPIED".equals(room.getStatus()) || start == null || end == null) {
            throw new BadRequestException("Cập nhật phòng sang Đang thuê và nhập đầy đủ ngày thuê trước khi tạo hợp đồng.");
        }
        validateDates(room, room.getStatus(), start, end);
        var saved = record(room, request, start, end);
        return view(saved, List.of());
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «owned», «rooms.findForStatusUpdate», «currentUser.getUserId».
     * Đầu vào gồm «roomId» · phòng cần xử lý (Integer), «request» · yêu cầu (ExternalContractRequest), «files» · các tệp (List<MultipartFile>).
     * Trả về «ExternalUploadResult».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «ResourceNotFoundException», «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(lockedRooms.isEmpty()) → dừng bằng ngoại lệ», «(!roomId.equals(request.roomId())) → dừng bằng ngoại lệ», «(!request.confirmedExternalSigned()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractController.createExternal».
     * H08629 · users, rooms, rental_contracts.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class)
    public ExternalUploadResult createExternal(Integer roomId, ExternalContractRequest request, List<MultipartFile> files) {
        var currentUser = users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        var room = owned(roomId);
        var lockedRooms = rooms.findForStatusUpdate(Set.of(roomId), currentUser.getUserId(), room.getProperty().getPropertyId());
        if (lockedRooms.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ của bạn.");
        }
        room = lockedRooms.get(0);
        requireActiveProperty(room.getProperty());

        if (!roomId.equals(request.roomId())) {
            throw new BadRequestException("Hợp đồng không khớp phòng đang cập nhật.");
        }
        if (!request.confirmedExternalSigned()) {
            throw new BadRequestException("Vui lòng xác nhận đây là hợp đồng thuê phòng đã được các bên ký kết và thông tin cung cấp là chính xác.");
        }
        validateLeaseRange(request.startDate(), request.endDate());
        requireInitialElectricityIfMetered(room, request.startDate(), request.initialElectricityReading());
        requireInitialWaterIfMetered(room, request.startDate(), request.waterUnit(), request.initialWaterReading());
        List<RentalContractScanService.ValidatedFile> validatedFiles = RentalContractScanService.validateFilesForArchive(files);

        Integer ownerId = room.getProperty().getOwner().getUserId();
        if (!contracts.findByRoomIdAndOwnerIdAndStatusIn(roomId, ownerId, OPEN_STATUSES).isEmpty()) {
            throw new AppException("Phòng " + room.getRoomNumber() + " đã có hợp đồng hiệu lực hoặc đang đặt lịch. Hãy kết thúc hợp đồng hiện tại trước.", HttpStatus.CONFLICT);
        }
        tenancies.checkNoOverlappingPeriod(room, request.startDate(), request.endDate());

        LocalDate today = RoomTenancyService.today();
        boolean legacyOccupied = "OCCUPIED".equals(room.getStatus());
        boolean scheduled = request.startDate().isAfter(today) && !legacyOccupied;

        String joinedNames = validatedFiles.stream()
                .map(RentalContractScanService.ValidatedFile::name)
                .collect(Collectors.joining(", "));
        if (joinedNames.length() > 255) joinedNames = joinedNames.substring(0, 255);

        String termsText = (request.terms() != null && !request.terms().isBlank())
                ? request.terms().trim()
                : "Hợp đồng thuê phòng đã được các bên ký kết bên ngoài hệ thống NestHub và lưu trữ bản gốc kèm theo.";

        RentalContractRequest snapshot = new RentalContractRequest(
                roomId,
                "OWNER_SCAN",
                request.landlordName().trim(),
                request.landlordPhone().trim(),
                request.tenantName().trim(),
                request.tenantPhone().trim(),
                trimOrNull(request.tenantIdentity()),
                trimOrNull(request.tenantAddress()),
                request.rent(),
                request.deposit(),
                request.paymentDay(),
                termsText,
                joinedNames,
                true,
                trimOrNull(request.contractDate()),
                trimOrNull(request.landlordBirthDate()),
                trimOrNull(request.landlordAddress()),
                trimOrNull(request.landlordIdentity()),
                trimOrNull(request.landlordIdentityDate()),
                trimOrNull(request.landlordIdentityPlace()),
                trimOrNull(request.tenantBirthDate()),
                trimOrNull(request.tenantIdentityDate()),
                trimOrNull(request.tenantIdentityPlace()),
                trimOrNull(request.paymentMethod()),
                request.electricityPrice(),
                request.initialElectricityReading(),
                request.waterPrice(),
                trimOrNull(request.waterUnit()),
                request.initialWaterReading(),
                request.internetPrice(),
                request.servicePrice(),
                null, // raw OCR is stored in dedicated ocrRawTranscript column so structured data and raw OCR remain separated
                null,
                null,
                null,
                null,
                null,
                trimOrNull(request.paymentCycle()),
                false,
                request.startDate(),
                request.endDate(),
                trimOrNull(request.contractNumber()),
                List.of(),
                List.of(),
                request.tenantEmail()
        );

        var contract = new RentalContract();
        contract.setRoomId(roomId);
        contract.setOwnerId(ownerId);
        contract.setStatus(scheduled ? "SCHEDULED" : "ACTIVE");
        contract.setSourceType(ContractSource.EXTERNAL_UPLOADED);
        contract.setExternalSignedConfirmed(true);
        contract.setContractNumber(trimOrNull(request.contractNumber()));
        contract.setUploadedByUserId(currentUser.getUserId());
        contract.setUploadedAt(LocalDateTime.now());
        contract.setOcrRawTranscript(request.ocrRawTranscript() == null || request.ocrRawTranscript().isBlank() ? null : request.ocrRawTranscript());
        contract.setPropertyName(room.getProperty().getName());
        contract.setPropertyAddress(room.getProperty().getAddress());
        contract.setRoomNumber(room.getRoomNumber());
        contract.setStartDate(request.startDate());
        contract.setEndDate(request.endDate());
        contract.setInitialElectricityReading(request.initialElectricityReading());
        contract.setInitialWaterReading(request.initialWaterReading());
        contract.setDetailsJson(json.writeValueAsString(snapshot));
        // Explicitly never attach NestHub electronic signatures to externally uploaded contracts.
        contract.setOwnerSignatureJson(null);
        contract.setTenantSignatureJson(null);

        var saved = contracts.saveAndFlush(contract);
        contractChanged(saved);

        List<RentalContractDocument> savedDocs = new ArrayList<>(validatedFiles.size() + 1);
        // Compile all uploaded pages (images and/or PDFs) into a single clean archive PDF (pageOrder = 0)
        ContractPdfCompiler.CompiledPdf compiledPdf = ContractPdfCompiler.compile(room.getRoomNumber(), validatedFiles);
        var compiledDoc = new RentalContractDocument();
        compiledDoc.setContractId(saved.getId());
        compiledDoc.setOwnerId(ownerId);
        compiledDoc.setRoomId(roomId);
        compiledDoc.setPageOrder(0);
        compiledDoc.setFileName(compiledPdf.fileName());
        compiledDoc.setContentType("application/pdf");
        compiledDoc.setFileSize(compiledPdf.bytes().length);
        compiledDoc.setSha256Hash(hashBytes(compiledPdf.bytes()));
        compiledDoc.setUploadedByUserId(currentUser.getUserId());
        compiledDoc.setFileContent(compiledPdf.bytes());
        savedDocs.add(compiledDoc);

        // Preserve every original uploaded file cleanly (pageOrder = 1..N)
        for (int i = 0; i < validatedFiles.size(); i++) {
            var vf = validatedFiles.get(i);
            var doc = new RentalContractDocument();
            doc.setContractId(saved.getId());
            doc.setOwnerId(ownerId);
            doc.setRoomId(roomId);
            doc.setPageOrder(i + 1);
            doc.setFileName(vf.name());
            doc.setContentType(vf.mime());
            doc.setFileSize(vf.bytes().length);
            doc.setSha256Hash(hashBytes(vf.bytes()));
            doc.setUploadedByUserId(currentUser.getUserId());
            doc.setFileContent(vf.bytes());
            savedDocs.add(doc);
        }
        savedDocs = documents.saveAllAndFlush(savedDocs);

        tenancies.attach(room, saved, snapshot);

        if (!scheduled) {
            occupyRoom(room, saved);
            rooms.saveAndFlush(room);
        }

        return new ExternalUploadResult(roomMapping.summary(room), view(saved, savedDocs), scheduled);
    }

    /*
     * Lấy tối đa 100 ứng viên đến hạn. Mỗi hợp đồng dùng transaction riêng, một lỗi được ghi log và không chặn các phòng khác.
     * Thao tác chính đi qua «RoomTenancyService.today», «transaction.setIsolationLevel», «contracts.findDueActivations», «PageRequest.of», «transaction.executeWithoutResult».
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm gọi trong mã gồm «MandatoryContractWorkflowTests.activatesAContractOnItsStartDateAndPreservesItsExistingTenancy».
     * H08630 · rental_contracts.
     */
    @Scheduled(fixedDelayString = "${app.contracts.activation-interval:PT30S}",
            initialDelayString = "${app.contracts.activation-interval:PT30S}")
    public void activateScheduledContracts() {
        var today = RoomTenancyService.today();
        var transaction = new TransactionTemplate(transactions);
        transaction.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
        /* Mỗi lượt chọn tối đa 100 hợp đồng đến hạn. Giao dịch bao từng ứng viên để một lỗi không ngăn việc xét các phòng khác. */
        for (var candidate : contracts.findDueActivations(today, PageRequest.of(0, 100))) {
            try {
                transaction.executeWithoutResult(status -> activateScheduledContract(candidate, today));
            } catch (RuntimeException error) {
                log.warn("Scheduled activation failed for rental contract {}", candidate.getContractId(), error);
            }
        }
    }

    /*
     * Kiểm tra lại chủ, phòng, khoảng hiệu lực và đợt thuê chưa đóng sau khi khóa. Chỉ chuyển SCHEDULED sang ACTIVE và đồng bộ ngày khi các bản ghi vẫn khớp.
     * Đầu vào gồm «candidate» (RentalContractRepository.ScheduledActivation), «today» (LocalDate).
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «candidate.getOwnerId», «rooms.findForStatusUpdate», «candidate.getRoomId», «candidate.getPropertyId».
     * Điểm dừng trong thân hàm gồm «(users.findForRegistrationUpdate(candidate.getOwnerId()).isEmpty()) → trả về sớm», «(room == null || !Set.of(…, …).contains(room.getStatus())) → trả về sớm», «(tenancy == null || tenancy.getClosedDate() != null || !contract.getId().equals(tenancy.getContractId())) → trả về sớm».
     * Điểm gọi trong mã gồm «RentalContractService.activateScheduledContracts».
     * H08631 · users, rooms, rental_contracts.
     */
    private void activateScheduledContract(RentalContractRepository.ScheduledActivation candidate, LocalDate today) {
        // Use the same owner → room → contract lock order as room status changes.
        if (users.findForRegistrationUpdate(candidate.getOwnerId()).isEmpty()) return;
        var room = rooms.findForStatusUpdate(Set.of(candidate.getRoomId()), candidate.getOwnerId(), candidate.getPropertyId())
                .stream().findFirst().orElse(null);
        /* Danh sách ứng viên có thể đã cũ. Bỏ qua phòng bị đổi chủ hoặc không còn thuộc nhóm có thể nhận khách. */
        if (room == null || !Set.of("VACANT","DEPOSITED").contains(room.getStatus())) return;
        requireActiveProperty(room.getProperty());

        var contract = contracts.findByIdAndOwnerId(candidate.getContractId(), candidate.getOwnerId()).orElse(null);
        /* Kiểm tra lại đúng phòng và ngày hiệu lực sau khi khóa. Hai ngày biên đều được tính vì chỉ loại ngày bắt đầu sau hôm nay hoặc ngày kết thúc trước hôm nay. */
        if (contract == null || !"SCHEDULED".equals(contract.getStatus())
                || !room.getRoomId().equals(contract.getRoomId())
                || contract.getStartDate().isAfter(today) || contract.getEndDate().isBefore(today)) return;

        var tenancy = tenancyRepo.findByActiveRoomIdAndOwnerId(room.getRoomId(), candidate.getOwnerId()).orElse(null);
        /* Một phòng có thể trải qua nhiều đợt thuê. Chỉ kích hoạt nếu đợt đang mở trỏ đúng hợp đồng vừa đọc. */
        if (tenancy == null || tenancy.getClosedDate() != null || !contract.getId().equals(tenancy.getContractId())) return;

        occupyRoom(room, contract);
        tenancies.syncDates(room);
        contract.setStatus("ACTIVE");
        contractChanged(contract);
    }

    /*
     * Bỏ xác nhận phòng trống cũ khi đổi trạng thái, chép ngày thuê từ hợp đồng, hoàn tất giữ chỗ nếu có và phát thay đổi phòng.
     * Đầu vào gồm «room» (Room), «contract» (RentalContract).
     * Thao tác chính đi qua «room.getStatus», «room.getRoomType», «room.setStatus», «room.setLeaseStartDate», «contract.getStartDate».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.activateScheduledContract».
     */
    private void occupyRoom(Room room, RentalContract contract) {
        if (!"OCCUPIED".equals(room.getStatus())) {
            room.getRoomType().setAvailabilityConfirmedAt(null);
            room.getRoomType().setAvailabilityConfirmedBy(null);
        }
        room.setStatus("OCCUPIED");
        room.setLeaseStartDate(contract.getStartDate());
        room.setLeaseEndDate(contract.getEndDate());
        room.setConfirmedAt(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")));
        if(reservations!=null)reservations.completeWhenOccupied(room);
        realtimeRooms.room(room);
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «documents.findByIdAndContractIdAndOwnerId», «doc.getFileName», «doc.getContentType», «doc.getFileContent».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «documentId» (Long).
     * Trả về «DocumentFile».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RentalContractController.downloadDocument».
     */
    @Transactional(readOnly = true)
    public DocumentFile downloadDocument(Long contractId, Long documentId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var doc = documents.findByIdAndContractIdAndOwnerId(documentId, contractId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tệp hợp đồng trong phạm vi quản lý của bạn."));
        return new DocumentFile(doc.getFileName(), doc.getContentType(), doc.getFileContent());
    }

    // Called from the same transaction/owner lock as room status changes.
    /*
     * Thao tác chính đi qua «contracts.findByRoomIdAndOwnerIdAndStatusIn», «room.getRoomId», «room.getProperty», «active.stream», «start.equals».
     * Đầu vào gồm «room» (Room), «status» · trạng thái (String), «start» (LocalDate), «end» (LocalDate).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!….equals(status)) → trả về sớm».
     * Điểm gọi trong mã gồm «HostRoomsService.save», «HostRoomsService.updateStatuses», «RentalContractService.create».
     * H08634 · rental_contracts.
     */
    public void validateDates(Room room, String status, LocalDate start, LocalDate end) {
        if (!"OCCUPIED".equals(status)) return;
        var active = contracts.findByRoomIdAndOwnerIdAndStatusIn(room.getRoomId(), room.getProperty().getOwner().getUserId(), OPEN_STATUSES);
        if (active.stream().anyMatch(c -> start != null && !start.equals(c.getStartDate()) || end != null && !end.equals(c.getEndDate()))) {
            throw new AppException("Phòng " + room.getRoomNumber() + " đã có hợp đồng. Kết thúc đợt thuê hiện tại trước khi đổi khoảng ngày thuê.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «contracts.lockActiveForRoom», «room.getRoomId», «room.getProperty», «active.forEach», «c.setStatus».
     * Đầu vào gồm «room» (Room).
     * Điểm gọi trong mã gồm «HostRoomsService.finishLease».
     * H08635 · rental_contracts.
     */
    public void close(Room room) {
        var active = contracts.lockActiveForRoom(room.getRoomId(), room.getProperty().getOwner().getUserId());
        active.forEach(c -> {
            c.setStatus("CLOSED");
            c.setClosedAt(LocalDateTime.now());
        });
        contracts.saveAll(active);
        active.forEach(this::contractChanged);
    }

    /*
     * Thao tác chính đi qua «record», «request.startDate», «room.getLeaseStartDate», «request.endDate», «room.getLeaseEndDate».
     * Đầu vào gồm «room» (Room), «request» · yêu cầu (RentalContractRequest).
     * Trả về «RentalContract».
     * Điểm gọi trong mã gồm «HostRoomsService.updateStatuses», «RentalContractService.create», «RentalContractService.record».
     */
    public RentalContract record(Room room, RentalContractRequest request) {
        return record(room, request,
                request.startDate() != null ? request.startDate() : room.getLeaseStartDate(),
                request.endDate() != null ? request.endDate() : room.getLeaseEndDate());
    }

    /*
     * Thao tác chính đi qua «request.reviewed», «validateAdditionalOccupants», «validateLeaseRange», «requireInitialElectricityIfMetered», «request.initialElectricityReading».
     * Đầu vào gồm «room» (Room), «request» · yêu cầu (RentalContractRequest), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate).
     * Trả về «RentalContract» với các giá trị trực tiếp như «saved».
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(!request.reviewed()) → dừng bằng ngoại lệ», «(!contracts.findByRoomIdAndOwnerIdAndStatusIn(room.getRoomId(), owner, OPEN_STATUSES).isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostRoomsService.updateStatuses», «RentalContractService.create», «RentalContractService.record».
     * H08637 · rental_contracts.
     */
    public RentalContract record(Room room, RentalContractRequest request, LocalDate startDate, LocalDate endDate) {
        if (!request.reviewed()) {
            throw new BadRequestException("Vui lòng kiểm tra và xác nhận nội dung hợp đồng.");
        }
        validateAdditionalOccupants(request);
        validateLeaseRange(startDate, endDate);
        requireInitialElectricityIfMetered(room, startDate, request.initialElectricityReading());
        var type = room.getRoomType();
        var waterMethod = type.getWaterCalculationMethod();
        if (waterMethod == null) {
            waterMethod = propertyWaterMethod(room, startDate).orElse(PropertyUtilityConfig.WaterCalculationMethod.PER_PERSON);
        }
        String waterUnit = switch (waterMethod) {
            case METER_BASED -> "m³";
            case PER_PERSON -> "người";
            case FIXED_PER_ROOM -> "phòng";
        };
        validateWaterReading(waterMethod == PropertyUtilityConfig.WaterCalculationMethod.METER_BASED, request.initialWaterReading());
        var owner = room.getProperty().getOwner().getUserId();
        if (!contracts.findByRoomIdAndOwnerIdAndStatusIn(room.getRoomId(), owner, OPEN_STATUSES).isEmpty()) {
            throw new AppException("Phòng " + room.getRoomNumber() + " đã có hợp đồng đang quản lý. Tải lại để xem hợp đồng đã lưu.", HttpStatus.CONFLICT);
        }
        tenancies.checkNoOverlappingPeriod(room, startDate, endDate);

        boolean scheduled = startDate.isAfter(RoomTenancyService.today()) && !"OCCUPIED".equals(room.getStatus());

        var c = new RentalContract();
        c.setRoomId(room.getRoomId());
        c.setOwnerId(owner);
        c.setStatus(scheduled ? "SCHEDULED" : "ACTIVE");
        c.setSourceType(ContractSource.SYSTEM_CREATED);
        c.setExternalSignedConfirmed(false);
        c.setContractNumber(trimOrNull(request.contractNumber()));
        c.setPropertyName(room.getProperty().getName());
        c.setPropertyAddress(room.getProperty().getAddress());
        c.setRoomNumber(room.getRoomNumber());
        var details = (ObjectNode) json.valueToTree(request);
        // Keep the agreed rates, including zero. Only omitted prices use room type defaults.
        if (request.electricityPrice() == null) details.put("electricityPrice", type.getElectricityPrice());
        if (request.waterPrice() == null) details.put("waterPrice", type.getWaterPrice());
        details.put("waterUnit", waterUnit);
        if (HOUSE_RENTAL.equals(request.template())) {
            details.put("contractDate", LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString());
        }
        c.setStartDate(startDate);
        c.setEndDate(endDate);
        c.setInitialElectricityReading(request.initialElectricityReading());
        c.setInitialWaterReading(request.initialWaterReading());
        c.setDetailsJson(json.writeValueAsString(details));
        var saved = contracts.saveAndFlush(c);
        contractChanged(saved);
        tenancies.attach(room, saved, request);
        if(reservations!=null)reservations.completeWhenOccupied(room);
        return saved;
    }

    /*
     * Thao tác chính đi qua «request.additionalOccupants», «occupants.isEmpty», «request.tenantIdentity», «primaryIdentity.matches», «request.occupantCount».
     * Đầu vào gồm «request» · yêu cầu (RentalContractRequest).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(occupants.isEmpty()) → trả về sớm», «(!primaryIdentity.matches(…)) → dừng bằng ngoại lệ», «(!Objects.equals(request.occupantCount(), occupants.size() + 1)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.record».
     */
    private static void validateAdditionalOccupants(RentalContractRequest request) {
        var occupants = request.additionalOccupants();
        if (occupants.isEmpty()) return;
        var primaryIdentity = Objects.toString(request.tenantIdentity(), "").strip();
        if (!primaryIdentity.matches("(?:[0-9]{9}|[0-9]{12})")) {
            throw new BadRequestException("Nhập số CMND hoặc CCCD của người thuê chính khi có người ở cùng.");
        }
        if (!Objects.equals(request.occupantCount(), occupants.size() + 1)) {
            throw new BadRequestException("Số người ở phải khớp với danh sách đã khai.");
        }
        var identityNumbers = new HashSet<String>();
        identityNumbers.add(primaryIdentity);
        var occupantIds = new HashSet<Long>();
        for (var occupant : occupants) {
            if (!identityNumbers.add(occupant.identity())
                    || (occupant.occupantId() != null && !occupantIds.add(occupant.occupantId()))) {
                throw new BadRequestException("Thông tin định danh của mỗi người ở phải khác nhau.");
            }
        }
    }

    /*
     * Thao tác chính đi qua «transaction.setPropagationBehavior», «transaction.execute», «issueSigningInvitation», «maskEmail», «invitation.email».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «recipientEmail» (String), «origin» (String), «remoteAddress» (String).
     * Trả về «SigningLink».
     * Điểm gọi trong mã gồm «RentalContractController.signingLink».
     */
    public SigningLink createSigningLink(Long contractId, String recipientEmail, String origin, String remoteAddress) {
        var transaction = new TransactionTemplate(transactions);
        transaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        // The link must remain valid if SMTP accepts the message but its acknowledgement is lost.
        var invitation = Objects.requireNonNull(transaction.execute(
                tx -> issueSigningInvitation(contractId, recipientEmail, origin, remoteAddress)));
        String maskedEmail = maskEmail(invitation.email());
        Instant resendAt = invitation.issuedAt().plusSeconds(60);
        try {
            signingEmail.sendInvitation(invitation.email(), invitation.url(), invitation.local());
        } catch (AppException ex) {
            return new SigningLink(maskedEmail, invitation.expiresAt(), resendAt, invitation.url(), ex.getMessage());
        }
        transaction.executeWithoutResult(tx -> {
            var contract = ownedContractForUpdate(contractId);
            if (invitation.tokenHash().equals(contract.getSigningTokenHash())) contract.setSigningLinkSentAt(Instant.now());
        });
        return new SigningLink(maskedEmail, invitation.expiresAt(), resendAt);
    }

    /*
     * Thao tác chính đi qua «contractForInvitation», «signingOtp.linkMode», «signingOtp.allowLocalLink», «signingLinkIssuedAt», «Instant.now».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «recipientEmail» (String), «origin» (String), «remoteAddress» (String).
     * Trả về «PendingInvitation».
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(local && !signingOtp.allowLocalLink(origin, remoteAddress)) → dừng bằng ngoại lệ», «(lastIssued != null && now.isBefore(lastIssued.plusSeconds(60))) → dừng bằng ngoại lệ», «(contractEmail != null && requestedEmail != null && !contractEmail.equalsIgnoreCase(requestedEmail)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.createSigningLink».
     */
    private PendingInvitation issueSigningInvitation(Long contractId, String recipientEmail, String origin, String remoteAddress) {
        var contract = contractForInvitation(contractId);
        boolean local = signingOtp.linkMode() == ContractSigningOtp.LinkMode.LOCAL;
        if (local && !signingOtp.allowLocalLink(origin, remoteAddress)) {
            throw new AppException("Hãy mở NestHub trên máy đang chạy hệ thống để gửi link ký thử.", HttpStatus.FORBIDDEN);
        }
        Instant lastIssued = signingLinkIssuedAt(contract);
        Instant now = Instant.now();
        if (lastIssued != null && now.isBefore(lastIssued.plusSeconds(60))) {
            throw new AppException("Vui lòng chờ 60 giây trước khi gửi lại link hợp đồng.", HttpStatus.TOO_MANY_REQUESTS);
        }
        var details = tenantDetails(contract);
        tenantPhone(details);
        String token = (local ? LOCAL_SIGNING_TOKEN_PREFIX : "") + newSigningToken();
        String url = signingOtp.invitationUrl(token);
        String requestedEmail = trimOrNull(recipientEmail);
        String contractEmail = trimOrNull(details.tenantEmail());
        if (contractEmail != null && requestedEmail != null && !contractEmail.equalsIgnoreCase(requestedEmail)) {
            throw new BadRequestException("Hãy dùng địa chỉ email của người thuê ghi trên hợp đồng.");
        }
        String email = contractEmail == null ? requestedEmail : contractEmail;
        if (!BillingEmailService.isValidEmail(email) || email.length() > 255) {
            throw new BadRequestException("Nhập email hợp lệ của người thuê để gửi lời mời ký.");
        }
        String tokenHash = hash(token);
        Instant expiresAt = now.plus(Duration.ofDays(7));
        contract.setSigningTokenHash(tokenHash);
        contract.setSigningLinkExpiresAt(expiresAt);
        contract.setSigningLinkIssuedAt(now);
        contract.setSigningLinkSentAt(null);
        contract.setSigningLinkEmail(email);
        return new PendingInvitation(email, url, tokenHash, now, expiresAt, local);
    }

    /*
     * Thao tác chính đi qua «email.charAt», «email.substring», «email.indexOf».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractService.createSigningLink», «RentalContractService.view».
     */
    private static String maskEmail(String email) {
        return email.charAt(0) + "•••" + email.substring(email.indexOf('@'));
    }

    /*
     * Thao tác chính đi qua «room.getRoomId».
     * Đầu vào gồm «room» (Room), «start» (LocalDate).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractService.alreadyImported», «RentalContractService.fillMissingSheetIdentity», «RentalContractService.recordSheetManagement».
     */
    static String sheetLeaseKey(Room room, LocalDate start) {
        return room.getRoomId() + ":" + start;
    }

    /*
     * Thao tác chính đi qua «contracts.existsBySheetLeaseKey», «sheetLeaseKey».
     * Đầu vào gồm «room» (Room), «start» (LocalDate).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.plan».
     * H08643 · rental_contracts.
     */
    boolean alreadyImported(Room room, LocalDate start) {
        return contracts.existsBySheetLeaseKey(sheetLeaseKey(room, start));
    }

    /*
     * Thao tác chính đi qua «contracts.findByRoomIdAndOwnerIdAndStatus», «room.getRoomId», «room.getProperty», «active.size», «active.get».
     * Đầu vào gồm «room» (Room).
     * Trả về «RoomSheetManagementData.Export» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(active.size() != 1) → trả về sớm», «(details.tenantName() == null || details.tenantName().isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.plan».
     * H08644 · rental_contracts.
     */
    RoomSheetManagementData.Export exportToSheet(Room room) {
        var active = contracts.findByRoomIdAndOwnerIdAndStatus(room.getRoomId(), room.getProperty().getOwner().getUserId(), "ACTIVE");
        if (active.size() != 1) return null;
        var contract = active.get(0);
        if (contract.getSheetLeaseKey() != null || !Objects.equals(room.getLeaseStartDate(), contract.getStartDate())
                || !Objects.equals(room.getLeaseEndDate(), contract.getEndDate())) return null;
        var details = tenantDetails(contract);
        if (details.tenantName() == null || details.tenantName().isBlank()) return null;
        var electricity = contract.getInitialElectricityReading() != null ? contract.getInitialElectricityReading() : details.initialElectricityReading();
        var water = contract.getInitialWaterReading() != null ? contract.getInitialWaterReading() : details.initialWaterReading();
        return new RoomSheetManagementData.Export(contract.getId(), details, contract.getStartDate(), contract.getEndDate(), electricity, water);
    }

    /*
     * Thao tác chính đi qua «draft.primary», «primary.identity», «contracts.findBySheetLeaseKeyAndOwnerIdAndStatus», «sheetLeaseKey», «draft.start».
     * Đầu vào gồm «room» (Room), «draft» (RoomSheetManagementData.Draft).
     * Điểm dừng trong thân hàm gồm «(primary.identity() == null) → trả về sớm», «(contract == null) → trả về sớm», «(!details.path(…).asString(…).isBlank() || !primary.name().equalsIgnoreCase(details.path(…).asString(…))) → trả về sớm».
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize».
     * H08645 · rental_contracts.
     */
    void fillMissingSheetIdentity(Room room, RoomSheetManagementData.Draft draft) {
        var primary = draft.primary();
        if (primary.identity() == null) return;
        var contract = contracts.findBySheetLeaseKeyAndOwnerIdAndStatus(sheetLeaseKey(room, draft.start()),
                room.getProperty().getOwner().getUserId(), "ACTIVE").orElse(null);
        if (contract == null) return;

        var details = (ObjectNode) json.readTree(contract.getDetailsJson());
        if (!details.path("tenantIdentity").asString("").isBlank()
                || !primary.name().equalsIgnoreCase(details.path("tenantName").asString(""))) return;
        var savedPhone = RoomTenancyService.phoneDigits(details.path("tenantPhone").asString(""));
        if (!savedPhone.isEmpty() && !savedPhone.equals(RoomTenancyService.phoneDigits(primary.phone()))) return;

        details.put("tenantIdentity", primary.identity());
        contract.setDetailsJson(json.writeValueAsString(details));
    }

    /*
     * Thao tác chính đi qua «room.getProperty», «property.getOwner», «room.getRoomType», «draft.primary», «json.createObjectNode».
     * Đầu vào gồm «room» (Room), «draft» (RoomSheetManagementData.Draft).
     * Điểm gọi trong mã gồm «RoomSheetSyncService.synchronize».
     * H08646 · rental_contracts.
     */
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
        contractChanged(contract);
    }

    /*
     * Thao tác chính đi qua «contract.getSheetMetadataJson», «json.readValue».
     * Đầu vào gồm «contract» (RentalContract), «json» (ObjectMapper).
     * Trả về «RoomSheetManagementData.Metadata».
     * Điểm gọi trong mã gồm «RentalContractService.view».
     */
    static RoomSheetManagementData.Metadata sheetMetadata(RentalContract contract, ObjectMapper json) {
        return contract == null || contract.getSheetMetadataJson() == null ? null
                : json.readValue(contract.getSheetMetadataJson(), RoomSheetManagementData.Metadata.class);
    }
    /*
     * Thao tác chính đi qua «signingOtp.allowLocalLink», «unavailableSigningLink», «contractForInvitation», «signingLinkIssuedAt», «tenantPhone».
     * Đầu vào gồm «id» · định danh (Long), «origin» (String), «remoteAddress» (String).
     * Trả về «LocalSigningLink».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!signingOtp.allowLocalLink(origin, remoteAddress)) → dừng bằng ngoại lệ», «(signingLinkIssuedAt(contract) != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractController.localSigningLink».
     */
    @Transactional
    public LocalSigningLink createLocalSigningLink(Long id, String origin, String remoteAddress) {
        if (!signingOtp.allowLocalLink(origin, remoteAddress)) throw unavailableSigningLink();
        var contract = contractForInvitation(id);
        if (signingLinkIssuedAt(contract) != null) {
            throw new AppException("Hợp đồng đã có liên kết ký dành cho người thuê.", HttpStatus.CONFLICT);
        }
        tenantPhone(tenantDetails(contract));
        String token = LOCAL_SIGNING_TOKEN_PREFIX + newSigningToken();
        Instant expiresAt = Instant.now().plus(Duration.ofHours(1));
        contract.setSigningTokenHash(hash(token));
        contract.setSigningLinkExpiresAt(expiresAt);
        return new LocalSigningLink(token, expiresAt);
    }

    /*
     * Thao tác chính đi qua «ownedContractForUpdate», «requireSystemContract», «requireOwnerSignature», «requireActive», «contract.getTenantSignatureJson».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «RentalContract» với các giá trị trực tiếp như «contract».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(contract.getTenantSignatureJson() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.createLocalSigningLink».
     */
    private RentalContract contractForInvitation(Long id) {
        var contract = ownedContractForUpdate(id);
        requireSystemContract(contract);
        requireOwnerSignature(contract);
        requireActive(contract);
        if (contract.getTenantSignatureJson() != null) {
            throw new AppException("Người thuê đã ký hợp đồng.", HttpStatus.CONFLICT);
        }
        return contract;
    }

    /*
     * Thao tác chính đi qua «SIGNING_RANDOM.nextBytes», «Base64.getUrlEncoder».
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.createLocalSigningLink».
     */
    private static String newSigningToken() {
        var bytes = new byte[32];
        SIGNING_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /*
     * Thao tác chính đi qua «contract.getSigningLinkIssuedAt», «contract.getSigningLinkSentAt».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «Instant».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.createLocalSigningLink», «RentalContractService.authorizeTenantLink».
     */
    private static Instant signingLinkIssuedAt(RentalContract contract) {
        return contract.getSigningLinkIssuedAt() != null ? contract.getSigningLinkIssuedAt() : contract.getSigningLinkSentAt();
    }

    /*
     * Thao tác chính đi qua «ownedContractForUpdate», «requireSystemContract», «requireActive», «contract.getOwnerSignatureJson», «signingOtp.send».
     * Đầu vào gồm «id» · định danh (Long), «requestedHash» (String).
     * Trả về «ContractSigningOtp.Receipt».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(contract.getOwnerSignatureJson() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractController.sendOtp».
     */
    @Transactional
    public ContractSigningOtp.Receipt sendOwnerSigningOtp(Long id, String requestedHash) {
        var contract = ownedContractForUpdate(id);
        requireSystemContract(contract);
        requireActive(contract);
        if (contract.getOwnerSignatureJson() != null) throw new AppException("Chủ trọ đã ký hợp đồng.", HttpStatus.CONFLICT);
        return signingOtp.send(contract, OWNER, ownerPhone(), requireDocumentVersion(contract, requestedHash));
    }

    /*
     * Thao tác chính đi qua «ownedContractForUpdate», «requireSystemContract», «contract.getOwnerSignatureJson», «requireActive», «requireDocumentVersion».
     * Đầu vào gồm «id» · định danh (Long), «request» · yêu cầu (RentalContractSignatureRequest).
     * Trả về «View».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RentalContractController.sign».
     */
    @Transactional(noRollbackFor = ContractSigningOtp.RejectedCode.class)
    public View signAsOwner(Long id, RentalContractSignatureRequest request) {
        var contract = ownedContractForUpdate(id);
        requireSystemContract(contract);
        if (contract.getOwnerSignatureJson() == null) {
            requireActive(contract);
            String hash = requireDocumentVersion(contract, request.documentHash());
            var details = json.readValue(contract.getDetailsJson(), RentalContractRequest.class);
            var verification = signingOtp.verify(contract, OWNER, ownerPhone(), hash, request.code());
            contract.setOwnerSignatureJson(sign(contract.getOwnerId(), details.landlordName(), hash, verification));
            realtime.record("contract.signed",contract.getId(),java.util.List.of("user:"+contract.getOwnerId()));
        }
        return view(contract, documents.findByContractIdOrderByPageOrderAscIdAsc(contract.getId()));
    }

    /*
     * Thao tác chính đi qua «checkLocalToken», «contracts.findBySigningTokenHash», «hash», «tenantDetails», «authorizeTenantLink».
     * Đầu vào gồm «token» (String), «origin» (String), «remoteAddress» (String).
     * Trả về «View».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RentalContractSigningController.open».
     * H08654 · rental_contracts.
     */
    @Transactional(readOnly = true)
    public View openAsTenant(String token, String origin, String remoteAddress) {
        boolean local = checkLocalToken(token, origin, remoteAddress);
        var contract = contracts.findBySigningTokenHash(hash(token)).orElseThrow(this::unavailableSigningLink);
        var details = tenantDetails(contract);
        authorizeTenantLink(contract, details, local);
        return view(contract, details, List.of(), false);
    }

    /*
     * Thao tác chính đi qua «checkLocalToken», «contracts.findForUpdateBySigningTokenHash», «hash», «tenantDetails», «authorizeTenantLink».
     * Đầu vào gồm «token» (String), «requestedHash» (String), «origin» (String), «remoteAddress» (String).
     * Trả về «ContractSigningOtp.Receipt».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(contract.getTenantSignatureJson() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractSigningController.sendOtp».
     * H08655 · rental_contracts.
     */
    @Transactional
    public ContractSigningOtp.Receipt sendTenantSigningOtp(String token, String requestedHash, String origin, String remoteAddress) {
        boolean local = checkLocalToken(token, origin, remoteAddress);
        var contract = contracts.findForUpdateBySigningTokenHash(hash(token)).orElseThrow(this::unavailableSigningLink);
        var details = tenantDetails(contract);
        authorizeTenantLink(contract, details, local);
        requireOwnerSignature(contract);
        requireActive(contract);
        if (contract.getTenantSignatureJson() != null) throw new AppException("Người thuê đã ký hợp đồng.", HttpStatus.CONFLICT);
        return signingOtp.send(contract, TENANT, tenantPhone(details), requireDocumentVersion(contract, requestedHash));
    }

    /*
     * Thao tác chính đi qua «checkLocalToken», «contracts.findForUpdateBySigningTokenHash», «hash», «tenantDetails», «authorizeTenantLink».
     * Đầu vào gồm «token» (String), «request» · yêu cầu (RentalContractSignatureRequest), «origin» (String), «remoteAddress» (String).
     * Trả về «View».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «RentalContractSigningController.sign».
     * H08656 · rental_contracts.
     */
    @Transactional(noRollbackFor = ContractSigningOtp.RejectedCode.class)
    public View signAsTenant(String token, RentalContractSignatureRequest request, String origin, String remoteAddress) {
        boolean local = checkLocalToken(token, origin, remoteAddress);
        var contract = contracts.findForUpdateBySigningTokenHash(hash(token)).orElseThrow(this::unavailableSigningLink);
        var details = tenantDetails(contract);
        Integer signerId = authorizeTenantLink(contract, details, local);
        if (contract.getTenantSignatureJson() == null) {
            requireOwnerSignature(contract);
            requireActive(contract);
            String hash = requireDocumentVersion(contract, request.documentHash());
            var verification = signingOtp.verify(contract, TENANT, tenantPhone(details), hash, request.code());
            contract.setTenantSignatureJson(sign(signerId, details.tenantName(), hash, verification));
            realtime.record("contract.signed",contract.getId(),signerId==null?java.util.List.of("user:"+contract.getOwnerId()):java.util.List.of("user:"+contract.getOwnerId(),"user:"+signerId));
        }
        return view(contract, details, List.of(), false);
    }

    /*
     * Thao tác chính đi qua «initialElectricityReading.signum», «room.getProperty», «YearMonth.from», «RoomTenancyService.today», «utilityConfig.resolveForMonth».
     * Đầu vào gồm «room» (Room), «startDate» · ngày bắt đầu (LocalDate), «initialElectricityReading» (BigDecimal).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(initialElectricityReading.signum() < 0) → dừng bằng ngoại lệ», «(metered) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.record».
     */
    private void requireInitialElectricityIfMetered(Room room, LocalDate startDate, BigDecimal initialElectricityReading) {
        if (initialElectricityReading != null) {
            if (initialElectricityReading.signum() < 0) {
                throw new BadRequestException("Chỉ số điện khi bàn giao phải lớn hơn hoặc bằng 0.");
            }
            return;
        }
        Integer propertyId = room.getProperty().getPropertyId();
        Integer ownerId = room.getProperty().getOwner().getUserId();
        YearMonth startMonth = startDate != null ? YearMonth.from(startDate) : YearMonth.from(RoomTenancyService.today());
        boolean metered = utilityConfig.resolveForMonth(propertyId, ownerId, startMonth)
                .map(cfg -> cfg.getElectricityUnitPrice() != null)
                .orElse(false);
        if (metered) {
            throw new BadRequestException("Vui lòng nhập chỉ số điện khi bàn giao phòng (kWh) trước khi hoàn tất hợp đồng.");
        }
    }

    // Hợp đồng đã ký ngoài NestHub giữ cách tính nước ghi trên bản gốc.
    private void requireInitialWaterIfMetered(Room room, LocalDate startDate, String waterUnit, BigDecimal initialWaterReading) {
        boolean unitIsCubic = waterUnit != null && (waterUnit.trim().equalsIgnoreCase("m³") || waterUnit.trim().equalsIgnoreCase("m3"));
        boolean metered = unitIsCubic || (initialWaterReading == null && propertyWaterMethod(room, startDate)
                .filter(method -> method == PropertyUtilityConfig.WaterCalculationMethod.METER_BASED).isPresent());
        validateWaterReading(metered, initialWaterReading);
    }

    private Optional<PropertyUtilityConfig.WaterCalculationMethod> propertyWaterMethod(Room room, LocalDate startDate) {
        var property = room.getProperty();
        YearMonth month = YearMonth.from(startDate != null ? startDate : RoomTenancyService.today());
        return utilityConfig.resolveForMonth(property.getPropertyId(), property.getOwner().getUserId(), month)
                .map(PropertyUtilityConfig::getWaterCalculationMethod);
    }

    private static void validateWaterReading(boolean metered, BigDecimal initialWaterReading) {
        if (initialWaterReading != null) {
            if (initialWaterReading.signum() < 0) {
                throw new BadRequestException("Chỉ số nước khi bàn giao phải lớn hơn hoặc bằng 0.");
            }
            return;
        }
        if (metered) {
            throw new BadRequestException("Vui lòng nhập chỉ số nước khi bàn giao phòng (m³) khi tính nước theo khối.");
        }
    }

    /*
     * Thao tác chính đi qua «property.getStatus», «property.getRegistration».
     * Đầu vào gồm «property» (Property).
     * Có nhánh phát sinh «AppException».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.activateScheduledContract».
     */
    private void requireActiveProperty(Property property) {
        if (!"ACTIVE".equalsIgnoreCase(property.getStatus())
                || (property.getRegistration() != null && property.getRegistration().getStatus() != RegistrationStatus.APPROVED)) {
            throw new AppException("Nhà trọ chưa được phê duyệt hoặc chưa hoạt động.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «start.getYear», «end.getYear», «end.isBefore».
     * Đầu vào gồm «start» (LocalDate), «end» (LocalDate).
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(start == null || end == null) → dừng bằng ngoại lệ», «(start.getYear() < 1 || start.getYear() > 9999 || end.getYear() < 1 || end.getYear() > 9999) → dừng bằng ngoại lệ», «(end.isBefore(start)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.record».
     */
    static void validateLeaseRange(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new BadRequestException("Vui lòng nhập đầy đủ ngày bắt đầu thuê và ngày kết thúc thuê trên hợp đồng.");
        }
        if (start.getYear() < 1 || start.getYear() > 9999 || end.getYear() < 1 || end.getYear() > 9999) {
            throw new BadRequestException("Ngày thuê không hợp lệ.");
        }
        if (end.isBefore(start)) {
            throw new BadRequestException("Ngày kết thúc thuê phải bằng hoặc sau ngày bắt đầu thuê.");
        }
    }

    /*
     * Thao tác chính đi qua «contracts.findByIdAndOwnerId», «auth.getCurrentUser».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «RentalContract».
     * Điểm gọi trong mã gồm «RentalContractService.createSigningLink», «RentalContractService.contractForInvitation», «RentalContractService.sendOwnerSigningOtp».
     * H08661 · rental_contracts.
     */
    private RentalContract ownedContractForUpdate(Long id) {
        return contracts.findByIdAndOwnerId(id, auth.getCurrentUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hợp đồng của bạn."));
    }

    /*
     * Thao tác chính đi qua «token.startsWith», «signingOtp.allowLocalLink», «unavailableSigningLink».
     * Đầu vào gồm «token» (String), «origin» (String), «remoteAddress» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «local».
     * Điểm dừng trong thân hàm gồm «(local && !signingOtp.allowLocalLink(origin, remoteAddress)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.openAsTenant», «RentalContractService.sendTenantSigningOtp», «RentalContractService.signAsTenant».
     */
    private boolean checkLocalToken(String token, String origin, String remoteAddress) {
        boolean local = token.startsWith(LOCAL_SIGNING_TOKEN_PREFIX);
        if (local && !signingOtp.allowLocalLink(origin, remoteAddress)) throw unavailableSigningLink();
        return local;
    }

    /*
     * Thao tác chính đi qua «contract.effectiveSourceType», «unavailableSigningLink», «signingLinkIssuedAt», «requireTenant», «contract.getOwnerSignatureJson».
     * Đầu vào gồm «contract» (RentalContract), «details» (RentalContractRequest), «local» (boolean).
     * Trả về «Integer» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(contract.effectiveSourceType() == ContractSource.EXTERNAL_UPLOADED) → dừng bằng ngoại lệ», «(!local && signingLinkIssuedAt(contract) == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RentalContractService.openAsTenant», «RentalContractService.sendTenantSigningOtp», «RentalContractService.signAsTenant».
     */
    private Integer authorizeTenantLink(RentalContract contract, RentalContractRequest details, boolean local) {
        if (contract.effectiveSourceType() == ContractSource.EXTERNAL_UPLOADED) throw unavailableSigningLink();
        if (!local && signingLinkIssuedAt(contract) == null) return requireTenant(contract, details);
        if (contract.getOwnerSignatureJson() == null || contract.getSigningLinkExpiresAt() == null
                || !contract.getSigningLinkExpiresAt().isAfter(Instant.now())
                || (contract.getTenantSignatureJson() == null && !OPEN_STATUSES.contains(contract.getStatus()))) {
            throw unavailableSigningLink();
        }
        return null;
    }

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «user.getUserId», «contract.getOwnerId», «unavailableSigningLink», «signatureAudit».
     * Đầu vào gồm «contract» (RentalContract), «details» (RentalContractRequest).
     * Trả về «Integer».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(Objects.equals(user.getUserId(), contract.getOwnerId())) → dừng bằng ngoại lệ», «(!Objects.equals(existing.signerUserId(), user.getUserId())) → dừng bằng ngoại lệ», «(user.getPhoneVerifiedAt() == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.authorizeTenantLink».
     */
    private Integer requireTenant(RentalContract contract, RentalContractRequest details) {
        User user = auth.getCurrentUser();
        if (Objects.equals(user.getUserId(), contract.getOwnerId())) throw unavailableSigningLink();
        SignatureAudit existing = signatureAudit(contract.getTenantSignatureJson());
        if (existing != null) {
            if (!Objects.equals(existing.signerUserId(), user.getUserId())) throw unavailableSigningLink();
            return user.getUserId();
        }
        if (!OPEN_STATUSES.contains(contract.getStatus()) || contract.getSigningLinkExpiresAt() == null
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

    /*
     * Thao tác chính đi qua «PhoneVerificationService.normalize», «details.tenantPhone», «phone.isEmpty».
     * Đầu vào gồm «details» (RentalContractRequest).
     * Trả về «String» với các giá trị trực tiếp như «phone».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(phone.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.createLocalSigningLink», «RentalContractService.sendTenantSigningOtp».
     */
    private String tenantPhone(RentalContractRequest details) {
        String phone = PhoneVerificationService.normalize(Objects.toString(details.tenantPhone(), "").replaceAll("[()]", ""));
        if (phone.isEmpty()) throw new BadRequestException("Hợp đồng cần có số điện thoại Việt Nam của người thuê để nhận mã OTP ký.");
        return phone;
    }

    /*
     * Thao tác chính đi qua «PhoneVerificationService.normalize», «auth.getCurrentUser», «phone.isEmpty».
     * Trả về «String» với các giá trị trực tiếp như «phone».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(phone.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.sendOwnerSigningOtp», «RentalContractService.signAsOwner».
     */
    private String ownerPhone() {
        String phone = PhoneVerificationService.normalize(auth.getCurrentUser().getPhoneNumber());
        if (phone.isEmpty()) throw new BadRequestException("Cập nhật số điện thoại tài khoản chủ trọ để nhận mã ký hợp đồng.");
        return phone;
    }

    /*
     * Xử lý «unavailableSigningLink» trong phạm vi thuê phòng · hợp đồng · dịch vụ.
     * Trả về «ResourceNotFoundException».
     * Điểm gọi trong mã gồm «RentalContractService.createLocalSigningLink», «RentalContractService.checkLocalToken», «RentalContractService.authorizeTenantLink».
     */
    private ResourceNotFoundException unavailableSigningLink() {
        return new ResourceNotFoundException("Liên kết ký không khả dụng. Hãy kiểm tra lại hoặc đề nghị chủ trọ gửi link mới.");
    }

    /*
     * Thao tác chính đi qua «contract.effectiveSourceType».
     * Đầu vào gồm «contract» (RentalContract).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(contract.effectiveSourceType() == ContractSource.EXTERNAL_UPLOADED) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.contractForInvitation», «RentalContractService.sendOwnerSigningOtp», «RentalContractService.signAsOwner».
     */
    private void requireSystemContract(RentalContract contract) {
        if (contract.effectiveSourceType() == ContractSource.EXTERNAL_UPLOADED) {
            throw new AppException("Hợp đồng tải lên từ bên ngoài không sử dụng chữ ký điện tử của NestHub.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «contract.getOwnerSignatureJson».
     * Đầu vào gồm «contract» (RentalContract).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(contract.getOwnerSignatureJson() == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.contractForInvitation», «RentalContractService.sendTenantSigningOtp», «RentalContractService.signAsTenant».
     */
    private void requireOwnerSignature(RentalContract contract) {
        if (contract.getOwnerSignatureJson() == null) {
            throw new AppException("Chủ trọ cần ký hợp đồng trước khi mời người thuê ký.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «contract.getSheetLeaseKey», «OPEN_STATUSES.contains», «contract.getStatus».
     * Đầu vào gồm «contract» (RentalContract).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(contract.getSheetLeaseKey() != null) → dừng bằng ngoại lệ», «(!OPEN_STATUSES.contains(contract.getStatus())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.contractForInvitation», «RentalContractService.sendOwnerSigningOtp», «RentalContractService.signAsOwner».
     */
    private void requireActive(RentalContract contract) {
        if (contract.getSheetLeaseKey() != null) {
            throw new AppException("Hợp đồng tạm từ Google Sheets chỉ dùng để quản lý.", HttpStatus.CONFLICT);
        }
        if (!OPEN_STATUSES.contains(contract.getStatus())) {
            throw new AppException("Hợp đồng đã kết thúc và không thể ký thêm.", HttpStatus.CONFLICT);
        }
    }

    /*
     * Thao tác chính đi qua «documentHash», «documentHash.equals».
     * Đầu vào gồm «contract» (RentalContract), «requestedHash» (String).
     * Trả về «String» với các giá trị trực tiếp như «documentHash».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!documentHash.equals(requestedHash)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.sendOwnerSigningOtp», «RentalContractService.signAsOwner», «RentalContractService.sendTenantSigningOtp».
     */
    private String requireDocumentVersion(RentalContract contract, String requestedHash) {
        String documentHash = documentHash(contract);
        if (!documentHash.equals(requestedHash)) {
            throw new AppException("Phiên bản hợp đồng đã thay đổi. Vui lòng mở lại hợp đồng trước khi ký.", HttpStatus.CONFLICT);
        }
        return documentHash;
    }

    /*
     * Thao tác chính đi qua «name.trim», «Instant.now», «json.writeValueAsString», «verification.phone», «verification.reference».
     * Đầu vào gồm «signerId» (Integer), «name» · tên (String), «hash» (String), «verification» (ContractSigningOtp.Verification).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractService.signAsOwner», «RentalContractService.signAsTenant».
     */
    private String sign(Integer signerId, String name, String hash, ContractSigningOtp.Verification verification) {
        var signature = new SignatureView(name.trim(), Instant.now(), "OTP", List.of());
        return json.writeValueAsString(new SignatureAudit(signerId, hash, signature, verification.phone(), verification.reference()));
    }

    /*
     * Thao tác chính đi qua «hash», «json.writeValueAsString», «Arrays.asList», «contract.getId», «contract.getRoomNumber».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractService.requireDocumentVersion», «RentalContractService.view».
     */
    private String documentHash(RentalContract contract) {
        return hash(json.writeValueAsString(Arrays.asList(contract.getId(), contract.getRoomNumber(), contract.getPropertyName(),
                contract.getPropertyAddress(), contract.getStartDate(), contract.getEndDate(), contract.getCreatedAt(),
                contract.getDetailsJson())));
    }

    /*
     * Thao tác chính đi qua «hashBytes», «value.getBytes».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.createLocalSigningLink», «RentalContractService.openAsTenant».
     */
    private static String hash(String value) {
        return hashBytes(value.getBytes(StandardCharsets.UTF_8));
    }

    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.hash».
     */
    private static String hashBytes(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }

    /*
     * Thao tác chính đi qua «value.trim», «t.isEmpty».
     * Đầu vào gồm «value» (String).
     * Trả về «String» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(value == null) → trả về sớm».
     * Điểm gọi trong mã gồm «RentalContractService.createExternal», «RentalContractService.record», «RentalContractService.issueSigningInvitation».
     */
    private static String trimOrNull(String value) {
        if (value == null) return null;
        String t = value.trim();
        return t.isEmpty() ? null : t;
    }

    /*
     * Thao tác chính đi qua «json.readValue».
     * Đầu vào gồm «value» (String).
     * Trả về «SignatureAudit».
     * Điểm gọi trong mã gồm «RentalContractService.requireTenant», «RentalContractService.signatureView».
     */
    private SignatureAudit signatureAudit(String value) {
        return value == null ? null : json.readValue(value, SignatureAudit.class);
    }

    /*
     * Thao tác chính đi qua «signatureAudit», «audit.signature».
     * Đầu vào gồm «value» (String).
     * Trả về «SignatureView».
     * Điểm gọi trong mã gồm «RentalContractService.view».
     */
    private SignatureView signatureView(String value) {
        var audit = signatureAudit(value);
        return audit == null ? null : audit.signature();
    }

    /*
     * Thao tác chính đi qua «contract.getSheetLeaseKey», «unavailableSigningLink», «json.readTree», «contract.getDetailsJson», «details.remove».
     * Đầu vào gồm «contract» (RentalContract).
     * Trả về «RentalContractRequest».
     * Điểm dừng trong thân hàm gồm «(contract.getSheetLeaseKey() != null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RentalContractService.issueSigningInvitation», «RentalContractService.exportToSheet», «RentalContractService.createLocalSigningLink».
     */
    private RentalContractRequest tenantDetails(RentalContract contract) {
        if (contract.getSheetLeaseKey() != null) throw unavailableSigningLink();
        ObjectNode details = (ObjectNode) json.readTree(contract.getDetailsJson());
        details.remove("fullScannedTranscript");
        details.remove("sourceName");
        return json.treeToValue(details, RentalContractRequest.class);
    }

    /*
     * Thao tác chính đi qua «json.readValue», «contract.getDetailsJson», «contract.getSheetLeaseKey», «templates», «HOUSE_RENTAL.equals».
     * Đầu vào gồm «contract» (RentalContract), «docs» (List<RentalContractDocument>).
     * Trả về «View».
     * Điểm gọi trong mã gồm «RentalContractService.list», «RentalContractService.create», «RentalContractService.createExternal».
     */
    private View view(RentalContract contract, List<RentalContractDocument> docs) {
        var details = json.readValue(contract.getDetailsJson(), RentalContractRequest.class);
        if (contract.getSheetLeaseKey() != null) {
            var template = templates().stream().filter(candidate -> HOUSE_RENTAL.equals(candidate.id())).findFirst().orElseThrow();
            var sheetDetails = (ObjectNode) json.readTree(contract.getDetailsJson());
            sheetDetails.put("template", template.id());
            sheetDetails.put("terms", template.terms());
            details = json.treeToValue(sheetDetails, RentalContractRequest.class);
        }
        return view(contract, details, docs, true);
    }

    /*
     * Thao tác chính đi qua «docs.stream», «d.getId», «d.getPageOrder», «d.getFileName», «d.getContentType».
     * Đầu vào gồm «contract» (RentalContract), «details» (RentalContractRequest), «docs» (List<RentalContractDocument>), «includeOwnerPrivateFields» (boolean).
     * Trả về «View».
     * Điểm gọi trong mã gồm «RentalContractService.list», «RentalContractService.create», «RentalContractService.createExternal».
     */
    private View view(RentalContract contract, RentalContractRequest details, List<RentalContractDocument> docs, boolean includeOwnerPrivateFields) {
        List<DocumentSummary> docSummaries = docs.stream()
                .map(d -> new DocumentSummary(d.getId(), d.getPageOrder(), d.getFileName(), d.getContentType(), d.getFileSize(), d.getUploadedAt(), d.getPageOrder() == 0 && "application/pdf".equals(d.getContentType())))
                .toList();
        BigDecimal handoverElec = contract.getInitialElectricityReading() != null
                ? contract.getInitialElectricityReading()
                : details.initialElectricityReading();
        BigDecimal handoverWater = contract.getInitialWaterReading() != null
                ? contract.getInitialWaterReading()
                : details.initialWaterReading();
        return new View(
                contract.getId(),
                contract.getStatus(),
                contract.getPropertyName(),
                contract.getPropertyAddress(),
                contract.getRoomNumber(),
                contract.getStartDate(),
                contract.getEndDate(),
                contract.getCreatedAt(),
                contract.getClosedAt(),
                details,
                handoverElec,
                handoverWater,
                documentHash(contract),
                signatureView(contract.getOwnerSignatureJson()),
                signatureView(contract.getTenantSignatureJson()),
                contract.effectiveSourceType(),
                Boolean.TRUE.equals(contract.getExternalSignedConfirmed()),
                contract.getContractNumber(),
                contract.getUploadedAt(),
                includeOwnerPrivateFields ? contract.getOcrRawTranscript() : null,
                includeOwnerPrivateFields ? docSummaries : List.of(),
                includeOwnerPrivateFields && contract.getSigningLinkSentAt() != null && contract.getSigningLinkEmail() != null
                        ? new SigningLink(maskEmail(contract.getSigningLinkEmail()), contract.getSigningLinkExpiresAt(),
                                signingLinkIssuedAt(contract).plusSeconds(60))
                        : null,
                includeOwnerPrivateFields ? signingOtp.linkMode() : null,
                contract.getSheetLeaseKey() != null,
                includeOwnerPrivateFields ? sheetMetadata(contract, json) : null
        );
    }
}
