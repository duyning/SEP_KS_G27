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

    public record Template(String id, String name, String description, String terms) { }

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

    public record DocumentSummary(Long id, int pageOrder, String fileName, String contentType, long fileSize, LocalDateTime uploadedAt, boolean compiledPdf) { }

    public record DocumentFile(String fileName, String contentType, byte[] content) { }

    public record ExternalUploadResult(HostRoomsResponse.RoomSummary room, View contract, boolean scheduled) { }

    public record View(Long id, String status, String propertyName, String propertyAddress, String roomNumber,
                       LocalDate startDate, LocalDate endDate, LocalDateTime createdAt, LocalDateTime closedAt,
                       RentalContractRequest details, BigDecimal initialElectricityReading, BigDecimal initialWaterReading, String documentHash,
                       SignatureView ownerSignature, SignatureView tenantSignature,
                       ContractSource sourceType, Boolean externalSignedConfirmed, String contractNumber,
                       LocalDateTime uploadedAt, String ocrRawTranscript, List<DocumentSummary> documents,
                       SigningLink signingInvitation, ContractSigningOtp.LinkMode signingLinkMode,
                       boolean managementOnly, RoomSheetManagementData.Metadata sheetMetadata) { }

    public record SignatureView(String name, Instant signedAt, String method,
                                List<List<RentalContractSignatureRequest.SignaturePoint>> strokes) { }

    private record SignatureAudit(Integer signerUserId, String documentHash, SignatureView signature,
                                  String verifiedPhone, String smsReference) { }

    public record SigningLink(String maskedEmail, Instant expiresAt, Instant resendAt, String shareUrl, String deliveryError) {
        SigningLink(String maskedEmail, Instant expiresAt, Instant resendAt) {
            this(maskedEmail, expiresAt, resendAt, null, null);
        }
    }
    private record PendingInvitation(String email, String url, String tokenHash, Instant issuedAt, Instant expiresAt,
                                     boolean local) { }
    public record LocalSigningLink(String token, Instant expiresAt) { }
    public static final String LOCAL_SIGNING_TOKEN_PREFIX = "local.";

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

    @Transactional(readOnly = true)
    public Room owned(Integer id) {
        return rooms.findByRoomIdAndProperty_Owner_UserId(id, auth.getCurrentUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phòng trong nhà trọ của bạn."));
    }

    @Transactional(readOnly = true)
    public LandlordIdentityReader.Details landlordIdentity(Integer roomId) {
        return landlordIdentities.readApprovedIdentity(owned(roomId).getProperty().getOwner().getUserId()).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<TenantIdentityVlm.StoredImage> landlordIdentityImages(Integer roomId) {
        return landlordIdentities.approvedImages(owned(roomId).getProperty().getOwner().getUserId());
    }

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

    @Scheduled(fixedDelayString = "${app.contracts.activation-interval:PT30S}",
            initialDelayString = "${app.contracts.activation-interval:PT30S}")
    public void activateScheduledContracts() {
        var today = RoomTenancyService.today();
        var transaction = new TransactionTemplate(transactions);
        transaction.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
        for (var candidate : contracts.findDueActivations(today, PageRequest.of(0, 100))) {
            try {
                transaction.executeWithoutResult(status -> activateScheduledContract(candidate, today));
            } catch (RuntimeException error) {
                log.warn("Scheduled activation failed for rental contract {}", candidate.getContractId(), error);
            }
        }
    }

    private void activateScheduledContract(RentalContractRepository.ScheduledActivation candidate, LocalDate today) {
        // Use the same owner → room → contract lock order as room status changes.
        if (users.findForRegistrationUpdate(candidate.getOwnerId()).isEmpty()) return;
        var room = rooms.findForStatusUpdate(Set.of(candidate.getRoomId()), candidate.getOwnerId(), candidate.getPropertyId())
                .stream().findFirst().orElse(null);
        if (room == null || !Set.of("VACANT","DEPOSITED").contains(room.getStatus())) return;
        requireActiveProperty(room.getProperty());

        var contract = contracts.findByIdAndOwnerId(candidate.getContractId(), candidate.getOwnerId()).orElse(null);
        if (contract == null || !"SCHEDULED".equals(contract.getStatus())
                || !room.getRoomId().equals(contract.getRoomId())
                || contract.getStartDate().isAfter(today) || contract.getEndDate().isBefore(today)) return;

        var tenancy = tenancyRepo.findByActiveRoomIdAndOwnerId(room.getRoomId(), candidate.getOwnerId()).orElse(null);
        if (tenancy == null || tenancy.getClosedDate() != null || !contract.getId().equals(tenancy.getContractId())) return;

        occupyRoom(room, contract);
        tenancies.syncDates(room);
        contract.setStatus("ACTIVE");
        contractChanged(contract);
    }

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

    @Transactional(readOnly = true)
    public DocumentFile downloadDocument(Long contractId, Long documentId) {
        Integer ownerId = auth.getCurrentUser().getUserId();
        var doc = documents.findByIdAndContractIdAndOwnerId(documentId, contractId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tệp hợp đồng trong phạm vi quản lý của bạn."));
        return new DocumentFile(doc.getFileName(), doc.getContentType(), doc.getFileContent());
    }

    // Called from the same transaction/owner lock as room status changes.
    public void validateDates(Room room, String status, LocalDate start, LocalDate end) {
        if (!"OCCUPIED".equals(status)) return;
        var active = contracts.findByRoomIdAndOwnerIdAndStatusIn(room.getRoomId(), room.getProperty().getOwner().getUserId(), OPEN_STATUSES);
        if (active.stream().anyMatch(c -> start != null && !start.equals(c.getStartDate()) || end != null && !end.equals(c.getEndDate()))) {
            throw new AppException("Phòng " + room.getRoomNumber() + " đã có hợp đồng. Kết thúc đợt thuê hiện tại trước khi đổi khoảng ngày thuê.", HttpStatus.CONFLICT);
        }
    }

    public void close(Room room) {
        var active = contracts.lockActiveForRoom(room.getRoomId(), room.getProperty().getOwner().getUserId());
        active.forEach(c -> {
            c.setStatus("CLOSED");
            c.setClosedAt(LocalDateTime.now());
        });
        contracts.saveAll(active);
        active.forEach(this::contractChanged);
    }

    public RentalContract record(Room room, RentalContractRequest request) {
        return record(room, request,
                request.startDate() != null ? request.startDate() : room.getLeaseStartDate(),
                request.endDate() != null ? request.endDate() : room.getLeaseEndDate());
    }

    public RentalContract record(Room room, RentalContractRequest request, LocalDate startDate, LocalDate endDate) {
        if (!request.reviewed()) {
            throw new BadRequestException("Vui lòng kiểm tra và xác nhận nội dung hợp đồng.");
        }
        validateAdditionalOccupants(request);
        validateLeaseRange(startDate, endDate);
        requireInitialElectricityIfMetered(room, startDate, request.initialElectricityReading());
        requireInitialWaterIfMetered(room, startDate, request.waterUnit(), request.initialWaterReading());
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

    private static String maskEmail(String email) {
        return email.charAt(0) + "•••" + email.substring(email.indexOf('@'));
    }

    static String sheetLeaseKey(Room room, LocalDate start) {
        return room.getRoomId() + ":" + start;
    }

    boolean alreadyImported(Room room, LocalDate start) {
        return contracts.existsBySheetLeaseKey(sheetLeaseKey(room, start));
    }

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

    static RoomSheetManagementData.Metadata sheetMetadata(RentalContract contract, ObjectMapper json) {
        return contract == null || contract.getSheetMetadataJson() == null ? null
                : json.readValue(contract.getSheetMetadataJson(), RoomSheetManagementData.Metadata.class);
    }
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

    private static String newSigningToken() {
        var bytes = new byte[32];
        SIGNING_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static Instant signingLinkIssuedAt(RentalContract contract) {
        return contract.getSigningLinkIssuedAt() != null ? contract.getSigningLinkIssuedAt() : contract.getSigningLinkSentAt();
    }

    @Transactional
    public ContractSigningOtp.Receipt sendOwnerSigningOtp(Long id, String requestedHash) {
        var contract = ownedContractForUpdate(id);
        requireSystemContract(contract);
        requireActive(contract);
        if (contract.getOwnerSignatureJson() != null) throw new AppException("Chủ trọ đã ký hợp đồng.", HttpStatus.CONFLICT);
        return signingOtp.send(contract, OWNER, ownerPhone(), requireDocumentVersion(contract, requestedHash));
    }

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

    @Transactional(readOnly = true)
    public View openAsTenant(String token, String origin, String remoteAddress) {
        boolean local = checkLocalToken(token, origin, remoteAddress);
        var contract = contracts.findBySigningTokenHash(hash(token)).orElseThrow(this::unavailableSigningLink);
        var details = tenantDetails(contract);
        authorizeTenantLink(contract, details, local);
        return view(contract, details, List.of(), false);
    }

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

    private void requireInitialWaterIfMetered(Room room, LocalDate startDate, String waterUnit, BigDecimal initialWaterReading) {
        if (initialWaterReading != null) {
            if (initialWaterReading.signum() < 0) {
                throw new BadRequestException("Chỉ số nước khi bàn giao phải lớn hơn hoặc bằng 0.");
            }
            return;
        }
        boolean unitIsCubic = waterUnit != null && (waterUnit.trim().equalsIgnoreCase("m³") || waterUnit.trim().equalsIgnoreCase("m3"));
        Integer propertyId = room.getProperty().getPropertyId();
        Integer ownerId = room.getProperty().getOwner().getUserId();
        YearMonth startMonth = startDate != null ? YearMonth.from(startDate) : YearMonth.from(RoomTenancyService.today());
        boolean propertyMeteredWater = utilityConfig.resolveForMonth(propertyId, ownerId, startMonth)
                .map(cfg -> cfg.getWaterCalculationMethod() == PropertyUtilityConfig.WaterCalculationMethod.METER_BASED)
                .orElse(false);
        if (unitIsCubic || propertyMeteredWater) {
            throw new BadRequestException("Vui lòng nhập chỉ số nước khi bàn giao phòng (m³) khi tính nước theo khối.");
        }
    }

    private void requireActiveProperty(Property property) {
        if (!"ACTIVE".equalsIgnoreCase(property.getStatus())
                || (property.getRegistration() != null && property.getRegistration().getStatus() != RegistrationStatus.APPROVED)) {
            throw new AppException("Nhà trọ chưa được phê duyệt hoặc chưa hoạt động.", HttpStatus.CONFLICT);
        }
    }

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

    private RentalContract ownedContractForUpdate(Long id) {
        return contracts.findByIdAndOwnerId(id, auth.getCurrentUser().getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hợp đồng của bạn."));
    }

    private boolean checkLocalToken(String token, String origin, String remoteAddress) {
        boolean local = token.startsWith(LOCAL_SIGNING_TOKEN_PREFIX);
        if (local && !signingOtp.allowLocalLink(origin, remoteAddress)) throw unavailableSigningLink();
        return local;
    }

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

    private String tenantPhone(RentalContractRequest details) {
        String phone = PhoneVerificationService.normalize(Objects.toString(details.tenantPhone(), "").replaceAll("[()]", ""));
        if (phone.isEmpty()) throw new BadRequestException("Hợp đồng cần có số điện thoại Việt Nam của người thuê để nhận mã OTP ký.");
        return phone;
    }

    private String ownerPhone() {
        String phone = PhoneVerificationService.normalize(auth.getCurrentUser().getPhoneNumber());
        if (phone.isEmpty()) throw new BadRequestException("Cập nhật số điện thoại tài khoản chủ trọ để nhận mã ký hợp đồng.");
        return phone;
    }

    private ResourceNotFoundException unavailableSigningLink() {
        return new ResourceNotFoundException("Liên kết ký không khả dụng. Hãy kiểm tra lại hoặc đề nghị chủ trọ gửi link mới.");
    }

    private void requireSystemContract(RentalContract contract) {
        if (contract.effectiveSourceType() == ContractSource.EXTERNAL_UPLOADED) {
            throw new AppException("Hợp đồng tải lên từ bên ngoài không sử dụng chữ ký điện tử của NestHub.", HttpStatus.CONFLICT);
        }
    }

    private void requireOwnerSignature(RentalContract contract) {
        if (contract.getOwnerSignatureJson() == null) {
            throw new AppException("Chủ trọ cần ký hợp đồng trước khi mời người thuê ký.", HttpStatus.CONFLICT);
        }
    }

    private void requireActive(RentalContract contract) {
        if (contract.getSheetLeaseKey() != null) {
            throw new AppException("Hợp đồng tạm từ Google Sheets chỉ dùng để quản lý.", HttpStatus.CONFLICT);
        }
        if (!OPEN_STATUSES.contains(contract.getStatus())) {
            throw new AppException("Hợp đồng đã kết thúc và không thể ký thêm.", HttpStatus.CONFLICT);
        }
    }

    private String requireDocumentVersion(RentalContract contract, String requestedHash) {
        String documentHash = documentHash(contract);
        if (!documentHash.equals(requestedHash)) {
            throw new AppException("Phiên bản hợp đồng đã thay đổi. Vui lòng mở lại hợp đồng trước khi ký.", HttpStatus.CONFLICT);
        }
        return documentHash;
    }

    private String sign(Integer signerId, String name, String hash, ContractSigningOtp.Verification verification) {
        var signature = new SignatureView(name.trim(), Instant.now(), "OTP", List.of());
        return json.writeValueAsString(new SignatureAudit(signerId, hash, signature, verification.phone(), verification.reference()));
    }

    private String documentHash(RentalContract contract) {
        return hash(json.writeValueAsString(Arrays.asList(contract.getId(), contract.getRoomNumber(), contract.getPropertyName(),
                contract.getPropertyAddress(), contract.getStartDate(), contract.getEndDate(), contract.getCreatedAt(),
                contract.getDetailsJson())));
    }

    private static String hash(String value) {
        return hashBytes(value.getBytes(StandardCharsets.UTF_8));
    }

    private static String hashBytes(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private static String trimOrNull(String value) {
        if (value == null) return null;
        String t = value.trim();
        return t.isEmpty() ? null : t;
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
