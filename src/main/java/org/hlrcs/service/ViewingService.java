package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.ViewingRequests.Create;
import org.hlrcs.dto.request.ViewingRequests.Cancel;
import org.hlrcs.dto.request.ViewingRequests.Decision;
import org.hlrcs.dto.request.ViewingRequests.BatchApproval;
import org.hlrcs.dto.request.ViewingRequests.ApprovalItem;
import org.hlrcs.dto.response.ViewingResponses.*;
import org.hlrcs.entity.Booking;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.User;
import org.hlrcs.entity.ViewingNotification;
import org.hlrcs.entity.ViewingNotification.Event;
import org.hlrcs.entity.enums.BookingStatus;
import org.hlrcs.exception.AppException;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.exception.ResourceNotFoundException;
import org.hlrcs.repository.BookingRepository;
import org.hlrcs.repository.RoomTypeRepository;
import org.hlrcs.repository.RoomRepository;
import org.hlrcs.repository.UserRepository;
import org.hlrcs.repository.ViewingNotificationRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ViewingService {
    private final RealtimeOutbox realtime;
    private static final ZoneId VIEWING_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int BOOKING_LEAD_MINUTES = 30;
    private static final int REVIEW_LEAD_MINUTES = 15;
    private static final String EXPIRATION_REASON = "Quá hạn xác nhận. Chủ trọ chưa duyệt lịch trước giờ hẹn 15 phút.";
    private static final EnumSet<BookingStatus> OPEN = EnumSet.of(BookingStatus.PENDING, BookingStatus.APPROVED);

    private final AuthService auth;
    private final UserRepository users;
    private final RoomTypeRepository roomTypes;
    private final AccommodationService accommodations;
    private final RoomRepository rooms;
    private final BookingRepository bookings;
    private final ViewingNotificationRepository notifications;
    private final ApplicationEventPublisher events;
    private final ViewingSmsReminders smsReminders;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Viewing create(Create request) {
        // Serialize requests from the same account, including retries arriving on another server.
        var renter = users.findForRegistrationUpdate(currentId()).orElseThrow(ViewingService::missing);
        // Lấy đúng loại phòng còn công khai, rồi kiểm tra người đặt có phải chủ nhà trọ đó hay không.
        var type = publicType(request.propertyId(), request.roomTypeId());
        var owner = type.getProperty().getOwner();
        if (owner.getUserId().equals(renter.getUserId())) {
            throw new BadRequestException("Bạn không thể gửi lịch xem nhà trọ của mình.");
        }

        var date = request.scheduledDate().withSecond(0).withNano(0);
        String phone = contactPhone(request.contactPhone());
        String name = request.contactName().strip();
        String note = optionalText(request.note());
        // Khi người dùng gửi lại cùng lịch và nội dung liên hệ, trả về bản ghi đã có để tránh tạo trùng.
        var existing = bookings.findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateOrderByBookingIdDesc(
                renter.getUserId(), type.getRoomTypeId(), date).orElse(null);
        if (existing != null) {
            if (name.equals(existing.getContactName()) && phone.equals(existing.getContactPhone())
                    && Objects.equals(note, existing.getNote())) return Viewing.from(existing);
            if (OPEN.contains(existing.getStatus())) {
                throw new AppException("Bạn đã có yêu cầu xem loại phòng này vào cùng thời điểm.", HttpStatus.CONFLICT);
            }
        }
        var now = LocalDateTime.now(VIEWING_ZONE);
        validateDate(date, now);
        if (pendingFor(renter.getUserId(), type.getRoomTypeId()).isPresent()) {
            throw new AppException("Bạn đã có lịch chờ xác nhận. Vui lòng cập nhật lịch đó.", HttpStatus.CONFLICT);
        }

        // Ghi lịch PENDING, thông báo cho chủ trọ và đưa lời nhắc SMS vào hàng đợi. Lịch xem chưa giữ phòng.
        var booking = bookings.save(Booking.builder().renter(renter).roomType(type).scheduledDate(date)
                .contactName(name).contactPhone(phone).note(note).status(BookingStatus.PENDING).createdAt(now).build());
        notify(booking, owner, Event.REQUESTED, "Bạn có yêu cầu xem phòng mới.");
        smsReminders.enqueue(booking);
        return Viewing.from(booking);
    }

    @Transactional(readOnly = true)
    public Viewing pending(Integer propertyId, Integer roomTypeId) {
        return pendingFor(currentId(), roomTypeId)
                .filter(booking -> booking.getRoomType().getProperty().getPropertyId().equals(propertyId))
                .map(Viewing::from).orElse(null);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Viewing update(Integer id, Create request) {
        Integer renterId = currentId();
        if (!bookings.existsByBookingIdAndRenter_UserId(id, renterId)) throw missing();
        var booking = bookings.findForDecision(id).orElseThrow(ViewingService::missing);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new AppException("Lịch đã được xử lý và không thể cập nhật.", HttpStatus.CONFLICT);
        }

        // Coordinate the date check with new requests and other edits from the same renter.
        users.findForRegistrationUpdate(renterId).orElseThrow(ViewingService::missing);
        var type = booking.getRoomType();
        if (!type.getRoomTypeId().equals(request.roomTypeId())
                || !type.getProperty().getPropertyId().equals(request.propertyId())) throw missing();
        publicType(request.propertyId(), request.roomTypeId());

        var date = request.scheduledDate().withSecond(0).withNano(0);
        validateDate(date, LocalDateTime.now(VIEWING_ZONE));
        if (bookings.existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot(
                renterId, type.getRoomTypeId(), date, OPEN, id)) {
            throw new AppException("Bạn đã có yêu cầu xem loại phòng này vào cùng thời điểm.", HttpStatus.CONFLICT);
        }

        requireReviewWindow(booking, LocalDateTime.now(VIEWING_ZONE));
        booking.setScheduledDate(date);
        booking.setContactName(request.contactName().strip());
        booking.setContactPhone(contactPhone(request.contactPhone()));
        booking.setNote(optionalText(request.note()));
        // Khách sửa lịch chờ thì đề xuất cũ hết hiệu lực, tránh xác nhận nhầm giờ đã thay đổi.
        clearOffer(booking);
        publishChange(booking);
        return Viewing.from(booking);
    }

    @Transactional(readOnly = true)
    public ViewingPage list(BookingStatus status, int page, String query, String sort) {
        Integer userId = currentId();
        var pageable = page(page, "bookingId");
        String q = query == null ? "" : query.strip().toLowerCase(java.util.Locale.ROOT);
        if (q.length() > 100) throw new BadRequestException("Từ khóa tối đa 100 ký tự.");
        var ordering = switch (sort == null ? "newest" : sort) {
            case "newest" -> Sort.by(Sort.Direction.DESC, "bookingId");
            case "oldest" -> Sort.by("bookingId");
            case "appointment" -> Sort.by("scheduledDate", "bookingId");
            default -> throw new BadRequestException("Thứ tự sắp xếp không hợp lệ.");
        };
        var result = bookings.searchMine(userId, status, q, PageRequest.of(pageable.getPageNumber(), 20, ordering));
        var items = result.map(Viewing::from).getContent();
        var covers = accommodations.publicCoverImages(items.stream().map(Viewing::roomTypeId).distinct().toList());
        var rooms = new java.util.HashMap<Integer, ViewingRoom>();
        for (var booking : result.getContent()) {
            var type = booking.getRoomType();
            rooms.put(type.getRoomTypeId(), new ViewingRoom(type.getPrice(), type.getAreaSqm(), type.getProperty().getAddress()));
        }
        var counts = new java.util.EnumMap<BookingStatus, Long>(BookingStatus.class);
        for (var row : bookings.countMine(userId)) counts.put((BookingStatus) row[0], ((Number) row[1]).longValue());
        long upcoming = bookings.countByRenter_UserIdAndStatusAndScheduledDateAfter(userId, BookingStatus.APPROVED, LocalDateTime.now(VIEWING_ZONE));
        long total = counts.values().stream().mapToLong(Long::longValue).sum();
        return new ViewingPage(items, result.hasNext(), covers, rooms,
                new ViewingSummary(counts, upcoming, total - upcoming - counts.getOrDefault(BookingStatus.PENDING, 0L)));
    }

    @Transactional(readOnly = true)
    public Viewing detail(Integer id) {
        return bookings.findByBookingIdAndRenter_UserId(id, currentId()).map(Viewing::from)
                .orElseThrow(ViewingService::missing);
    }

    @Transactional
    public Viewing cancel(Integer id, Cancel request) {
        var renter = auth.getCurrentUser();
        if (!bookings.existsByBookingIdAndRenter_UserId(id, renter.getUserId())) throw missing();
        var booking = bookings.findForDecision(id).orElseThrow(ViewingService::missing);
        // Chỉ người gửi được rút lịch của mình khi lịch vẫn còn chờ và trong thời hạn xử lý.
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new AppException("Chỉ lịch đang chờ xác nhận mới có thể hủy.", HttpStatus.CONFLICT);
        }

        var now = LocalDateTime.now(VIEWING_ZONE);
        requireReviewWindow(booking, now);
        booking.setStatus(BookingStatus.CANCELLED);
        booking.setProcessedBy(renter);
        booking.setProcessedAt(now);
        booking.setDecisionReason(optionalText(request.reason()));
        clearOffer(booking);
        notify(booking, booking.getRoomType().getProperty().getOwner(), Event.CANCELLED,
                "Người đặt đã hủy lịch xem phòng.");
        return Viewing.from(booking);
    }

    @Transactional
    public Viewing decide(Integer id, Decision request) {
        return decide(id, request, auth.getCurrentUser());
    }

    @Transactional
    public List<Viewing> approveBatch(BatchApproval request) {
        if (!request.from().toLocalDate().equals(request.to().toLocalDate()) || !request.to().isAfter(request.from())) {
            throw new BadRequestException("Chọn khung giờ hợp lệ trong cùng một ngày.");
        }
        if (request.items().stream().map(ApprovalItem::bookingId).distinct().count() != request.items().size()) {
            throw new BadRequestException("Danh sách có yêu cầu trùng lặp.");
        }
        for (var item : request.items()) {
            var scheduledMinute = item.expectedScheduledDate().withSecond(0).withNano(0);
            if (scheduledMinute.isBefore(request.from()) || scheduledMinute.isAfter(request.to())) {
                throw new BadRequestException("Có yêu cầu nằm ngoài khung giờ đã chọn.");
            }
        }
        var host = auth.getCurrentUser();
        return request.items().stream().sorted(Comparator.comparing(ApprovalItem::bookingId))
                .map(item -> decide(item.bookingId(), new Decision(BookingStatus.APPROVED, null, item.expectedScheduledDate()), host))
                .toList();
    }

    /** Explicit snapshot of the displayed day: do not silently touch newly arrived or edited requests. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public List<Viewing> applyAvailability(org.hlrcs.dto.request.ViewingRequests.Availability request) {
        var now = LocalDateTime.now(VIEWING_ZONE);
        if (!Boolean.TRUE.equals(request.vacanciesConfirmed()))
            throw new BadRequestException("Vui lòng kiểm tra tình trạng phòng trống thực tế trước khi xác nhận.");
        if (!request.from().equals(request.from().withSecond(0).withNano(0))
                || !request.to().equals(request.to().withSecond(0).withNano(0))
                || !request.from().toLocalDate().equals(request.to().toLocalDate()) || !request.to().isAfter(request.from())
                || !request.from().isAfter(now.plusMinutes(BOOKING_LEAD_MINUTES)))
            throw new BadRequestException("Chọn khung giờ trong cùng ngày, bắt đầu cách hiện tại hơn 30 phút.");
        validateDate(request.to(), now);
        var all = java.util.stream.Stream.concat(request.approvals().stream(), request.offers().stream())
                .sorted(Comparator.comparing(org.hlrcs.dto.request.ViewingRequests.ScheduleItem::bookingId)).toList();
        if (all.isEmpty() || all.size() > 100 || all.stream().map(i -> i.bookingId()).distinct().count() != all.size())
            throw new BadRequestException("Chọn từ 1 đến 100 yêu cầu khác nhau cho mỗi lượt.");
        var host = auth.getCurrentUser();
        var approvalIds = request.approvals().stream().map(i -> i.bookingId()).collect(java.util.stream.Collectors.toSet());
        var result = new java.util.ArrayList<Viewing>();
        for (var item : all) {
            if (!bookings.existsByBookingIdAndRoomType_Property_Owner_UserId(item.bookingId(), host.getUserId())) throw missing();
            var booking = bookings.findForDecision(item.bookingId()).orElseThrow(ViewingService::missing);
            if (!booking.getRoomType().getProperty().getOwner().getUserId().equals(host.getUserId())) throw missing();
            if (booking.getStatus() != BookingStatus.PENDING || !booking.getScheduledDate().equals(item.expectedScheduledDate())
                    || booking.getOfferRevision() != item.expectedOfferRevision())
                throw new AppException("Yêu cầu vừa thay đổi. Vui lòng tải lại danh sách trước khi xác nhận.", HttpStatus.CONFLICT);
            requireReviewWindow(booking, now);
            if (!booking.getScheduledDate().toLocalDate().equals(request.from().toLocalDate()))
                throw new BadRequestException("Chỉ xử lý yêu cầu thuộc ngày đã chọn.");
            // Duyệt lịch nằm trong khung giờ rảnh. Với lịch nằm ngoài khung, chủ trọ có thể đề xuất giờ đầu khung.
            boolean inside = !booking.getScheduledDate().isBefore(request.from()) && !booking.getScheduledDate().isAfter(request.to());
            publicType(booking.getRoomType().getProperty().getPropertyId(), booking.getRoomType().getRoomTypeId());
            requireVacancy(booking);
            if (approvalIds.contains(item.bookingId())) {
                if (!inside) throw new BadRequestException("Có yêu cầu xác nhận nằm ngoài giờ rảnh.");
                result.add(decide(item.bookingId(), new Decision(BookingStatus.APPROVED, null, item.expectedScheduledDate()), host));
            } else {
                if (inside) throw new BadRequestException("Chỉ đề xuất đổi giờ cho yêu cầu ngoài giờ rảnh.");
                // One concrete appointment at the beginning of the host's free interval; no reservation.
                booking.setOfferFrom(request.from()); booking.setOfferTo(request.to());
                // Khách có thể trả lời đến trước thời điểm hết hạn, sớm hơn giờ mới 30 phút.
                booking.setOfferExpiresAt(request.from().minusMinutes(BOOKING_LEAD_MINUTES));
                booking.setOfferRevision(booking.getOfferRevision() + 1);
                notify(booking, booking.getRenter(), Event.TIME_OFFERED,
                        "Chủ trọ rảnh từ " + request.from().toLocalTime() + " đến " + request.to().toLocalTime()
                        + " ngày " + request.from().toLocalDate() + ". Đồng ý để đổi lịch sang " + request.from().toLocalTime()
                        + " và được xác nhận ngay, hoặc chọn ngày khác.");
                result.add(Viewing.from(booking));
            }
        }
        return result;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Viewing respondOffer(Integer id, org.hlrcs.dto.request.ViewingRequests.OfferResponse request) {
        var renterId = currentId();
        if (!bookings.existsByBookingIdAndRenter_UserId(id, renterId)) throw missing();
        var booking = bookings.findForDecision(id).orElseThrow(ViewingService::missing);
        if (request.accept() && booking.getStatus() == BookingStatus.APPROVED && booking.getOfferFrom() != null
                && booking.getOfferRevision() == request.revision() && booking.getScheduledDate().equals(booking.getOfferFrom()))
            return Viewing.from(booking); // Response retry after a lost network reply.
        // Đối chiếu phiên bản đề xuất để phản hồi từ thông báo cũ không ghi đè lần đổi giờ mới hơn.
        if (booking.getStatus() != BookingStatus.PENDING || booking.getOfferFrom() == null || booking.getOfferRevision() != request.revision())
            throw new AppException("Đề xuất đã thay đổi hoặc đã được xử lý. Vui lòng tải lại.", HttpStatus.CONFLICT);
        var now = LocalDateTime.now(VIEWING_ZONE);
        requireReviewWindow(booking, now);
        var host = booking.getRoomType().getProperty().getOwner();
        // Khách từ chối giờ mới thì hủy yêu cầu hiện tại và báo lại cho chủ trọ.
        if (!request.accept()) {
            notify(booking, host, Event.OFFER_DECLINED, "Người đặt không đồng ý giờ đề xuất và muốn chọn ngày khác.");
            clearOffer(booking);
            // End the old request so it cannot expire or be approved while the renter selects another day.
            booking.setStatus(BookingStatus.CANCELLED); booking.setProcessedBy(booking.getRenter()); booking.setProcessedAt(now);
            booking.setDecisionReason("Người đặt từ chối giờ đề xuất và chọn lịch khác.");
            return Viewing.from(booking);
        }
        validateDate(booking.getOfferFrom(), now);
        publicType(booking.getRoomType().getProperty().getPropertyId(), booking.getRoomType().getRoomTypeId());
        requireVacancy(booking);
        users.findForRegistrationUpdate(renterId).orElseThrow(ViewingService::missing);
        if (bookings.existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot(
                renterId, booking.getRoomType().getRoomTypeId(), booking.getOfferFrom(), OPEN, id))
            throw new AppException("Bạn đã có lịch vào giờ đề xuất này.", HttpStatus.CONFLICT);
        // Sau khi kiểm tra phòng trống và lịch trùng, xác nhận cùng mã lịch tại giờ bắt đầu của đề xuất.
        booking.setScheduledDate(booking.getOfferFrom()); booking.setStatus(BookingStatus.APPROVED);
        booking.setProcessedBy(host); booking.setProcessedAt(now);
        booking.setDecisionReason("Người đặt đồng ý giờ rảnh do chủ trọ đề xuất.");
        notify(booking, booking.getRenter(), Event.APPROVED, "Đã đổi giờ và xác nhận lịch theo đề xuất của chủ trọ.");
        notify(booking, host, Event.OFFER_ACCEPTED, "Người đặt đã chấp nhận giờ rảnh. Lịch xem phòng đã được xác nhận.");
        return Viewing.from(booking);
    }

    private void requireVacancy(Booking booking) {
        var type = booking.getRoomType();
        if (rooms.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc(type, type.getProperty(), "VACANT").isEmpty())
            throw new AppException("Loại phòng này đã hết phòng trống. Chủ trọ cần cập nhật lại tình trạng phòng.", HttpStatus.CONFLICT);
    }

    private static void clearOffer(Booking booking) {
        booking.setOfferFrom(null); booking.setOfferTo(null); booking.setOfferExpiresAt(null);
    }

    private Viewing decide(Integer id, Decision request, User host) {
        // Scope before locking so another host cannot use this endpoint to lock a foreign request.
        if (!bookings.existsByBookingIdAndRoomType_Property_Owner_UserId(id, host.getUserId())) throw missing();
        var booking = bookings.findForDecision(id).orElseThrow(ViewingService::missing);
        if (!booking.getRoomType().getProperty().getOwner().getUserId().equals(host.getUserId())) throw missing();

        var decision = request.status();
        if (decision != BookingStatus.APPROVED && decision != BookingStatus.REJECTED) {
            throw new BadRequestException("Chỉ được xác nhận hoặc từ chối yêu cầu.");
        }
        String reason = optionalText(request.reason());
        if (decision == BookingStatus.REJECTED && reason == null) {
            throw new BadRequestException("Vui lòng nhập lý do từ chối.");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new AppException("Yêu cầu này đã được xử lý. Vui lòng tải lại kết quả.", HttpStatus.CONFLICT);
        }
        if (decision == BookingStatus.APPROVED && booking.getOfferFrom() != null)
            throw new AppException("Đang chờ người đặt trả lời giờ đề xuất. Vui lòng chờ phản hồi.", HttpStatus.CONFLICT);
        if (request.expectedScheduledDate() != null && !request.expectedScheduledDate().equals(booking.getScheduledDate())) {
            throw new AppException("Khách vừa đổi giờ hẹn. Vui lòng tải lại lịch trước khi phản hồi.", HttpStatus.CONFLICT);
        }
        requireReviewWindow(booking, LocalDateTime.now(VIEWING_ZONE));

        var type = booking.getRoomType();
        // Duyệt lịch cần ít nhất một phòng VACANT đang hiển thị công khai, đúng nhà trọ và đúng loại phòng.
        if (decision == BookingStatus.APPROVED
                && rooms.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc(type, type.getProperty(), "VACANT").isEmpty()) {
            throw new AppException("Loại phòng này đã hết phòng trống. Vui lòng tải lại trước khi xử lý.", HttpStatus.CONFLICT);
        }

        var now = LocalDateTime.now(VIEWING_ZONE);
        requireReviewWindow(booking, now);
        // Lưu quyết định của chủ trọ và ghi nhận người xử lý trước khi thông báo kết quả cho người thuê.
        booking.setStatus(decision);
        booking.setDecisionReason(reason);
        booking.setProcessedBy(host);
        booking.setProcessedAt(now);
        clearOffer(booking);
        if (decision == BookingStatus.APPROVED) {
            notify(booking, booking.getRenter(), Event.APPROVED, "Chủ trọ đã xác nhận lịch xem phòng của bạn.");
        } else {
            notify(booking, booking.getRenter(), Event.REJECTED, "Chủ trọ đã từ chối lịch xem phòng của bạn.");
        }
        return Viewing.from(booking);
    }

    @Transactional(readOnly = true)
    public Inbox inbox(boolean unread, int page) {
        var id = currentId();
        var pageable = page(page, "notificationId");
        var result = unread ? notifications.findByRecipient_UserIdAndReadFalse(id, pageable)
                : notifications.findByRecipient_UserId(id, pageable);
        return new Inbox(result.map(Notification::from).getContent(), result.hasNext(),
                notifications.countByRecipient_UserIdAndReadFalse(id));
    }

    @Transactional
    public Notification markRead(Integer id) {
        var notification = notifications.findByNotificationIdAndRecipient_UserId(id, currentId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông báo."));
        notification.setRead(true);
        realtime.record("notification.changed","v"+notification.getNotificationId(),List.of("user:"+notification.getRecipient().getUserId()));
        events.publishEvent(new ViewingUpdates.Changed(notification.getRecipient().getUserId()));
        return Notification.from(notification);
    }

    private void notify(Booking booking, User recipient, Event event, String content) {
        var notification=notifications.save(ViewingNotification.builder().booking(booking).recipient(recipient)
                .event(event).occurrence(event == Event.TIME_OFFERED || event == Event.OFFER_DECLINED || event == Event.OFFER_ACCEPTED ? booking.getOfferRevision() : 0)
                .content(content + " Nhà trọ: " + booking.getRoomType().getProperty().getName())
                .createdAt(LocalDateTime.now(VIEWING_ZONE)).build());
        realtime.record("notification.changed","v"+notification.getNotificationId(),List.of("user:"+recipient.getUserId()));
        publishChange(booking);
    }

    private void publishChange(Booking booking) {
        // Báo thay đổi lịch cho cả người thuê và chủ trọ để hai màn hình tải lại đúng yêu cầu.
        realtime.record("booking.updated",booking.getBookingId(),java.util.List.of("user:"+booking.getRenter().getUserId(),"user:"+booking.getRoomType().getProperty().getOwner().getUserId()));
        events.publishEvent(new ViewingUpdates.Changed(booking.getRenter().getUserId()));
        events.publishEvent(new ViewingUpdates.Changed(booking.getRoomType().getProperty().getOwner().getUserId()));
    }

    private java.util.Optional<Booking> pendingFor(Integer renterId, Integer roomTypeId) {
        return bookings.findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc(
                renterId, roomTypeId, BookingStatus.PENDING);
    }

    private RoomType publicType(Integer propertyId, Integer roomTypeId) {
        return roomTypes.findOne(PublicAccommodationPolicy.visible().and((root, query, cb) -> cb.and(
                cb.equal(root.get("roomTypeId"), roomTypeId),
                cb.equal(root.get("property").get("propertyId"), propertyId))))
                .orElseThrow(() -> new ResourceNotFoundException("Nhà trọ hoặc loại phòng không còn được công khai."));
    }

    @Scheduled(fixedDelayString = "${app.viewing.expiration-interval-ms:5000}",
               initialDelayString = "${app.viewing.expiration-initial-delay-ms:5000}")
    @Transactional
    public void expirePending() {
        var now = LocalDateTime.now(VIEWING_ZONE);
        // Lịch thường hết hạn duyệt trước giờ hẹn 15 phút. Lịch có đề xuất dùng hạn phản hồi của đề xuất.
        var cutoff = now.plusMinutes(REVIEW_LEAD_MINUTES);
        var dueIds = new java.util.HashSet<>(bookings.findReviewDueIds(BookingStatus.PENDING, cutoff, PageRequest.of(0, 50)));
        dueIds.addAll(bookings.findOfferDueIds(BookingStatus.PENDING,now,PageRequest.of(0,50)));
        for (Integer id : dueIds.stream().sorted().toList()) {
            var booking = bookings.findForDecision(id).orElse(null);
            if (booking == null || booking.getStatus() != BookingStatus.PENDING
                    || (booking.getOfferFrom() == null ? booking.getScheduledDate().isAfter(cutoff) : booking.getOfferExpiresAt().isAfter(now))) continue;

            booking.setStatus(BookingStatus.CANCELLED);
            booking.setProcessedAt(now);
            booking.setDecisionReason(booking.getOfferFrom() == null ? EXPIRATION_REASON : "Hết hạn phản hồi giờ rảnh của chủ trọ.");
            clearOffer(booking);
            notify(booking, booking.getRenter(), Event.EXPIRED, "Lịch xem phòng đã tự hủy vì quá hạn xác nhận.");
        }
    }

    private static void requireReviewWindow(Booking booking, LocalDateTime now) {
        if (booking.getOfferFrom() != null ? !booking.getOfferExpiresAt().isAfter(now)
                : !booking.getScheduledDate().isAfter(now.plusMinutes(REVIEW_LEAD_MINUTES))) {
            throw new AppException(EXPIRATION_REASON, HttpStatus.CONFLICT);
        }
    }

    private static void validateDate(LocalDateTime date, LocalDateTime now) {
        // Tính theo giờ Việt Nam: đặt trước ít nhất 30 phút và ngày hẹn không quá 30 ngày kể từ hôm nay.
        if (date.isBefore(now.plusMinutes(BOOKING_LEAD_MINUTES)) || date.toLocalDate().isAfter(now.toLocalDate().plusDays(30))) {
            throw new BadRequestException("Chọn giờ hẹn cách hiện tại ít nhất 30 phút và tối đa 30 ngày tới theo giờ Việt Nam.");
        }
    }

    private static String contactPhone(String value) {
        String phone = value.replaceAll("[\\s.()-]", "");
        if (!phone.matches("(?:0|\\+84)[35789]\\d{8}")) {
            throw new BadRequestException("Số điện thoại liên hệ không hợp lệ.");
        }
        return phone.startsWith("+84") ? "0" + phone.substring(3) : phone;
    }

    private Integer currentId() {
        return auth.getCurrentUser().getUserId();
    }

    private static PageRequest page(int page, String idColumn) {
        if (page < 0 || page > Integer.MAX_VALUE / 20) throw new BadRequestException("Trang không hợp lệ.");
        return PageRequest.of(page, 20, Sort.by(Sort.Direction.DESC, idColumn));
    }

    private static String optionalText(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

    private static ResourceNotFoundException missing() {
        return new ResourceNotFoundException("Không tìm thấy yêu cầu xem phòng.");
    }
}
