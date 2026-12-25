# M11 · Xem phòng và lịch hẹn

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/scripts/check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00194 main](../../frontend/scripts/check-host-viewings.cjs#L18) | — | — | — | — | — | `!actual.data.properties.length && !actual.data.pendingRegistrationCount` · `response.status === 200` · `width === 390` · `[1920, 390].includes(width)` |

## [frontend/src/components/ProfileUpcomingViewings.jsx](../../frontend/src/components/ProfileUpcomingViewings.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00717 ProfileUpcomingViewings](../../frontend/src/components/ProfileUpcomingViewings.jsx#L22) | — | `{ items, error, reload }` | `JSXElement` | [H03561 formatViewingSlot](../../frontend/src/services/viewings.js#L71)<br>[H03567 viewingOfferLink](../../frontend/src/services/viewings.js#L111)<br>[H03566 viewingLink](../../frontend/src/services/viewings.js#L105) | — | `error` · `items === undefined` · `!items.length` · `item.status==='PENDING'&&item.offerFrom` |

## [frontend/src/components/ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01144 ViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L22) | — | `{item, host=false, onResult, onBusy}` | `ArrowFunctionExpression` · `NullLiteral` · `JSXElement` | [H03524 subscribeUiClock](../../frontend/src/services/ui-clock.js#L25)<br>[H03525 stopUiClock](../../frontend/src/services/ui-clock.js#L35)<br>[H03564 hasViewingOffer](../../frontend/src/services/viewings.js#L93)<br>[H03565 canRespondViewingOffer](../../frontend/src/services/viewings.js#L99)<br>[H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59)<br>[H01145 respond](../../frontend/src/components/ViewingOffer.jsx#L40) | — | `!hasViewingOffer(item)` · `host` · `available` · `busy` |
| [H01145 respond](../../frontend/src/components/ViewingOffer.jsx#L40) | [H01144 ViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L22) · [E01204](../../frontend/src/components/ViewingOffer.jsx#L56) · [E01205](../../frontend/src/components/ViewingOffer.jsx#L57) | `accept` | — | [H03579 viewingApi.respondOffer](../../frontend/src/services/viewings.js#L190) | — | `inFlight.current&#124;&#124;!available` · `!accept&&!onResult` · `err` |

## [frontend/src/components/ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29) | [H00681 MemberBell](../../frontend/src/components/NotificationBell.jsx#L39)<br>[H00687 GeneralPreview](../../frontend/src/components/NotificationBell.jsx#L119)<br>[H01151 ViewingDetails](../../frontend/src/components/ViewingUI.jsx#L93)<br>[H01937 useUpcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L23)<br>[H02268 HostViewingDetail](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L108)<br>[H02349 BookingDetail](../../frontend/src/pages/public/BookingsPage.jsx#L56)<br>[H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148)<br>[H02407 NoticeViewing](../../frontend/src/pages/public/NotificationsPage.jsx#L61)<br>[H02409 PropertySupplement](../../frontend/src/pages/public/NotificationsPage.jsx#L84) | `load, key, {liveTypes}={}` | `ArrowFunctionExpression` · `ObjectExpression` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19)<br>[H01152 load](../../frontend/src/components/ViewingUI.jsx#L101) | — | `!controller.signal.aborted` · `previous?.key === key && previous.data !== undefined` · `state?.key === key` |
| [H01147 reload](../../frontend/src/components/ViewingUI.jsx#L39) | — | — | `CallExpression` | — | — | — |
| [H01148 ViewingLoadState](../../frontend/src/components/ViewingUI.jsx#L60) | — | `{ error, retry }` | `ConditionalExpression` | — | — | `error` |
| [H01149 ViewingStatus](../../frontend/src/components/ViewingUI.jsx#L70) | — | `{ status }` | `JSXElement` | — | — | — |
| [H01150 CopyPhoneButton](../../frontend/src/components/ViewingUI.jsx#L80) | — | `{phone}` | `ConditionalExpression` | — | — | `phone` |
| [H01151 ViewingDetails](../../frontend/src/components/ViewingUI.jsx#L93) | — | `{ item, showAccommodationLink = false, host = false, onContactChange }` | `JSXElement` | [H02632 accommodationApi.detail](../../frontend/src/services/accommodations.js#L107)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29)<br>[H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59)<br>[H03569 accommodationViewingLink](../../frontend/src/services/viewings.js#L122) | — | `host` · `item.status==='APPROVED'` · `room?.price>0` · `phone` · `item.status==='CANCELLED'` · `item.processedAt` |
| [H01152 load](../../frontend/src/components/ViewingUI.jsx#L101) | [H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29) | `signal` | `CallExpression` | — | — | — |
| [H01153 ViewingPagination](../../frontend/src/components/ViewingUI.jsx#L120) | — | `{ page, hasNext, onPage }` | `NullLiteral` · `JSXElement` | — | — | `!page && !hasNext` |

## [frontend/src/components/detail/ViewingRequestForm.jsx](../../frontend/src/components/detail/ViewingRequestForm.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01367 ViewingRequestForm](../../frontend/src/components/detail/ViewingRequestForm.jsx#L25) | — | `{ item, user, pending, onClose, onSaved, onViewSaved }` | `JSXElement` | [H03558 viewingDateRange](../../frontend/src/services/viewings.js#L38)<br>[H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59)<br>[H03566 viewingLink](../../frontend/src/services/viewings.js#L105) | — | `pending` · `result` · `onViewSaved` · `busy` |
| [H01368 submit](../../frontend/src/components/detail/ViewingRequestForm.jsx#L46) | [E01583](../../frontend/src/components/detail/ViewingRequestForm.jsx#L87) | `event` | — | [H02621 detailPhone](../../frontend/src/services/accommodation-detail.js#L14)<br>[H03562 canScheduleViewing](../../frontend/src/services/viewings.js#L80)<br>[H03558 viewingDateRange](../../frontend/src/services/viewings.js#L38)<br>[H03572 viewingApi.update](../../frontend/src/services/viewings.js#L145)<br>[H03570 viewingApi.create](../../frontend/src/services/viewings.js#L133) | — | `inFlight.current` · `biểu thức tại dòng 27` · `pending` · `err` |

## [frontend/src/components/public-deposit/DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01627 DepositBookingDialog](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L37) | — | `{ room, roomDetail, canReserve, transferEnabled, method, onChangeMethod, busy, formError, onClearError, onSubmit, onClose, }` | `JSXElement` | [H01648 depositRoomName](../../frontend/src/components/public-deposit/public-deposit-helpers.js#L83)<br>[H01647 depositMoney](../../frontend/src/components/public-deposit/public-deposit-helpers.js#L70) | — | `busy` · `method === 'SEPAY_TRANSFER'` · `thumbUrl` · `fieldErrors.name` · `fieldErrors.phone` · `fieldErrors.email` · `!transferEnabled` · `transferEnabled` … |
| [H01628 handleFormSubmit](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L75) | [E02040](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L125) | `event` | — | [H01656 validateBookingForm](../../frontend/src/components/public-deposit/public-deposit-helpers.js#L237)<br>[H01655 normalizePhoneInput](../../frontend/src/components/public-deposit/public-deposit-helpers.js#L225)<br>[H00486 validateDepositContact](../../frontend/src/components/DepositContactFields.jsx#L22) | — | `Object.keys(errors).length === 0` · `invalid` · `invalidField` |

## [frontend/src/hooks/useUpcomingViewings.js](../../frontend/src/hooks/useUpcomingViewings.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01937 useUpcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L23) | [H02054 ProfilePage](../../frontend/src/pages/ProfilePage.jsx#L46) | — | `ObjectExpression` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H03557 canRequestViewing](../../frontend/src/services/viewings.js#L30)<br>[H02985 fetchProfileViewings](../../frontend/src/services/profile-viewings.js#L50)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29)<br>[H02983 upcomingViewings](../../frontend/src/services/profile-viewings.js#L28)<br>[H03524 subscribeUiClock](../../frontend/src/services/ui-clock.js#L25) | — | `allowed` · `data === undefined` |
| [H01938 load](../../frontend/src/hooks/useUpcomingViewings.js#L33) | — | `signal` | `ConditionalExpression` | — | — | `allowed` |

## [frontend/src/hooks/useViewingUpdates.js](../../frontend/src/hooks/useViewingUpdates.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01939 useViewingUpdates](../../frontend/src/hooks/useViewingUpdates.js#L16) | [H00614 HostPlanProvider](../../frontend/src/components/HostPlans.jsx#L110)<br>[H00812 RoomBillingPage](../../frontend/src/components/RoomBillingPage.jsx#L161)<br>[H02253 HostRoomsPage](../../frontend/src/pages/host/HostRoomsPage.jsx#L1168)<br>[H02281 HostViewingRequestsPage](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L452)<br>[H02342 DetailContent](../../frontend/src/pages/public/AccommodationDetailPage.jsx#L40)<br>[H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115)<br>[H02487 TenantBillsPage](../../frontend/src/pages/public/TenantBillsPage.jsx#L176) | `userId, onChange, types=[…]` | — | [H01933 useRealtime](../../frontend/src/hooks/useRealtime.js#L19) | — | — |

## [frontend/src/pages/host/HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02265 ViewingsNoProperty](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L31) | — | — | `JSXElement` | — | — | — |
| [H02266 ViewingDecision](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L41) | — | `{ item, availableRooms, onDecision, onRefresh, onBusy }` | `JSXElement` | [H03564 hasViewingOffer](../../frontend/src/services/viewings.js#L93)<br>[H03565 canRespondViewingOffer](../../frontend/src/services/viewings.js#L99)<br>[H03563 canReviewViewing](../../frontend/src/services/viewings.js#L86)<br>[H02267 decide](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L63) | — | `hasViewingOffer(item)` · `rejecting` · `busy` |
| [H02267 decide](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L63) | [H02266 ViewingDecision](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L41) · [E02965](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L84) · [E02968](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L93) | `status` | — | [H03580 viewingApi.decide](../../frontend/src/services/viewings.js#L196) | — | `inFlight.current` · `status === 'REJECTED' && !reason.trim()` · `status === 'REJECTED'` · `err` |
| [H02268 HostViewingDetail](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L108) | — | `{ item, canDecide, onDecision, onRefresh, onBusy, onContactChange }` | `JSXFragment` | [H03573 viewingApi.availability](../../frontend/src/services/viewings.js#L151)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29) | — | `error` · `availableRooms === undefined` · `availableRooms > 0` |
| [H02269 load](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L115) | — | `signal` | `CallExpression` | — | — | — |
| [H02270 dateKey](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L138) | [H02272 ViewingCalendar](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L153)<br>[H02276 moveMonth](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L290) | `date` | `CallExpression` | — | — | — |
| [H02271 displayDate](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L145) | [H02272 ViewingCalendar](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L153)<br>[H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205) | `key` | `CallExpression` | — | — | — |
| [H02272 ViewingCalendar](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L153) | — | `{ day, today, month, requests, properties, propertyColors, onDay, onMonth }` | `JSXElement` | [H02270 dateKey](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L138)<br>[H02271 displayDate](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L145) | — | `!byDay.has(key)` · `index === 6` · `key.startsWith(month)` · `key === today` |
| [H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205) | — | `{ data, property, selected, canDecide, onRefresh, onDecision }` | `LogicalExpression` · `JSXElement` | [H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H03558 viewingDateRange](../../frontend/src/services/viewings.js#L38)<br>[H03564 hasViewingOffer](../../frontend/src/services/viewings.js#L93)<br>[H03563 canReviewViewing](../../frontend/src/services/viewings.js#L86)<br>[H03565 canRespondViewingOffer](../../frontend/src/services/viewings.js#L99)<br>[H02271 displayDate](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L145)<br>[H02277 changeFilter](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L302)<br>[H02274 changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L264) | — | `/^\d{4}-(0[1-9]&#124;1[0-2])-(0[1-9]&#124;[12]\d&#124;3[01])$/.test(requestedDay &#124;&#124; '')` · `params.get('tab') === 'processed'` · `status === 'processed'` · `validWindow` · `hasViewingOffer(item)` · `property` · `filtered.length` · `busy` |
| [H02274 changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L264) | [H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205)<br>[H02275 chooseDay](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L279) · [E02983](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L355) · [E02991](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L391) · [E02992](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L396) · [E02996](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L398) · [E02997](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L399) | `updates` | — | — | — | `value` |
| [H02275 chooseDay](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L279) | [H02276 moveMonth](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L290) · [E02980](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L345) | `key` | — | [H02274 changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L264) | — | — |
| [H02276 moveMonth](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L290) | [E02981](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L345) | `delta` | — | [H02275 chooseDay](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L279)<br>[H02270 dateKey](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L138) | — | — |
| [H02277 changeFilter](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L302) | [H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205) · [E02982](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L353) · [E02984](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L359) · [E02985](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L365) · [E02986](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L366) | `setValue, value` | — | — | — | — |
| [H02278 approve](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L315) | [E03003](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L417) | — | — | [H03578 viewingApi.applyAvailability](../../frontend/src/services/viewings.js#L184) | — | `batchFlight.current &#124;&#124; busy &#124;&#124; !review &#124;&#124; !vacanciesConfirmed` · `reviewOutside.length` · `error` |
| [H02279 snapshot](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L325) | — | `item` | `ObjectExpression` | — | — | — |
| [H02280 ViewingsContent](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L430) | — | `{ data, propertyId, bookingId, onRefresh, onDecision, canDecide }` | `JSXElement` | — | — | `bookingId` · `biểu thức tại dòng 313` · `!data.properties.length` · `data.pendingRegistrationCount > 0` |
| [H02281 HostViewingRequestsPage](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L452) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H01939 useViewingUpdates](../../frontend/src/hooks/useViewingUpdates.js#L16)<br>[H02282 refresh](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L466)<br>[H02830 hostApi.viewing](../../frontend/src/services/host.js#L31)<br>[H02854 hostApi.viewings](../../frontend/src/services/host.js#L388) | — | `!Number.isSafeInteger(id)&#124;&#124;id<1` · `account.current!==owner` · `current.data` · `current.data.viewings.some(row=>row.bookingId===item.bookingId)` · `row.bookingId===item.bookingId` · `account.current===owner&&[401,403].includes(error.status)` · `!controller.signal.aborted` |
| [H02282 refresh](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L466) | [H02281 HostViewingRequestsPage](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L452) · [E03006](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L500) · [E03007](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L503) | — | `CallExpression` | — | — | — |
| [H02283 applyDecision](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L495) | [E03008](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L503) | `item` | `CallExpression` | — | — | `current.data` · `value.bookingId === item.bookingId` |

## [frontend/src/pages/public/BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02348 BookingEmpty](../../frontend/src/pages/public/BookingsPage.jsx#L36) | — | `{ filtered, onReset }` | `JSXElement` | — | — | `filtered` |
| [H02349 BookingDetail](../../frontend/src/pages/public/BookingsPage.jsx#L56) | — | `{ id, close, onSaved, initialCancel = false, initialReschedule = false }` | `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H03575 viewingApi.detail](../../frontend/src/services/viewings.js#L166)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29) | — | `editing && data && user` · `newSchedule` · `data` · `cancelError?.status === 409` · `busy` |
| [H02350 load](../../frontend/src/pages/public/BookingsPage.jsx#L79) | — | `signal` | `CallExpression` | — | — | — |
| [H02351 closeEditor](../../frontend/src/pages/public/BookingsPage.jsx#L86) | [E03169](../../frontend/src/pages/public/BookingsPage.jsx#L118) · [E03170](../../frontend/src/pages/public/BookingsPage.jsx#L118) | — | — | — | — | — |
| [H02352 cancel](../../frontend/src/pages/public/BookingsPage.jsx#L95) | [E03173](../../frontend/src/pages/public/BookingsPage.jsx#L121) | `event` | — | [H03576 viewingApi.cancel](../../frontend/src/services/viewings.js#L172) | — | `cancelling.current` · `err` |
| [H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) | — | — | `Identifier` · `ArrowFunctionExpression` · `JSXElement` | [H02874 fetchMemberBookings](../../frontend/src/services/member-bookings.js#L22)<br>[H01146 useViewingData](../../frontend/src/components/ViewingUI.jsx#L29)<br>[H02355 count](../../frontend/src/pages/public/BookingsPage.jsx#L186)<br>[H02356 update](../../frontend/src/pages/public/BookingsPage.jsx#L196)<br>[H03331 money](../../frontend/src/services/room-types.js#L32)<br>[H03561 formatViewingSlot](../../frontend/src/services/viewings.js#L71)<br>[H03567 viewingOfferLink](../../frontend/src/services/viewings.js#L111)<br>[H02357 openCancellation](../../frontend/src/pages/public/BookingsPage.jsx#L209)<br>[H03569 accommodationViewingLink](../../frontend/src/services/viewings.js#L122) | — | `Object.hasOwn(viewingStatuses, params.get('status'))` · `Number.isSafeInteger(rawPage) && rawPage >= 0` · `['oldest', 'appointment'].includes(params.get('sort'))` · `search === q` · `search.trim()` · `counts` · `value` · `!data` … |
| [H02354 load](../../frontend/src/pages/public/BookingsPage.jsx#L177) | — | `signal` | `CallExpression` | — | — | — |
| [H02355 count](../../frontend/src/pages/public/BookingsPage.jsx#L186) | [H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) | `value` | `ConditionalExpression` | — | — | `counts` |
| [H02356 update](../../frontend/src/pages/public/BookingsPage.jsx#L196) | [H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) · [E03182](../../frontend/src/pages/public/BookingsPage.jsx#L243) · [E03184](../../frontend/src/pages/public/BookingsPage.jsx#L246) · [E03189](../../frontend/src/pages/public/BookingsPage.jsx#L273) · [E03190](../../frontend/src/pages/public/BookingsPage.jsx#L275) | `key, value` | — | — | — | `value` · `['status', 'sort'].includes(key)` · `key === 'id'` |
| [H02357 openCancellation](../../frontend/src/pages/public/BookingsPage.jsx#L209) | [H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) · [E03187](../../frontend/src/pages/public/BookingsPage.jsx#L272) | `bookingId` | — | — | — | — |
| [H02358 resetFilters](../../frontend/src/pages/public/BookingsPage.jsx#L219) | [E03185](../../frontend/src/pages/public/BookingsPage.jsx#L255) | — | — | — | — | — |

## [frontend/src/services/member-bookings.js](../../frontend/src/services/member-bookings.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02874 fetchMemberBookings](../../frontend/src/services/member-bookings.js#L22) | [H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) | `page, status, signal, { q = …, sort = … } = {}` | `ObjectExpression` | [H03574 viewingApi.list](../../frontend/src/services/viewings.js#L158)<br>[H02632 accommodationApi.detail](../../frontend/src/services/accommodations.js#L107) | — | `!data.summary?.counts` · `page === 0 && !status && !q && sort === 'newest'` · `!batch.hasNext` · `all.size === size &#124;&#124; ++current > 500` · `/(?:Z&#124;[+-]\d\d:\d\d)$/.test(item.scheduledDate)` · `item.status === 'APPROVED' && time.getTime() > Date.now()` · `sort === 'oldest'` · `sort === 'appointment'` … |

## [frontend/src/services/profile-viewings.js](../../frontend/src/services/profile-viewings.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02982 viewingInstant](../../frontend/src/services/profile-viewings.js#L18) | [H02983 upcomingViewings](../../frontend/src/services/profile-viewings.js#L28) | `value` | `Identifier` · `CallExpression` | — | — | `typeof value !== 'string' &#124;&#124; !value` · `/(?:Z&#124;[+-]\d\d:\d\d)$/.test(value)` |
| [H02983 upcomingViewings](../../frontend/src/services/profile-viewings.js#L28) | [H01937 useUpcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L23) | `items, now = Date.now()` | `CallExpression` | [H02982 viewingInstant](../../frontend/src/services/profile-viewings.js#L18)<br>[H02984 scheduled](../../frontend/src/services/profile-viewings.js#L35) | — | — |
| [H02984 scheduled](../../frontend/src/services/profile-viewings.js#L35) | [H02983 upcomingViewings](../../frontend/src/services/profile-viewings.js#L28) | `item` | `ConditionalExpression` | — | — | `item.status==='PENDING'&&item.offerFrom` |
| [H02985 fetchProfileViewings](../../frontend/src/services/profile-viewings.js#L50) | [H01937 useUpcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L23) | `signal` | `ArrayExpression` | [H03574 viewingApi.list](../../frontend/src/services/viewings.js#L158) | — | `signal?.aborted` · `!batch.hasNext` · `records.size === before` · `throw` · `Error` |

## [frontend/src/services/viewings.js](../../frontend/src/services/viewings.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03556 call](../../frontend/src/services/viewings.js#L18) | [H03570 viewingApi.create](../../frontend/src/services/viewings.js#L133)<br>[H03571 viewingApi.pending](../../frontend/src/services/viewings.js#L139)<br>[H03572 viewingApi.update](../../frontend/src/services/viewings.js#L145)<br>[H03574 viewingApi.list](../../frontend/src/services/viewings.js#L158)<br>[H03575 viewingApi.detail](../../frontend/src/services/viewings.js#L166)<br>[H03576 viewingApi.cancel](../../frontend/src/services/viewings.js#L172)<br>[H03579 viewingApi.respondOffer](../../frontend/src/services/viewings.js#L190)<br>[H03581 viewingApi.inbox](../../frontend/src/services/viewings.js#L204)<br>[H03582 viewingApi.markRead](../../frontend/src/services/viewings.js#L210) | `path, options` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H03557 canRequestViewing](../../frontend/src/services/viewings.js#L30) | [H01937 useUpcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L23)<br>[H02342 DetailContent](../../frontend/src/pages/public/AccommodationDetailPage.jsx#L40)<br>[H02345 schedule](../../frontend/src/pages/public/AccommodationDetailPage.jsx#L88)<br>[H02421 RoomComparisonPage](../../frontend/src/pages/public/RoomComparisonPage.jsx#L151) | `user` | `CallExpression` | — | — | — |
| [H03558 viewingDateRange](../../frontend/src/services/viewings.js#L38) | [H01367 ViewingRequestForm](../../frontend/src/components/detail/ViewingRequestForm.jsx#L25)<br>[H01368 submit](../../frontend/src/components/detail/ViewingRequestForm.jsx#L46)<br>[H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205) | `now = new Date()` | `ObjectExpression` | — | — | — |
| [H03559 asInstant](../../frontend/src/services/viewings.js#L52) | [H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59)<br>[H03561 formatViewingSlot](../../frontend/src/services/viewings.js#L71)<br>[H03562 canScheduleViewing](../../frontend/src/services/viewings.js#L80)<br>[H03563 canReviewViewing](../../frontend/src/services/viewings.js#L86)<br>[H03565 canRespondViewingOffer](../../frontend/src/services/viewings.js#L99) | `value` | `NewExpression` | — | — | `value && /(?:Z&#124;[+-]\d\d:\d\d)$/.test(value)` |
| [H03560 formatViewingDate](../../frontend/src/services/viewings.js#L59) | [H00687 GeneralPreview](../../frontend/src/components/NotificationBell.jsx#L119)<br>[H01144 ViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L22)<br>[H01151 ViewingDetails](../../frontend/src/components/ViewingUI.jsx#L93)<br>[H01367 ViewingRequestForm](../../frontend/src/components/detail/ViewingRequestForm.jsx#L25)<br>[H02412 NoticeCenter](../../frontend/src/pages/public/NotificationsPage.jsx#L115) | `value` | `ConditionalExpression` | [H03559 asInstant](../../frontend/src/services/viewings.js#L52) | — | `Number.isNaN(date.getTime())` |
| [H03561 formatViewingSlot](../../frontend/src/services/viewings.js#L71) | [H00717 ProfileUpcomingViewings](../../frontend/src/components/ProfileUpcomingViewings.jsx#L22)<br>[H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) | `value` | `ConditionalExpression` | [H03559 asInstant](../../frontend/src/services/viewings.js#L52) | — | `Number.isNaN(date.getTime())` |
| [H03562 canScheduleViewing](../../frontend/src/services/viewings.js#L80) | [H01368 submit](../../frontend/src/components/detail/ViewingRequestForm.jsx#L46) | `value` | `BinaryExpression` | [H03559 asInstant](../../frontend/src/services/viewings.js#L52) | — | — |
| [H03563 canReviewViewing](../../frontend/src/services/viewings.js#L86) | [H02266 ViewingDecision](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L41)<br>[H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205) | `value` | `BinaryExpression` | [H03559 asInstant](../../frontend/src/services/viewings.js#L52) | — | — |
| [H03564 hasViewingOffer](../../frontend/src/services/viewings.js#L93) | [H01144 ViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L22)<br>[H02266 ViewingDecision](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L41)<br>[H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205)<br>[H03565 canRespondViewingOffer](../../frontend/src/services/viewings.js#L99) | `item` | `LogicalExpression` | — | — | — |
| [H03565 canRespondViewingOffer](../../frontend/src/services/viewings.js#L99) | [H01144 ViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L22)<br>[H02266 ViewingDecision](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L41)<br>[H02273 ViewingSchedule](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L205) | `item` | `LogicalExpression` | [H03564 hasViewingOffer](../../frontend/src/services/viewings.js#L93)<br>[H03559 asInstant](../../frontend/src/services/viewings.js#L52) | — | — |
| [H03566 viewingLink](../../frontend/src/services/viewings.js#L105) | [H00717 ProfileUpcomingViewings](../../frontend/src/components/ProfileUpcomingViewings.jsx#L22)<br>[H01367 ViewingRequestForm](../../frontend/src/components/detail/ViewingRequestForm.jsx#L25) · [E00520](../../frontend/src/components/ProfileUpcomingViewings.jsx#L39) · [E01582](../../frontend/src/components/detail/ViewingRequestForm.jsx#L86) | `id` | `BinaryExpression` | — | — | — |
| [H03567 viewingOfferLink](../../frontend/src/services/viewings.js#L111) | [H00717 ProfileUpcomingViewings](../../frontend/src/components/ProfileUpcomingViewings.jsx#L22)<br>[H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) · [E00519](../../frontend/src/components/ProfileUpcomingViewings.jsx#L36) · [E03186](../../frontend/src/pages/public/BookingsPage.jsx#L271) | `id` | `BinaryExpression` | — | — | — |
| [H03568 hostViewingLink](../../frontend/src/services/viewings.js#L116) | — | `id` | `BinaryExpression` | — | — | — |
| [H03569 accommodationViewingLink](../../frontend/src/services/viewings.js#L122) | [H01151 ViewingDetails](../../frontend/src/components/ViewingUI.jsx#L93)<br>[H02353 BookingsPage](../../frontend/src/pages/public/BookingsPage.jsx#L148) · [E01210](../../frontend/src/components/ViewingUI.jsx#L112) · [E03188](../../frontend/src/pages/public/BookingsPage.jsx#L272) | `item` | `BinaryExpression` | — | — | — |
| [H03570 viewingApi.create](../../frontend/src/services/viewings.js#L133) | [H01368 submit](../../frontend/src/components/detail/ViewingRequestForm.jsx#L46) | `body` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00412` | — |
| [H03571 viewingApi.pending](../../frontend/src/services/viewings.js#L139) | [H02342 DetailContent](../../frontend/src/pages/public/AccommodationDetailPage.jsx#L40) | `propertyId, roomTypeId, signal` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00414` | — |
| [H03572 viewingApi.update](../../frontend/src/services/viewings.js#L145) | [H01368 submit](../../frontend/src/components/detail/ViewingRequestForm.jsx#L46) | `id, body` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00415` | — |
| [H03573 viewingApi.availability](../../frontend/src/services/viewings.js#L151) | [H02268 HostViewingDetail](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L108) | `id, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00202` | — |
| [H03574 viewingApi.list](../../frontend/src/services/viewings.js#L158) | [H02874 fetchMemberBookings](../../frontend/src/services/member-bookings.js#L22)<br>[H02985 fetchProfileViewings](../../frontend/src/services/profile-viewings.js#L50) | `page, status, signal, { q = …, sort = … } = {}` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00413` | `status` · `q` · `sort !== 'newest'` |
| [H03575 viewingApi.detail](../../frontend/src/services/viewings.js#L166) | [H02349 BookingDetail](../../frontend/src/pages/public/BookingsPage.jsx#L56) | `id, signal` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00417` | — |
| [H03576 viewingApi.cancel](../../frontend/src/services/viewings.js#L172) | [H02352 cancel](../../frontend/src/pages/public/BookingsPage.jsx#L95) | `id, body` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00416` | — |
| [H03577 viewingApi.approveBatch](../../frontend/src/services/viewings.js#L178) | — | `body` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00201` | — |
| [H03578 viewingApi.applyAvailability](../../frontend/src/services/viewings.js#L184) | [H02278 approve](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L315) | `body` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00200` | — |
| [H03579 viewingApi.respondOffer](../../frontend/src/services/viewings.js#L190) | [H01145 respond](../../frontend/src/components/ViewingOffer.jsx#L40) | `id, body` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00410` | — |
| [H03580 viewingApi.decide](../../frontend/src/services/viewings.js#L196) | [H02267 decide](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L63) | `id, body` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | `A00203` | — |
| [H03581 viewingApi.inbox](../../frontend/src/services/viewings.js#L204) | — | `page, unread, signal` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00418` | — |
| [H03582 viewingApi.markRead](../../frontend/src/services/viewings.js#L210) | — | `id` | `CallExpression` | [H03556 call](../../frontend/src/services/viewings.js#L18) | `A00419` | — |

## [frontend/tests/bookings-list.test.js](../../frontend/tests/bookings-list.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03607 getItem](../../frontend/tests/bookings-list.test.js#L13) | — | — | `StringLiteral` | — | — | — |
| [H03608 getItem](../../frontend/tests/bookings-list.test.js#L14) | — | — | `NullLiteral` | — | — | — |

## [frontend/tests/member-bookings.test.js](../../frontend/tests/member-bookings.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03676 item](../../frontend/tests/member-bookings.test.js#L20) | — | `id, status, type = …` | `ObjectExpression` | — | — | `id === 2` |

## [frontend/tests/profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03698 item](../../frontend/tests/profile-viewings.test.js#L20) | — | `bookingId, status, scheduledDate` | `ObjectExpression` | — | — | — |

## [frontend/tests/viewing-offers.test.js](../../frontend/tests/viewing-offers.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03809 getItem](../../frontend/tests/viewing-offers.test.js#L22) | — | — | `NullLiteral` | — | — | — |
| [H03810 getItem](../../frontend/tests/viewing-offers.test.js#L22) | — | — | `NullLiteral` | — | — | — |

## [mobile/src/app/host/viewing.tsx](../../mobile/src/app/host/viewing.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04210 getInitials](../../mobile/src/app/host/viewing.tsx#L53) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68) | `name?: string &#124; null` | `StringLiteral` · `CallExpression` | — | — | `!clean` · `parts.length === 1` |
| [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68) | — | — | `ArrowFunctionExpression` · `Identifier` · `LogicalExpression` · `MemberExpression` · `JSXElement` | [H04985 useHost](../../mobile/src/context/host-context.tsx#L177)<br>[H05799 subscribeUiClock](../../mobile/src/services/ui-clock.ts#L27)<br>[H05800 stopUiClock](../../mobile/src/services/ui-clock.ts#L37)<br>[H05375 buildPropertyColorMap](../../mobile/src/services/host-viewings.ts#L426)<br>[H05359 getHostViewingStatusMeta](../../mobile/src/services/host-viewings.ts#L158)<br>[H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05371 formatDayHeadingVi](../../mobile/src/services/host-viewings.ts#L331)<br>[H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H05363 getTodayVietnamKey](../../mobile/src/services/host-viewings.ts#L240)<br>[H04210 getInitials](../../mobile/src/app/host/viewing.tsx#L53)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H04219 handleUpdated](../../mobile/src/app/host/viewing.tsx#L207) | — | `!bookingId &#124;&#124; !host.allowed` · `!active` · `!active &#124;&#124; controller.signal.aborted` · `err instanceof Error` · `Array.isArray(fromViewings) && fromViewings.length > 0` · `!request` · `request` · `bookingId` … |
| [H04212 request](../../mobile/src/app/host/viewing.tsx#L99) | — | — | `OptionalCallExpression` | — | — | — |
| [H04213 managedProperties](../../mobile/src/app/host/viewing.tsx#L135) | — | — | `Identifier` · `LogicalExpression` | — | — | `Array.isArray(fromViewings) && fromViewings.length > 0` |
| [H04214 propertyColor](../../mobile/src/app/host/viewing.tsx#L146) | — | — | `MemberExpression` · `LogicalExpression` | — | — | `!request` |
| [H04215 propertyRecord](../../mobile/src/app/host/viewing.tsx#L156) | — | — | `ConditionalExpression` | — | — | `request` |
| [H04216 handleBack](../../mobile/src/app/host/viewing.tsx#L169) | [E04415](../../mobile/src/app/host/viewing.tsx#L240) · [E04417](../../mobile/src/app/host/viewing.tsx#L286) | — | — | — | — | `router.canGoBack()` |
| [H04217 handleRefresh](../../mobile/src/app/host/viewing.tsx#L180) | [E04416](../../mobile/src/app/host/viewing.tsx#L256) · [E04418](../../mobile/src/app/host/viewing.tsx#L304) | — | — | — | — | `bookingId` |
| [H04218 handleCallGuest](../../mobile/src/app/host/viewing.tsx#L194) | [E04420](../../mobile/src/app/host/viewing.tsx#L451) · [E04423](../../mobile/src/app/host/viewing.tsx#L583) | — | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `!clean` |
| [H04219 handleUpdated](../../mobile/src/app/host/viewing.tsx#L207) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68) · [E04425](../../mobile/src/app/host/viewing.tsx#L597) · [E04428](../../mobile/src/app/host/viewing.tsx#L611) | `updated: HostViewing, message: string` | — | — | — | — |
| [H04220 timeline](../../mobile/src/app/host/viewing.tsx#L220) | — | — | `ConditionalExpression` | — | — | `request` |

## [mobile/src/app/viewings/&#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65) | — | — | `ArrowFunctionExpression` · `JSXElement` | [H05024 useRealtimeResource](../../mobile/src/hooks/use-realtime-resource.ts#L20)<br>[H05826 viewingApi.detail](../../mobile/src/services/viewing-appointments.ts#L742)<br>[H04281 load](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L115)<br>[H05813 canModifyPendingViewing](../../mobile/src/services/viewing-appointments.ts#L437)<br>[H05047 resolveImageUrl](../../mobile/src/services/accommodations.ts#L259)<br>[H05049 formatExactPriceVND](../../mobile/src/services/accommodations.ts#L294)<br>[H05818 formatViewingDate](../../mobile/src/services/viewing-appointments.ts#L518)<br>[H05817 formatViewingTime](../../mobile/src/services/viewing-appointments.ts#L506)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `event.type==='foreground'` · `Number(event.resourceId)!==bookingId` · `invalidId` · `item` · `loading` · `error &#124;&#124; !item` · `item.status === 'REJECTED'` · `item.status === 'CANCELLED'` … |
| [H04281 load](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L115) | [H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65) | — | — | [H05826 viewingApi.detail](../../mobile/src/services/viewing-appointments.ts#L742)<br>[H05044 fetchAccommodationDetail](../../mobile/src/services/accommodations.ts#L180) | — | `ignore &#124;&#124; controller.signal.aborted` · `!ignore && !controller.signal.aborted` · `err instanceof Error` · `catch` · `err` |
| [H04282 handleBack](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L159) | [E04543](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L284) · [E04544](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L296) | — | — | — | — | `router.canGoBack()` |
| [H04283 openExternal](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L171) | [H04284 handleCallHost](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L184)<br>[H04285 handleOpenDirections](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L196) | `url: string` | — | — | — | `catch` |
| [H04284 handleCallHost](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L184) | [E04548](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L448) | — | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H04283 openExternal](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L171) | — | `!phone` |
| [H04285 handleOpenDirections](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L196) | [E04549](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L459) | — | — | [H04283 openExternal](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L171) | — | `typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)` · `mapUrl && /^https:\/\//.test(mapUrl)` |
| [H04286 handleConfirmCancel](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L217) | [E04554](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L550) | `reason: string` | — | [H05829 viewingApi.cancel](../../mobile/src/services/viewing-appointments.ts#L809)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `!item &#124;&#124; lockRef.current &#124;&#124; actionBusy` · `err instanceof Error` · `err` |
| [H04287 handleRescheduleSubmit](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L245) | [E04556](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L565) | `payload: CreateViewingPayload` | — | [H05828 viewingApi.update](../../mobile/src/services/viewing-appointments.ts#L785)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `!item &#124;&#124; lockRef.current &#124;&#124; actionBusy` · `err instanceof Error` · `err` |
| [H04288 DetailRow](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L578) | — | `{ icon, label, value, }: { icon: … &#124; … &#124; … &#124; … &#124; … &#124; … &#124; … &#124; …; label: string; value: string; }` | `JSXElement` | — | — | — |

## [mobile/src/app/viewings/book.tsx](../../mobile/src/app/viewings/book.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04289 shortenAddress](../../mobile/src/app/viewings/book.tsx#L76) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91) | `address?: string &#124; null` | `StringLiteral` · `ConditionalExpression` | — | — | `!address` · `parts.length > 2` |
| [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91) | — | — | `ConditionalExpression` · `ArrowFunctionExpression` · `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H05806 buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L256)<br>[H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311)<br>[H04297 load](../../mobile/src/app/viewings/book.tsx#L224)<br>[H05802 canRequestViewing](../../mobile/src/services/viewing-appointments.ts#L178)<br>[H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539)<br>[H05047 resolveImageUrl](../../mobile/src/services/accommodations.ts#L259)<br>[H05049 formatExactPriceVND](../../mobile/src/services/accommodations.ts#L294)<br>[H04289 shortenAddress](../../mobile/src/app/viewings/book.tsx#L76)<br>[H04293 setTime](../../mobile/src/app/viewings/book.tsx#L167)<br>[H04294 setContactName](../../mobile/src/app/viewings/book.tsx#L174)<br>[H04295 setContactPhone](../../mobile/src/app/viewings/book.tsx#L181)<br>[H04296 setNote](../../mobile/src/app/viewings/book.tsx#L188)<br>[H05816 formatDateStrVi](../../mobile/src/services/viewing-appointments.ts#L494) | — | `todayHasSlot` · `biểu thức tại dòng 99` · `pendingValidDate` · `invalidParams` · `!authLoading && !user` · `!authLoading && user && !canRequestViewing(user.role)` · `createdAppointment` · `wasUpdate` … |
| [H04291 defaultDate](../../mobile/src/app/viewings/book.tsx#L114) | — | — | `ConditionalExpression` | — | — | `todayHasSlot` |
| [H04292 setDate](../../mobile/src/app/viewings/book.tsx#L160) | [H04299 handleSelectDate](../../mobile/src/app/viewings/book.tsx#L280) | `val: string` | `CallExpression` | — | — | — |
| [H04293 setTime](../../mobile/src/app/viewings/book.tsx#L167) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91)<br>[H04299 handleSelectDate](../../mobile/src/app/viewings/book.tsx#L280) · [E04567](../../mobile/src/app/viewings/book.tsx#L632) | `val: string` | `CallExpression` | — | — | — |
| [H04294 setContactName](../../mobile/src/app/viewings/book.tsx#L174) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91) · [E04568](../../mobile/src/app/viewings/book.tsx#L652) | `val: string` | `CallExpression` | — | — | — |
| [H04295 setContactPhone](../../mobile/src/app/viewings/book.tsx#L181) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91) · [E04569](../../mobile/src/app/viewings/book.tsx#L674) | `val: string` | `CallExpression` | — | — | — |
| [H04296 setNote](../../mobile/src/app/viewings/book.tsx#L188) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91) · [E04570](../../mobile/src/app/viewings/book.tsx#L701) | `val: string` | `CallExpression` | — | — | — |
| [H04297 load](../../mobile/src/app/viewings/book.tsx#L224) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91) | — | — | [H05044 fetchAccommodationDetail](../../mobile/src/services/accommodations.ts#L180)<br>[H05802 canRequestViewing](../../mobile/src/services/viewing-appointments.ts#L178)<br>[H05825 viewingApi.pending](../../mobile/src/services/viewing-appointments.ts#L717) | — | `ignore &#124;&#124; controller.signal.aborted` · `canRequestViewing(user?.role)` · `!ignore && !controller.signal.aborted && existing` · `!ignore && !controller.signal.aborted` · `err instanceof Error` · `catch` · `err` |
| [H04298 handleBack](../../mobile/src/app/viewings/book.tsx#L268) | [E04557](../../mobile/src/app/viewings/book.tsx#L381) · [E04559](../../mobile/src/app/viewings/book.tsx#L413) · [E04560](../../mobile/src/app/viewings/book.tsx#L427) · [E04563](../../mobile/src/app/viewings/book.tsx#L537) · [E04564](../../mobile/src/app/viewings/book.tsx#L551) | — | — | — | — | `router.canGoBack()` |
| [H04299 handleSelectDate](../../mobile/src/app/viewings/book.tsx#L280) | [E04566](../../mobile/src/app/viewings/book.tsx#L624) | `nextDate: string` | — | [H04292 setDate](../../mobile/src/app/viewings/book.tsx#L160)<br>[H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311)<br>[H04293 setTime](../../mobile/src/app/viewings/book.tsx#L167) | — | `time && !isValidDateTimeSlot(nextDate, time)` |
| [H04300 handleContinue](../../mobile/src/app/viewings/book.tsx#L294) | [E04571](../../mobile/src/app/viewings/book.tsx#L744) | — | — | [H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `!validation.ok` |
| [H04301 handleConfirmSubmit](../../mobile/src/app/viewings/book.tsx#L321) | [E04573](../../mobile/src/app/viewings/book.tsx#L770) | — | — | [H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380)<br>[H05828 viewingApi.update](../../mobile/src/services/viewing-appointments.ts#L785)<br>[H05827 viewingApi.create](../../mobile/src/services/viewing-appointments.ts#L762)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `submitLock.current &#124;&#124; submitting` · `!validation.ok` · `isUpdating` · `err instanceof Error` · `err` |

## [mobile/src/app/viewings/index.tsx](../../mobile/src/app/viewings/index.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04302 MyViewingAppointmentsScreen](../../mobile/src/app/viewings/index.tsx#L52) | — | — | `ArrowFunctionExpression` · `Identifier` · `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H05036 useViewingAppointments](../../mobile/src/hooks/use-viewing-appointments.ts#L32)<br>[H05815 groupAppointments](../../mobile/src/services/viewing-appointments.ts#L475)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `grouped.upcoming.length > 0` · `grouped.history.length > 0` · `sort === 'appointment'` · `sort === 'oldest'` · `!authLoading && !user` · `chip.id === 'ALL'` · `typeof count === 'number' && count > 0` · `!data.allowed` … |
| [H04303 sections](../../mobile/src/app/viewings/index.tsx#L91) | — | — | `Identifier` | — | — | `grouped.upcoming.length > 0` · `grouped.history.length > 0` |
| [H04304 handleBack](../../mobile/src/app/viewings/index.tsx#L112) | [E04574](../../mobile/src/app/viewings/index.tsx#L150) · [E04576](../../mobile/src/app/viewings/index.tsx#L185) | — | — | — | — | `router.canGoBack()` |
| [H04305 handleOpenDetail](../../mobile/src/app/viewings/index.tsx#L122) | [E04587](../../mobile/src/app/viewings/index.tsx#L340) | `item: ViewingAppointment` | — | — | — | — |
| [H04306 cycleSort](../../mobile/src/app/viewings/index.tsx#L136) | [E04577](../../mobile/src/app/viewings/index.tsx#L197) | — | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `prev === 'newest'` · `prev === 'appointment'` |

## [mobile/src/components/host/host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04486 CalendarDots](../../mobile/src/components/host/host-appointment-calendar.tsx#L57) | — | `{ propertyIds, propertyColors, isSelected, }: { propertyIds: readonly number[]; propertyColors: Map<number, string>; isSelected: boolean; }` | `JSXElement` | — | — | `!propertyIds.length` · `isSelected` |
| [H04487 WeeklyStrip](../../mobile/src/components/host/host-appointment-calendar.tsx#L94) | — | `{ weekDays, selectedDay, todayKey, dayMarkers, propertyColors, onSelectDay, onSwipeWeek, }: { weekDays: readonly CalendarCell[]; selectedDay: stri` | `JSXElement` | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307) | — | `isSelected` · `count > 99` |
| [H04488 panResponder](../../mobile/src/components/host/host-appointment-calendar.tsx#L113) | — | — | `CallExpression` | — | — | — |
| [H04489 onMoveShouldSetPanResponder](../../mobile/src/components/host/host-appointment-calendar.tsx#L120) | — | `_evt, gesture` | `LogicalExpression` | — | — | — |
| [H04490 onPanResponderRelease](../../mobile/src/components/host/host-appointment-calendar.tsx#L127) | — | `_evt, gesture` | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `gesture.dx <= -36` · `gesture.dx >= 36` |
| [H04491 MonthlyGrid](../../mobile/src/components/host/host-appointment-calendar.tsx#L220) | — | `{ monthKey, selectedDay, todayKey, dayMarkers, propertyColors, onSelectDay, }: { monthKey: string; selectedDay: string; todayKey: string; dayMarke` | `Identifier` · `JSXElement` | [H05374 buildMonthGrid](../../mobile/src/services/host-viewings.ts#L397)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307) | — | — |
| [H04492 cells](../../mobile/src/components/host/host-appointment-calendar.tsx#L237) | — | — | `CallExpression` | — | — | — |
| [H04493 rows](../../mobile/src/components/host/host-appointment-calendar.tsx#L240) | — | — | `Identifier` | — | — | — |
| [H04494 HostAppointmentCalendar](../../mobile/src/components/host/host-appointment-calendar.tsx#L318) | — | `{ selectedDay, todayKey, expanded, onToggleExpand, onSelectDay, dayMarkers, propertyColors, legendProperties, activePropertyId, onQuickSelectPrope` | `JSXElement` | [H05373 buildWeekDays](../../mobile/src/services/host-viewings.ts#L370)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H05370 formatMonthTitleVi](../../mobile/src/services/host-viewings.ts#L319)<br>[H04496 handleStep](../../mobile/src/components/host/host-appointment-calendar.tsx#L342) | — | `expanded` |
| [H04495 weekDays](../../mobile/src/components/host/host-appointment-calendar.tsx#L333) | — | — | `CallExpression` | — | — | — |
| [H04496 handleStep](../../mobile/src/components/host/host-appointment-calendar.tsx#L342) | [H04494 HostAppointmentCalendar](../../mobile/src/components/host/host-appointment-calendar.tsx#L318) · [E04968](../../mobile/src/components/host/host-appointment-calendar.tsx#L400) · [E04969](../../mobile/src/components/host/host-appointment-calendar.tsx#L408) | `delta: -1 &#124; 1` | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H05368 shiftMonthKey](../../mobile/src/services/host-viewings.ts#L294)<br>[H05367 shiftDateKey](../../mobile/src/services/host-viewings.ts#L284) | — | `expanded` |
| [H04497 handleSwipeWeek](../../mobile/src/components/host/host-appointment-calendar.tsx#L357) | [E04972](../../mobile/src/components/host/host-appointment-calendar.tsx#L436) | `deltaWeeks: -1 &#124; 1` | — | [H05367 shiftDateKey](../../mobile/src/services/host-viewings.ts#L284) | — | — |

## [mobile/src/components/host/host-viewing-card.tsx](../../mobile/src/components/host/host-viewing-card.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04506 getInitials](../../mobile/src/components/host/host-viewing-card.tsx#L45) | [H04507 ViewingRequestCard](../../mobile/src/components/host/host-viewing-card.tsx#L53) | `name?: string &#124; null` | `StringLiteral` · `CallExpression` | — | — | `!clean` · `parts.length === 1` |
| [H04507 ViewingRequestCard](../../mobile/src/components/host/host-viewing-card.tsx#L53) | — | `{ item, propertyColor, selectionMode, selected, selectionLimitReached, onToggleSelect, onPressDetail, onPressConfirm, canDecide, nowMs, }: Viewing` | `JSXElement` | [H05359 getHostViewingStatusMeta](../../mobile/src/services/host-viewings.ts#L158)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H04506 getInitials](../../mobile/src/components/host/host-viewing-card.tsx#L45)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `selectionMode` · `selected` · `!eligible` · `item.status === 'REJECTED'` |
| [H04508 handleCardPress](../../mobile/src/components/host/host-viewing-card.tsx#L76) | [E04987](../../mobile/src/components/host/host-viewing-card.tsx#L110) | — | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `selectionMode` · `!checkboxDisabled` |
| [H04509 handleCall](../../mobile/src/components/host/host-viewing-card.tsx#L92) | [E04990](../../mobile/src/components/host/host-viewing-card.tsx#L256) | — | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `!clean` |

## [mobile/src/components/host/host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04510 SheetShell](../../mobile/src/components/host/host-viewing-sheets.tsx#L67) | — | `{ visible, onClose, title, subtitle, disableClose = false, children, }: { visible: boolean; onClose(): void; title: string; subtitle?: string; dis` | `NullLiteral` · `JSXElement` | — | — | `!visible` · `Platform.OS === 'ios'` |
| [H04511 PropertyPickerSheet](../../mobile/src/components/host/host-viewing-sheets.tsx#L146) | — | `{ visible, properties, selectedPropertyId, propertyColors, pendingByProperty, totalPending, onSelect, onClose, }: { visible: boolean; properties:` | `JSXElement` | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `pending > 0` |
| [H04512 ViewingRequestFilterSheet](../../mobile/src/components/host/host-viewing-sheets.tsx#L252) | — | `props: { visible: boolean; current: HostViewingFilterDraft; properties: readonly HostPropertySummary[]; propertyColors: Map<number, string>; lockP` | `NullLiteral` · `JSXElement` | — | — | `!props.visible` |
| [H04513 ViewingRequestFilterSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L270) | — | `{ visible, current, properties, propertyColors, lockProperty, onApply, onClose, }: { visible: boolean; current: HostViewingFilterDraft; properties` | `JSXElement` | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | — |
| [H04514 TimePickerSheet](../../mobile/src/components/host/host-viewing-sheets.tsx#L453) | — | `props: { visible: boolean; title: string; value: string; onSelect(hhmm: string): void; onClose(): void; }` | `NullLiteral` · `JSXElement` | — | — | `!props.visible` |
| [H04515 TimePickerSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L470) | — | `{ visible, title, value, onSelect, onClose, }: { visible: boolean; title: string; value: string; onSelect(hhmm: string): void; onClose(): void; }` | `JSXElement` | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `parsed` |
| [H04516 SingleConfirmViewingSheet](../../mobile/src/components/host/host-viewing-sheets.tsx#L594) | — | `props: { item: HostViewing &#124; null; propertyColor: string; onClose(): void; onConfirmed(updated: HostViewing): void; onReloadRequested(): void; }` | `NullLiteral` · `JSXElement` | — | — | `!props.item` |
| [H04517 SingleConfirmViewingSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L622) | — | `{ item, propertyColor, onClose, onConfirmed, onReloadRequested, }: { item: HostViewing; propertyColor: string; onClose(): void; onConfirmed(update` | `ArrowFunctionExpression` · `JSXElement` | [H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307)<br>[H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H04518 handleConfirm](../../mobile/src/components/host/host-viewing-sheets.tsx#L685) | — | `!active` · `!active &#124;&#124; controller.signal.aborted` · `err instanceof Error` · `availLoading` · `availability === 0` · `availError` · `availability != null && availability > 0` · `conflict` … |
| [H04518 handleConfirm](../../mobile/src/components/host/host-viewing-sheets.tsx#L685) | [H04517 SingleConfirmViewingSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L622) · [E05017](../../mobile/src/components/host/host-viewing-sheets.tsx#L812) | — | — | [H05390 hostViewingApi.decide](../../mobile/src/services/host-viewings.ts#L905)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `lockRef.current &#124;&#124; !canConfirm` · `err instanceof HostError` · `err instanceof Error` · `status === 409` · `err` |
| [H04519 RejectViewingRequestSheet](../../mobile/src/components/host/host-viewing-sheets.tsx#L839) | — | `props: { item: HostViewing &#124; null; onClose(): void; onRejected(updated: HostViewing): void; onReloadRequested(): void; }` | `NullLiteral` · `JSXElement` | — | — | `!props.item` |
| [H04520 RejectViewingRequestSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L863) | — | `{ item, onClose, onRejected, onReloadRequested, }: { item: HostViewing; onClose(): void; onRejected(updated: HostViewing): void; onReloadRequested` | `JSXElement` | [H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307)<br>[H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H04521 handleReject](../../mobile/src/components/host/host-viewing-sheets.tsx#L895) | — | `submitting` |
| [H04521 handleReject](../../mobile/src/components/host/host-viewing-sheets.tsx#L895) | [H04520 RejectViewingRequestSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L863) · [E05025](../../mobile/src/components/host/host-viewing-sheets.tsx#L1002) | — | — | [H05390 hostViewingApi.decide](../../mobile/src/services/host-viewings.ts#L905)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `lockRef.current` · `!trimmed` · `err instanceof HostError` · `err instanceof Error` · `status === 409` · `err` |
| [H04522 BulkConfirmationSheet](../../mobile/src/components/host/host-viewing-sheets.tsx#L1026) | — | `props: { visible: boolean; dayKey: string; items: readonly HostViewing[]; freeWindow?: { fromTime: string; toTime: string }; propertyColors: Map<n` | `NullLiteral` · `JSXElement` | — | — | `!props.visible` |
| [H04523 BulkConfirmationSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L1046) | — | `{ visible, dayKey, items, freeWindow, propertyColors, onClose, onItemsConfirmed, onReloadRequested, }: { visible: boolean; dayKey: string; items:` | `JSXElement` | [H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H04525 handleProcessIndividually](../../mobile/src/components/host/host-viewing-sheets.tsx#L1129)<br>[H04524 handleBatchSubmit](../../mobile/src/components/host/host-viewing-sheets.tsx#L1085) | — | `partial` · `allSucceededCount !== null` · `submitting` · `batchConflict && items.length > 1` |
| [H04524 handleBatchSubmit](../../mobile/src/components/host/host-viewing-sheets.tsx#L1085) | [H04523 BulkConfirmationSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L1046) · [E05033](../../mobile/src/components/host/host-viewing-sheets.tsx#L1333) | — | — | [H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737)<br>[H05392 hostViewingApi.approveBatch](../../mobile/src/services/host-viewings.ts#L947)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `lockRef.current &#124;&#124; !items.length` · `!payload` · `err instanceof HostError` · `err instanceof Error` · `status === 409` · `err` |
| [H04525 handleProcessIndividually](../../mobile/src/components/host/host-viewing-sheets.tsx#L1129) | [H04523 BulkConfirmationSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L1046) · [E05029](../../mobile/src/components/host/host-viewing-sheets.tsx#L1242) · [E05030](../../mobile/src/components/host/host-viewing-sheets.tsx#L1301) | `targetItems: readonly HostViewing[]` | — | [H05394 hostViewingApi.approveIndividually](../../mobile/src/services/host-viewings.ts#L982)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `lockRef.current &#124;&#124; !targetItems.length` · `outcome.succeeded.length > 0` · `outcome.failed.length === 0` |

## [mobile/src/components/host/viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | — | `{ scopedPropertyId, onBack, }: { scopedPropertyId?: string; onBack?(): void; } = {}` | `ArrowFunctionExpression` · `Identifier` · `LogicalExpression` · `ObjectExpression` · `CallExpression` · `ArrayExpression` · `JSXElement` | [H04985 useHost](../../mobile/src/context/host-context.tsx#L177)<br>[H05363 getTodayVietnamKey](../../mobile/src/services/host-viewings.ts#L240)<br>[H05799 subscribeUiClock](../../mobile/src/services/ui-clock.ts#L27)<br>[H05800 stopUiClock](../../mobile/src/services/ui-clock.ts#L37)<br>[H05024 useRealtimeResource](../../mobile/src/hooks/use-realtime-resource.ts#L20)<br>[H05375 buildPropertyColorMap](../../mobile/src/services/host-viewings.ts#L426)<br>[H05376 indexViewingsByDay](../../mobile/src/services/host-viewings.ts#L452)<br>[H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H05377 computeDayStats](../../mobile/src/services/host-viewings.ts#L486)<br>[H05380 filterAndSortDayViewings](../../mobile/src/services/host-viewings.ts#L545)<br>[H05381 groupViewingsByTimeSession](../../mobile/src/services/host-viewings.ts#L599)<br>[H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H05383 findNearestDayWithViewings](../../mobile/src/services/host-viewings.ts#L684)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) … | — | `scopedPropertyId` · `params.propertyId` · `params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)` · `Number.isFinite(lockedPropId)` · `!toastMessage` · `!host.allowed` · `event.resourceId` · `Array.isArray(fromViewings) && fromViewings.length > 0` … |
| [H04819 todayKey](../../mobile/src/components/host/viewings-screen.tsx#L99) | — | — | `CallExpression` | — | — | — |
| [H04820 managedProperties](../../mobile/src/components/host/viewings-screen.tsx#L176) | — | — | `Identifier` · `LogicalExpression` | — | — | `Array.isArray(fromViewings) && fromViewings.length > 0` · `Array.isArray(fromDashboard) && fromDashboard.length > 0` |
| [H04821 propertyColors](../../mobile/src/components/host/viewings-screen.tsx#L194) | — | — | `CallExpression` | — | — | — |
| [H04822 allViewings](../../mobile/src/components/host/viewings-screen.tsx#L201) | — | — | `LogicalExpression` | — | — | — |
| [H04823 propertyScopedViewings](../../mobile/src/components/host/viewings-screen.tsx#L227) | — | — | `ConditionalExpression` | — | — | `effectivePropertyId == null` |
| [H04824 dayMarkers](../../mobile/src/components/host/viewings-screen.tsx#L238) | — | — | `CallExpression` | — | — | — |
| [H04825 dayViewings](../../mobile/src/components/host/viewings-screen.tsx#L246) | — | — | `CallExpression` | — | — | — |
| [H04826 dayStats](../../mobile/src/components/host/viewings-screen.tsx#L253) | — | — | `CallExpression` | — | — | — |
| [H04827 filteredDayViewings](../../mobile/src/components/host/viewings-screen.tsx#L258) | — | — | `CallExpression` | — | — | — |
| [H04828 timelineSections](../../mobile/src/components/host/viewings-screen.tsx#L270) | — | — | `CallExpression` | — | — | — |
| [H04829 eligibleInScope](../../mobile/src/components/host/viewings-screen.tsx#L278) | — | — | `CallExpression` | — | — | — |
| [H04830 eligibleIdSet](../../mobile/src/components/host/viewings-screen.tsx#L284) | — | — | `NewExpression` | — | — | — |
| [H04831 validSelectedIds](../../mobile/src/components/host/viewings-screen.tsx#L292) | — | — | `CallExpression` | — | — | — |
| [H04832 validSelectedSet](../../mobile/src/components/host/viewings-screen.tsx#L298) | — | — | `NewExpression` | — | — | — |
| [H04833 selectedItems](../../mobile/src/components/host/viewings-screen.tsx#L301) | — | — | `CallExpression` | — | — | — |
| [H04834 nearestOtherDay](../../mobile/src/components/host/viewings-screen.tsx#L308) | — | — | `CallExpression` | — | — | — |
| [H04835 activeProperty](../../mobile/src/components/host/viewings-screen.tsx#L315) | — | — | `LogicalExpression` | — | — | — |
| [H04836 handleSelectDay](../../mobile/src/components/host/viewings-screen.tsx#L334) | [H04844 renderEmpty](../../mobile/src/components/host/viewings-screen.tsx#L809) · [E05739](../../mobile/src/components/host/viewings-screen.tsx#L524) · [E05756](../../mobile/src/components/host/viewings-screen.tsx#L889) | `dateKey: string` · `collapseAfter = false` | — | — | — | `collapseAfter` |
| [H04837 handleSelectProperty](../../mobile/src/components/host/viewings-screen.tsx#L347) | [E05765](../../mobile/src/components/host/viewings-screen.tsx#L1062) | `propertyId: number &#124; null` | — | — | — | — |
| [H04838 handleToggleBulkMode](../../mobile/src/components/host/viewings-screen.tsx#L359) | [E05747](../../mobile/src/components/host/viewings-screen.tsx#L674) | — | `UnaryExpression` | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `prev` |
| [H04839 handleToggleSelectItem](../../mobile/src/components/host/viewings-screen.tsx#L377) | [E05760](../../mobile/src/components/host/viewings-screen.tsx#L1001) | `bookingId: number` | `CallExpression` · `Identifier` · `ArrayExpression` | — | — | `prev.includes(bookingId)` · `prev.length >= MAX_BATCH_APPROVAL_ITEMS` |
| [H04840 handleMatchFreeTime](../../mobile/src/components/host/viewings-screen.tsx#L391) | [E05751](../../mobile/src/components/host/viewings-screen.tsx#L749) | — | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H05382 selectEligibleIdsForFreeTime](../../mobile/src/services/host-viewings.ts#L643) | — | `!result.ok` · `result.ids.length === 0` · `result.overflowCount > 0` |
| [H04841 handleSingleConfirmed](../../mobile/src/components/host/viewings-screen.tsx#L425) | [E05772](../../mobile/src/components/host/viewings-screen.tsx#L1103) | `updated: HostViewing` | — | — | — | — |
| [H04842 handleBulkConfirmed](../../mobile/src/components/host/viewings-screen.tsx#L438) | [E05775](../../mobile/src/components/host/viewings-screen.tsx#L1118) | `updated: HostViewing[], remainingFailedIds: number[]` | — | — | — | `updated.length > 0` · `remainingFailedIds.length === 0` |
| [H04843 handleOpenDetail](../../mobile/src/components/host/viewings-screen.tsx#L456) | [E05761](../../mobile/src/components/host/viewings-screen.tsx#L1002) | `item: HostViewing` | — | — | — | — |
| [H04844 renderEmpty](../../mobile/src/components/host/viewings-screen.tsx#L809) | — | — | `JSXElement` | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H04836 handleSelectDay](../../mobile/src/components/host/viewings-screen.tsx#L334)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307) | — | `!isDataLoaded && !host.errors.viewings` · `managedProperties.length === 0 && isDataLoaded` · `pendingRegistrationCount > 0` · `dayViewings.length > 0 && hasActiveSearchOrFilter` |

## [mobile/src/components/listings/viewing-sheet.tsx](../../mobile/src/components/listings/viewing-sheet.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04848 ViewingSheet](../../mobile/src/components/listings/viewing-sheet.tsx#L25) | — | `{ propertyId, roomTypeId, onClose }: { propertyId: number; roomTypeId: number; onClose: () => void }` | `JSXElement` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H04971 useReducedMotionPreference](../../mobile/src/constants/motion.ts#L134) | — | `reduceMotion` · `Platform.OS === 'ios'` · `busy` |
| [H04849 submit](../../mobile/src/components/listings/viewing-sheet.tsx#L51) | [E05790](../../mobile/src/components/listings/viewing-sheet.tsx#L79) | — | — | [H05045 validateViewingTime](../../mobile/src/services/accommodations.ts#L216)<br>[H05046 createViewing](../../mobile/src/services/accommodations.ts#L234) | — | `lock.current` · `!name.trim() &#124;&#124; !/^(?:0&#124;\+84)[35789]\d{8}$/.test(normalizedPhone)` · `timeError` · `err instanceof Error` · `err` |

## [mobile/src/components/viewings/appointment-status-timeline.tsx](../../mobile/src/components/viewings/appointment-status-timeline.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04949 AppointmentStatusTimeline](../../mobile/src/components/viewings/appointment-status-timeline.tsx#L28) | — | `{ item }: { item: ViewingAppointment }` | `JSXElement` | [H05822 buildAppointmentTimeline](../../mobile/src/services/viewing-appointments.ts#L570) | — | — |
| [H04950 StepRow](../../mobile/src/components/viewings/appointment-status-timeline.tsx#L47) | — | `{ step, isLast }: { step: TimelineStep; isLast: boolean }` | `JSXElement` | — | — | `step.state === 'done'` · `step.state === 'active'` · `step.state === 'danger'` |

## [mobile/src/components/viewings/booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04951 buildMonthCells](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L57) | [H04953 HorizontalDatePicker](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L91) | `year: number, month: number` | `Identifier` | [H04952 pad](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L67) | — | — |
| [H04952 pad](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L67) | [H04951 buildMonthCells](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L57) | `n: number` | `CallExpression` | — | — | — |
| [H04953 HorizontalDatePicker](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L91) | — | `{ selectedDate, onSelectDate, nowMs, error, }: HorizontalDatePickerProps` | `Identifier` · `JSXElement` | [H05806 buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L256)<br>[H05808 getViewingDateBounds](../../mobile/src/services/viewing-appointments.ts#L296)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101)<br>[H04957 handleChoose](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L129)<br>[H05816 formatDateStrVi](../../mobile/src/services/viewing-appointments.ts#L494)<br>[H04951 buildMonthCells](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L57) | — | `!list.some(m => m.key === key)` · `opt.isToday` · `opt.isTomorrow` · `!cell` · `inRange` |
| [H04954 dates](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L103) | — | — | `CallExpression` | — | — | — |
| [H04955 bounds](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L106) | — | — | `CallExpression` | — | — | — |
| [H04956 months](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L113) | — | — | `Identifier` | — | — | `!list.some(m => m.key === key)` |
| [H04957 handleChoose](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L129) | [H04953 HorizontalDatePicker](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L91) · [E05970](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L174) · [E05975](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L298) | `dateStr: string` | — | [H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | — |
| [H04958 TimeSlotGrid](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L344) | — | `{ selectedDate, selectedTime, onSelectTime, nowMs, error, }: TimeSlotGridProps` | `JSXElement` | [H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `valid` · `isCustomSelected` · `customExpanded` |
| [H04959 allPresetSlots](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L358) | — | — | `CallExpression` | — | — | — |
| [H04960 anySlotAvailable](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L366) | — | — | `LogicalExpression` | — | — | — |
| [H04961 handleApplyCustom](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L380) | [E05978](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L479) | `raw: string` | — | — | — | `/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(digits)` |

## [mobile/src/components/viewings/booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04962 BookingConfirmationSheet](../../mobile/src/components/viewings/booking-sheets.tsx#L82) | — | `{ visible, isUpdate, busy, error, roomTypeName, propertyName, address, imageUrl, date, time, contactName, contactPhone, note, onEdit, onConfirm, }` | `NullLiteral` · `JSXElement` | [H05047 resolveImageUrl](../../mobile/src/services/accommodations.ts#L259)<br>[H05816 formatDateStrVi](../../mobile/src/services/viewing-appointments.ts#L494) | — | `!visible` · `isUpdate` · `uri` · `busy` |
| [H04963 SummaryRow](../../mobile/src/components/viewings/booking-sheets.tsx#L243) | — | `{ icon, label, value, }: { icon: … &#124; … &#124; … &#124; … &#124; …; label: string; value: string; }` | `JSXElement` | — | — | — |
| [H04964 CancelAppointmentSheet](../../mobile/src/components/viewings/booking-sheets.tsx#L277) | — | `{ visible, appointment, busy, error, onClose, onConfirmCancel, }: CancelAppointmentSheetProps` | `NullLiteral` · `JSXElement` | [H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539)<br>[H04970 triggerHaptic](../../mobile/src/constants/motion.ts#L101) | — | `!visible &#124;&#124; !appointment` · `selectedPreset && selectedPreset !== 'Lý do khác'` · `customReason.trim()` · `Platform.OS === 'ios'` · `busy` |
| [H04965 RescheduleAppointmentSheet](../../mobile/src/components/viewings/booking-sheets.tsx#L449) | — | `{ visible, appointment, busy, error, onClose, onSubmit, }: RescheduleAppointmentSheetProps` | `NullLiteral` · `JSXElement` | [H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539) | — | `!visible &#124;&#124; !appointment` · `Platform.OS === 'ios'` · `busy` |
| [H04966 handleSelectDate](../../mobile/src/components/viewings/booking-sheets.tsx#L479) | [E05994](../../mobile/src/components/viewings/booking-sheets.tsx#L578) | `nextDate: string` | — | [H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311) | — | `time && !isValidDateTimeSlot(nextDate, time)` |
| [H04967 handleSave](../../mobile/src/components/viewings/booking-sheets.tsx#L493) | [E05998](../../mobile/src/components/viewings/booking-sheets.tsx#L618) | — | — | [H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380) | — | `!validated.ok` |

## [mobile/src/components/viewings/viewing-appointment-card.tsx](../../mobile/src/components/viewings/viewing-appointment-card.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04968 ViewingAppointmentCard](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L45) | — | `{ item, coverImage, roomMeta, onPress, }: ViewingAppointmentCardProps` | `JSXElement` | [H05047 resolveImageUrl](../../mobile/src/services/accommodations.ts#L259)<br>[H05818 formatViewingDate](../../mobile/src/services/viewing-appointments.ts#L518)<br>[H05817 formatViewingTime](../../mobile/src/services/viewing-appointments.ts#L506)<br>[H05049 formatExactPriceVND](../../mobile/src/services/accommodations.ts#L294) | — | `uri && !imgErr` |

## [mobile/src/hooks/use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05036 useViewingAppointments](../../mobile/src/hooks/use-viewing-appointments.ts#L32) | [H04302 MyViewingAppointmentsScreen](../../mobile/src/app/viewings/index.tsx#L52) | `options: { status: ViewingStatus &#124; …; query: string; sort: ViewingSortOption; }` | `ArrowFunctionExpression` · `Identifier` · `ObjectExpression` | [H04973 useAuth](../../mobile/src/context/auth-context.tsx#L56)<br>[H05802 canRequestViewing](../../mobile/src/services/viewing-appointments.ts#L178)<br>[H05037 fetchFirstPage](../../mobile/src/hooks/use-viewing-appointments.ts#L89)<br>[H05024 useRealtimeResource](../../mobile/src/hooks/use-realtime-resource.ts#L20)<br>[H05038 refresh](../../mobile/src/hooks/use-viewing-appointments.ts#L171)<br>[H05826 viewingApi.detail](../../mobile/src/services/viewing-appointments.ts#L742) | — | `allowed && user` · `!allowed` · `state.ownerKey === ownerKey` · `event.type==='foreground'` · `!Number.isSafeInteger(id)&#124;&#124;id<1` · `previous.ownerKey!==ownerKey` · `!old` · `old.status!==row.status` … |
| [H05037 fetchFirstPage](../../mobile/src/hooks/use-viewing-appointments.ts#L89) | [H05036 useViewingAppointments](../../mobile/src/hooks/use-viewing-appointments.ts#L32) | — | — | [H05824 viewingApi.list](../../mobile/src/services/viewing-appointments.ts#L677) | — | `ignore &#124;&#124; controller.signal.aborted` · `err instanceof Error` · `prev.ownerKey === ownerKey` · `!ignore && !controller.signal.aborted` · `err` |
| [H05038 refresh](../../mobile/src/hooks/use-viewing-appointments.ts#L171) | [H05036 useViewingAppointments](../../mobile/src/hooks/use-viewing-appointments.ts#L32) | — | — | — | — | `!allowed` |
| [H05039 retry](../../mobile/src/hooks/use-viewing-appointments.ts#L194) | — | — | — | — | — | `!allowed` |
| [H05040 loadMore](../../mobile/src/hooks/use-viewing-appointments.ts#L206) | — | — | `Identifier` · `ObjectExpression` | — | — | `!allowed &#124;&#124; !current.hasNext &#124;&#124; loading &#124;&#124; loadingMore &#124;&#124; busyMoreRef.current` · `prev.ownerKey !== ownerKey` · `err instanceof Error` · `prev.ownerKey === ownerKey` |

## [mobile/src/services/host-viewings.ts](../../mobile/src/services/host-viewings.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | [H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05363 getTodayVietnamKey](../../mobile/src/services/host-viewings.ts#L240)<br>[H05366 formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L275)<br>[H05368 shiftMonthKey](../../mobile/src/services/host-viewings.ts#L294)<br>[H05372 formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L347)<br>[H05384 addOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L709)<br>[H05385 subtractOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L721) | `n: number` | `CallExpression` | — | — | — |
| [H05358 foldVi](../../mobile/src/services/host-viewings.ts#L144) | [H05380 filterAndSortDayViewings](../../mobile/src/services/host-viewings.ts#L545) | `value?: string &#124; null` | `CallExpression` | — | — | — |
| [H05359 getHostViewingStatusMeta](../../mobile/src/services/host-viewings.ts#L158) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04507 ViewingRequestCard](../../mobile/src/components/host/host-viewing-card.tsx#L53) | `status: string` | `LogicalExpression` | — | — | — |
| [H05360 parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L183) | [H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05372 formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L347)<br>[H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | `iso?: string &#124; null` | `MemberExpression` · `CallExpression` | — | — | `!iso` · `!trimmed` · `/(?:Z&#124;[+-]\d{2}:\d{2})$/.test(trimmed)` |
| [H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04517 SingleConfirmViewingSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L622)<br>[H04520 RejectViewingRequestSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L863)<br>[H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79)<br>[H05376 indexViewingsByDay](../../mobile/src/services/host-viewings.ts#L452)<br>[H05383 findNearestDayWithViewings](../../mobile/src/services/host-viewings.ts#L684)<br>[H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | `iso?: string &#124; null` | `StringLiteral` · `Identifier` · `CallExpression` · `TemplateLiteral` | [H05360 parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L183)<br>[H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | `!iso` · `/^\d{4}-\d{2}-\d{2}$/.test(trimmed)` · `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z&#124;[+-]\d{2}:\d{2})$/.test(trimmed)` · `!Number.isFinite(ts)` |
| [H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04507 ViewingRequestCard](../../mobile/src/components/host/host-viewing-card.tsx#L53)<br>[H04517 SingleConfirmViewingSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L622)<br>[H04520 RejectViewingRequestSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L863)<br>[H04523 BulkConfirmationSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L1046)<br>[H05380 filterAndSortDayViewings](../../mobile/src/services/host-viewings.ts#L545)<br>[H05381 groupViewingsByTimeSession](../../mobile/src/services/host-viewings.ts#L599)<br>[H05382 selectEligibleIdsForFreeTime](../../mobile/src/services/host-viewings.ts#L643)<br>[H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737)<br>[H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | `iso?: string &#124; null` | `StringLiteral` · `CallExpression` · `TemplateLiteral` | [H05360 parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L183)<br>[H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | `!iso` · `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z&#124;[+-]\d{2}:\d{2})$/.test(trimmed)` · `!Number.isFinite(ts)` |
| [H05363 getTodayVietnamKey](../../mobile/src/services/host-viewings.ts#L240) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `nowMs = Date.now()` | `TemplateLiteral` | [H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | — |
| [H05364 isValidDateKey](../../mobile/src/services/host-viewings.ts#L252) | [H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307)<br>[H05371 formatDayHeadingVi](../../mobile/src/services/host-viewings.ts#L331)<br>[H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737) | `value?: string &#124; null` | `BooleanLiteral` · `LogicalExpression` | — | — | `!value &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(value)` |
| [H05365 parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L264) | [H05367 shiftDateKey](../../mobile/src/services/host-viewings.ts#L284)<br>[H05371 formatDayHeadingVi](../../mobile/src/services/host-viewings.ts#L331)<br>[H05373 buildWeekDays](../../mobile/src/services/host-viewings.ts#L370) | `dateKey: string` | `NewExpression` | — | — | — |
| [H05366 formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L275) | [H05367 shiftDateKey](../../mobile/src/services/host-viewings.ts#L284)<br>[H05373 buildWeekDays](../../mobile/src/services/host-viewings.ts#L370)<br>[H05374 buildMonthGrid](../../mobile/src/services/host-viewings.ts#L397) | `date: Date` | `TemplateLiteral` | [H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | — |
| [H05367 shiftDateKey](../../mobile/src/services/host-viewings.ts#L284) | [H04496 handleStep](../../mobile/src/components/host/host-appointment-calendar.tsx#L342)<br>[H04497 handleSwipeWeek](../../mobile/src/components/host/host-appointment-calendar.tsx#L357) | `dateKey: string, deltaDays: number` | `CallExpression` | [H05365 parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L264)<br>[H05366 formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L275) | — | — |
| [H05368 shiftMonthKey](../../mobile/src/services/host-viewings.ts#L294) | [H04496 handleStep](../../mobile/src/components/host/host-appointment-calendar.tsx#L342) | `monthKey: string, deltaMonths: number` | `TemplateLiteral` | [H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | — |
| [H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307) | [H04487 WeeklyStrip](../../mobile/src/components/host/host-appointment-calendar.tsx#L94)<br>[H04491 MonthlyGrid](../../mobile/src/components/host/host-appointment-calendar.tsx#L220)<br>[H04517 SingleConfirmViewingSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L622)<br>[H04520 RejectViewingRequestSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L863)<br>[H04523 BulkConfirmationSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L1046)<br>[H04844 renderEmpty](../../mobile/src/components/host/viewings-screen.tsx#L809)<br>[H05371 formatDayHeadingVi](../../mobile/src/services/host-viewings.ts#L331)<br>[H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | `dateKey: string` | `Identifier` · `TemplateLiteral` | [H05364 isValidDateKey](../../mobile/src/services/host-viewings.ts#L252) | — | `!isValidDateKey(dateKey)` |
| [H05370 formatMonthTitleVi](../../mobile/src/services/host-viewings.ts#L319) | [H04494 HostAppointmentCalendar](../../mobile/src/components/host/host-appointment-calendar.tsx#L318) | `monthKey: string` | `Identifier` · `TemplateLiteral` | — | — | `!y &#124;&#124; !m` |
| [H05371 formatDayHeadingVi](../../mobile/src/services/host-viewings.ts#L331) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `dateKey: string, todayKey: string` | `Identifier` · `TemplateLiteral` | [H05364 isValidDateKey](../../mobile/src/services/host-viewings.ts#L252)<br>[H05365 parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L264)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307) | — | `!isValidDateKey(dateKey)` · `dateKey === todayKey` |
| [H05372 formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L347) | [H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | `iso?: string &#124; null` | `StringLiteral` · `TemplateLiteral` | [H05360 parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L183)<br>[H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | `!Number.isFinite(ts)` |
| [H05373 buildWeekDays](../../mobile/src/services/host-viewings.ts#L370) | [H04494 HostAppointmentCalendar](../../mobile/src/components/host/host-appointment-calendar.tsx#L318) | `anchorDateKey: string` | `Identifier` | [H05365 parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L264)<br>[H05366 formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L275) | — | — |
| [H05374 buildMonthGrid](../../mobile/src/services/host-viewings.ts#L397) | [H04491 MonthlyGrid](../../mobile/src/components/host/host-appointment-calendar.tsx#L220) | `monthKey: string` | `Identifier` | [H05366 formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L275) | — | — |
| [H05375 buildPropertyColorMap](../../mobile/src/services/host-viewings.ts#L426) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `properties: readonly HostPropertySummary[]` | `Identifier` | — | — | — |
| [H05376 indexViewingsByDay](../../mobile/src/services/host-viewings.ts#L452) | [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `viewings: readonly HostViewing[]` | `Identifier` | [H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200) | — | `!key` · `!entry` · `item.status === 'PENDING'` · `item.status === 'APPROVED'` · `!entry.propertyIds.includes(item.propertyId)` |
| [H05377 computeDayStats](../../mobile/src/services/host-viewings.ts#L486) | [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `dayViewings: readonly HostViewing[]` | `ObjectExpression` | — | — | `item.status === 'PENDING'` · `item.status === 'APPROVED'` |
| [H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68)<br>[H04507 ViewingRequestCard](../../mobile/src/components/host/host-viewing-card.tsx#L53)<br>[H04517 SingleConfirmViewingSheetBody](../../mobile/src/components/host/host-viewing-sheets.tsx#L622)<br>[H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79)<br>[H05382 selectEligibleIdsForFreeTime](../../mobile/src/services/host-viewings.ts#L643)<br>[H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | `item: Pick<HostViewing, … &#124; …>, nowMs = Date.now()` | `BooleanLiteral` · `BinaryExpression` | [H05360 parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L183) | — | `item.status !== 'PENDING'` · `!Number.isFinite(ts)` |
| [H05379 isValidFreeTimeRange](../../mobile/src/services/host-viewings.ts#L523) | [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79)<br>[H05382 selectEligibleIdsForFreeTime](../../mobile/src/services/host-viewings.ts#L643)<br>[H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737) | `fromTime: string, toTime: string` | `BooleanLiteral` · `BinaryExpression` | — | — | `!/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(fromTime) &#124;&#124; !/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(toTime)` |
| [H05380 filterAndSortDayViewings](../../mobile/src/services/host-viewings.ts#L545) | [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `dayViewings: readonly HostViewing[], criteria: HostViewingFilterCriteria = {}` | `BooleanLiteral` · `CallExpression` · `LogicalExpression` | [H05358 foldVi](../../mobile/src/services/host-viewings.ts#L144)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223) | — | `status === 'PROCESSED'` · `item.status === 'PENDING'` · `status !== 'ALL' && item.status !== status` · `fromTime && hhmm && hhmm < fromTime` · `toTime && hhmm && hhmm > toTime` · `query` · `!hay.includes(query)` · `sort === 'time-desc'` … |
| [H05381 groupViewingsByTimeSession](../../mobile/src/services/host-viewings.ts#L599) | [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `viewings: readonly HostViewing[]` | `Identifier` | [H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223) | — | `!Number.isFinite(hour) &#124;&#124; hour < 12` · `hour < 18` · `morning.length` · `afternoon.length` · `evening.length` |
| [H05382 selectEligibleIdsForFreeTime](../../mobile/src/services/host-viewings.ts#L643) | [H04840 handleMatchFreeTime](../../mobile/src/components/host/viewings-screen.tsx#L391) | `scopedDayViewings: readonly HostViewing[], options: { fromTime: string; toTime: string; nowMs?: number; maxItems?: number; }` | `ObjectExpression` · `BooleanLiteral` · `CallExpression` | [H05379 isValidFreeTimeRange](../../mobile/src/services/host-viewings.ts#L523)<br>[H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223) | — | `!fromTime &#124;&#124; !toTime` · `!isValidFreeTimeRange(fromTime, toTime)` · `!isViewingEligibleForDecision(item, nowMs)` |
| [H05383 findNearestDayWithViewings](../../mobile/src/services/host-viewings.ts#L684) | [H04818 ViewingsScreen](../../mobile/src/components/host/viewings-screen.tsx#L79) | `viewings: readonly HostViewing[], currentDayKey: string` | `NullLiteral` · `Identifier` · `LogicalExpression` | [H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200) | — | `!uniqueDays.length` · `upcoming` |
| [H05384 addOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L709) | [H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737) | `hhmm: string` | `TemplateLiteral` | [H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | — |
| [H05385 subtractOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L721) | [H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737) | `hhmm: string` | `TemplateLiteral` | [H05357 pad2](../../mobile/src/services/host-viewings.ts#L134) | — | — |
| [H05386 buildBatchApprovalPayload](../../mobile/src/services/host-viewings.ts#L737) | [H04524 handleBatchSubmit](../../mobile/src/components/host/host-viewing-sheets.tsx#L1085) | `dayKey: string, items: readonly HostViewing[], freeWindow?: { fromTime: string; toTime: string }` | `NullLiteral` · `ObjectExpression` | [H05364 isValidDateKey](../../mobile/src/services/host-viewings.ts#L252)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05379 isValidFreeTimeRange](../../mobile/src/services/host-viewings.ts#L523)<br>[H05384 addOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L709)<br>[H05385 subtractOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L721) | — | `!isValidDateKey(dayKey) &#124;&#124; !items.length &#124;&#124; items.length > MAX_BATCH_APPROVAL_ITEMS` · `times.length !== items.length` · `biểu thức tại dòng 562` · `from === to` · `to < '23:59'` |
| [H05387 buildHostViewingTimeline](../../mobile/src/services/host-viewings.ts#L792) | [H04211 HostViewingDetailScreen](../../mobile/src/app/host/viewing.tsx#L68) | `item: HostViewing, nowMs = Date.now()` | `Identifier` | [H05372 formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L347)<br>[H05378 isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L506)<br>[H05362 extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L223)<br>[H05369 formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L307)<br>[H05361 extractDateKey](../../mobile/src/services/host-viewings.ts#L200)<br>[H05360 parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L183) | — | `item.createdAt` · `item.status === 'PENDING'` · `eligible` · `item.status === 'APPROVED'` · `item.processedAt` · `Number.isFinite(ts) && ts > nowMs` · `item.status === 'REJECTED'` |
| [H05388 hostViewingApi.availability](../../mobile/src/services/host-viewings.ts#L875) | — | `bookingId: number, signal?: AbortSignal` | `Identifier` | [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144)<br>[H05396 hostRequest](../../mobile/src/services/host.ts#L50) | — | `!token` · `typeof count !== 'number' &#124;&#124; !Number.isFinite(count) &#124;&#124; count < 0` · `HostError` |
| [H05389 onAbort](../../mobile/src/services/host-viewings.ts#L880) | — | — | `CallExpression` | — | — | — |
| [H05390 hostViewingApi.decide](../../mobile/src/services/host-viewings.ts#L905) | [H04518 handleConfirm](../../mobile/src/components/host/host-viewing-sheets.tsx#L685)<br>[H04521 handleReject](../../mobile/src/components/host/host-viewing-sheets.tsx#L895) | `bookingId: number, payload: { status: … &#124; …; reason?: string; expectedScheduledDate: string; }, signal?: AbortSignal` | `AwaitExpression` | [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144)<br>[H05396 hostRequest](../../mobile/src/services/host.ts#L50) | — | `!token` · `payload.status === 'REJECTED' && payload.reason` · `HostError` |
| [H05391 onAbort](../../mobile/src/services/host-viewings.ts#L918) | — | — | `CallExpression` | — | — | — |
| [H05392 hostViewingApi.approveBatch](../../mobile/src/services/host-viewings.ts#L947) | [H04524 handleBatchSubmit](../../mobile/src/components/host/host-viewing-sheets.tsx#L1085) | `payload: BatchApprovalRequestBody, signal?: AbortSignal` | `ConditionalExpression` | [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144)<br>[H05396 hostRequest](../../mobile/src/services/host.ts#L50) | — | `!token` · `Array.isArray(data)` · `HostError` |
| [H05393 onAbort](../../mobile/src/services/host-viewings.ts#L955) | — | — | `CallExpression` | — | — | — |
| [H05394 hostViewingApi.approveIndividually](../../mobile/src/services/host-viewings.ts#L982) | [H04525 handleProcessIndividually](../../mobile/src/components/host/host-viewing-sheets.tsx#L1129) | `items: readonly HostViewing[], signal?: AbortSignal` | `ObjectExpression` | — | — | `signal?.aborted` · `err instanceof HostError` · `err instanceof Error` · `status === 401 &#124;&#124; status === 403` · `err` |

## [mobile/src/services/viewing-appointments.ts](../../mobile/src/services/viewing-appointments.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05801 constructor](../../mobile/src/services/viewing-appointments.ts#L166) | — | `message: string, status = 0` | — | — | — | — |
| [H05802 canRequestViewing](../../mobile/src/services/viewing-appointments.ts#L178) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91)<br>[H04297 load](../../mobile/src/app/viewings/book.tsx#L224)<br>[H05036 useViewingAppointments](../../mobile/src/hooks/use-viewing-appointments.ts#L32) | `role?: string &#124; null` | `LogicalExpression` | — | — | — |
| [H05803 parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L189) | [H05813 canModifyPendingViewing](../../mobile/src/services/viewing-appointments.ts#L437)<br>[H05814 isUpcomingAppointment](../../mobile/src/services/viewing-appointments.ts#L457)<br>[H05817 formatViewingTime](../../mobile/src/services/viewing-appointments.ts#L506)<br>[H05818 formatViewingDate](../../mobile/src/services/viewing-appointments.ts#L518)<br>[H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539) | `iso?: string &#124; null` | `MemberExpression` · `CallExpression` | — | — | `!iso` · `!trimmed` · `/(?:Z&#124;[+-]\d{2}:\d{2})$/.test(trimmed)` |
| [H05804 getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L203) | [H05806 buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L256)<br>[H05817 formatViewingTime](../../mobile/src/services/viewing-appointments.ts#L506)<br>[H05818 formatViewingDate](../../mobile/src/services/viewing-appointments.ts#L518)<br>[H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539) | `nowMs = Date.now()` | `ObjectExpression` | [H05805 pad](../../mobile/src/services/viewing-appointments.ts#L226) | — | — |
| [H05805 pad](../../mobile/src/services/viewing-appointments.ts#L226) | [H05804 getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L203) | `n: number` | `CallExpression` | — | — | — |
| [H05806 buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L256) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91)<br>[H04924 ServiceRequestSheet](../../mobile/src/components/services/service-sheets.tsx#L347)<br>[H04953 HorizontalDatePicker](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L91)<br>[H05808 getViewingDateBounds](../../mobile/src/services/viewing-appointments.ts#L296) | `nowMs = Date.now(), maxDays = VIEWING_MAX_DAYS` | `Identifier` | [H05804 getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L203)<br>[H05807 pad](../../mobile/src/services/viewing-appointments.ts#L268) | — | — |
| [H05807 pad](../../mobile/src/services/viewing-appointments.ts#L268) | [H05806 buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L256) | `n: number` | `CallExpression` | — | — | — |
| [H05808 getViewingDateBounds](../../mobile/src/services/viewing-appointments.ts#L296) | [H04953 HorizontalDatePicker](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L91)<br>[H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311) | `nowMs = Date.now()` | `ObjectExpression` | [H05806 buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L256) | — | — |
| [H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91)<br>[H04299 handleSelectDate](../../mobile/src/app/viewings/book.tsx#L280)<br>[H04958 TimeSlotGrid](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L344)<br>[H04966 handleSelectDate](../../mobile/src/components/viewings/booking-sheets.tsx#L479)<br>[H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380) | `dateStr: string, timeStr: string, nowMs = Date.now()` | `BooleanLiteral` · `BinaryExpression` | [H05808 getViewingDateBounds](../../mobile/src/services/viewing-appointments.ts#L296) | — | `!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) &#124;&#124; !/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(timeStr)` · `!Number.isFinite(dayCheck.getTime()) &#124;&#124; dayCheck.toISOString().slice(0, 10) !== dateStr` · `dateStr < minDate &#124;&#124; dateStr > maxDate` · `!Number.isFinite(instant)` |
| [H05810 normalizeVietnamPhone](../../mobile/src/services/viewing-appointments.ts#L337) | [H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380) | `raw: string` | `TemplateLiteral` · `Identifier` | — | — | `cleaned.startsWith('+84') && cleaned.length === 12` |
| [H05811 isValidVietnamPhone](../../mobile/src/services/viewing-appointments.ts#L351) | [H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380) | `raw: string` | `CallExpression` | — | — | — |
| [H05812 validateViewingForm](../../mobile/src/services/viewing-appointments.ts#L380) | [H04300 handleContinue](../../mobile/src/app/viewings/book.tsx#L294)<br>[H04301 handleConfirmSubmit](../../mobile/src/app/viewings/book.tsx#L321)<br>[H04967 handleSave](../../mobile/src/components/viewings/booking-sheets.tsx#L493) | `input: ViewingFormInput, nowMs = Date.now()` | `ObjectExpression` | [H05809 isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L311)<br>[H05811 isValidVietnamPhone](../../mobile/src/services/viewing-appointments.ts#L351)<br>[H05810 normalizeVietnamPhone](../../mobile/src/services/viewing-appointments.ts#L337) | — | `!input.date` · `!input.time` · `input.date && !isValidDateTimeSlot(input.date, input.time, nowMs)` · `!trimmedName` · `trimmedName.length > VIEWING_NAME_LIMIT` · `!input.contactPhone.trim()` · `!isValidVietnamPhone(input.contactPhone)` · `trimmedNote.length > VIEWING_NOTE_LIMIT` … |
| [H05813 canModifyPendingViewing](../../mobile/src/services/viewing-appointments.ts#L437) | [H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65) | `item: Pick<ViewingAppointment, … &#124; …>, nowMs = Date.now()` | `BooleanLiteral` · `BinaryExpression` | [H05803 parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L189) | — | `item.status !== 'PENDING'` · `!Number.isFinite(scheduled)` |
| [H05814 isUpcomingAppointment](../../mobile/src/services/viewing-appointments.ts#L457) | [H05815 groupAppointments](../../mobile/src/services/viewing-appointments.ts#L475)<br>[H05822 buildAppointmentTimeline](../../mobile/src/services/viewing-appointments.ts#L570) | `item: Pick<ViewingAppointment, … &#124; …>, nowMs = Date.now()` | `BooleanLiteral` · `LogicalExpression` | [H05803 parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L189) | — | `item.status === 'REJECTED' &#124;&#124; item.status === 'CANCELLED'` · `item.status === 'PENDING'` |
| [H05815 groupAppointments](../../mobile/src/services/viewing-appointments.ts#L475) | [H04302 MyViewingAppointmentsScreen](../../mobile/src/app/viewings/index.tsx#L52) | `items: readonly ViewingAppointment[], nowMs = Date.now()` | `ObjectExpression` | [H05814 isUpcomingAppointment](../../mobile/src/services/viewing-appointments.ts#L457) | — | `isUpcomingAppointment(item, nowMs)` |
| [H05816 formatDateStrVi](../../mobile/src/services/viewing-appointments.ts#L494) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91)<br>[H04953 HorizontalDatePicker](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L91)<br>[H04962 BookingConfirmationSheet](../../mobile/src/components/viewings/booking-sheets.tsx#L82) | `dateStr: string` | `Identifier` · `TemplateLiteral` | — | — | `!match` |
| [H05817 formatViewingTime](../../mobile/src/services/viewing-appointments.ts#L506) | [H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65)<br>[H04968 ViewingAppointmentCard](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L45) | `iso?: string &#124; null` | `StringLiteral` · `MemberExpression` | [H05803 parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L189)<br>[H05804 getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L203) | — | `!Number.isFinite(ts)` |
| [H05818 formatViewingDate](../../mobile/src/services/viewing-appointments.ts#L518) | [H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65)<br>[H04968 ViewingAppointmentCard](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L45) | `iso?: string &#124; null` | `StringLiteral` · `TemplateLiteral` | [H05803 parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L189)<br>[H05804 getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L203)<br>[H05819 pad](../../mobile/src/services/viewing-appointments.ts#L528) | — | `!Number.isFinite(ts)` |
| [H05819 pad](../../mobile/src/services/viewing-appointments.ts#L528) | [H05818 formatViewingDate](../../mobile/src/services/viewing-appointments.ts#L518) | `n: number` | `CallExpression` | — | — | — |
| [H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539) | [H04290 RoomViewingBookingScreen](../../mobile/src/app/viewings/book.tsx#L91)<br>[H04964 CancelAppointmentSheet](../../mobile/src/components/viewings/booking-sheets.tsx#L277)<br>[H04965 RescheduleAppointmentSheet](../../mobile/src/components/viewings/booking-sheets.tsx#L449)<br>[H05822 buildAppointmentTimeline](../../mobile/src/services/viewing-appointments.ts#L570) | `iso?: string &#124; null` | `StringLiteral` · `TemplateLiteral` | [H05803 parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L189)<br>[H05804 getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L203)<br>[H05821 pad](../../mobile/src/services/viewing-appointments.ts#L549) | — | `!Number.isFinite(ts)` |
| [H05821 pad](../../mobile/src/services/viewing-appointments.ts#L549) | [H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539) | `n: number` | `CallExpression` | — | — | — |
| [H05822 buildAppointmentTimeline](../../mobile/src/services/viewing-appointments.ts#L570) | [H04949 AppointmentStatusTimeline](../../mobile/src/components/viewings/appointment-status-timeline.tsx#L28) | `item: ViewingAppointment` | `Identifier` | [H05820 formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L539)<br>[H05814 isUpcomingAppointment](../../mobile/src/services/viewing-appointments.ts#L457) | — | `item.createdAt` · `item.status === 'PENDING'` · `item.status === 'APPROVED'` · `item.processedAt` · `isUpcomingAppointment(item)` · `item.status === 'REJECTED'` |
| [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | [H05824 viewingApi.list](../../mobile/src/services/viewing-appointments.ts#L677)<br>[H05825 viewingApi.pending](../../mobile/src/services/viewing-appointments.ts#L717)<br>[H05826 viewingApi.detail](../../mobile/src/services/viewing-appointments.ts#L742)<br>[H05827 viewingApi.create](../../mobile/src/services/viewing-appointments.ts#L762)<br>[H05828 viewingApi.update](../../mobile/src/services/viewing-appointments.ts#L785)<br>[H05829 viewingApi.cancel](../../mobile/src/services/viewing-appointments.ts#L809) | `path: string, init: RequestInit = {}, fallbackError = …` | `TSAsExpression` | [H05058 tokenStore.get](../../mobile/src/services/auth.ts#L144)<br>[H05042 requestJson](../../mobile/src/services/accommodations.ts#L110)<br>[H05041 getApiBase](../../mobile/src/services/accommodations.ts#L85) | — | `!token` · `init.body` · `response.status === 401` · `!response.ok &#124;&#124; !result &#124;&#124; result.success === false` · `ViewingApiError` |
| [H05824 viewingApi.list](../../mobile/src/services/viewing-appointments.ts#L677) | [H05037 fetchFirstPage](../../mobile/src/hooks/use-viewing-appointments.ts#L89) | `params: { status?: ViewingStatus &#124; …; page?: number; q?: string; sort?: ViewingSortOption; } = {}, signal?: AbortSignal` | `ObjectExpression` | [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | — | `params.status && params.status !== 'ALL'` · `params.q?.trim()` · `params.sort && params.sort !== 'newest'` · `Array.isArray(data?.items)` · `data?.coverImages && typeof data.coverImages === 'object'` · `data?.rooms && typeof data.rooms === 'object'` |
| [H05825 viewingApi.pending](../../mobile/src/services/viewing-appointments.ts#L717) | [H04297 load](../../mobile/src/app/viewings/book.tsx#L224) | `propertyId: number, roomTypeId: number, signal?: AbortSignal` | `ConditionalExpression` | [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | — | `data && typeof data.bookingId === 'number'` |
| [H05826 viewingApi.detail](../../mobile/src/services/viewing-appointments.ts#L742) | [H04280 ViewingAppointmentDetailScreen](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65)<br>[H04281 load](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L115)<br>[H05036 useViewingAppointments](../../mobile/src/hooks/use-viewing-appointments.ts#L32) | `bookingId: number, signal?: AbortSignal` | `Identifier` | [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | — | `!data &#124;&#124; typeof data.bookingId !== 'number'` · `ViewingApiError` |
| [H05827 viewingApi.create](../../mobile/src/services/viewing-appointments.ts#L762) | [H04301 handleConfirmSubmit](../../mobile/src/app/viewings/book.tsx#L321) | `payload: CreateViewingPayload, signal?: AbortSignal` | `Identifier` | [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | — | `!data &#124;&#124; typeof data.bookingId !== 'number'` · `ViewingApiError` |
| [H05828 viewingApi.update](../../mobile/src/services/viewing-appointments.ts#L785) | [H04287 handleRescheduleSubmit](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L245)<br>[H04301 handleConfirmSubmit](../../mobile/src/app/viewings/book.tsx#L321) | `bookingId: number, payload: CreateViewingPayload, signal?: AbortSignal` | `Identifier` | [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | — | `!data &#124;&#124; typeof data.bookingId !== 'number'` · `ViewingApiError` |
| [H05829 viewingApi.cancel](../../mobile/src/services/viewing-appointments.ts#L809) | [H04286 handleConfirmCancel](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L217) | `bookingId: number, reason?: string, signal?: AbortSignal` | `Identifier` | [H05823 authorizedJson](../../mobile/src/services/viewing-appointments.ts#L641) | — | `!data &#124;&#124; typeof data.bookingId !== 'number'` · `ViewingApiError` |

## [mobile/tests/host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05897 compileModule](../../mobile/tests/host-viewings.test.ts#L21) | — | `relPath: string, bindings: Record<string, unknown> = {}` | `TSAsExpression` | — | — | — |
| [H05898 constructor](../../mobile/tests/host-viewings.test.ts#L56) | — | `message: string, status = 0` | — | — | — | — |
| [H05899 require](../../mobile/tests/host-viewings.test.ts#L69) | — | `id: string` | `ObjectExpression` | — | — | `id === './host'` · `id === './auth'` |
| [H05900 hostRequest](../../mobile/tests/host-viewings.test.ts#L70) | — | — | `NullLiteral` | — | — | — |
| [H05901 get](../../mobile/tests/host-viewings.test.ts#L71) | — | — | `StringLiteral` | — | — | — |
| [H05902 require](../../mobile/tests/host-viewings.test.ts#L283) | — | `id: string` | `ObjectExpression` | — | — | `id === './host'` · `id === './auth'` |
| [H05903 hostRequest](../../mobile/tests/host-viewings.test.ts#L294) | — | `path: string` | `ObjectExpression` | — | — | `path.includes('/202/decision')` · `FakeHostError` |
| [H05904 get](../../mobile/tests/host-viewings.test.ts#L313) | — | — | `StringLiteral` | — | — | — |

## [mobile/tests/viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H05990 loadTs](../../mobile/tests/viewing-appointments.test.ts#L23) | [H05992 createViewingModule](../../mobile/tests/viewing-appointments.test.ts#L67) | `relPath: string, mocks: Record<string, unknown> = {}` | `TSAsExpression` | — | — | — |
| [H05991 require](../../mobile/tests/viewing-appointments.test.ts#L37) | — | `id: string` | `MemberExpression` | — | — | `id in mocks` · `Error` |
| [H05992 createViewingModule](../../mobile/tests/viewing-appointments.test.ts#L67) | — | `options: { token?: string &#124; null; requestJson?: (url: string, init: RequestInit) => Promise<{ response: Response; result: unknown }>; } = {}` | `CallExpression` | [H05990 loadTs](../../mobile/tests/viewing-appointments.test.ts#L23) | — | — |
| [H05993 getApiBase](../../mobile/tests/viewing-appointments.test.ts#L76) | — | — | `StringLiteral` | — | — | — |
| [H05994 get](../../mobile/tests/viewing-appointments.test.ts#L89) | — | — | `ConditionalExpression` | — | — | `options.token === undefined` |
| [H05995 requestJson](../../mobile/tests/viewing-appointments.test.ts#L220) | — | `url, init` | `ObjectExpression` | — | — | `url.includes('/cancel')` · `url.includes('?page=')` |

## [src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java](../../src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06073 ViewingOfferSchema.upgradeViewingNotificationOccurrence](../../src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java#L29) | — | `source · DataSource` | `ApplicationRunner` | — | — | `(!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase(…)) → trả về sớm` |

## [src/main/java/org/hlrcs/controller/HostViewingController.java](../../src/main/java/org/hlrcs/controller/HostViewingController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06272 HostViewingController.detail](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L45) | — | `id · Integer @PathVariable` | `ApiResponse<Viewing>` | [H08133 HostViewingService.detail](../../src/main/java/org/hlrcs/service/HostViewingService.java#L36) | `A00199` | — |
| [H06273 HostViewingController.availability](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L58) | — | `request · org.hlrcs.dto.request.ViewingRequests.Availability @Valid @RequestBody` | `ApiResponse<List<Viewing>>` | [H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309) | `A00200` | — |
| [H06274 HostViewingController.approveBatch](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L74) | — | `request · BatchApproval @Valid @RequestBody` | `ApiResponse<List<Viewing>>` | [H09188 ViewingService.approveBatch](../../src/main/java/org/hlrcs/service/ViewingService.java#L279) | `A00201` | — |
| [H06275 HostViewingController.availability](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L89) | — | `id · Integer @PathVariable` | `ApiResponse<Long>` | [H08134 HostViewingService.availableRooms](../../src/main/java/org/hlrcs/service/HostViewingService.java#L52) | `A00202` | — |
| [H06276 HostViewingController.decide](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L104) | — | `id · Integer @PathVariable` · `request · Decision @Valid @RequestBody` | `ApiResponse<Viewing>` | [H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | `A00203` | — |
| [H06277 HostViewingController.getViewings](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L119) | — | — | `ApiResponse<HostViewingsResponse>` | [H08135 HostViewingService.getViewings](../../src/main/java/org/hlrcs/service/HostViewingService.java#L67) | `A00204` | — |

## [src/main/java/org/hlrcs/controller/ViewingController.java](../../src/main/java/org/hlrcs/controller/ViewingController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06493 ViewingController.respondOffer](../../src/main/java/org/hlrcs/controller/ViewingController.java#L43) | — | `id · Integer @PathVariable` · `request · org.hlrcs.dto.request.ViewingRequests.OfferResponse @Valid @RequestBody` | `ApiResponse<Viewing>` | [H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369) | `A00410` | — |
| [H06494 ViewingController.updates](../../src/main/java/org/hlrcs/controller/ViewingController.java#L58) | — | `response · HttpServletResponse` | `SseEmitter` | [H09215 ViewingUpdates.subscribe](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L39)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `A00411` | — |
| [H06495 ViewingController.create](../../src/main/java/org/hlrcs/controller/ViewingController.java#L75) | — | `request · Create @Valid @RequestBody` | `ApiResponse<Viewing>` | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79) | `A00412` | — |
| [H06496 ViewingController.list](../../src/main/java/org/hlrcs/controller/ViewingController.java#L90) | — | `status · BookingStatus @RequestParam(required = false)` · `page · int @RequestParam(defaultValue = "0")` · `q · String @RequestParam(defaultValue = "")` · `sort · String @RequestParam(defaultValue = "newest")` | `ApiResponse<ViewingPage>` | [H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184) | `A00413` | — |
| [H06497 ViewingController.pending](../../src/main/java/org/hlrcs/controller/ViewingController.java#L108) | — | `propertyId · Integer @RequestParam` · `roomTypeId · Integer @RequestParam` | `ApiResponse<Viewing>` | [H09182 ViewingService.pending](../../src/main/java/org/hlrcs/service/ViewingService.java#L123) | `A00414` | — |
| [H06498 ViewingController.update](../../src/main/java/org/hlrcs/controller/ViewingController.java#L123) | — | `id · Integer @PathVariable` · `request · Create @Valid @RequestBody` | `ApiResponse<Viewing>` | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140) | `A00415` | — |
| [H06499 ViewingController.cancel](../../src/main/java/org/hlrcs/controller/ViewingController.java#L138) | — | `id · Integer @PathVariable` · `request · Cancel @Valid @RequestBody` | `ApiResponse<Viewing>` | [H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236) | `A00416` | — |
| [H06500 ViewingController.detail](../../src/main/java/org/hlrcs/controller/ViewingController.java#L153) | — | `id · Integer @PathVariable` | `ApiResponse<Viewing>` | [H09185 ViewingService.detail](../../src/main/java/org/hlrcs/service/ViewingService.java#L220) | `A00417` | — |
| [H06501 ViewingController.inbox](../../src/main/java/org/hlrcs/controller/ViewingController.java#L167) | — | `unread · boolean @RequestParam(defaultValue = "false")` · `page · int @RequestParam(defaultValue = "0")` | `ApiResponse<Inbox>` | [H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490) | `A00418` | — |
| [H06502 ViewingController.markRead](../../src/main/java/org/hlrcs/controller/ViewingController.java#L181) | — | `id · Integer @PathVariable` | `ApiResponse<Notification>` | [H09195 ViewingService.markRead](../../src/main/java/org/hlrcs/service/ViewingService.java#L508) | `A00419` | — |

## [src/main/java/org/hlrcs/dto/request/ViewingRequests.java](../../src/main/java/org/hlrcs/dto/request/ViewingRequests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06690 ViewingRequests.ViewingRequests](../../src/main/java/org/hlrcs/dto/request/ViewingRequests.java#L26) | — | — | — | — | — | — |

## [src/main/java/org/hlrcs/dto/response/ViewingResponses.java](../../src/main/java/org/hlrcs/dto/response/ViewingResponses.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06697 ViewingResponses.ViewingResponses](../../src/main/java/org/hlrcs/dto/response/ViewingResponses.java#L22) | — | — | — | — | — | — |
| [H06698 Viewing.from](../../src/main/java/org/hlrcs/dto/response/ViewingResponses.java#L35) | — | `booking · Booking` | `Viewing` | — | — | — |
| [H06699 Notification.from](../../src/main/java/org/hlrcs/dto/response/ViewingResponses.java#L64) | — | `notification · ViewingNotification` | `Notification` | — | — | — |

## [src/main/java/org/hlrcs/entity/Booking.java](../../src/main/java/org/hlrcs/entity/Booking.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06706 Booking.initializeCreatedAt](../../src/main/java/org/hlrcs/entity/Booking.java#L95) | — | — | `void` | — | — | — |

## [src/main/java/org/hlrcs/repository/BookingRepository.java](../../src/main/java/org/hlrcs/repository/BookingRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06835 BookingRepository.findReviewDueIds](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L34) | [H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577) | `status · BookingStatus @org.springframework.data.repository.query.Param("status")` · `cutoff · LocalDateTime @org.springframework.data.repository.query.Param("cutoff")` · `page · Pageable` | `List<Integer>` | — | — | — |
| [H06836 BookingRepository.findOfferDueIds](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L43) | [H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577) | `status · BookingStatus @org.springframework.data.repository.query.Param("status")` · `now · LocalDateTime @org.springframework.data.repository.query.Param("now")` · `page · Pageable` | `List<Integer>` | — | — | — |
| [H06837 BookingRepository.searchMine](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L52) | [H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184) | `userId · Integer` · `status · BookingStatus` · `q · String` · `page · Pageable` | `Slice<Booking>` | — | — | — |
| [H06838 BookingRepository.countMine](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L64) | [H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184) | `userId · Integer` | `List<Object[]>` | — | — | — |
| [H06839 BookingRepository.countByRenter_UserIdAndStatusAndScheduledDateAfter](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L73) | [H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184) | `userId · Integer` · `status · BookingStatus` · `now · LocalDateTime` | `long` | — | — | — |
| [H06840 BookingRepository.findDueIds](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L80) | — | `status · BookingStatus` · `cutoff · LocalDateTime` · `now · LocalDateTime` · `page · Pageable` | `List<Integer>` | — | — | — |
| [H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93) | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436)<br>[H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577) | `id · Integer` | `Optional<Booking>` | — | — | — |
| [H06842 BookingRepository.findByRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L102) | — | `renterId · Integer` · `page · Pageable` | `Slice<Booking>` | — | — | — |
| [H06843 BookingRepository.findByRenter_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L110) | — | `renterId · Integer` · `status · BookingStatus` · `page · Pageable` | `Slice<Booking>` | — | — | — |
| [H06844 BookingRepository.findByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L119) | [H09185 ViewingService.detail](../../src/main/java/org/hlrcs/service/ViewingService.java#L220) | `id · Integer` · `renterId · Integer` | `Optional<Booking>` | — | — | — |
| [H06845 BookingRepository.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L127) | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369) | `id · Integer` · `renterId · Integer` | `boolean` | — | — | — |
| [H06846 BookingRepository.findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L135) | [H09198 ViewingService.pendingFor](../../src/main/java/org/hlrcs/service/ViewingService.java#L551) | `renterId · Integer` · `roomTypeId · Integer` · `status · BookingStatus` | `Optional<Booking>` | — | — | — |
| [H06847 BookingRepository.existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L143) | — | `renterId · Integer` · `roomTypeId · Integer` · `date · LocalDateTime` · `statuses · java.util.Collection<BookingStatus>` · `id · Integer` | `boolean` | — | — | — |
| [H06848 BookingRepository.findByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L152) | [H08133 HostViewingService.detail](../../src/main/java/org/hlrcs/service/HostViewingService.java#L36)<br>[H08134 HostViewingService.availableRooms](../../src/main/java/org/hlrcs/service/HostViewingService.java#L52) | `id · Integer` · `ownerId · Integer` | `Optional<Booking>` | — | — | — |
| [H06849 BookingRepository.existsByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L160) | [H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | `id · Integer` · `ownerId · Integer` | `boolean` | — | — | — |
| [H06850 BookingRepository.findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateOrderByBookingIdDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L167) | — | `renterId · Integer` · `roomTypeId · Integer` · `date · LocalDateTime` | `Optional<Booking>` | — | — | — |
| [H06851 BookingRepository.existsByRoomType_RoomTypeId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L176) | [H08107 HostRoomTypeService.delete](../../src/main/java/org/hlrcs/service/HostRoomTypeService.java#L281) | `id · Integer` | `boolean` | — | — | — |
| [H06852 BookingRepository.countByRoomType_Property_PropertyIdAndStatus](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L183) | [H08093 HostPropertyService.detail](../../src/main/java/org/hlrcs/service/HostPropertyService.java#L82) | `propertyId · Integer` · `status · BookingStatus` | `long` | — | — | — |
| [H06853 BookingRepository.findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L190) | [H08135 HostViewingService.getViewings](../../src/main/java/org/hlrcs/service/HostViewingService.java#L67) | `ownerId · Integer` | `List<Booking>` | — | — | — |
| [H06854 BookingRepository.countByRoomType_Property_Owner_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L199) | [H08038 HostDashboardService.getDashboard](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L54) | `ownerId · Integer` · `status · BookingStatus` | `long` | — | — | — |
| [H06855 BookingRepository.findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L207) | [H08038 HostDashboardService.getDashboard](../../src/main/java/org/hlrcs/service/HostDashboardService.java#L54) | `ownerId · Integer` | `List<Booking>` | — | — | — |

## [src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07405 ViewingNotificationRepository.markAllRead](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L26) | [H08243 NoticeService.readAll](../../src/main/java/org/hlrcs/service/NoticeService.java#L108) | `user · Integer @org.springframework.data.repository.query.Param("user")` | `int` | — | — | — |
| [H07406 ViewingNotificationRepository.findAllByRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L33) | — | `userId · Integer` | `java.util.List<ViewingNotification>` | — | — | — |
| [H07407 ViewingNotificationRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L40) | [H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490) | `userId · Integer` · `page · Pageable` | `Slice<ViewingNotification>` | — | — | — |
| [H07408 ViewingNotificationRepository.findByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L47) | [H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490) | `userId · Integer` · `page · Pageable` | `Slice<ViewingNotification>` | — | — | — |
| [H07409 ViewingNotificationRepository.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L54) | [H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490) | `userId · Integer` | `long` | — | — | — |
| [H07410 ViewingNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L61) | [H08242 NoticeService.read](../../src/main/java/org/hlrcs/service/NoticeService.java#L98)<br>[H08245 NoticeService.viewing](../../src/main/java/org/hlrcs/service/NoticeService.java#L126)<br>[H09195 ViewingService.markRead](../../src/main/java/org/hlrcs/service/ViewingService.java#L508) | `id · Integer` · `userId · Integer` | `Optional<ViewingNotification>` | — | — | — |

## [src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java](../../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07411 ViewingSmsReminderRepository.findTop20ByStateOrderByBookingId](../../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L24) | [H09210 ViewingSmsReminders.dispatch](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L69) | `state · ViewingSmsReminder.State` | `List<ViewingSmsReminder>` | — | — | — |
| [H07412 ViewingSmsReminderRepository.findLocked](../../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L33) | [H09211 ViewingSmsReminders.claim](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L95)<br>[H09213 ViewingSmsReminders.finish](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L133) | `id · Integer` | `Optional<ViewingSmsReminder>` | — | — | — |

## [src/main/java/org/hlrcs/service/HostViewingService.java](../../src/main/java/org/hlrcs/service/HostViewingService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08133 HostViewingService.detail](../../src/main/java/org/hlrcs/service/HostViewingService.java#L36) | [H06272 HostViewingController.detail](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L45) | `id · Integer` | `Viewing` | [H06848 BookingRepository.findByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L152)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `bookings` | — |
| [H08134 HostViewingService.availableRooms](../../src/main/java/org/hlrcs/service/HostViewingService.java#L52) | [H06275 HostViewingController.availability](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L89) | `id · Integer` | `long` | [H06848 BookingRepository.findByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L152)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07282 RoomRepository.countPublicVacancies](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L137) | `bookings` · `rooms` | — |
| [H08135 HostViewingService.getViewings](../../src/main/java/org/hlrcs/service/HostViewingService.java#L67) | [H06277 HostViewingController.getViewings](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L119) | — | `HostViewingsResponse` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07148 PropertyRepository.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107)<br>[H06853 BookingRepository.findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L190)<br>[H07127 PropertyRegistrationRepository.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L189) | `properties` · `bookings` · `property_registrations` | — |

## [src/main/java/org/hlrcs/service/ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79) | [H06495 ViewingController.create](../../src/main/java/org/hlrcs/controller/ViewingController.java#L75) | `request · Create` | `Viewing` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645)<br>[H09199 ViewingService.publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L563)<br>[H09203 ViewingService.contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L632)<br>[H09206 ViewingService.optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L668)<br>[H09202 ViewingService.validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L618)<br>[H09198 ViewingService.pendingFor](../../src/main/java/org/hlrcs/service/ViewingService.java#L551)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524)<br>[H09209 ViewingSmsReminders.enqueue](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L57) | `users` · `bookings` | `(owner.getUserId().equals(renter.getUserId())) → dừng bằng ngoại lệ` · `(OPEN.contains(existing.getStatus())) → dừng bằng ngoại lệ` · `(pendingFor(renter.getUserId(), type.getRoomTypeId()).isPresent()) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H09182 ViewingService.pending](../../src/main/java/org/hlrcs/service/ViewingService.java#L123) | [H06497 ViewingController.pending](../../src/main/java/org/hlrcs/controller/ViewingController.java#L108) | `propertyId · Integer` · `roomTypeId · Integer` | `Viewing` | [H09198 ViewingService.pendingFor](../../src/main/java/org/hlrcs/service/ViewingService.java#L551)<br>[H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645) | — | — |
| [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140) | [H06498 ViewingController.update](../../src/main/java/org/hlrcs/controller/ViewingController.java#L123) | `id · Integer` · `request · Create` | `Viewing` | [H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645)<br>[H06845 BookingRepository.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L127)<br>[H09207 ViewingService.missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L677)<br>[H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09199 ViewingService.publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L563)<br>[H09202 ViewingService.validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L618)<br>[H09201 ViewingService.requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L604)<br>[H09203 ViewingService.contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L632)<br>[H09206 ViewingService.optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L668)<br>[H09192 ViewingService.clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L423)<br>[H09197 ViewingService.publishChange](../../src/main/java/org/hlrcs/service/ViewingService.java#L538) | `bookings` · `users` | `(!bookings.existsByBookingIdAndRenter_UserId(id, renterId)) → dừng bằng ngoại lệ` · `(booking.getStatus() != BookingStatus.PENDING) → dừng bằng ngoại lệ` · `AppException` |
| [H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184) | [H06496 ViewingController.list](../../src/main/java/org/hlrcs/controller/ViewingController.java#L90) | `status · BookingStatus` · `page · int` · `query · String` · `sort · String` | `ViewingPage` | [H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645)<br>[H09205 ViewingService.page](../../src/main/java/org/hlrcs/service/ViewingService.java#L657)<br>[H06837 BookingRepository.searchMine](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L52)<br>[H07506 AccommodationService.publicCoverImages](../../src/main/java/org/hlrcs/service/AccommodationService.java#L664)<br>[H06838 BookingRepository.countMine](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L64)<br>[H06839 BookingRepository.countByRenter_UserIdAndStatusAndScheduledDateAfter](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L73) | `bookings` · `rooms` | `(q.length() > 100) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09185 ViewingService.detail](../../src/main/java/org/hlrcs/service/ViewingService.java#L220) | [H06500 ViewingController.detail](../../src/main/java/org/hlrcs/controller/ViewingController.java#L153) | `id · Integer` | `Viewing` | [H06844 BookingRepository.findByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L119)<br>[H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645) | `bookings` | — |
| [H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236) | [H06499 ViewingController.cancel](../../src/main/java/org/hlrcs/controller/ViewingController.java#L138) | `id · Integer` · `request · Cancel` | `Viewing` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H06845 BookingRepository.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L127)<br>[H09207 ViewingService.missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L677)<br>[H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93)<br>[H09201 ViewingService.requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L604)<br>[H09206 ViewingService.optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L668)<br>[H09192 ViewingService.clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L423)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524) | `bookings` | `(!bookings.existsByBookingIdAndRenter_UserId(id, renter.getUserId())) → dừng bằng ngoại lệ` · `(booking.getStatus() != BookingStatus.PENDING) → dừng bằng ngoại lệ` · `AppException` |
| [H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265) | [H06276 HostViewingController.decide](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L104)<br>[H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265)<br>[H09188 ViewingService.approveBatch](../../src/main/java/org/hlrcs/service/ViewingService.java#L279)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309) | `id · Integer` · `request · Decision` | `Viewing` | [H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | — |
| [H09188 ViewingService.approveBatch](../../src/main/java/org/hlrcs/service/ViewingService.java#L279) | [H06274 HostViewingController.approveBatch](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L74) | `request · BatchApproval` | `List<Viewing>` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | — | `(!request.from().toLocalDate().equals(request.to().toLocalDate()) &#124;&#124; !request.to().isAfter(request.from())) → dừng bằng ngoại lệ` · `(request.items().stream().map(ApprovalItem::bookingId).distinct().count() != request.items().size()) → dừng bằng ngoại lệ` · `(scheduledMinute.isBefore(request.from()) &#124;&#124; scheduledMinute.isAfter(request.to())) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309) | [H06273 HostViewingController.availability](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L58) | `request · org.hlrcs.dto.request.ViewingRequests.Availability` | `List<Viewing>` | [H09202 ViewingService.validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L618)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H06849 BookingRepository.existsByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L160)<br>[H09207 ViewingService.missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L677)<br>[H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93)<br>[H09201 ViewingService.requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L604)<br>[H09199 ViewingService.publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L563)<br>[H09191 ViewingService.requireVacancy](../../src/main/java/org/hlrcs/service/ViewingService.java#L412)<br>[H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524) | `bookings` | `(!Boolean.TRUE.equals(request.vacanciesConfirmed())) → dừng bằng ngoại lệ` · `(all.isEmpty() &#124;&#124; all.size() > 100 &#124;&#124; all.stream().map((i)->i.bookingId()).distinct().count() != all.size()) → dừng bằng ngoại lệ` · `(!bookings.existsByBookingIdAndRoomType_Property_Owner_UserId(item.bookingId(), host.getUserId())) → dừng bằng ngoại lệ` · `(!booking.getRoomType().getProperty().getOwner().getUserId().equals(host.getUserId())) → dừng bằng ngoại lệ` · `(!booking.getScheduledDate().toLocalDate().equals(request.from().toLocalDate())) → dừng bằng ngoại lệ` · `(!inside) → dừng bằng ngoại lệ` · `(inside) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369) | [H06493 ViewingController.respondOffer](../../src/main/java/org/hlrcs/controller/ViewingController.java#L43) | `id · Integer` · `request · org.hlrcs.dto.request.ViewingRequests.OfferResponse` | `Viewing` | [H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645)<br>[H06845 BookingRepository.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L127)<br>[H09207 ViewingService.missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L677)<br>[H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93)<br>[H09201 ViewingService.requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L604)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524)<br>[H09192 ViewingService.clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L423)<br>[H09202 ViewingService.validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L618)<br>[H09199 ViewingService.publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L563)<br>[H09191 ViewingService.requireVacancy](../../src/main/java/org/hlrcs/service/ViewingService.java#L412)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67) | `bookings` · `users` | `(!bookings.existsByBookingIdAndRenter_UserId(id, renterId)) → dừng bằng ngoại lệ` · `AppException` |
| [H09191 ViewingService.requireVacancy](../../src/main/java/org/hlrcs/service/ViewingService.java#L412) | [H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369) | `booking · Booking` | `void` | [H07279 RoomRepository.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L124) | `rooms` | `AppException` |
| [H09192 ViewingService.clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L423) | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436)<br>[H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577) | `booking · Booking` | `void` | — | — | — |
| [H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | [H06276 HostViewingController.decide](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L104)<br>[H09187 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L265)<br>[H09188 ViewingService.approveBatch](../../src/main/java/org/hlrcs/service/ViewingService.java#L279)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309) | `id · Integer` · `request · Decision` · `host · User` | `Viewing` | [H06849 BookingRepository.existsByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L160)<br>[H09207 ViewingService.missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L677)<br>[H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93)<br>[H09206 ViewingService.optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L668)<br>[H09201 ViewingService.requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L604)<br>[H07279 RoomRepository.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc](../../src/main/java/org/hlrcs/repository/RoomRepository.java#L124)<br>[H09192 ViewingService.clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L423)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524) | `bookings` · `rooms` | `(!bookings.existsByBookingIdAndRoomType_Property_Owner_UserId(id, host.getUserId())) → dừng bằng ngoại lệ` · `(!booking.getRoomType().getProperty().getOwner().getUserId().equals(host.getUserId())) → dừng bằng ngoại lệ` · `(decision != BookingStatus.APPROVED && decision != BookingStatus.REJECTED) → dừng bằng ngoại lệ` · `(decision == BookingStatus.REJECTED && reason == null) → dừng bằng ngoại lệ` · `(booking.getStatus() != BookingStatus.PENDING) → dừng bằng ngoại lệ` · `(decision == BookingStatus.APPROVED && booking.getOfferFrom() != null) → dừng bằng ngoại lệ` · `(request.expectedScheduledDate() != null && !request.expectedScheduledDate().equals(booking.getScheduledDate())) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490) | [H06501 ViewingController.inbox](../../src/main/java/org/hlrcs/controller/ViewingController.java#L167) | `unread · boolean` · `page · int` | `Inbox` | [H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645)<br>[H09205 ViewingService.page](../../src/main/java/org/hlrcs/service/ViewingService.java#L657)<br>[H07408 ViewingNotificationRepository.findByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L47)<br>[H07407 ViewingNotificationRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L40)<br>[H07409 ViewingNotificationRepository.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L54) | `viewing_notifications` | — |
| [H09195 ViewingService.markRead](../../src/main/java/org/hlrcs/service/ViewingService.java#L508) | [H06502 ViewingController.markRead](../../src/main/java/org/hlrcs/controller/ViewingController.java#L181) | `id · Integer` | `Notification` | [H07410 ViewingNotificationRepository.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L61)<br>[H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645)<br>[H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | `viewing_notifications` | — |
| [H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436)<br>[H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577) | `booking · Booking` · `recipient · User` · `event · Event` · `content · String` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42)<br>[H09197 ViewingService.publishChange](../../src/main/java/org/hlrcs/service/ViewingService.java#L538) | `viewing_notifications` | — |
| [H09197 ViewingService.publishChange](../../src/main/java/org/hlrcs/service/ViewingService.java#L538) | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524) | `booking · Booking` | `void` | [H08536 RealtimeOutbox.record](../../src/main/java/org/hlrcs/service/RealtimeOutbox.java#L42) | — | — |
| [H09198 ViewingService.pendingFor](../../src/main/java/org/hlrcs/service/ViewingService.java#L551) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09182 ViewingService.pending](../../src/main/java/org/hlrcs/service/ViewingService.java#L123) | `renterId · Integer` · `roomTypeId · Integer` | `java.util.Optional<Booking>` | [H06846 BookingRepository.findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L135) | `bookings` | — |
| [H09199 ViewingService.publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L563) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369) | `propertyId · Integer` · `roomTypeId · Integer` | `RoomType` | — | `room_types` | — |
| [H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577) | [H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) | — | `void` | [H06835 BookingRepository.findReviewDueIds](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L34)<br>[H06836 BookingRepository.findOfferDueIds](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L43)<br>[H06841 BookingRepository.findForDecision](../../src/main/java/org/hlrcs/repository/BookingRepository.java#L93)<br>[H09192 ViewingService.clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L423)<br>[H09196 ViewingService.notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L524) | `bookings` | — |
| [H09201 ViewingService.requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L604) | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | `booking · Booking` · `now · LocalDateTime` | `void` | — | — | `AppException` |
| [H09202 ViewingService.validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L618) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369) | `date · LocalDateTime` · `now · LocalDateTime` | `void` | — | — | `(date.isBefore(now.plusMinutes(BOOKING_LEAD_MINUTES)) &#124;&#124; date.toLocalDate().isAfter(now.toLocalDate().plusDays(30))) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09203 ViewingService.contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L632) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140) | `value · String` | `String` | — | — | `(!phone.matches(…)) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09204 ViewingService.currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L645) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09182 ViewingService.pending](../../src/main/java/org/hlrcs/service/ViewingService.java#L123)<br>[H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184)<br>[H09185 ViewingService.detail](../../src/main/java/org/hlrcs/service/ViewingService.java#L220)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369)<br>[H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490)<br>[H09195 ViewingService.markRead](../../src/main/java/org/hlrcs/service/ViewingService.java#L508) | — | `Integer` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | — |
| [H09205 ViewingService.page](../../src/main/java/org/hlrcs/service/ViewingService.java#L657) | [H09184 ViewingService.list](../../src/main/java/org/hlrcs/service/ViewingService.java#L184)<br>[H09194 ViewingService.inbox](../../src/main/java/org/hlrcs/service/ViewingService.java#L490) | `page · int` · `idColumn · String` | `PageRequest` | — | — | `(page < 0 &#124;&#124; page > Integer.MAX_VALUE / 20) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09206 ViewingService.optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L668) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79)<br>[H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | `value · String` | `String` | — | — | — |
| [H09207 ViewingService.missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L677) | [H09183 ViewingService.update](../../src/main/java/org/hlrcs/service/ViewingService.java#L140)<br>[H09186 ViewingService.cancel](../../src/main/java/org/hlrcs/service/ViewingService.java#L236)<br>[H09189 ViewingService.applyAvailability](../../src/main/java/org/hlrcs/service/ViewingService.java#L309)<br>[H09190 ViewingService.respondOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L369)<br>[H09193 ViewingService.decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L436) | — | `ResourceNotFoundException` | — | — | — |

## [src/main/java/org/hlrcs/service/ViewingSmsReminders.java](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09208 ViewingSmsReminders.ViewingSmsReminders](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L42) | — | `repository · ViewingSmsReminderRepository` · `sms · EsmsSmsClient` · `manager · PlatformTransactionManager` · `template · String @Value("${app.viewing.sms-template:}")` · `publicUrl · String @Value("${app.viewing.public-url:}")` · `enabled · boolean @Value("${app.viewing.sms-enabled:true}")` | — | — | — | — |
| [H09209 ViewingSmsReminders.enqueue](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L57) | [H09181 ViewingService.create](../../src/main/java/org/hlrcs/service/ViewingService.java#L79) | `booking · Booking` | `void` | — | `viewing_sms_reminders` | — |
| [H09210 ViewingSmsReminders.dispatch](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L69) | — | — | `void` | [H07411 ViewingSmsReminderRepository.findTop20ByStateOrderByBookingId](../../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L24)<br>[H09211 ViewingSmsReminders.claim](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L95)<br>[H07958 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L73)<br>[H07960 EsmsSmsClient.send](../../src/main/java/org/hlrcs/service/EsmsSmsClient.java#L101)<br>[H09213 ViewingSmsReminders.finish](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L133) | `viewing_sms_reminders` | `(delivery == null) → bỏ qua lượt này` |
| [H09211 ViewingSmsReminders.claim](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L95) | [H09210 ViewingSmsReminders.dispatch](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L69) | `id · Integer` | `Delivery` | [H07412 ViewingSmsReminderRepository.findLocked](../../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L33)<br>[H09212 ViewingSmsReminders.configured](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L121) | `viewing_sms_reminders` | `(row == null &#124;&#124; row.getState() != State.QUEUED) → trả về sớm` |
| [H09212 ViewingSmsReminders.configured](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L121) | [H09211 ViewingSmsReminders.claim](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L95) | — | `boolean` | — | — | `(!template.contains(…) &#124;&#124; !template.contains(…) &#124;&#124; !template.contains(…)) → trả về sớm` |
| [H09213 ViewingSmsReminders.finish](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L133) | [H09210 ViewingSmsReminders.dispatch](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L69) | `id · Integer` · `state · State` · `providerId · String` · `outcome · String` | `void` | [H07412 ViewingSmsReminderRepository.findLocked](../../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L33) | `viewing_sms_reminders` | — |

## [src/main/java/org/hlrcs/service/ViewingUpdates.java](../../src/main/java/org/hlrcs/service/ViewingUpdates.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09214 Changed.Changed](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L30) | — | `userId · Integer` | — | — | — | — |
| [H09215 ViewingUpdates.subscribe](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L39) | [H06494 ViewingController.updates](../../src/main/java/org/hlrcs/controller/ViewingController.java#L58) | `userId · Integer` | `SseEmitter` | [H09218 ViewingUpdates.remove](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L85)<br>[H09217 ViewingUpdates.send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L71) | — | — |
| [H09216 ViewingUpdates.afterCommit](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L59) | — | `event · Changed` | `void` | [H09217 ViewingUpdates.send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L71) | — | — |
| [H09217 ViewingUpdates.send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L71) | [H09215 ViewingUpdates.subscribe](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L39)<br>[H09216 ViewingUpdates.afterCommit](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L59) | `userId · Integer` · `emitter · SseEmitter` | `void` | [H09218 ViewingUpdates.remove](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L85) | — | — |
| [H09218 ViewingUpdates.remove](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L85) | [H09215 ViewingUpdates.subscribe](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L39)<br>[H09217 ViewingUpdates.send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L71) | `userId · Integer` · `emitter · SseEmitter` | `void` | — | — | — |

## [src/test/java/org/hlrcs/ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10123 ViewingFlowTests.setup](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L68) | — | — | `void` | [H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573) | `viewing_sms_reminders` · `property_registrations` · `properties` · `room_types` · `rooms` | — |
| [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84) | — | — | `void` | [H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10130 ViewingFlowTests.update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L262)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | — | — |
| [H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | `rooms` | — |
| [H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | `rooms` | — |
| [H10127 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L181) | — | — | `void` | [H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | `properties` · `bookings` | — |
| [H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208) | — | — | `void` | [H10147 ViewingFlowTests.race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L532)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | `rooms` | — |
| [H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225) | — | — | `void` | [H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594)<br>[H10130 ViewingFlowTests.update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L262)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616)<br>[H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | `rooms` | — |
| [H10130 ViewingFlowTests.update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L262) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) | `user · User` · `id · int` · `payload · Map<String, Object>` | `ResultActions` | [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | — | — |
| [H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10133 ViewingFlowTests.cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L307)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | — | — |
| [H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10147 ViewingFlowTests.race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L532)<br>[H10133 ViewingFlowTests.cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L307)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | — | — |
| [H10133 ViewingFlowTests.cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L307) | [H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288) | `user · User` · `id · int` | `ResultActions` | [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | — | — |
| [H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313) | — | — | `void` | [H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10130 ViewingFlowTests.update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L262)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616)<br>[H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | `bookings` | — |
| [H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | `rooms` · `bookings` | — |
| [H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380) | — | — | `void` | [H10142 ViewingFlowTests.vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L496)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10144 ViewingFlowTests.availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L511)<br>[H10143 ViewingFlowTests.snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L504)<br>[H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594)<br>[H10147 ViewingFlowTests.race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L532) | `bookings` · `viewing_sms_reminders` | — |
| [H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403) | — | — | `void` | [H10142 ViewingFlowTests.vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L496)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517)<br>[H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | — | — |
| [H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419) | — | — | `void` | [H10142 ViewingFlowTests.vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L496)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10144 ViewingFlowTests.availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L511)<br>[H10143 ViewingFlowTests.snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L504)<br>[H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | `rooms` · `bookings` | — |
| [H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) | — | — | `void` | [H10142 ViewingFlowTests.vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L496)<br>[H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517)<br>[H09200 ViewingService.expirePending](../../src/main/java/org/hlrcs/service/ViewingService.java#L577)<br>[H10130 ViewingFlowTests.update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L262)<br>[H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524) | `bookings` | — |
| [H10140 ViewingFlowTests.newRequestsEnqueueOneSmsToHostWithBothLinksAndFailureNeverCancelsBooking](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L453) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573) | `users` · `viewing_sms_reminders` · `bookings` | — |
| [H10141 ViewingFlowTests.reminderSkipsMissingConfigurationPhoneAndAlreadyProcessedRequests](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L475) | — | — | `void` | [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560)<br>[H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | `viewing_sms_reminders` | — |
| [H10142 ViewingFlowTests.vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L496) | [H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) | — | `Room` | — | `rooms` | — |
| [H10143 ViewingFlowTests.snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L504) | [H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | `id · int` | `Map<String, Object>` | — | `bookings` | — |
| [H10144 ViewingFlowTests.availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L511) | [H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | `from · LocalDateTime` · `to · LocalDateTime` · `approvals · java.util.List<?>` · `offers · java.util.List<?>` | `Map<String, Object>` | — | — | — |
| [H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | [H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) | `id · int` · `from · LocalDateTime` · `to · LocalDateTime` | `void` | [H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524)<br>[H10144 ViewingFlowTests.availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L511)<br>[H10143 ViewingFlowTests.snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L504) | — | — |
| [H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524) | [H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437)<br>[H10145 ViewingFlowTests.offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | `path · String` · `user · User` · `body · Object` | `ResultActions` | [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | — | — |
| [H10147 ViewingFlowTests.race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L532) | [H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380) | `first · Callable<ResultActions>` · `second · Callable<ResultActions>` | `ResultActions[]` | — | — | — |
| [H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10127 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L181)<br>[H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) … | `date · LocalDateTime` | `Map<String, Object>` | [H10148 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L550)<br>[H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560) | — | — |
| [H10149 ViewingFlowTests.payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L560) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10127 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L181)<br>[H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) … | `date · LocalDateTime` · `note · String` | `Map<String, Object>` | — | — | — |
| [H10150 ViewingFlowTests.account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L573) | [H10123 ViewingFlowTests.setup](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L68)<br>[H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10127 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L181)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10140 ViewingFlowTests.newRequestsEnqueueOneSmsToHostWithBothLinksAndFailureNeverCancelsBooking](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L453)<br>[H10141 ViewingFlowTests.reminderSkipsMissingConfigurationPhoneAndAlreadyProcessedRequests](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L475) | `role · UserRole` | `User` | — | `users` | — |
| [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | [H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10130 ViewingFlowTests.update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L262)<br>[H10133 ViewingFlowTests.cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L307)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10146 ViewingFlowTests.asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524)<br>[H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594)<br>[H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604)<br>[H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | `user · User` | `String` | [H07443 JwtTokenProvider.generateTokenFromUser](../../src/main/java/org/hlrcs/security/JwtTokenProvider.java#L59) | — | — |
| [H10152 ViewingFlowTests.getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L594) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419) | `path · String` · `user · User` | `ResultActions` | [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | — | — |
| [H10153 ViewingFlowTests.create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L604) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10127 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L181)<br>[H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) … | `user · User` · `payload · Map<String, Object>` | `ResultActions` | [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | — | — |
| [H10154 ViewingFlowTests.decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L616) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10127 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L181)<br>[H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10141 ViewingFlowTests.reminderSkipsMissingConfigurationPhoneAndAlreadyProcessedRequests](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L475) | `user · User` · `id · int` · `status · String` · `reason · String` | `ResultActions` | [H10151 ViewingFlowTests.token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L584) | — | — |
| [H10155 ViewingFlowTests.data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L627) | [H10124 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L84)<br>[H10125 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L101)<br>[H10126 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L128)<br>[H10128 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L208)<br>[H10129 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L225)<br>[H10131 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L268)<br>[H10132 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L288)<br>[H10134 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L313)<br>[H10135 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L342)<br>[H10136 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L380)<br>[H10137 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L403)<br>[H10138 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L419)<br>[H10139 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L437)<br>[H10140 ViewingFlowTests.newRequestsEnqueueOneSmsToHostWithBothLinksAndFailureNeverCancelsBooking](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L453) … | `response · ResultActions` | `JsonNode` | — | — | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I00344](../../frontend/scripts/check-host-viewings.cjs#L35) | `H00194` | `!actual.data.properties.length && !actual.data.pendingRegistrationCount` | `BlockStatement` | Không |
| [I00345](../../frontend/scripts/check-host-viewings.cjs#L52) | `H00194` | `width === 390` | `ExpressionStatement` | Không |
| [I00346](../../frontend/scripts/check-host-viewings.cjs#L53) | `H00194` | `[1920, 390].includes(width)` | `ExpressionStatement` | Không |
| [I01426](../../frontend/src/components/ProfileUpcomingViewings.jsx#L23) | `H00717` | `error` | `ReturnStatement` | Không |
| [I01427](../../frontend/src/components/ProfileUpcomingViewings.jsx#L24) | `H00717` | `items === undefined` | `ReturnStatement` | Không |
| [I01428](../../frontend/src/components/ProfileUpcomingViewings.jsx#L25) | `H00717` | `!items.length` | `ReturnStatement` | Không |
| [I02014](../../frontend/src/components/ViewingOffer.jsx#L30) | `H01144` | `!hasViewingOffer(item)` | `ReturnStatement` | Không |
| [I02015](../../frontend/src/components/ViewingOffer.jsx#L41) | `H01145` | `inFlight.current&#124;&#124;!available` | `ReturnStatement` | Không |
| [I02016](../../frontend/src/components/ViewingOffer.jsx#L46) | `H01145` | `!accept&&!onResult` | `ExpressionStatement` | Không |
| [I02017](../../frontend/src/components/ViewingUI.jsx#L45) | `H01146` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I02018](../../frontend/src/components/ViewingUI.jsx#L47) | `H01146` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I02019](../../frontend/src/components/ViewingUI.jsx#L121) | `H01153` | `!page && !hasNext` | `ReturnStatement` | Không |
| [I02361](../../frontend/src/components/detail/ViewingRequestForm.jsx#L49) | `H01368` | `inFlight.current` | `ReturnStatement` | Không |
| [I02362](../../frontend/src/components/detail/ViewingRequestForm.jsx#L55) | `H01368` | `!name &#124;&#124; !contactPhone &#124;&#124; !canScheduleViewing(scheduledDate) &#124;&#124; fields.get(…) > viewingDateRange().max` | `BlockStatement` | Không |
| [I02363](../../frontend/src/components/detail/ViewingRequestForm.jsx#L79) | `H01367` | `!inFlight.current` | `ExpressionStatement` | Không |
| [I02773](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L80) | `H01628` | `Object.keys(errors).length === 0` | `BlockStatement` | Không |
| [I02774](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L82) | `H01628` | `invalid` | `ExpressionStatement` | Không |
| [I02775](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L86) | `H01628` | `invalidField` | `BlockStatement` | Không |
| [I02776](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L106) | `H01627` | `!busy` | `ExpressionStatement` | Không |
| [I02777](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L174) | `H01627` | `fieldErrors.name` | `ExpressionStatement` | Không |
| [I02778](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L175) | `H01627` | `formError` | `ExpressionStatement` | Không |
| [I02779](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L200) | `H01627` | `fieldErrors.phone` | `ExpressionStatement` | Không |
| [I02780](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L201) | `H01627` | `formError` | `ExpressionStatement` | Không |
| [I02781](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L226) | `H01627` | `fieldErrors.email` | `ExpressionStatement` | Không |
| [I02782](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L227) | `H01627` | `formError` | `ExpressionStatement` | Không |
| [I03729](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L64) | `H02267` | `inFlight.current` | `ReturnStatement` | Không |
| [I03730](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L66) | `H02267` | `status === … && !reason.trim()` | `BlockStatement` | Không |
| [I03731](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L162) | `H02272` | `!byDay.has(key)` | `ExpressionStatement` | Không |
| [I03732](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L267) | `H02274` | `value` | `ExpressionStatement` | Có |
| [I03733](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L316) | `H02278` | `batchFlight.current &#124;&#124; busy &#124;&#124; !review &#124;&#124; !vacanciesConfirmed` | `ReturnStatement` | Không |
| [I03734](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L396) | `H02273` | `!busy` | `ExpressionStatement` | Không |
| [I03735](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L401) | `H02273` | `!busy` | `ExpressionStatement` | Không |
| [I03736](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L434) | `H02280` | `(targetId != null && !property) &#124;&#124; (bookingId && (!requested &#124;&#124; (property && requested.propertyId !== property.propertyId)))` | `ReturnStatement` | Không |
| [I03737](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L438) | `H02280` | `!data.properties.length` | `BlockStatement` | Không |
| [I03738](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L439) | `H02280` | `data.pendingRegistrationCount > 0` | `ReturnStatement` | Không |
| [I03739](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L471) | `H02281` | `!Number.isSafeInteger(id)&#124;&#124;id<1` | `BlockStatement` | Không |
| [I03740](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L474) | `H02281` | `account.current!==owner` | `ReturnStatement` | Không |
| [I03741](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L476) | `H02281` | `account.current===owner&&[401,403].includes(error.status)` | `ExpressionStatement` | Không |
| [I03742](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L482) | `H02281` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03743](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L484) | `H02281` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I03889](../../frontend/src/pages/public/BookingsPage.jsx#L98) | `H02352` | `cancelling.current` | `ReturnStatement` | Không |
| [I03890](../../frontend/src/pages/public/BookingsPage.jsx#L117) | `H02349` | `editing && data && user` | `ReturnStatement` | Không |
| [I03891](../../frontend/src/pages/public/BookingsPage.jsx#L119) | `H02349` | `!cancelling.current && !busy` | `ExpressionStatement` | Không |
| [I03892](../../frontend/src/pages/public/BookingsPage.jsx#L162) | `H02353` | `search === q` | `ReturnStatement` | Không |
| [I03893](../../frontend/src/pages/public/BookingsPage.jsx#L165) | `H02353` | `search.trim()` | `ExpressionStatement` | Có |
| [I03894](../../frontend/src/pages/public/BookingsPage.jsx#L198) | `H02356` | `value` | `ExpressionStatement` | Có |
| [I03895](../../frontend/src/pages/public/BookingsPage.jsx#L199) | `H02356` | `[…, …].includes(key)` | `ExpressionStatement` | Không |
| [I03896](../../frontend/src/pages/public/BookingsPage.jsx#L200) | `H02356` | `key === …` | `ExpressionStatement` | Không |
| [I04542](../../frontend/src/services/member-bookings.js#L24) | `H02874` | `!data.summary?.counts` | `BlockStatement` | Không |
| [I04543](../../frontend/src/services/member-bookings.js#L33) | `H02874` | `!batch.hasNext` | `BreakStatement` | Không |
| [I04544](../../frontend/src/services/member-bookings.js#L34) | `H02874` | `all.size === size &#124;&#124; ++current > 500` | `ThrowStatement` | Không |
| [I04545](../../frontend/src/services/member-bookings.js#L43) | `H02874` | `item.status === … && time.getTime() > Date.now()` | `ExpressionStatement` | Không |
| [I04546](../../frontend/src/services/member-bookings.js#L62) | `H02874` | `signal?.aborted` | `ThrowStatement` | Không |
| [I04547](../../frontend/src/services/member-bookings.js#L64) | `H02874` | `entry.status === …` | `ExpressionStatement` | Không |
| [I04595](../../frontend/src/services/profile-viewings.js#L19) | `H02982` | `typeof value !== … &#124;&#124; !value` | `ReturnStatement` | Không |
| [I04596](../../frontend/src/services/profile-viewings.js#L54) | `H02985` | `signal?.aborted` | `ThrowStatement` | Không |
| [I04597](../../frontend/src/services/profile-viewings.js#L58) | `H02985` | `!batch.hasNext` | `ReturnStatement` | Không |
| [I04598](../../frontend/src/services/profile-viewings.js#L59) | `H02985` | `records.size === before` | `BreakStatement` | Không |
| [I05397](../../frontend/tests/profile-viewings.test.js#L36) | — | `status === …` | `ReturnStatement` | Không |
| [I05398](../../frontend/tests/profile-viewings.test.js#L55) | — | `status === …` | `ThrowStatement` | Không |
| [I06226](../../mobile/src/app/host/viewing.tsx#L55) | `H04210` | `!clean` | `ReturnStatement` | Không |
| [I06227](../../mobile/src/app/host/viewing.tsx#L57) | `H04210` | `parts.length === 1` | `ReturnStatement` | Không |
| [I06228](../../mobile/src/app/host/viewing.tsx#L109) | `H04211` | `!bookingId &#124;&#124; !host.allowed` | `ReturnStatement` | Không |
| [I06229](../../mobile/src/app/host/viewing.tsx#L116) | `H04211` | `!active` | `ReturnStatement` | Không |
| [I06230](../../mobile/src/app/host/viewing.tsx#L122) | `H04211` | `!active &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06231](../../mobile/src/app/host/viewing.tsx#L137) | `H04211` | `Array.isArray(fromViewings) && fromViewings.length > 0` | `ReturnStatement` | Không |
| [I06232](../../mobile/src/app/host/viewing.tsx#L147) | `H04211` | `!request` | `ReturnStatement` | Không |
| [I06233](../../mobile/src/app/host/viewing.tsx#L170) | `H04216` | `router.canGoBack()` | `ExpressionStatement` | Có |
| [I06234](../../mobile/src/app/host/viewing.tsx#L182) | `H04211` | `bookingId` | `BlockStatement` | Không |
| [I06235](../../mobile/src/app/host/viewing.tsx#L196) | `H04218` | `!clean` | `ReturnStatement` | Không |
| [I06319](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L83) | `H04280` | `event.type===…` | `BlockStatement` | Không |
| [I06320](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L84) | `H04280` | `Number(event.resourceId)!==bookingId` | `ReturnStatement` | Không |
| [I06321](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L103) | `H04280` | `invalidId` | `ReturnStatement` | Không |
| [I06322](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L118) | `H04281` | `ignore &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06323](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L129) | `H04281` | `!ignore && !controller.signal.aborted` | `ExpressionStatement` | Không |
| [I06324](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L131) | `H04281` | `!ignore && !controller.signal.aborted` | `ExpressionStatement` | Không |
| [I06325](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L134) | `H04281` | `!ignore && !controller.signal.aborted` | `BlockStatement` | Không |
| [I06326](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L140) | `H04281` | `!ignore && !controller.signal.aborted` | `BlockStatement` | Không |
| [I06327](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L160) | `H04282` | `router.canGoBack()` | `ExpressionStatement` | Có |
| [I06328](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L186) | `H04284` | `!phone` | `ReturnStatement` | Không |
| [I06329](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L200) | `H04285` | `typeof lat === … && typeof lng === … && Number.isFinite(lat) && Number.isFinite(lng)` | `BlockStatement` | Không |
| [I06330](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L204) | `H04285` | `mapUrl && /^https:\/\//.test(mapUrl)` | `BlockStatement` | Không |
| [I06331](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L218) | `H04286` | `!item &#124;&#124; lockRef.current &#124;&#124; actionBusy` | `ReturnStatement` | Không |
| [I06332](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L246) | `H04287` | `!item &#124;&#124; lockRef.current &#124;&#124; actionBusy` | `ReturnStatement` | Không |
| [I06333](../../mobile/src/app/viewings/book.tsx#L77) | `H04289` | `!address` | `ReturnStatement` | Không |
| [I06334](../../mobile/src/app/viewings/book.tsx#L211) | `H04290` | `invalidParams` | `ReturnStatement` | Không |
| [I06335](../../mobile/src/app/viewings/book.tsx#L227) | `H04297` | `ignore &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06336](../../mobile/src/app/viewings/book.tsx#L231) | `H04297` | `canRequestViewing(user?.role)` | `BlockStatement` | Không |
| [I06337](../../mobile/src/app/viewings/book.tsx#L234) | `H04297` | `!ignore && !controller.signal.aborted && existing` | `BlockStatement` | Không |
| [I06338](../../mobile/src/app/viewings/book.tsx#L242) | `H04297` | `!ignore && !controller.signal.aborted` | `BlockStatement` | Không |
| [I06339](../../mobile/src/app/viewings/book.tsx#L250) | `H04297` | `!ignore && !controller.signal.aborted` | `BlockStatement` | Không |
| [I06340](../../mobile/src/app/viewings/book.tsx#L269) | `H04298` | `router.canGoBack()` | `ExpressionStatement` | Có |
| [I06341](../../mobile/src/app/viewings/book.tsx#L283) | `H04299` | `time && !isValidDateTimeSlot(nextDate, time)` | `BlockStatement` | Không |
| [I06342](../../mobile/src/app/viewings/book.tsx#L303) | `H04300` | `!validation.ok` | `BlockStatement` | Không |
| [I06343](../../mobile/src/app/viewings/book.tsx#L322) | `H04301` | `submitLock.current &#124;&#124; submitting` | `ReturnStatement` | Không |
| [I06344](../../mobile/src/app/viewings/book.tsx#L330) | `H04301` | `!validation.ok` | `BlockStatement` | Không |
| [I06345](../../mobile/src/app/viewings/book.tsx#L376) | `H04290` | `!authLoading && !user` | `BlockStatement` | Không |
| [I06346](../../mobile/src/app/viewings/book.tsx#L409) | `H04290` | `!authLoading && user && !canRequestViewing(user.role)` | `BlockStatement` | Không |
| [I06347](../../mobile/src/app/viewings/book.tsx#L436) | `H04290` | `createdAppointment` | `BlockStatement` | Không |
| [I06348](../../mobile/src/app/viewings/index.tsx#L94) | `H04302` | `grouped.upcoming.length > 0` | `BlockStatement` | Không |
| [I06349](../../mobile/src/app/viewings/index.tsx#L97) | `H04302` | `grouped.history.length > 0` | `BlockStatement` | Không |
| [I06350](../../mobile/src/app/viewings/index.tsx#L113) | `H04304` | `router.canGoBack()` | `ExpressionStatement` | Có |
| [I06351](../../mobile/src/app/viewings/index.tsx#L146) | `H04302` | `!authLoading && !user` | `BlockStatement` | Không |
| [I06535](../../mobile/src/components/host/host-appointment-calendar.tsx#L66) | `H04486` | `!propertyIds.length` | `ReturnStatement` | Không |
| [I06536](../../mobile/src/components/host/host-appointment-calendar.tsx#L128) | `H04490` | `gesture.dx <= -36` | `BlockStatement` | Có |
| [I06537](../../mobile/src/components/host/host-appointment-calendar.tsx#L131) | `H04490` | `gesture.dx >= 36` | `BlockStatement` | Không |
| [I06538](../../mobile/src/components/host/host-appointment-calendar.tsx#L344) | `H04496` | `expanded` | `BlockStatement` | Có |
| [I06539](../../mobile/src/components/host/host-appointment-calendar.tsx#L455) | `H04494` | `!onQuickSelectProperty` | `ReturnStatement` | Không |
| [I06540](../../mobile/src/components/host/host-viewing-card.tsx#L47) | `H04506` | `!clean` | `ReturnStatement` | Không |
| [I06541](../../mobile/src/components/host/host-viewing-card.tsx#L49) | `H04506` | `parts.length === 1` | `ReturnStatement` | Không |
| [I06542](../../mobile/src/components/host/host-viewing-card.tsx#L77) | `H04508` | `selectionMode` | `BlockStatement` | Không |
| [I06543](../../mobile/src/components/host/host-viewing-card.tsx#L78) | `H04508` | `!checkboxDisabled` | `BlockStatement` | Không |
| [I06544](../../mobile/src/components/host/host-viewing-card.tsx#L94) | `H04509` | `!clean` | `ReturnStatement` | Không |
| [I06545](../../mobile/src/components/host/host-viewing-sheets.tsx#L83) | `H04510` | `!visible` | `ReturnStatement` | Không |
| [I06546](../../mobile/src/components/host/host-viewing-sheets.tsx#L92) | `H04510` | `!disableClose` | `ExpressionStatement` | Không |
| [I06547](../../mobile/src/components/host/host-viewing-sheets.tsx#L103) | `H04510` | `!disableClose` | `ExpressionStatement` | Không |
| [I06548](../../mobile/src/components/host/host-viewing-sheets.tsx#L261) | `H04512` | `!props.visible` | `ReturnStatement` | Không |
| [I06549](../../mobile/src/components/host/host-viewing-sheets.tsx#L460) | `H04514` | `!props.visible` | `ReturnStatement` | Không |
| [I06550](../../mobile/src/components/host/host-viewing-sheets.tsx#L601) | `H04516` | `!props.item` | `ReturnStatement` | Không |
| [I06551](../../mobile/src/components/host/host-viewing-sheets.tsx#L659) | `H04517` | `!active` | `ReturnStatement` | Không |
| [I06552](../../mobile/src/components/host/host-viewing-sheets.tsx#L665) | `H04517` | `!active &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I06553](../../mobile/src/components/host/host-viewing-sheets.tsx#L686) | `H04518` | `lockRef.current &#124;&#124; !canConfirm` | `ReturnStatement` | Không |
| [I06554](../../mobile/src/components/host/host-viewing-sheets.tsx#L703) | `H04518` | `status === 409` | `BlockStatement` | Không |
| [I06555](../../mobile/src/components/host/host-viewing-sheets.tsx#L845) | `H04519` | `!props.item` | `ReturnStatement` | Không |
| [I06556](../../mobile/src/components/host/host-viewing-sheets.tsx#L896) | `H04521` | `lockRef.current` | `ReturnStatement` | Không |
| [I06557](../../mobile/src/components/host/host-viewing-sheets.tsx#L897) | `H04521` | `!trimmed` | `BlockStatement` | Không |
| [I06558](../../mobile/src/components/host/host-viewing-sheets.tsx#L916) | `H04521` | `status === 409` | `ExpressionStatement` | Không |
| [I06559](../../mobile/src/components/host/host-viewing-sheets.tsx#L948) | `H04520` | `p !== …` | `BlockStatement` | Có |
| [I06560](../../mobile/src/components/host/host-viewing-sheets.tsx#L950) | `H04520` | `REJECT_REASON_PRESETS.includes(reason)` | `BlockStatement` | Không |
| [I06561](../../mobile/src/components/host/host-viewing-sheets.tsx#L1036) | `H04522` | `!props.visible` | `ReturnStatement` | Không |
| [I06562](../../mobile/src/components/host/host-viewing-sheets.tsx#L1086) | `H04524` | `lockRef.current &#124;&#124; !items.length` | `ReturnStatement` | Không |
| [I06563](../../mobile/src/components/host/host-viewing-sheets.tsx#L1088) | `H04524` | `!payload` | `BlockStatement` | Không |
| [I06564](../../mobile/src/components/host/host-viewing-sheets.tsx#L1110) | `H04524` | `status === 409` | `BlockStatement` | Không |
| [I06565](../../mobile/src/components/host/host-viewing-sheets.tsx#L1130) | `H04525` | `lockRef.current &#124;&#124; !targetItems.length` | `ReturnStatement` | Không |
| [I06566](../../mobile/src/components/host/host-viewing-sheets.tsx#L1142) | `H04525` | `outcome.succeeded.length > 0` | `BlockStatement` | Không |
| [I06567](../../mobile/src/components/host/host-viewing-sheets.tsx#L1146) | `H04525` | `outcome.failed.length === 0` | `BlockStatement` | Có |
| [I06926](../../mobile/src/components/host/viewings-screen.tsx#L156) | `H04818` | `!toastMessage` | `ReturnStatement` | Không |
| [I06927](../../mobile/src/components/host/viewings-screen.tsx#L164) | `H04818` | `!host.allowed` | `ReturnStatement` | Không |
| [I06928](../../mobile/src/components/host/viewings-screen.tsx#L168) | `H04818` | `event.resourceId` | `ExpressionStatement` | Có |
| [I06929](../../mobile/src/components/host/viewings-screen.tsx#L178) | `H04818` | `Array.isArray(fromViewings) && fromViewings.length > 0` | `ReturnStatement` | Không |
| [I06930](../../mobile/src/components/host/viewings-screen.tsx#L180) | `H04818` | `Array.isArray(fromDashboard) && fromDashboard.length > 0` | `ReturnStatement` | Không |
| [I06931](../../mobile/src/components/host/viewings-screen.tsx#L213) | `H04818` | `v.status === …` | `BlockStatement` | Không |
| [I06932](../../mobile/src/components/host/viewings-screen.tsx#L338) | `H04818` | `collapseAfter` | `ExpressionStatement` | Không |
| [I06933](../../mobile/src/components/host/viewings-screen.tsx#L362) | `H04838` | `prev` | `BlockStatement` | Không |
| [I06934](../../mobile/src/components/host/viewings-screen.tsx#L379) | `H04818` | `prev.includes(bookingId)` | `ReturnStatement` | Không |
| [I06935](../../mobile/src/components/host/viewings-screen.tsx#L380) | `H04818` | `prev.length >= MAX_BATCH_APPROVAL_ITEMS` | `ReturnStatement` | Không |
| [I06936](../../mobile/src/components/host/viewings-screen.tsx#L399) | `H04840` | `!result.ok` | `BlockStatement` | Không |
| [I06937](../../mobile/src/components/host/viewings-screen.tsx#L404) | `H04840` | `result.ids.length === 0` | `BlockStatement` | Có |
| [I06938](../../mobile/src/components/host/viewings-screen.tsx#L408) | `H04840` | `result.overflowCount > 0` | `BlockStatement` | Có |
| [I06939](../../mobile/src/components/host/viewings-screen.tsx#L439) | `H04842` | `updated.length > 0` | `BlockStatement` | Không |
| [I06940](../../mobile/src/components/host/viewings-screen.tsx#L444) | `H04842` | `remainingFailedIds.length === 0` | `BlockStatement` | Không |
| [I06941](../../mobile/src/components/host/viewings-screen.tsx#L810) | `H04844` | `!isDataLoaded && !host.errors.viewings` | `BlockStatement` | Không |
| [I06942](../../mobile/src/components/host/viewings-screen.tsx#L814) | `H04844` | `managedProperties.length === 0 && isDataLoaded` | `BlockStatement` | Không |
| [I06943](../../mobile/src/components/host/viewings-screen.tsx#L815) | `H04844` | `pendingRegistrationCount > 0` | `BlockStatement` | Không |
| [I06944](../../mobile/src/components/host/viewings-screen.tsx#L854) | `H04844` | `dayViewings.length > 0 && hasActiveSearchOrFilter` | `BlockStatement` | Không |
| [I06945](../../mobile/src/components/host/viewings-screen.tsx#L1077) | `H04818` | `lockedPropId === null` | `ExpressionStatement` | Không |
| [I06946](../../mobile/src/components/host/viewings-screen.tsx#L1090) | `H04818` | `timePickerTarget === …` | `ExpressionStatement` | Có |
| [I06948](../../mobile/src/components/listings/viewing-sheet.tsx#L52) | `H04849` | `lock.current` | `ReturnStatement` | Không |
| [I06949](../../mobile/src/components/listings/viewing-sheet.tsx#L55) | `H04849` | `!name.trim() &#124;&#124; !/^(?:0&#124;\+84)[35789]\d{8}$/.test(normalizedPhone)` | `BlockStatement` | Không |
| [I06950](../../mobile/src/components/listings/viewing-sheet.tsx#L57) | `H04849` | `timeError` | `BlockStatement` | Không |
| [I06951](../../mobile/src/components/listings/viewing-sheet.tsx#L67) | `H04848` | `!busy` | `ExpressionStatement` | Không |
| [I07059](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L117) | `H04953` | `!list.some(m => m.key === key)` | `BlockStatement` | Không |
| [I07060](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L280) | `H04953` | `!cell` | `BlockStatement` | Không |
| [I07061](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L383) | `H04961` | `/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(digits)` | `BlockStatement` | Không |
| [I07062](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L459) | `H04958` | `!customDraft && isCustomSelected` | `ExpressionStatement` | Không |
| [I07063](../../mobile/src/components/viewings/booking-sheets.tsx#L102) | `H04962` | `!visible` | `ReturnStatement` | Không |
| [I07064](../../mobile/src/components/viewings/booking-sheets.tsx#L111) | `H04962` | `!busy` | `ExpressionStatement` | Không |
| [I07065](../../mobile/src/components/viewings/booking-sheets.tsx#L123) | `H04962` | `!busy` | `ExpressionStatement` | Không |
| [I07066](../../mobile/src/components/viewings/booking-sheets.tsx#L291) | `H04964` | `!visible &#124;&#124; !appointment` | `ReturnStatement` | Không |
| [I07067](../../mobile/src/components/viewings/booking-sheets.tsx#L307) | `H04964` | `!busy` | `ExpressionStatement` | Không |
| [I07068](../../mobile/src/components/viewings/booking-sheets.tsx#L322) | `H04964` | `!busy` | `ExpressionStatement` | Không |
| [I07069](../../mobile/src/components/viewings/booking-sheets.tsx#L470) | `H04965` | `!visible &#124;&#124; !appointment` | `ReturnStatement` | Không |
| [I07070](../../mobile/src/components/viewings/booking-sheets.tsx#L482) | `H04966` | `time && !isValidDateTimeSlot(nextDate, time)` | `BlockStatement` | Không |
| [I07071](../../mobile/src/components/viewings/booking-sheets.tsx#L501) | `H04967` | `!validated.ok` | `BlockStatement` | Không |
| [I07072](../../mobile/src/components/viewings/booking-sheets.tsx#L523) | `H04965` | `!busy` | `ExpressionStatement` | Không |
| [I07073](../../mobile/src/components/viewings/booking-sheets.tsx#L538) | `H04965` | `!busy` | `ExpressionStatement` | Không |
| [I07163](../../mobile/src/hooks/use-viewing-appointments.ts#L77) | `H05036` | `!allowed` | `ReturnStatement` | Không |
| [I07164](../../mobile/src/hooks/use-viewing-appointments.ts#L100) | `H05037` | `ignore &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I07165](../../mobile/src/hooks/use-viewing-appointments.ts#L114) | `H05037` | `ignore &#124;&#124; controller.signal.aborted` | `ReturnStatement` | Không |
| [I07166](../../mobile/src/hooks/use-viewing-appointments.ts#L134) | `H05037` | `!ignore && !controller.signal.aborted` | `BlockStatement` | Không |
| [I07167](../../mobile/src/hooks/use-viewing-appointments.ts#L172) | `H05036` | `!allowed` | `ReturnStatement` | Không |
| [I07168](../../mobile/src/hooks/use-viewing-appointments.ts#L178) | `H05036` | `event.type===…` | `BlockStatement` | Không |
| [I07169](../../mobile/src/hooks/use-viewing-appointments.ts#L179) | `H05036` | `!Number.isSafeInteger(id)&#124;&#124;id<1` | `ReturnStatement` | Không |
| [I07170](../../mobile/src/hooks/use-viewing-appointments.ts#L181) | `H05036` | `previous.ownerKey!==ownerKey` | `ReturnStatement` | Không |
| [I07171](../../mobile/src/hooks/use-viewing-appointments.ts#L182) | `H05036` | `!old` | `ReturnStatement` | Không |
| [I07172](../../mobile/src/hooks/use-viewing-appointments.ts#L184) | `H05036` | `old.status!==row.status` | `BlockStatement` | Không |
| [I07173](../../mobile/src/hooks/use-viewing-appointments.ts#L195) | `H05036` | `!allowed` | `ReturnStatement` | Không |
| [I07174](../../mobile/src/hooks/use-viewing-appointments.ts#L207) | `H05036` | `!allowed &#124;&#124; !current.hasNext &#124;&#124; loading &#124;&#124; loadingMore &#124;&#124; busyMoreRef.current` | `ReturnStatement` | Không |
| [I07175](../../mobile/src/hooks/use-viewing-appointments.ts#L221) | `H05036` | `prev.ownerKey !== ownerKey` | `ReturnStatement` | Không |
| [I07838](../../mobile/src/services/host-viewings.ts#L184) | `H05360` | `!iso` | `ReturnStatement` | Không |
| [I07839](../../mobile/src/services/host-viewings.ts#L186) | `H05360` | `!trimmed` | `ReturnStatement` | Không |
| [I07840](../../mobile/src/services/host-viewings.ts#L201) | `H05361` | `!iso` | `ReturnStatement` | Không |
| [I07841](../../mobile/src/services/host-viewings.ts#L203) | `H05361` | `/^\d{4}-\d{2}-\d{2}$/.test(trimmed)` | `ReturnStatement` | Không |
| [I07842](../../mobile/src/services/host-viewings.ts#L205) | `H05361` | `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z&#124;[+-]\d{2}:\d{2})$/.test(trimmed)` | `BlockStatement` | Không |
| [I07843](../../mobile/src/services/host-viewings.ts#L209) | `H05361` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I07844](../../mobile/src/services/host-viewings.ts#L224) | `H05362` | `!iso` | `ReturnStatement` | Không |
| [I07845](../../mobile/src/services/host-viewings.ts#L226) | `H05362` | `/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z&#124;[+-]\d{2}:\d{2})$/.test(trimmed)` | `BlockStatement` | Không |
| [I07846](../../mobile/src/services/host-viewings.ts#L230) | `H05362` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I07847](../../mobile/src/services/host-viewings.ts#L253) | `H05364` | `!value &#124;&#124; !/^\d{4}-\d{2}-\d{2}$/.test(value)` | `ReturnStatement` | Không |
| [I07848](../../mobile/src/services/host-viewings.ts#L308) | `H05369` | `!isValidDateKey(dateKey)` | `ReturnStatement` | Không |
| [I07849](../../mobile/src/services/host-viewings.ts#L321) | `H05370` | `!y &#124;&#124; !m` | `ReturnStatement` | Không |
| [I07850](../../mobile/src/services/host-viewings.ts#L332) | `H05371` | `!isValidDateKey(dateKey)` | `ReturnStatement` | Không |
| [I07851](../../mobile/src/services/host-viewings.ts#L349) | `H05372` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I07852](../../mobile/src/services/host-viewings.ts#L458) | `H05376` | `!key` | `ContinueStatement` | Không |
| [I07853](../../mobile/src/services/host-viewings.ts#L460) | `H05376` | `!entry` | `BlockStatement` | Không |
| [I07854](../../mobile/src/services/host-viewings.ts#L465) | `H05376` | `item.status === …` | `ExpressionStatement` | Không |
| [I07855](../../mobile/src/services/host-viewings.ts#L466) | `H05376` | `item.status === …` | `ExpressionStatement` | Không |
| [I07856](../../mobile/src/services/host-viewings.ts#L467) | `H05376` | `!entry.propertyIds.includes(item.propertyId)` | `BlockStatement` | Không |
| [I07857](../../mobile/src/services/host-viewings.ts#L490) | `H05377` | `item.status === …` | `ExpressionStatement` | Có |
| [I07858](../../mobile/src/services/host-viewings.ts#L491) | `H05377` | `item.status === …` | `ExpressionStatement` | Không |
| [I07859](../../mobile/src/services/host-viewings.ts#L510) | `H05378` | `item.status !== …` | `ReturnStatement` | Không |
| [I07860](../../mobile/src/services/host-viewings.ts#L512) | `H05378` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I07861](../../mobile/src/services/host-viewings.ts#L524) | `H05379` | `!/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(fromTime) &#124;&#124; !/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(toTime)` | `BlockStatement` | Không |
| [I07862](../../mobile/src/services/host-viewings.ts#L553) | `H05380` | `status === …` | `BlockStatement` | Có |
| [I07863](../../mobile/src/services/host-viewings.ts#L554) | `H05380` | `item.status === …` | `ReturnStatement` | Không |
| [I07864](../../mobile/src/services/host-viewings.ts#L555) | `H05380` | `status !== … && item.status !== status` | `BlockStatement` | Không |
| [I07865](../../mobile/src/services/host-viewings.ts#L560) | `H05380` | `fromTime && hhmm && hhmm < fromTime` | `ReturnStatement` | Không |
| [I07866](../../mobile/src/services/host-viewings.ts#L561) | `H05380` | `toTime && hhmm && hhmm > toTime` | `ReturnStatement` | Không |
| [I07867](../../mobile/src/services/host-viewings.ts#L563) | `H05380` | `query` | `BlockStatement` | Không |
| [I07868](../../mobile/src/services/host-viewings.ts#L569) | `H05380` | `!hay.includes(query)` | `ReturnStatement` | Không |
| [I07869](../../mobile/src/services/host-viewings.ts#L575) | `H05380` | `sort === …` | `BlockStatement` | Không |
| [I07870](../../mobile/src/services/host-viewings.ts#L578) | `H05380` | `sort === …` | `BlockStatement` | Không |
| [I07871](../../mobile/src/services/host-viewings.ts#L609) | `H05381` | `!Number.isFinite(hour) &#124;&#124; hour < 12` | `BlockStatement` | Có |
| [I07872](../../mobile/src/services/host-viewings.ts#L611) | `H05381` | `hour < 18` | `BlockStatement` | Có |
| [I07873](../../mobile/src/services/host-viewings.ts#L619) | `H05381` | `morning.length` | `BlockStatement` | Không |
| [I07874](../../mobile/src/services/host-viewings.ts#L622) | `H05381` | `afternoon.length` | `BlockStatement` | Không |
| [I07875](../../mobile/src/services/host-viewings.ts#L625) | `H05381` | `evening.length` | `BlockStatement` | Không |
| [I07876](../../mobile/src/services/host-viewings.ts#L653) | `H05382` | `!fromTime &#124;&#124; !toTime` | `BlockStatement` | Không |
| [I07877](../../mobile/src/services/host-viewings.ts#L656) | `H05382` | `!isValidFreeTimeRange(fromTime, toTime)` | `BlockStatement` | Không |
| [I07878](../../mobile/src/services/host-viewings.ts#L662) | `H05382` | `!isViewingEligibleForDecision(item, nowMs)` | `ReturnStatement` | Không |
| [I07879](../../mobile/src/services/host-viewings.ts#L689) | `H05383` | `!uniqueDays.length` | `ReturnStatement` | Không |
| [I07880](../../mobile/src/services/host-viewings.ts#L691) | `H05383` | `upcoming` | `ReturnStatement` | Không |
| [I07881](../../mobile/src/services/host-viewings.ts#L742) | `H05386` | `!isValidDateKey(dayKey) &#124;&#124; !items.length &#124;&#124; items.length > MAX_BATCH_APPROVAL_ITEMS` | `BlockStatement` | Không |
| [I07882](../../mobile/src/services/host-viewings.ts#L746) | `H05386` | `times.length !== items.length` | `ReturnStatement` | Không |
| [I07883](../../mobile/src/services/host-viewings.ts#L751) | `H05386` | `freeWindow && isValidFreeTimeRange(freeWindow.fromTime, freeWindow.toTime) && freeWindow.fromTime <= from && freeWindow.toTime >= to` | `BlockStatement` | Có |
| [I07884](../../mobile/src/services/host-viewings.ts#L759) | `H05386` | `from === to` | `BlockStatement` | Không |
| [I07885](../../mobile/src/services/host-viewings.ts#L760) | `H05386` | `to < …` | `ExpressionStatement` | Có |
| [I07886](../../mobile/src/services/host-viewings.ts#L806) | `H05387` | `item.status === …` | `BlockStatement` | Có |
| [I07887](../../mobile/src/services/host-viewings.ts#L824) | `H05387` | `item.status === …` | `BlockStatement` | Có |
| [I07888](../../mobile/src/services/host-viewings.ts#L840) | `H05387` | `item.status === …` | `BlockStatement` | Có |
| [I07889](../../mobile/src/services/host-viewings.ts#L877) | `H05388` | `!token` | `ThrowStatement` | Không |
| [I07890](../../mobile/src/services/host-viewings.ts#L888) | `H05388` | `typeof count !== … &#124;&#124; !Number.isFinite(count) &#124;&#124; count < 0` | `BlockStatement` | Không |
| [I07891](../../mobile/src/services/host-viewings.ts#L915) | `H05390` | `!token` | `ThrowStatement` | Không |
| [I07892](../../mobile/src/services/host-viewings.ts#L952) | `H05392` | `!token` | `ThrowStatement` | Không |
| [I07893](../../mobile/src/services/host-viewings.ts#L990) | `H05394` | `signal?.aborted` | `BreakStatement` | Không |
| [I07894](../../mobile/src/services/host-viewings.ts#L1003) | `H05394` | `status === 401 &#124;&#124; status === 403` | `BreakStatement` | Không |
| [I08575](../../mobile/src/services/viewing-appointments.ts#L190) | `H05803` | `!iso` | `ReturnStatement` | Không |
| [I08576](../../mobile/src/services/viewing-appointments.ts#L192) | `H05803` | `!trimmed` | `ReturnStatement` | Không |
| [I08577](../../mobile/src/services/viewing-appointments.ts#L316) | `H05809` | `!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) &#124;&#124; !/^([01]\d&#124;2[0-3]):[0-5]\d$/.test(timeStr)` | `BlockStatement` | Không |
| [I08578](../../mobile/src/services/viewing-appointments.ts#L320) | `H05809` | `!Number.isFinite(dayCheck.getTime()) &#124;&#124; dayCheck.toISOString().slice(0, 10) !== dateStr` | `BlockStatement` | Không |
| [I08579](../../mobile/src/services/viewing-appointments.ts#L324) | `H05809` | `dateStr < minDate &#124;&#124; dateStr > maxDate` | `ReturnStatement` | Không |
| [I08580](../../mobile/src/services/viewing-appointments.ts#L326) | `H05809` | `!Number.isFinite(instant)` | `ReturnStatement` | Không |
| [I08581](../../mobile/src/services/viewing-appointments.ts#L339) | `H05810` | `cleaned.startsWith(…) && cleaned.length === 12` | `BlockStatement` | Không |
| [I08582](../../mobile/src/services/viewing-appointments.ts#L388) | `H05812` | `!input.date` | `BlockStatement` | Không |
| [I08583](../../mobile/src/services/viewing-appointments.ts#L391) | `H05812` | `!input.time` | `BlockStatement` | Có |
| [I08584](../../mobile/src/services/viewing-appointments.ts#L393) | `H05812` | `input.date && !isValidDateTimeSlot(input.date, input.time, nowMs)` | `BlockStatement` | Không |
| [I08585](../../mobile/src/services/viewing-appointments.ts#L397) | `H05812` | `!trimmedName` | `BlockStatement` | Có |
| [I08586](../../mobile/src/services/viewing-appointments.ts#L399) | `H05812` | `trimmedName.length > VIEWING_NAME_LIMIT` | `BlockStatement` | Không |
| [I08587](../../mobile/src/services/viewing-appointments.ts#L403) | `H05812` | `!input.contactPhone.trim()` | `BlockStatement` | Có |
| [I08588](../../mobile/src/services/viewing-appointments.ts#L405) | `H05812` | `!isValidVietnamPhone(input.contactPhone)` | `BlockStatement` | Không |
| [I08589](../../mobile/src/services/viewing-appointments.ts#L409) | `H05812` | `trimmedNote.length > VIEWING_NOTE_LIMIT` | `BlockStatement` | Không |
| [I08590](../../mobile/src/services/viewing-appointments.ts#L415) | `H05812` | `firstError` | `BlockStatement` | Không |
| [I08591](../../mobile/src/services/viewing-appointments.ts#L441) | `H05813` | `item.status !== …` | `ReturnStatement` | Không |
| [I08592](../../mobile/src/services/viewing-appointments.ts#L443) | `H05813` | `!Number.isFinite(scheduled)` | `ReturnStatement` | Không |
| [I08593](../../mobile/src/services/viewing-appointments.ts#L461) | `H05814` | `item.status === … &#124;&#124; item.status === …` | `ReturnStatement` | Không |
| [I08594](../../mobile/src/services/viewing-appointments.ts#L463) | `H05814` | `item.status === …` | `BlockStatement` | Không |
| [I08595](../../mobile/src/services/viewing-appointments.ts#L482) | `H05815` | `isUpcomingAppointment(item, nowMs)` | `ExpressionStatement` | Có |
| [I08596](../../mobile/src/services/viewing-appointments.ts#L496) | `H05816` | `!match` | `ReturnStatement` | Không |
| [I08597](../../mobile/src/services/viewing-appointments.ts#L508) | `H05817` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I08598](../../mobile/src/services/viewing-appointments.ts#L520) | `H05818` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I08599](../../mobile/src/services/viewing-appointments.ts#L541) | `H05820` | `!Number.isFinite(ts)` | `ReturnStatement` | Không |
| [I08600](../../mobile/src/services/viewing-appointments.ts#L581) | `H05822` | `item.status === …` | `BlockStatement` | Có |
| [I08601](../../mobile/src/services/viewing-appointments.ts#L596) | `H05822` | `item.status === …` | `BlockStatement` | Có |
| [I08602](../../mobile/src/services/viewing-appointments.ts#L611) | `H05822` | `item.status === …` | `BlockStatement` | Có |
| [I08603](../../mobile/src/services/viewing-appointments.ts#L647) | `H05823` | `!token` | `BlockStatement` | Không |
| [I08604](../../mobile/src/services/viewing-appointments.ts#L660) | `H05823` | `response.status === 401` | `BlockStatement` | Không |
| [I08605](../../mobile/src/services/viewing-appointments.ts#L663) | `H05823` | `!response.ok &#124;&#124; !result &#124;&#124; result.success === false` | `BlockStatement` | Không |
| [I08606](../../mobile/src/services/viewing-appointments.ts#L688) | `H05824` | `params.status && params.status !== …` | `ExpressionStatement` | Không |
| [I08607](../../mobile/src/services/viewing-appointments.ts#L689) | `H05824` | `params.q?.trim()` | `ExpressionStatement` | Không |
| [I08608](../../mobile/src/services/viewing-appointments.ts#L690) | `H05824` | `params.sort && params.sort !== …` | `ExpressionStatement` | Không |
| [I08609](../../mobile/src/services/viewing-appointments.ts#L748) | `H05826` | `!data &#124;&#124; typeof data.bookingId !== …` | `BlockStatement` | Không |
| [I08610](../../mobile/src/services/viewing-appointments.ts#L771) | `H05827` | `!data &#124;&#124; typeof data.bookingId !== …` | `BlockStatement` | Không |
| [I08611](../../mobile/src/services/viewing-appointments.ts#L795) | `H05828` | `!data &#124;&#124; typeof data.bookingId !== …` | `BlockStatement` | Không |
| [I08612](../../mobile/src/services/viewing-appointments.ts#L823) | `H05829` | `!data &#124;&#124; typeof data.bookingId !== …` | `BlockStatement` | Không |
| [I08621](../../mobile/tests/host-viewings.test.ts#L70) | `H05899` | `id === …` | `ReturnStatement` | Không |
| [I08622](../../mobile/tests/host-viewings.test.ts#L71) | `H05899` | `id === …` | `ReturnStatement` | Không |
| [I08623](../../mobile/tests/host-viewings.test.ts#L261) | — | `valid.ok` | `BlockStatement` | Không |
| [I08624](../../mobile/tests/host-viewings.test.ts#L284) | `H05902` | `id === …` | `BlockStatement` | Không |
| [I08625](../../mobile/tests/host-viewings.test.ts#L295) | `H05903` | `path.includes(…)` | `BlockStatement` | Không |
| [I08626](../../mobile/tests/host-viewings.test.ts#L313) | `H05902` | `id === …` | `ReturnStatement` | Không |
| [I08656](../../mobile/tests/viewing-appointments.test.ts#L38) | `H05991` | `id in mocks` | `ReturnStatement` | Không |
| [I08657](../../mobile/tests/viewing-appointments.test.ts#L141) | — | `valid.ok` | `BlockStatement` | Không |
| [I08658](../../mobile/tests/viewing-appointments.test.ts#L222) | `H05995` | `url.includes(…)` | `BlockStatement` | Không |
| [I08659](../../mobile/tests/viewing-appointments.test.ts#L228) | `H05995` | `url.includes(…)` | `BlockStatement` | Không |
| [I08709](../../src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java#L33) | `H06073` | `(!connection.getMetaData().getDatabaseProductName().equalsIgnoreCase(…))` | `RETURN` | Không |
| [I08710](../../src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java#L42) | `H06073` | `(oldIndex && replacement)` | `TRY` | Không |
| [I08956](../../src/main/java/org/hlrcs/entity/Booking.java#L97) | `H06706` | `(createdAt == null)` | `EXPRESSION_STATEMENT` | Không |
| [I12087](../../src/main/java/org/hlrcs/service/ViewingService.java#L85) | `H09181` | `(owner.getUserId().equals(renter.getUserId()))` | `THROW` | Không |
| [I12088](../../src/main/java/org/hlrcs/service/ViewingService.java#L95) | `H09181` | `(existing != null)` | `IF` | Không |
| [I12089](../../src/main/java/org/hlrcs/service/ViewingService.java#L96) | `H09181` | `(name.equals(existing.getContactName()) && phone.equals(existing.getContactPhone()) && Objects.equals(note, existing.getNote()))` | `RETURN` | Không |
| [I12090](../../src/main/java/org/hlrcs/service/ViewingService.java#L99) | `H09181` | `(OPEN.contains(existing.getStatus()))` | `THROW` | Không |
| [I12091](../../src/main/java/org/hlrcs/service/ViewingService.java#L105) | `H09181` | `(pendingFor(renter.getUserId(), type.getRoomTypeId()).isPresent())` | `THROW` | Không |
| [I12092](../../src/main/java/org/hlrcs/service/ViewingService.java#L143) | `H09183` | `(!bookings.existsByBookingIdAndRenter_UserId(id, renterId))` | `THROW` | Không |
| [I12093](../../src/main/java/org/hlrcs/service/ViewingService.java#L146) | `H09183` | `(booking.getStatus() != BookingStatus.PENDING)` | `THROW` | Không |
| [I12094](../../src/main/java/org/hlrcs/service/ViewingService.java#L153) | `H09183` | `(!type.getRoomTypeId().equals(request.roomTypeId()) &#124;&#124; !type.getProperty().getPropertyId().equals(request.propertyId()))` | `THROW` | Không |
| [I12095](../../src/main/java/org/hlrcs/service/ViewingService.java#L159) | `H09183` | `(bookings.existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot(renterId, type.getRoomTypeId(), date, OPEN, id))` | `THROW` | Không |
| [I12096](../../src/main/java/org/hlrcs/service/ViewingService.java#L189) | `H09184` | `(q.length() > 100)` | `THROW` | Không |
| [I12097](../../src/main/java/org/hlrcs/service/ViewingService.java#L239) | `H09186` | `(!bookings.existsByBookingIdAndRenter_UserId(id, renter.getUserId()))` | `THROW` | Không |
| [I12098](../../src/main/java/org/hlrcs/service/ViewingService.java#L242) | `H09186` | `(booking.getStatus() != BookingStatus.PENDING)` | `THROW` | Không |
| [I12099](../../src/main/java/org/hlrcs/service/ViewingService.java#L281) | `H09188` | `(!request.from().toLocalDate().equals(request.to().toLocalDate()) &#124;&#124; !request.to().isAfter(request.from()))` | `THROW` | Không |
| [I12100](../../src/main/java/org/hlrcs/service/ViewingService.java#L284) | `H09188` | `(request.items().stream().map(ApprovalItem::bookingId).distinct().count() != request.items().size())` | `THROW` | Không |
| [I12101](../../src/main/java/org/hlrcs/service/ViewingService.java#L289) | `H09188` | `(scheduledMinute.isBefore(request.from()) &#124;&#124; scheduledMinute.isAfter(request.to()))` | `THROW` | Không |
| [I12102](../../src/main/java/org/hlrcs/service/ViewingService.java#L312) | `H09189` | `(!Boolean.TRUE.equals(request.vacanciesConfirmed()))` | `THROW` | Không |
| [I12103](../../src/main/java/org/hlrcs/service/ViewingService.java#L314) | `H09189` | `(!request.from().equals(request.from().withSecond(0).withNano(0)) &#124;&#124; !request.to().equals(request.to().withSecond(0).withNano(0)) &#124;&#124; !request.from().toLocalDate().equals(request.to().toLocalDate()) &#124;&#124; !request.to().isAfter(request.from()) &#124;&#124; !request.from().isAfter(now.plusMinutes(BOOKING_LEAD_MINUTES)))` | `THROW` | Không |
| [I12104](../../src/main/java/org/hlrcs/service/ViewingService.java#L322) | `H09189` | `(all.isEmpty() &#124;&#124; all.size() > 100 &#124;&#124; all.stream().map((i)->i.bookingId()).distinct().count() != all.size())` | `THROW` | Không |
| [I12105](../../src/main/java/org/hlrcs/service/ViewingService.java#L328) | `H09189` | `(!bookings.existsByBookingIdAndRoomType_Property_Owner_UserId(item.bookingId(), host.getUserId()))` | `THROW` | Không |
| [I12106](../../src/main/java/org/hlrcs/service/ViewingService.java#L330) | `H09189` | `(!booking.getRoomType().getProperty().getOwner().getUserId().equals(host.getUserId()))` | `THROW` | Không |
| [I12107](../../src/main/java/org/hlrcs/service/ViewingService.java#L331) | `H09189` | `(booking.getStatus() != BookingStatus.PENDING &#124;&#124; !booking.getScheduledDate().equals(item.expectedScheduledDate()) &#124;&#124; booking.getOfferRevision() != item.expectedOfferRevision())` | `THROW` | Không |
| [I12108](../../src/main/java/org/hlrcs/service/ViewingService.java#L335) | `H09189` | `(!booking.getScheduledDate().toLocalDate().equals(request.from().toLocalDate()))` | `THROW` | Không |
| [I12109](../../src/main/java/org/hlrcs/service/ViewingService.java#L340) | `H09189` | `(approvalIds.contains(item.bookingId()))` | `IF` | Có |
| [I12110](../../src/main/java/org/hlrcs/service/ViewingService.java#L341) | `H09189` | `(!inside)` | `THROW` | Không |
| [I12111](../../src/main/java/org/hlrcs/service/ViewingService.java#L344) | `H09189` | `(inside)` | `THROW` | Không |
| [I12112](../../src/main/java/org/hlrcs/service/ViewingService.java#L372) | `H09190` | `(!bookings.existsByBookingIdAndRenter_UserId(id, renterId))` | `THROW` | Không |
| [I12113](../../src/main/java/org/hlrcs/service/ViewingService.java#L374) | `H09190` | `(request.accept() && booking.getStatus() == BookingStatus.APPROVED && booking.getOfferFrom() != null && booking.getOfferRevision() == request.revision() && booking.getScheduledDate().equals(booking.getOfferFrom()))` | `RETURN` | Không |
| [I12114](../../src/main/java/org/hlrcs/service/ViewingService.java#L377) | `H09190` | `(booking.getStatus() != BookingStatus.PENDING &#124;&#124; booking.getOfferFrom() == null &#124;&#124; booking.getOfferRevision() != request.revision())` | `THROW` | Không |
| [I12115](../../src/main/java/org/hlrcs/service/ViewingService.java#L382) | `H09190` | `(!request.accept())` | `EXPRESSION_STATEMENT` | Không |
| [I12116](../../src/main/java/org/hlrcs/service/ViewingService.java#L394) | `H09190` | `(bookings.existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot(renterId, booking.getRoomType().getRoomTypeId(), booking.getOfferFrom(), OPEN, id))` | `THROW` | Không |
| [I12117](../../src/main/java/org/hlrcs/service/ViewingService.java#L414) | `H09191` | `(rooms.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc(type, type.getProperty(), …).isEmpty())` | `THROW` | Không |
| [I12118](../../src/main/java/org/hlrcs/service/ViewingService.java#L438) | `H09193` | `(!bookings.existsByBookingIdAndRoomType_Property_Owner_UserId(id, host.getUserId()))` | `THROW` | Không |
| [I12119](../../src/main/java/org/hlrcs/service/ViewingService.java#L440) | `H09193` | `(!booking.getRoomType().getProperty().getOwner().getUserId().equals(host.getUserId()))` | `THROW` | Không |
| [I12120](../../src/main/java/org/hlrcs/service/ViewingService.java#L443) | `H09193` | `(decision != BookingStatus.APPROVED && decision != BookingStatus.REJECTED)` | `THROW` | Không |
| [I12121](../../src/main/java/org/hlrcs/service/ViewingService.java#L447) | `H09193` | `(decision == BookingStatus.REJECTED && reason == null)` | `THROW` | Không |
| [I12122](../../src/main/java/org/hlrcs/service/ViewingService.java#L451) | `H09193` | `(booking.getStatus() != BookingStatus.PENDING)` | `THROW` | Không |
| [I12123](../../src/main/java/org/hlrcs/service/ViewingService.java#L454) | `H09193` | `(decision == BookingStatus.APPROVED && booking.getOfferFrom() != null)` | `THROW` | Không |
| [I12124](../../src/main/java/org/hlrcs/service/ViewingService.java#L456) | `H09193` | `(request.expectedScheduledDate() != null && !request.expectedScheduledDate().equals(booking.getScheduledDate()))` | `THROW` | Không |
| [I12125](../../src/main/java/org/hlrcs/service/ViewingService.java#L462) | `H09193` | `(decision == BookingStatus.APPROVED && rooms.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc(type, type.getProperty(), …).isEmpty())` | `THROW` | Không |
| [I12126](../../src/main/java/org/hlrcs/service/ViewingService.java#L474) | `H09193` | `(decision == BookingStatus.APPROVED)` | `EXPRESSION_STATEMENT` | Có |
| [I12127](../../src/main/java/org/hlrcs/service/ViewingService.java#L587) | `H09200` | `(booking == null &#124;&#124; booking.getStatus() != BookingStatus.PENDING &#124;&#124; (booking.getOfferFrom() == null ? booking.getScheduledDate().isAfter(cutoff) : booking.getOfferExpiresAt().isAfter(now)))` | `CONTINUE` | Không |
| [I12128](../../src/main/java/org/hlrcs/service/ViewingService.java#L605) | `H09201` | `(booking.getOfferFrom() != null ? !booking.getOfferExpiresAt().isAfter(now) : !booking.getScheduledDate().isAfter(now.plusMinutes(REVIEW_LEAD_MINUTES)))` | `THROW` | Không |
| [I12129](../../src/main/java/org/hlrcs/service/ViewingService.java#L619) | `H09202` | `(date.isBefore(now.plusMinutes(BOOKING_LEAD_MINUTES)) &#124;&#124; date.toLocalDate().isAfter(now.toLocalDate().plusDays(30)))` | `THROW` | Không |
| [I12130](../../src/main/java/org/hlrcs/service/ViewingService.java#L634) | `H09203` | `(!phone.matches(…))` | `THROW` | Không |
| [I12131](../../src/main/java/org/hlrcs/service/ViewingService.java#L658) | `H09205` | `(page < 0 &#124;&#124; page > Integer.MAX_VALUE / 20)` | `THROW` | Không |
| [I12132](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L75) | `H09210` | `(delivery == null)` | `CONTINUE` | Không |
| [I12133](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L97) | `H09211` | `(row == null &#124;&#124; row.getState() != State.QUEUED)` | `RETURN` | Không |
| [I12134](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L100) | `H09211` | `(!enabled)` | `EXPRESSION_STATEMENT` | Có |
| [I12135](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L101) | `H09211` | `(!configured())` | `EXPRESSION_STATEMENT` | Có |
| [I12136](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L102) | `H09211` | `(booking.getStatus() != BookingStatus.PENDING &#124;&#124; host.getStatus() != UserStatus.ACTIVE)` | `EXPRESSION_STATEMENT` | Có |
| [I12137](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L103) | `H09211` | `(!(booking.getOfferFrom() == null ? booking.getScheduledDate().minusMinutes(15) : booking.getOfferExpiresAt()).isAfter(java.time.LocalDateTime.now(java.time.ZoneId.of(…))))` | `EXPRESSION_STATEMENT` | Có |
| [I12138](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L106) | `H09211` | `(skip == null && phone.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I12139](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L108) | `H09211` | `(skip != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12140](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L122) | `H09212` | `(!template.contains(…) &#124;&#124; !template.contains(…) &#124;&#124; !template.contains(…))` | `RETURN` | Không |
| [I12141](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L135) | `H09213` | `(row.getState() == State.SENDING)` | `EXPRESSION_STATEMENT` | Không |
| [I12142](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L46) | `H09215` | `(connections == null)` | `EXPRESSION_STATEMENT` | Không |
| [I12440](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L606) | `H10153` | `(user != null)` | `EXPRESSION_STATEMENT` | Không |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L00571 check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs#L25) | `H00194` | `error` | `page.on` | 25 |
| [L00572 check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs#L31) | `H00194` | `response` | `page.waitForResponse` | 31 |
| [L00573 check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs#L44) | `H00194` | `route` | `page.route` | 44 |
| [L00574 check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs#L51) | `H00194` | — | `page.evaluate` | 51 |
| [L00575 check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs#L52) | `H00194` | `element` | `page.locator(…).evaluate` | 52 |
| [L00576 check-host-viewings.cjs](../../frontend/scripts/check-host-viewings.cjs#L89) | — | `error` | `main().catch` | 89 |
| [L02580 ProfileUpcomingViewings.jsx](../../frontend/src/components/ProfileUpcomingViewings.jsx#L31) | `H00717` | `item` | `items.map` | 40 |
| [L03888 ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx#L29) | `H01144` | — | `useEffect` | 29 |
| [L03889 ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx#L29) | `H01144` | — | `subscribeUiClock` | 29 |
| [L03890 ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx#L29) | `H01144` | `value` | `tick` | 29 |
| [L03891 ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx#L29) | `H01144` | — | — | 29 |
| [L03892 ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx#L56) | `H01144` | — | — | 56 |
| [L03893 ViewingOffer.jsx](../../frontend/src/components/ViewingOffer.jsx#L57) | `H01144` | — | — | 57 |
| [L03894 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L39) | `H01147` | `value` | `setRevision` | 39 |
| [L03895 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L42) | `H01146` | — | `useEffect` | 51 |
| [L03896 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L44) | `H01146` | `data` | `load(controller.signal).then` | 46 |
| [L03897 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L46) | `H01146` | `error` | `load(controller.signal).then(data => { if (!controller.signal.aborted) setState({ key, data }); }).catch` | 49 |
| [L03898 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L47) | `H01146` | `previous` | `setState` | 48 |
| [L03899 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L50) | `H01146` | — | — | 50 |
| [L03900 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L83) | `H01150` | — | — | 83 |
| [L03901 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L101) | `H01151` | `signal` | `useCallback` | 101 |
| [L03902 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L106) | `H01151` | — | `useEffect` | 106 |
| [L03903 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L111) | `H01151` | — | — | 111 |
| [L03904 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L123) | `H01153` | — | — | 123 |
| [L03905 ViewingUI.jsx](../../frontend/src/components/ViewingUI.jsx#L125) | `H01153` | — | — | 125 |
| [L04421 ViewingRequestForm.jsx](../../frontend/src/components/detail/ViewingRequestForm.jsx#L79) | `H01367` | — | — | 79 |
| [L05101 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L106) | `H01627` | — | — | 106 |
| [L05102 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L172) | `H01627` | `event` | — | 176 |
| [L05103 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L174) | `H01627` | `prev` | `setFieldErrors` | 174 |
| [L05104 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L198) | `H01627` | `event` | — | 202 |
| [L05105 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L200) | `H01627` | `prev` | `setFieldErrors` | 200 |
| [L05106 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L224) | `H01627` | `event` | — | 228 |
| [L05107 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L226) | `H01627` | `prev` | `setFieldErrors` | 226 |
| [L05108 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L246) | `H01627` | — | — | 249 |
| [L05109 DepositBookingDialog.jsx](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L274) | `H01627` | — | — | 277 |
| [L05678 useUpcomingViewings.js](../../frontend/src/hooks/useUpcomingViewings.js#L33) | `H01937` | `signal` | `useCallback` | 33 |
| [L05679 useUpcomingViewings.js](../../frontend/src/hooks/useUpcomingViewings.js#L40) | `H01937` | — | `useEffect` | 40 |
| [L05680 useUpcomingViewings.js](../../frontend/src/hooks/useUpcomingViewings.js#L40) | `H01937` | — | `subscribeUiClock` | 40 |
| [L05681 useUpcomingViewings.js](../../frontend/src/hooks/useUpcomingViewings.js#L40) | `H01937` | `value` | `setTick` | 40 |
| [L06734 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L84) | `H02266` | `event` | — | 84 |
| [L06735 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L86) | `H02266` | `event` | — | 86 |
| [L06736 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L90) | `H02266` | — | — | 90 |
| [L06737 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L93) | `H02266` | — | — | 93 |
| [L06738 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L94) | `H02266` | — | — | 94 |
| [L06739 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L115) | `H02268` | `signal` | `useCallback` | 115 |
| [L06740 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L170) | `H02272` | — | — | 170 |
| [L06741 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L172) | `H02272` | — | — | 172 |
| [L06742 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L173) | `H02272` | — | — | 173 |
| [L06743 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L176) | `H02272` | `property` | `properties.map` | 177 |
| [L06744 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L180) | `H02272` | `label, index` | `weekdays.map` | 180 |
| [L06745 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L181) | `H02272` | `_, index` | `Array.from` | 194 |
| [L06746 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L185) | `H02272` | `item` | `items.map` | 185 |
| [L06747 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L188) | `H02272` | — | — | 188 |
| [L06748 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L190) | `H02272` | `id` | `propertyIds.slice(0, 3).map` | 191 |
| [L06749 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L236) | `H02273` | `item, index` | `data.properties.map` | 236 |
| [L06750 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L237) | `H02273` | `item` | `data.viewings.filter` | 237 |
| [L06751 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L238) | `H02273` | `item` | `requests.filter` | 238 |
| [L06752 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L241) | `H02273` | `item` | `daily.filter` | 246 |
| [L06753 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L245) | `H02273` | `value` | `[item.renterName, item.renterPhone, item.roomType].some` | 245 |
| [L06754 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L246) | `H02273` | `a, b` | `daily.filter(item => { const time = item.scheduledDate.slice(11, 16); return (!from &#124;&#124; time >= from) && (!to &#124;&#124; time <= to) && (!status &#124;&#124; (status` | 246 |
| [L06755 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L247) | `H02273` | `item` | `filtered.filter` | 247 |
| [L06756 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L248) | `H02273` | `item` | `eligible.filter` | 248 |
| [L06757 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L249) | `H02273` | `item` | `daily.filter` | 252 |
| [L06758 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L353) | `H02273` | `e` | — | 353 |
| [L06759 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L355) | `H02273` | `e` | — | 358 |
| [L06760 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L358) | `H02273` | `item` | `data.properties.map` | 358 |
| [L06761 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L359) | `H02273` | `e` | — | 359 |
| [L06762 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L361) | `H02273` | `[key, label]` | `Object.entries(viewingStatuses).map` | 361 |
| [L06763 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L365) | `H02273` | `e` | — | 365 |
| [L06764 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L366) | `H02273` | `e` | — | 366 |
| [L06765 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L369) | `H02273` | — | — | 369 |
| [L06766 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L369) | `H02273` | `item` | `eligible.slice(0, 50).map` | 369 |
| [L06767 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L371) | `H02273` | — | — | 371 |
| [L06768 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L371) | `H02273` | `item` | `chosen.map` | 371 |
| [L06769 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L371) | `H02273` | `item` | `outside.map` | 371 |
| [L06770 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L382) | `H02273` | `item` | `filtered.map` | 392 |
| [L06771 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L386) | `H02273` | `e` | — | 386 |
| [L06772 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L386) | `H02273` | `id` | `checked.filter` | 386 |
| [L06773 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L391) | `H02273` | — | — | 391 |
| [L06774 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L396) | `H02273` | — | — | 396 |
| [L06775 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L398) | `H02273` | `item` | — | 398 |
| [L06776 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L399) | `H02273` | — | — | 399 |
| [L06777 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L401) | `H02273` | — | — | 401 |
| [L06778 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L405) | `H02273` | `item` | `reviewChosen.map` | 407 |
| [L06779 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L409) | `H02273` | `item` | `reviewOutside.map` | 409 |
| [L06780 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L411) | `H02273` | `e` | — | 411 |
| [L06781 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L415) | `H02273` | — | — | 415 |
| [L06782 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L431) | `H02280` | `item` | `data.viewings.find` | 431 |
| [L06783 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L433) | `H02280` | `item` | `data.properties.find` | 433 |
| [L06784 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L466) | `H02282` | `value` | `setRevision` | 466 |
| [L06785 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L469) | `H02281` | `event` | `useViewingUpdates` | 477 |
| [L06786 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L473) | `H02281` | `item` | `hostApi.viewing(id).then` | 476 |
| [L06787 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L475) | `H02281` | `current` | `setState` | 475 |
| [L06788 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L475) | `H02281` | `row` | `current.data.viewings.some` | 475 |
| [L06789 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L475) | `H02281` | `row` | `current.data.viewings.map` | 475 |
| [L06790 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L476) | `H02281` | `error` | `hostApi.viewing(id).then(item=>{ if(account.current!==owner)return; setState(current=>current.data?{...current,data:{...current.data,viewings:curr` | 476 |
| [L06791 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L479) | `H02281` | — | `useEffect` | 487 |
| [L06792 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L481) | `H02281` | `data` | `hostApi.viewings(controller.signal).then` | 483 |
| [L06793 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L483) | `H02281` | `error` | `hostApi.viewings(controller.signal).then(data => { if (!controller.signal.aborted) setState({ loading: false, data, error: … }); }).catch` | 485 |
| [L06794 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L484) | `H02281` | `current` | `setState` | 484 |
| [L06795 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L486) | `H02281` | — | — | 486 |
| [L06796 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L495) | `H02283` | `current` | `setState` | 498 |
| [L06797 HostViewingRequestsPage.jsx](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L497) | `H02283` | `value` | `current.data.viewings.map` | 497 |
| [L07111 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L79) | `H02349` | `signal` | `useCallback` | 79 |
| [L07112 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L119) | `H02349` | — | — | 119 |
| [L07113 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L126) | `H02349` | — | — | 126 |
| [L07114 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L128) | `H02349` | — | — | 128 |
| [L07115 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L133) | `H02349` | — | — | 133 |
| [L07116 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L134) | `H02349` | — | — | 134 |
| [L07117 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L159) | `H02353` | — | `useEffect` | 159 |
| [L07118 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L161) | `H02353` | — | `useEffect` | 170 |
| [L07119 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L163) | `H02353` | — | `setTimeout` | 168 |
| [L07120 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L163) | `H02353` | `previous` | `setParams` | 168 |
| [L07121 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L169) | `H02353` | — | — | 169 |
| [L07122 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L177) | `H02353` | `signal` | `useCallback` | 177 |
| [L07123 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L187) | `H02353` | `sum, value` | `Object.values(counts).reduce` | 187 |
| [L07124 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L243) | `H02353` | `[value, label]` | `[[…, …], […, …], […, …], […, …], […, …]].map` | 243 |
| [L07125 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L243) | `H02353` | — | — | 243 |
| [L07126 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L245) | `H02353` | `event` | — | 245 |
| [L07127 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L246) | `H02353` | `event` | — | 246 |
| [L07128 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L256) | `H02353` | `item` | `data.items.map` | 274 |
| [L07129 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L272) | `H02353` | — | — | 272 |
| [L07130 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L273) | `H02353` | — | — | 273 |
| [L07131 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L275) | `H02353` | `value` | — | 275 |
| [L07132 BookingsPage.jsx](../../frontend/src/pages/public/BookingsPage.jsx#L279) | `H02353` | — | — | 279 |
| [L08025 member-bookings.js](../../frontend/src/services/member-bookings.js#L37) | `H02874` | `key` | `Object.keys(viewingStatuses).map` | 37 |
| [L08026 member-bookings.js](../../frontend/src/services/member-bookings.js#L46) | `H02874` | `item` | `items.filter` | 47 |
| [L08027 member-bookings.js](../../frontend/src/services/member-bookings.js#L48) | `H02874` | `a, b` | `filtered.sort` | 49 |
| [L08028 member-bookings.js](../../frontend/src/services/member-bookings.js#L55) | `H02874` | `item` | `data.items.filter` | 55 |
| [L08029 member-bookings.js](../../frontend/src/services/member-bookings.js#L55) | `H02874` | `item` | `data.items.filter(item => !rooms[item.roomTypeId]).map` | 55 |
| [L08030 member-bookings.js](../../frontend/src/services/member-bookings.js#L58) | `H02874` | `item` | `missing.slice(start, start + 4).map` | 61 |
| [L08031 member-bookings.js](../../frontend/src/services/member-bookings.js#L64) | `H02874` | `entry, index` | `result.forEach` | 64 |
| [L08075 profile-viewings.js](../../frontend/src/services/profile-viewings.js#L36) | `H02983` | `item` | `items.filter` | 37 |
| [L08076 profile-viewings.js](../../frontend/src/services/profile-viewings.js#L38) | `H02983` | `a, b` | `items.filter(item => […, …].includes(item.status) && viewingInstant(scheduled(item)) > now && !(item.status===…&&item.offerFrom&&viewingInstant(it` | 38 |
| [L08077 profile-viewings.js](../../frontend/src/services/profile-viewings.js#L51) | `H02985` | `status` | `[…, …].map` | 62 |
| [L08078 profile-viewings.js](../../frontend/src/services/profile-viewings.js#L63) | `H02985` | `item` | `groups.flat().map` | 63 |
| [L08542 bookings-list.test.js](../../frontend/tests/bookings-list.test.js#L15) | — | — | `after` | 15 |
| [L08543 bookings-list.test.js](../../frontend/tests/bookings-list.test.js#L17) | — | — | `test` | 32 |
| [L08544 bookings-list.test.js](../../frontend/tests/bookings-list.test.js#L19) | — | `url, options` | — | 29 |
| [L08545 bookings-list.test.js](../../frontend/tests/bookings-list.test.js#L34) | — | — | `test` | 40 |
| [L08546 bookings-list.test.js](../../frontend/tests/bookings-list.test.js#L35) | — | `url` | — | 38 |
| [L08928 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L15) | — | — | `after` | 15 |
| [L08929 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L23) | — | — | `test` | 31 |
| [L08930 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L26) | — | — | — | 26 |
| [L08931 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L27) | — | — | — | 27 |
| [L08932 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L33) | — | — | `test` | 46 |
| [L08933 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L36) | — | `page` | — | 36 |
| [L08934 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L38) | — | `propertyId, roomTypeId` | — | 38 |
| [L08935 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L40) | — | `p` | `result.items.map` | 40 |
| [L08936 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L48) | — | — | `test` | 55 |
| [L08937 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L49) | — | — | — | 49 |
| [L08938 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L50) | — | — | — | 50 |
| [L08939 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L57) | — | — | `test` | 60 |
| [L08940 member-bookings.test.js](../../frontend/tests/member-bookings.test.js#L58) | — | — | — | 58 |
| [L09022 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L14) | — | — | `afterEach` | 14 |
| [L09023 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L22) | — | — | `test` | 30 |
| [L09024 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L27) | — | `row` | `upcomingViewings(items, now).map` | 27 |
| [L09025 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L32) | — | — | `test` | 45 |
| [L09026 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L34) | — | `page, status, signal, options` | — | 40 |
| [L09027 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L42) | — | `row` | `result.map` | 42 |
| [L09028 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L44) | — | `call` | `calls.every` | 44 |
| [L09029 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L47) | — | — | `test` | 51 |
| [L09030 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L49) | — | `row` | `upcomingViewings([offered,item(12,…,…)],now).map` | 49 |
| [L09031 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L53) | — | — | `test` | 59 |
| [L09032 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L54) | — | `_page, status` | — | 57 |
| [L09033 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L61) | — | — | `test` | 64 |
| [L09034 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L62) | — | — | — | 62 |
| [L09035 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L66) | — | — | `test` | 70 |
| [L09036 profile-viewings.test.js](../../frontend/tests/profile-viewings.test.js#L68) | — | — | — | 68 |
| [L09617 viewing-offers.test.js](../../frontend/tests/viewing-offers.test.js#L12) | — | — | `test` | 18 |
| [L09618 viewing-offers.test.js](../../frontend/tests/viewing-offers.test.js#L20) | — | — | `test` | 32 |
| [L09619 viewing-offers.test.js](../../frontend/tests/viewing-offers.test.js#L23) | — | `url, options` | — | 23 |
| [L09620 viewing-offers.test.js](../../frontend/tests/viewing-offers.test.js#L30) | — | `call` | `calls.every` | 30 |
| [L11061 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L89) | `H04211` | — | `useState` | 89 |
| [L11062 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L92) | `H04211` | — | `useEffect` | 95 |
| [L11063 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L93) | `H04211` | — | `subscribeUiClock` | 93 |
| [L11064 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L94) | `H04211` | — | — | 94 |
| [L11065 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L100) | `H04211` | — | `useMemo` | 100 |
| [L11066 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L100) | `H04211` | `v` | `host.data.viewings?.viewings.find` | 100 |
| [L11067 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L108) | `H04211` | — | `useEffect` | 131 |
| [L11068 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L115) | `H04211` | `count` | `hostViewingApi .availability(bookingId, controller.signal) .then` | 120 |
| [L11069 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L121) | `H04211` | `err` | `hostViewingApi .availability(bookingId, controller.signal) .then(count => { if (!active) return; setAvailability(count); setAvailLoading(false); s` | 125 |
| [L11070 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L127) | `H04211` | — | — | 130 |
| [L11071 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L135) | `H04211` | — | `useMemo` | 139 |
| [L11072 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L146) | `H04211` | — | `useMemo` | 149 |
| [L11073 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L157) | `H04211` | — | `useMemo` | 160 |
| [L11074 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L159) | `H04211` | `p` | `host.data.properties?.records.find` | 159 |
| [L11075 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L180) | `H04211` | — | `useCallback` | 187 |
| [L11076 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L185) | `H04211` | `v` | `setAvailRetryKey` | 185 |
| [L11077 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L221) | `H04211` | — | `useMemo` | 221 |
| [L11078 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L419) | `H04211` | — | — | 423 |
| [L11079 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L422) | `H04211` | `v` | `setAvailRetryKey` | 422 |
| [L11080 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L493) | `H04211` | `step, index` | `timeline.map` | 524 |
| [L11081 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L547) | `H04211` | — | — | 550 |
| [L11082 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L558) | `H04211` | — | — | 561 |
| [L11083 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L596) | `H04211` | — | — | 596 |
| [L11084 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L597) | `H04211` | `updated` | — | 601 |
| [L11085 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L603) | `H04211` | — | — | 605 |
| [L11086 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L610) | `H04211` | — | — | 610 |
| [L11087 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L611) | `H04211` | `updated` | — | 615 |
| [L11088 viewing.tsx](../../mobile/src/app/host/viewing.tsx#L617) | `H04211` | — | — | 619 |
| [L11308 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L82) | `H04280` | `event` | `useRealtimeResource` | 86 |
| [L11309 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L83) | `H04280` | `value` | `setRevision` | 83 |
| [L11310 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L85) | `H04280` | — | `viewingApi.detail(bookingId).then(setItem).catch` | 85 |
| [L11311 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L102) | `H04280` | — | `useEffect` | 152 |
| [L11312 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L148) | `H04280` | — | — | 151 |
| [L11313 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L306) | `H04280` | — | — | 310 |
| [L11314 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L309) | `H04280` | `r` | `setRevision` | 309 |
| [L11315 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L321) | `H04280` | — | — | 324 |
| [L11316 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L323) | `H04280` | `r` | `setRevision` | 323 |
| [L11317 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L369) | `H04280` | — | — | 376 |
| [L11318 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L469) | `H04280` | — | — | 476 |
| [L11319 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L513) | `H04280` | — | — | 517 |
| [L11320 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L528) | `H04280` | — | — | 532 |
| [L11321 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L546) | `H04280` | — | — | 549 |
| [L11322 &#91;bookingId&#93;.tsx](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L561) | `H04280` | — | — | 564 |
| [L11323 book.tsx](../../mobile/src/app/viewings/book.tsx#L80) | `H04289` | `p` | `address .split(…) .map` | 80 |
| [L11324 book.tsx](../../mobile/src/app/viewings/book.tsx#L114) | `H04290` | — | `useMemo` | 120 |
| [L11325 book.tsx](../../mobile/src/app/viewings/book.tsx#L118) | `H04290` | `t` | `[…, …, …, …, …, …, …, …, …, …, …, …] .some` | 118 |
| [L11326 book.tsx](../../mobile/src/app/viewings/book.tsx#L210) | `H04290` | — | `useEffect` | 261 |
| [L11327 book.tsx](../../mobile/src/app/viewings/book.tsx#L257) | `H04290` | — | — | 260 |
| [L11328 book.tsx](../../mobile/src/app/viewings/book.tsx#L282) | `H04299` | `prev` | `setFieldErrors` | 282 |
| [L11329 book.tsx](../../mobile/src/app/viewings/book.tsx#L397) | `H04290` | — | — | 398 |
| [L11330 book.tsx](../../mobile/src/app/viewings/book.tsx#L508) | `H04290` | — | — | 508 |
| [L11331 book.tsx](../../mobile/src/app/viewings/book.tsx#L515) | `H04290` | — | — | 515 |
| [L11332 book.tsx](../../mobile/src/app/viewings/book.tsx#L563) | `H04290` | — | — | 563 |
| [L11333 book.tsx](../../mobile/src/app/viewings/book.tsx#L563) | `H04290` | `n` | `setReloadNonce` | 563 |
| [L11334 book.tsx](../../mobile/src/app/viewings/book.tsx#L632) | `H04290` | `nextTime` | — | 635 |
| [L11335 book.tsx](../../mobile/src/app/viewings/book.tsx#L634) | `H04290` | `prev` | `setFieldErrors` | 634 |
| [L11336 book.tsx](../../mobile/src/app/viewings/book.tsx#L652) | `H04290` | `val` | — | 655 |
| [L11337 book.tsx](../../mobile/src/app/viewings/book.tsx#L654) | `H04290` | `prev` | `setFieldErrors` | 654 |
| [L11338 book.tsx](../../mobile/src/app/viewings/book.tsx#L674) | `H04290` | `val` | — | 677 |
| [L11339 book.tsx](../../mobile/src/app/viewings/book.tsx#L676) | `H04290` | `prev` | `setFieldErrors` | 676 |
| [L11340 book.tsx](../../mobile/src/app/viewings/book.tsx#L701) | `H04290` | `val` | — | 704 |
| [L11341 book.tsx](../../mobile/src/app/viewings/book.tsx#L703) | `H04290` | `prev` | `setFieldErrors` | 703 |
| [L11342 book.tsx](../../mobile/src/app/viewings/book.tsx#L766) | `H04290` | — | — | 769 |
| [L11343 index.tsx](../../mobile/src/app/viewings/index.tsx#L65) | `H04302` | — | `useEffect` | 70 |
| [L11344 index.tsx](../../mobile/src/app/viewings/index.tsx#L66) | `H04302` | — | `setTimeout` | 68 |
| [L11345 index.tsx](../../mobile/src/app/viewings/index.tsx#L69) | `H04302` | — | — | 69 |
| [L11346 index.tsx](../../mobile/src/app/viewings/index.tsx#L81) | `H04302` | — | `useCallback` | 83 |
| [L11347 index.tsx](../../mobile/src/app/viewings/index.tsx#L91) | `H04302` | — | `useMemo` | 101 |
| [L11348 index.tsx](../../mobile/src/app/viewings/index.tsx#L122) | `H04302` | `item: ViewingAppointment` | `useCallback` | 128 |
| [L11349 index.tsx](../../mobile/src/app/viewings/index.tsx#L138) | `H04306` | `prev` | `setSort` | 139 |
| [L11350 index.tsx](../../mobile/src/app/viewings/index.tsx#L168) | `H04302` | — | — | 168 |
| [L11351 index.tsx](../../mobile/src/app/viewings/index.tsx#L210) | `H04302` | — | — | 213 |
| [L11352 index.tsx](../../mobile/src/app/viewings/index.tsx#L212) | `H04302` | `prev` | `setStatus` | 212 |
| [L11353 index.tsx](../../mobile/src/app/viewings/index.tsx#L223) | `H04302` | — | — | 226 |
| [L11354 index.tsx](../../mobile/src/app/viewings/index.tsx#L225) | `H04302` | `prev` | `setStatus` | 225 |
| [L11355 index.tsx](../../mobile/src/app/viewings/index.tsx#L250) | `H04302` | — | — | 250 |
| [L11356 index.tsx](../../mobile/src/app/viewings/index.tsx#L263) | `H04302` | `chip` | `VIEWING_STATUS_FILTERS.map` | 287 |
| [L11357 index.tsx](../../mobile/src/app/viewings/index.tsx#L276) | `H04302` | — | — | 279 |
| [L11358 index.tsx](../../mobile/src/app/viewings/index.tsx#L317) | `H04302` | `item` | — | 317 |
| [L11359 index.tsx](../../mobile/src/app/viewings/index.tsx#L320) | `H04302` | — | — | 320 |
| [L11360 index.tsx](../../mobile/src/app/viewings/index.tsx#L321) | `H04302` | — | — | 321 |
| [L11361 index.tsx](../../mobile/src/app/viewings/index.tsx#L332) | `H04302` | `{ section }` | — | 334 |
| [L11362 index.tsx](../../mobile/src/app/viewings/index.tsx#L335) | `H04302` | `{ item }` | — | 342 |
| [L11363 index.tsx](../../mobile/src/app/viewings/index.tsx#L359) | `H04302` | — | — | 363 |
| [L11364 index.tsx](../../mobile/src/app/viewings/index.tsx#L370) | `H04302` | — | — | 370 |
| [L11799 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L72) | `H04486` | `pid` | `visible.map` | 84 |
| [L11800 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L114) | `H04487` | — | `useMemo` | 136 |
| [L11801 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L149) | `H04487` | `cell` | `weekDays.map` | 214 |
| [L11802 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L159) | `H04487` | — | — | 162 |
| [L11803 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L237) | `H04491` | — | `useMemo` | 237 |
| [L11804 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L240) | `H04491` | — | `useMemo` | 246 |
| [L11805 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L255) | `H04491` | `label` | `WEEKDAY_HEADERS_MON_FIRST.map` | 259 |
| [L11806 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L262) | `H04491` | `row, rowIndex` | `rows.map` | 306 |
| [L11807 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L264) | `H04491` | `cell` | `row.map` | 304 |
| [L11808 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L274) | `H04491` | — | — | 277 |
| [L11809 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L333) | `H04494` | — | `useMemo` | 333 |
| [L11810 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L366) | `H04494` | — | — | 369 |
| [L11811 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L388) | `H04494` | — | — | 391 |
| [L11812 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L400) | `H04494` | — | — | 400 |
| [L11813 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L408) | `H04494` | — | — | 408 |
| [L11814 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L435) | `H04494` | `key` | — | 435 |
| [L11815 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L447) | `H04494` | `prop` | `legendProperties.map` | 472 |
| [L11816 host-appointment-calendar.tsx](../../mobile/src/components/host/host-appointment-calendar.tsx#L454) | `H04494` | — | — | 458 |
| [L11840 host-viewing-card.tsx](../../mobile/src/components/host/host-viewing-card.tsx#L229) | `H04507` | — | — | 229 |
| [L11841 host-viewing-card.tsx](../../mobile/src/components/host/host-viewing-card.tsx#L240) | `H04507` | — | — | 243 |
| [L11842 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L91) | `H04510` | — | — | 93 |
| [L11843 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L102) | `H04510` | — | — | 104 |
| [L11844 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L178) | `H04511` | — | — | 182 |
| [L11845 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L202) | `H04511` | `prop` | `properties.map` | 231 |
| [L11846 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L210) | `H04511` | — | — | 214 |
| [L11847 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L306) | `H04513` | `opt` | `HOST_VIEWING_STATUS_FILTERS.map` | 322 |
| [L11848 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L311) | `H04513` | — | — | 314 |
| [L11849 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L313) | `H04513` | `prev` | `setDraft` | 313 |
| [L11850 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L332) | `H04513` | — | — | 335 |
| [L11851 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L334) | `H04513` | `prev` | `setDraft` | 334 |
| [L11852 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L347) | `H04513` | `prop` | `properties.map` | 368 |
| [L11853 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L353) | `H04513` | — | — | 356 |
| [L11854 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L355) | `H04513` | `prev` | `setDraft` | 355 |
| [L11855 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L377) | `H04513` | `opt` | `HOST_VIEWING_SORT_OPTIONS.map` | 393 |
| [L11856 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L382) | `H04513` | — | — | 385 |
| [L11857 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L384) | `H04513` | `prev` | `setDraft` | 384 |
| [L11858 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L400) | `H04513` | — | — | 407 |
| [L11859 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L413) | `H04513` | — | — | 417 |
| [L11860 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L503) | `H04515` | — | — | 503 |
| [L11861 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L503) | `H04515` | `h` | `setHour` | 503 |
| [L11862 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L511) | `H04515` | — | — | 511 |
| [L11863 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L511) | `H04515` | `h` | `setHour` | 511 |
| [L11864 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L526) | `H04515` | — | — | 526 |
| [L11865 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L526) | `H04515` | `m` | `setMinute` | 526 |
| [L11866 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L534) | `H04515` | — | — | 534 |
| [L11867 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L534) | `H04515` | `m` | `setMinute` | 534 |
| [L11868 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L546) | `H04515` | `preset` | `QUICK_TIME_PRESETS.map` | 564 |
| [L11869 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L551) | `H04515` | — | — | 556 |
| [L11870 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L572) | `H04515` | — | — | 576 |
| [L11871 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L653) | `H04517` | — | `useEffect` | 673 |
| [L11872 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L658) | `H04517` | `count` | `hostViewingApi .availability(bookingId, controller.signal) .then` | 663 |
| [L11873 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L664) | `H04517` | `err` | `hostViewingApi .availability(bookingId, controller.signal) .then(count => { if (!active) return; setAvailability(count); setAvailLoading(false); s` | 668 |
| [L11874 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L669) | `H04517` | — | — | 672 |
| [L11875 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L812) | `H04517` | — | — | 814 |
| [L11876 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L939) | `H04520` | `p` | `REJECT_REASON_PRESETS.map` | 961 |
| [L11877 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L944) | `H04520` | — | — | 953 |
| [L11878 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L971) | `H04520` | `val` | — | 974 |
| [L11879 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1002) | `H04520` | — | — | 1004 |
| [L11880 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1140) | `H04525` | `f` | `outcome.failed.map` | 1140 |
| [L11881 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1216) | `H04523` | `{ item, reason }` | `partial.failed.map` | 1229 |
| [L11882 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1242) | `H04523` | — | — | 1244 |
| [L11883 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1243) | `H04523` | `f` | `partial.failed.map` | 1243 |
| [L11884 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1264) | `H04523` | `item` | `items.map` | 1280 |
| [L11885 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1301) | `H04523` | — | — | 1303 |
| [L11886 host-viewing-sheets.tsx](../../mobile/src/components/host/host-viewing-sheets.tsx#L1333) | `H04523` | — | — | 1335 |
| [L12760 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L96) | `H04818` | — | `useState` | 96 |
| [L12761 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L99) | `H04818` | — | `useMemo` | 99 |
| [L12762 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L102) | `H04818` | — | `useState` | 105 |
| [L12763 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L148) | `H04818` | — | `useEffect` | 151 |
| [L12764 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L149) | `H04818` | — | `subscribeUiClock` | 149 |
| [L12765 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L150) | `H04818` | — | — | 150 |
| [L12766 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L155) | `H04818` | — | `useEffect` | 159 |
| [L12767 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L157) | `H04818` | — | `setTimeout` | 157 |
| [L12768 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L158) | `H04818` | — | — | 158 |
| [L12769 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L163) | `H04818` | — | `useCallback` | 166 |
| [L12770 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L168) | `H04818` | `event` | `useRealtimeResource` | 168 |
| [L12771 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L176) | `H04818` | — | `useMemo` | 185 |
| [L12772 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L182) | `H04818` | `p` | `host.data.properties?.records ?.filter` | 182 |
| [L12773 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L183) | `H04818` | `p` | `host.data.properties?.records ?.filter(p => typeof p.propertyId === …) .map` | 183 |
| [L12774 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L195) | `H04818` | — | `useMemo` | 195 |
| [L12775 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L202) | `H04818` | — | `useMemo` | 202 |
| [L12776 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L209) | `H04818` | — | `useMemo` | 219 |
| [L12777 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L228) | `H04818` | — | `useMemo` | 231 |
| [L12778 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L231) | `H04818` | `v` | `allViewings.filter` | 231 |
| [L12779 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L239) | `H04818` | — | `useMemo` | 239 |
| [L12780 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L247) | `H04818` | — | `useMemo` | 247 |
| [L12781 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L247) | `H04818` | `v` | `propertyScopedViewings.filter` | 247 |
| [L12782 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L253) | `H04818` | — | `useMemo` | 253 |
| [L12783 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L259) | `H04818` | — | `useMemo` | 264 |
| [L12784 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L271) | `H04818` | — | `useMemo` | 271 |
| [L12785 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L279) | `H04818` | — | `useMemo` | 279 |
| [L12786 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L279) | `H04818` | `v` | `filteredDayViewings.filter` | 279 |
| [L12787 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L285) | `H04818` | — | `useMemo` | 285 |
| [L12788 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L285) | `H04818` | `v` | `eligibleInScope.map` | 285 |
| [L12789 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L293) | `H04818` | — | `useMemo` | 293 |
| [L12790 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L293) | `H04818` | `id` | `selectedIds.filter` | 293 |
| [L12791 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L298) | `H04818` | — | `useMemo` | 298 |
| [L12792 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L302) | `H04818` | — | `useMemo` | 302 |
| [L12793 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L302) | `H04818` | `v` | `eligibleInScope.filter` | 302 |
| [L12794 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L309) | `H04818` | — | `useMemo` | 309 |
| [L12795 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L316) | `H04818` | — | `useMemo` | 316 |
| [L12796 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L316) | `H04818` | `p` | `managedProperties.find` | 316 |
| [L12797 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L334) | `H04818` | `dateKey: string, collapseAfter = false` | `useCallback` | 339 |
| [L12798 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L347) | `H04818` | `propertyId: number &#124; null` | `useCallback` | 351 |
| [L12799 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L361) | `H04838` | `prev` | `setSelectionMode` | 367 |
| [L12800 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L377) | `H04818` | `bookingId: number` | `useCallback` | 383 |
| [L12801 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L378) | `H04818` | `prev` | `setSelectedIds` | 382 |
| [L12802 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L379) | `H04818` | `id` | `prev.filter` | 379 |
| [L12803 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L456) | `H04818` | `item: HostViewing` | `useCallback` | 458 |
| [L12804 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L481) | `H04818` | — | — | 484 |
| [L12805 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L523) | `H04818` | — | — | 523 |
| [L12806 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L523) | `H04818` | `v` | `setCalendarExpanded` | 523 |
| [L12807 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L544) | `H04818` | — | — | 547 |
| [L12808 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L565) | `H04818` | — | — | 568 |
| [L12809 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L567) | `H04818` | `prev` | `setStatusFilter` | 567 |
| [L12810 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L596) | `H04818` | — | — | 599 |
| [L12811 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L598) | `H04818` | `prev` | `setStatusFilter` | 598 |
| [L12812 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L628) | `H04818` | `val` | — | 631 |
| [L12813 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L639) | `H04818` | — | — | 639 |
| [L12814 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L649) | `H04818` | — | — | 652 |
| [L12815 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L713) | `H04818` | — | — | 716 |
| [L12816 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L725) | `H04818` | — | — | 728 |
| [L12817 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L738) | `H04818` | — | — | 741 |
| [L12818 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L792) | `H04818` | — | — | 794 |
| [L12819 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L826) | `H04844` | — | — | 826 |
| [L12820 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L845) | `H04844` | — | — | 845 |
| [L12821 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L865) | `H04844` | — | — | 869 |
| [L12822 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L889) | `H04844` | — | — | 892 |
| [L12823 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L934) | `H04818` | — | — | 937 |
| [L12824 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L936) | `H04818` | `prev` | `setCalendarExpanded` | 936 |
| [L12825 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L966) | `H04818` | `item` | — | 966 |
| [L12826 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L976) | `H04818` | — | — | 978 |
| [L12827 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L984) | `H04818` | `{ section }` | — | 991 |
| [L12828 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L992) | `H04818` | — | — | 992 |
| [L12829 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L993) | `H04818` | — | — | 993 |
| [L12830 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L994) | `H04818` | `{ item }` | — | 1007 |
| [L12831 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1026) | `H04818` | — | — | 1029 |
| [L12832 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1037) | `H04818` | — | — | 1040 |
| [L12833 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1063) | `H04818` | — | — | 1063 |
| [L12834 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1076) | `H04818` | `next` | — | 1081 |
| [L12835 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1082) | `H04818` | — | — | 1082 |
| [L12836 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1089) | `H04818` | `hhmm` | — | 1093 |
| [L12837 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1094) | `H04818` | — | — | 1094 |
| [L12838 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1102) | `H04818` | — | — | 1102 |
| [L12839 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1104) | `H04818` | — | — | 1106 |
| [L12840 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1117) | `H04818` | — | — | 1117 |
| [L12841 viewings-screen.tsx](../../mobile/src/components/host/viewings-screen.tsx#L1119) | `H04818` | — | — | 1121 |
| [L12857 viewing-sheet.tsx](../../mobile/src/components/listings/viewing-sheet.tsx#L67) | `H04848` | — | — | 67 |
| [L13063 appointment-status-timeline.tsx](../../mobile/src/components/viewings/appointment-status-timeline.tsx#L33) | `H04949` | `step, index` | `steps.map` | 36 |
| [L13064 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L68) | `H04951` | — | `Array.from` | 68 |
| [L13065 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L103) | `H04953` | — | `useMemo` | 103 |
| [L13066 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L106) | `H04953` | — | `useMemo` | 106 |
| [L13067 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L113) | `H04953` | — | `useMemo` | 122 |
| [L13068 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L117) | `H04953` | `m` | `list.some` | 117 |
| [L13069 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L149) | `H04953` | — | — | 152 |
| [L13070 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L164) | `H04953` | `opt` | `dates.slice(0, 14).map` | 187 |
| [L13071 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L174) | `H04953` | — | — | 174 |
| [L13072 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L194) | `H04953` | — | — | 197 |
| [L13073 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L204) | `H04953` | `d` | `dates.slice(0, 14).some` | 204 |
| [L13074 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L221) | `H04953` | — | — | 221 |
| [L13075 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L229) | `H04953` | — | — | 229 |
| [L13076 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L252) | `H04953` | — | — | 252 |
| [L13077 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L259) | `H04953` | `label` | `CALENDAR_HEADERS.map` | 263 |
| [L13078 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L271) | `H04953` | `{ year, month, key }` | `months.map` | 319 |
| [L13079 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L279) | `H04953` | `cell, idx` | `cells.map` | 315 |
| [L13080 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L298) | `H04953` | — | — | 301 |
| [L13081 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L359) | `H04958` | — | `useMemo` | 359 |
| [L13082 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L359) | `H04958` | `g` | `SUGGESTED_TIME_GROUPS.flatMap` | 359 |
| [L13083 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L367) | `H04958` | — | `useMemo` | 369 |
| [L13084 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L369) | `H04958` | `slot` | `allPresetSlots.some` | 369 |
| [L13085 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L408) | `H04958` | `group` | `SUGGESTED_TIME_GROUPS.map` | 449 |
| [L13086 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L412) | `H04958` | `slot` | `group.slots.map` | 446 |
| [L13087 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L428) | `H04958` | — | — | 432 |
| [L13088 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L456) | `H04958` | — | — | 460 |
| [L13089 booking-date-time-picker.tsx](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L458) | `H04958` | `prev` | `setCustomExpanded` | 458 |
| [L13090 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L110) | `H04962` | — | — | 112 |
| [L13091 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L122) | `H04962` | — | — | 124 |
| [L13092 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L306) | `H04964` | — | — | 308 |
| [L13093 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L321) | `H04964` | — | — | 323 |
| [L13094 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L366) | `H04964` | `preset` | `CANCEL_REASON_PRESETS.map` | 384 |
| [L13095 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L374) | `H04964` | — | — | 377 |
| [L13096 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L415) | `H04964` | — | — | 415 |
| [L13097 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L522) | `H04965` | — | — | 524 |
| [L13098 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L537) | `H04965` | — | — | 539 |
| [L13099 booking-sheets.tsx](../../mobile/src/components/viewings/booking-sheets.tsx#L583) | `H04965` | `t` | — | 586 |
| [L13100 viewing-appointment-card.tsx](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L64) | `H04968` | — | — | 64 |
| [L13101 viewing-appointment-card.tsx](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L92) | `H04968` | — | — | 92 |
| [L13224 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L76) | `H05036` | — | `useEffect` | 145 |
| [L13225 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L117) | `H05037` | `prev` | `setState` | 132 |
| [L13226 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L141) | `H05036` | — | — | 144 |
| [L13227 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L171) | `H05036` | — | `useCallback` | 175 |
| [L13228 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L174) | `H05036` | `r` | `setRevision` | 174 |
| [L13229 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L177) | `H05036` | `event` | `useRealtimeResource` | 187 |
| [L13230 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L180) | `H05036` | `row` | `viewingApi.detail(id).then` | 186 |
| [L13231 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L180) | `H05036` | `previous` | `setState` | 186 |
| [L13232 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L182) | `H05036` | `item` | `previous.items.find` | 182 |
| [L13233 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L185) | `H05036` | `item` | `previous.items.flatMap` | 185 |
| [L13234 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L186) | `H05036` | — | `viewingApi.detail(id).then(row=>setState(previous=>{ if(previous.ownerKey!==ownerKey)return previous; const old=previous.items.find(item=>item.boo` | 186 |
| [L13235 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L194) | `H05036` | — | `useCallback` | 198 |
| [L13236 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L196) | `H05036` | `prev` | `setState` | 196 |
| [L13237 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L197) | `H05036` | `r` | `setRevision` | 197 |
| [L13238 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L206) | `H05036` | — | `useCallback` | 244 |
| [L13239 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L219) | `H05036` | `res` | `viewingApi .list({ status: options.status, page: nextPage, q: options.query, sort: options.sort, }) .then` | 234 |
| [L13240 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L220) | `H05036` | `prev` | `setState` | 233 |
| [L13241 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L222) | `H05036` | `i` | `prev.items.map` | 222 |
| [L13242 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L225) | `H05036` | `i` | `res.items.filter` | 225 |
| [L13243 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L235) | `H05036` | `err` | `viewingApi .list({ status: options.status, page: nextPage, q: options.query, sort: options.sort, }) .then(res => { setState(prev => { if (prev.own` | 239 |
| [L13244 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L238) | `H05036` | `prev` | `setState` | 238 |
| [L13245 use-viewing-appointments.ts](../../mobile/src/hooks/use-viewing-appointments.ts#L240) | `H05036` | — | `viewingApi .list({ status: options.status, page: nextPage, q: options.query, sort: options.sort, }) .then(res => { setState(prev => { if (prev.own` | 243 |
| [L13425 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L430) | `H05375` | `a, b` | `[...properties].sort` | 430 |
| [L13426 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L431) | `H05375` | `prop, index` | `sorted.forEach` | 433 |
| [L13427 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L552) | `H05380` | `item` | `dayViewings.filter` | 572 |
| [L13428 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L574) | `H05380` | `a, b` | `[...filtered].sort` | 582 |
| [L13429 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L661) | `H05382` | `item` | `scopedDayViewings .filter` | 665 |
| [L13430 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L666) | `H05382` | `a, b` | `scopedDayViewings .filter(item => { if (!isViewingEligibleForDecision(item, nowMs)) return false; const hhmm = extractTimeHHmm(item.scheduledDate)` | 666 |
| [L13431 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L668) | `H05382` | `item` | `matches.slice(0, maxItems).map` | 668 |
| [L13432 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L688) | `H05383` | `v` | `viewings.map` | 688 |
| [L13433 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L690) | `H05383` | `d` | `uniqueDays.find` | 690 |
| [L13434 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L692) | `H05383` | `d` | `[...uniqueDays].reverse().find` | 692 |
| [L13435 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L745) | `H05386` | `i` | `items.map` | 745 |
| [L13436 host-viewings.ts](../../mobile/src/services/host-viewings.ts#L767) | `H05386` | `i` | `items.map` | 770 |
| [L13877 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L77) | — | — | `test` | 101 |
| [L13878 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L94) | — | `c` | `monthGrid.find` | 94 |
| [L13879 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L103) | — | — | `test` | 187 |
| [L13880 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L165) | — | `r` | `Array.from` | 165 |
| [L13881 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L169) | — | `r` | `Array.from` | 169 |
| [L13882 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L173) | — | `r` | `Array.from` | 173 |
| [L13883 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L177) | — | `r` | `Array.from` | 177 |
| [L13884 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L184) | — | `s` | `Array.from` | 184 |
| [L13885 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L189) | — | — | `test` | 273 |
| [L13886 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L275) | — | — | `test` | 353 |
| [L13887 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L355) | — | — | `test` | 378 |
| [L13888 host-viewings.test.ts](../../mobile/tests/host-viewings.test.ts#L377) | — | `s` | `steps.some` | 377 |
| [L14120 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L79) | `H05992` | — | — | 81 |
| [L14121 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L96) | — | — | `test` | 113 |
| [L14122 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L115) | — | — | `test` | 147 |
| [L14123 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L149) | — | — | `test` | 209 |
| [L14124 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L202) | — | `i` | `Array.from` | 202 |
| [L14125 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L206) | — | `i` | `Array.from` | 206 |
| [L14126 viewing-appointments.test.ts](../../mobile/tests/viewing-appointments.test.ts#L211) | — | — | `test` | 278 |
| [L14152 ViewingOfferSchema.java](../../src/main/java/org/hlrcs/configuration/ViewingOfferSchema.java#L31) | `H06073` | `/*missing*/ args` | — | 46 |
| [L14493 HostViewingService.java](../../src/main/java/org/hlrcs/service/HostViewingService.java#L37) | `H08133` | — | — | 37 |
| [L14494 HostViewingService.java](../../src/main/java/org/hlrcs/service/HostViewingService.java#L55) | `H08134` | — | — | 55 |
| [L14495 HostViewingService.java](../../src/main/java/org/hlrcs/service/HostViewingService.java#L71) | `H08135` | `/*missing*/ property` | — | 71 |
| [L15043 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L126) | `H09182` | `/*missing*/ booking` | — | 126 |
| [L15044 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L295) | `H09188` | `/*missing*/ item` | — | 295 |
| [L15045 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L322) | `H09189` | `/*missing*/ i` | — | 322 |
| [L15046 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L325) | `H09189` | `/*missing*/ i` | — | 325 |
| [L15047 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L511) | `H09195` | — | — | 511 |
| [L15048 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L564) | `H09199` | `/*missing*/ root, /*missing*/ query, /*missing*/ cb` | — | 566 |
| [L15049 ViewingService.java](../../src/main/java/org/hlrcs/service/ViewingService.java#L567) | `H09199` | — | — | 567 |
| [L15050 ViewingSmsReminders.java](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L71) | `H09210` | `/*missing*/ status` | — | 72 |
| [L15051 ViewingSmsReminders.java](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L74) | `H09210` | `/*missing*/ status` | — | 74 |
| [L15052 ViewingSmsReminders.java](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L134) | `H09213` | `/*missing*/ status` | — | 135 |
| [L15053 ViewingUpdates.java](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L42) | `H09215` | — | — | 42 |
| [L15054 ViewingUpdates.java](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L44) | `H09215` | `/*missing*/ error` | — | 44 |
| [L15055 ViewingUpdates.java](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L45) | `H09215` | `/*missing*/ id, /*missing*/ connections` | — | 49 |
| [L15056 ViewingUpdates.java](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L86) | `H09218` | `/*missing*/ id, /*missing*/ connections` | — | 89 |
| [L15318 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `H10128` | — | — | 212 |
| [L15319 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `H10128` | — | — | 212 |
| [L15320 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L217) | `H10128` | — | — | 217 |
| [L15321 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L217) | `H10128` | — | — | 217 |
| [L15322 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L291) | `H10132` | — | — | 291 |
| [L15323 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L291) | `H10132` | — | — | 291 |
| [L15324 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L394) | `H10136` | — | — | 394 |
| [L15325 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L395) | `H10136` | — | — | 395 |
| [L15326 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L399) | `H10136` | `/*missing*/ r` | — | 399 |
| [L15327 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L464) | `H10140` | `/*missing*/ text` | — | 464 |
| [L15328 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L536) | `H10147` | — | — | 536 |
| [L15329 ViewingFlowTests.java](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L537) | `H10147` | — | — | 537 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H00717 | [formatViewingSlot](../../frontend/src/components/ProfileUpcomingViewings.jsx#L35) | `item.status===…&&item.offerFrom?item.offerFrom:item.scheduledDate` |
| H00717 | [viewingOfferLink](../../frontend/src/components/ProfileUpcomingViewings.jsx#L36) | `item.bookingId` |
| H00717 | [viewingLink](../../frontend/src/components/ProfileUpcomingViewings.jsx#L39) | `item.bookingId` |
| H01144 | [subscribeUiClock](../../frontend/src/components/ViewingOffer.jsx#L29) | `()=>tick(value=>value+1), 1000` |
| H01144 | [stopUiClock](../../frontend/src/components/ViewingOffer.jsx#L29) | `timer` |
| H01144 | [hasViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L30) | `item` |
| H01144 | [canRespondViewingOffer](../../frontend/src/components/ViewingOffer.jsx#L31) | `item` |
| H01144 | [formatViewingDate](../../frontend/src/components/ViewingOffer.jsx#L52) | `item.offerFrom` |
| H01144 | [formatViewingDate](../../frontend/src/components/ViewingOffer.jsx#L53) | `item.offerFrom` |
| H01144 | [formatViewingDate](../../frontend/src/components/ViewingOffer.jsx#L54) | `item.offerExpiresAt` |
| H01144 | [respond](../../frontend/src/components/ViewingOffer.jsx#L56) | `true` |
| H01144 | [respond](../../frontend/src/components/ViewingOffer.jsx#L57) | `false` |
| H01145 | [viewingApi.respondOffer](../../frontend/src/components/ViewingOffer.jsx#L44) | `item.bookingId, {revision:item.offerRevision,accept}` |
| H01145 | [navigate](../../frontend/src/components/ViewingOffer.jsx#L46) | `…` |
| H01146 | [useAuth](../../frontend/src/components/ViewingUI.jsx#L30) | — |
| H01146 | [useRealtime](../../frontend/src/components/ViewingUI.jsx#L40) | `reload, {types:liveTypes&#124;&#124;[…],scopes:[…],enabled:!!user}` |
| H01146 | [load](../../frontend/src/components/ViewingUI.jsx#L44) | `controller.signal` |
| H01151 | [accommodationApi.detail](../../frontend/src/components/ViewingUI.jsx#L101) | `item.propertyId, item.roomTypeId, signal` |
| H01151 | [useViewingData](../../frontend/src/components/ViewingUI.jsx#L102) | `load, …` |
| H01151 | [formatViewingDate](../../frontend/src/components/ViewingUI.jsx#L110) | `item.scheduledDate` |
| H01151 | [formatViewingDate](../../frontend/src/components/ViewingUI.jsx#L112) | `item.createdAt` |
| H01151 | [formatViewingDate](../../frontend/src/components/ViewingUI.jsx#L112) | `item.processedAt` |
| H01151 | [accommodationViewingLink](../../frontend/src/components/ViewingUI.jsx#L112) | `item` |
| H01367 | [viewingDateRange](../../frontend/src/components/detail/ViewingRequestForm.jsx#L35) | — |
| H01367 | [formatViewingDate](../../frontend/src/components/detail/ViewingRequestForm.jsx#L83) | `result.scheduledDate` |
| H01367 | [viewingLink](../../frontend/src/components/detail/ViewingRequestForm.jsx#L86) | `result.bookingId` |
| H01368 | [detailPhone](../../frontend/src/components/detail/ViewingRequestForm.jsx#L54) | `fields.get(…)` |
| H01368 | [canScheduleViewing](../../frontend/src/components/detail/ViewingRequestForm.jsx#L55) | `scheduledDate` |
| H01368 | [viewingDateRange](../../frontend/src/components/detail/ViewingRequestForm.jsx#L55) | — |
| H01368 | [viewingApi.update](../../frontend/src/components/detail/ViewingRequestForm.jsx#L67) | `pending.bookingId, payload` |
| H01368 | [viewingApi.create](../../frontend/src/components/detail/ViewingRequestForm.jsx#L67) | `payload` |
| H01627 | [depositRoomName](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L100) | `room.number` |
| H01627 | [depositMoney](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L111) | `room.deposit` |
| H01627 | [depositRoomName](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L134) | `room.number` |
| H01627 | [depositMoney](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L138) | `room.price` |
| H01627 | [depositMoney](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L312) | `room.deposit` |
| H01628 | [validateBookingForm](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L78) | `{ name, phone }` |
| H01628 | [normalizePhoneInput](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L79) | `phone` |
| H01628 | [validateDepositContact](../../frontend/src/components/public-deposit/DepositBookingDialog.jsx#L81) | `contact` |
| H01937 | [useAuth](../../frontend/src/hooks/useUpcomingViewings.js#L24) | — |
| H01937 | [canRequestViewing](../../frontend/src/hooks/useUpcomingViewings.js#L25) | `user` |
| H01937 | [fetchProfileViewings](../../frontend/src/hooks/useUpcomingViewings.js#L33) | `signal` |
| H01937 | [useViewingData](../../frontend/src/hooks/useUpcomingViewings.js#L34) | `load, …` |
| H01937 | [upcomingViewings](../../frontend/src/hooks/useUpcomingViewings.js#L38) | `data, now` |
| H01937 | [subscribeUiClock](../../frontend/src/hooks/useUpcomingViewings.js#L40) | `()=>setTick(value=>value+1)` |
| H01939 | [useRealtime](../../frontend/src/hooks/useViewingUpdates.js#L17) | `onChange, {types,scopes:[…],enabled:!!userId}` |
| H02266 | [hasViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L52) | `item` |
| H02266 | [canRespondViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L52) | `item` |
| H02266 | [canReviewViewing](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L52) | `item.scheduledDate` |
| H02266 | [hasViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L53) | `item` |
| H02266 | [decide](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L84) | `…` |
| H02266 | [decide](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L93) | `…` |
| H02267 | [viewingApi.decide](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L74) | `item.bookingId, { status, expectedScheduledDate: item.scheduledDate, ...(status === … ? { reason: reason.trim() } : {}) }` |
| H02268 | [viewingApi.availability](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L115) | `item.bookingId, signal` |
| H02268 | [useViewingData](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L116) | `load, item.bookingId` |
| H02272 | [dateKey](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L183) | `date` |
| H02272 | [displayDate](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L188) | `key` |
| H02273 | [useToast](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L209) | — |
| H02273 | [viewingDateRange](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L210) | — |
| H02273 | [hasViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L247) | `item` |
| H02273 | [canReviewViewing](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L247) | `item.scheduledDate` |
| H02273 | [hasViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L250) | `item` |
| H02273 | [canRespondViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L250) | `item` |
| H02273 | [canReviewViewing](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L250) | `item.scheduledDate` |
| H02273 | [displayDate](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L349) | `day` |
| H02273 | [changeFilter](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L353) | `setSearch, e.target.value` |
| H02273 | [changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L357) | `{ propertyId: e.target.value, id: null, date: day }` |
| H02273 | [changeFilter](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L359) | `setStatus, e.target.value` |
| H02273 | [changeFilter](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L365) | `setFrom, e.target.value` |
| H02273 | [changeFilter](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L366) | `setTo, e.target.value` |
| H02273 | [hasViewingOffer](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L390) | `item` |
| H02273 | [changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L391) | `{ id: item.bookingId, date: day }` |
| H02273 | [changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L396) | `{ id: null, date: day }` |
| H02273 | [changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L398) | `{ id: null, date: day }` |
| H02273 | [changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L399) | `{ id: null, date: day }` |
| H02273 | [displayDate](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L403) | `review.day` |
| H02274 | [next.delete](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L267) | `key` |
| H02275 | [changeParams](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L282) | `{ date: key, id: null }` |
| H02276 | [chooseDay](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L293) | `dateKey(first)` |
| H02276 | [dateKey](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L293) | `first` |
| H02278 | [viewingApi.applyAvailability](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L326) | `{ from: review.day + … + review.from, to: review.day + … + review.to, approvals: reviewChosen.map(snapshot),offers:reviewOutside.map(snapshot),vac` |
| H02281 | [useAuth](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L453) | — |
| H02281 | [useViewingUpdates](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L469) | `user?.userId, event=>{ const id=Number(event.resource_id); if(!Number.isSafeInteger(id)&#124;&#124;id<1){refresh();return;} const owner=user?.userId; void hostA` |
| H02281 | [refresh](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L471) | — |
| H02281 | [hostApi.viewing](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L473) | `id` |
| H02281 | [hostApi.viewings](../../frontend/src/pages/host/HostViewingRequestsPage.jsx#L481) | `controller.signal` |
| H02349 | [useAuth](../../frontend/src/pages/public/BookingsPage.jsx#L57) | — |
| H02349 | [useToast](../../frontend/src/pages/public/BookingsPage.jsx#L72) | — |
| H02349 | [viewingApi.detail](../../frontend/src/pages/public/BookingsPage.jsx#L79) | `id, signal` |
| H02349 | [useViewingData](../../frontend/src/pages/public/BookingsPage.jsx#L80) | `load, id` |
| H02352 | [viewingApi.cancel](../../frontend/src/pages/public/BookingsPage.jsx#L104) | `id, { reason }` |
| H02353 | [next.delete](../../frontend/src/pages/public/BookingsPage.jsx#L165) | `…` |
| H02353 | [next.delete](../../frontend/src/pages/public/BookingsPage.jsx#L166) | `…` |
| H02353 | [fetchMemberBookings](../../frontend/src/pages/public/BookingsPage.jsx#L177) | `page, status, signal, { q, sort }` |
| H02353 | [useViewingData](../../frontend/src/pages/public/BookingsPage.jsx#L178) | `load, JSON.stringify([status, page, q, sort])` |
| H02353 | [count](../../frontend/src/pages/public/BookingsPage.jsx#L238) | `…` |
| H02353 | [update](../../frontend/src/pages/public/BookingsPage.jsx#L243) | `…, value` |
| H02353 | [count](../../frontend/src/pages/public/BookingsPage.jsx#L243) | `value` |
| H02353 | [update](../../frontend/src/pages/public/BookingsPage.jsx#L246) | `…, event.target.value` |
| H02353 | [money](../../frontend/src/pages/public/BookingsPage.jsx#L266) | `data.rooms[item.roomTypeId].price` |
| H02353 | [formatViewingSlot](../../frontend/src/pages/public/BookingsPage.jsx#L271) | `item.scheduledDate` |
| H02353 | [formatViewingSlot](../../frontend/src/pages/public/BookingsPage.jsx#L271) | `item.offerFrom` |
| H02353 | [viewingOfferLink](../../frontend/src/pages/public/BookingsPage.jsx#L271) | `item.bookingId` |
| H02353 | [openCancellation](../../frontend/src/pages/public/BookingsPage.jsx#L272) | `item.bookingId` |
| H02353 | [accommodationViewingLink](../../frontend/src/pages/public/BookingsPage.jsx#L272) | `item` |
| H02353 | [update](../../frontend/src/pages/public/BookingsPage.jsx#L273) | `…, item.bookingId` |
| H02353 | [update](../../frontend/src/pages/public/BookingsPage.jsx#L275) | `…, value` |
| H02353 | [update](../../frontend/src/pages/public/BookingsPage.jsx#L279) | `…, …` |
| H02356 | [next.delete](../../frontend/src/pages/public/BookingsPage.jsx#L198) | `key` |
| H02356 | [next.delete](../../frontend/src/pages/public/BookingsPage.jsx#L199) | `…` |
| H02356 | [next.delete](../../frontend/src/pages/public/BookingsPage.jsx#L200) | `…` |
| H02358 | [next.delete](../../frontend/src/pages/public/BookingsPage.jsx#L221) | `key` |
| H02874 | [viewingApi.list](../../frontend/src/services/member-bookings.js#L23) | `page, status, signal, { q, sort }` |
| H02874 | [viewingApi.list](../../frontend/src/services/member-bookings.js#L25) | `0, …, signal` |
| H02874 | [viewingApi.list](../../frontend/src/services/member-bookings.js#L35) | `current, …, signal` |
| H02874 | [accommodationApi.detail](../../frontend/src/services/member-bookings.js#L59) | `item.propertyId, item.roomTypeId, signal` |
| H02983 | [viewingInstant](../../frontend/src/services/profile-viewings.js#L36) | `scheduled(item)` |
| H02983 | [scheduled](../../frontend/src/services/profile-viewings.js#L36) | `item` |
| H02983 | [viewingInstant](../../frontend/src/services/profile-viewings.js#L37) | `item.offerExpiresAt` |
| H02983 | [viewingInstant](../../frontend/src/services/profile-viewings.js#L38) | `scheduled(a)` |
| H02983 | [scheduled](../../frontend/src/services/profile-viewings.js#L38) | `a` |
| H02983 | [viewingInstant](../../frontend/src/services/profile-viewings.js#L38) | `scheduled(b)` |
| H02983 | [scheduled](../../frontend/src/services/profile-viewings.js#L38) | `b` |
| H02985 | [viewingApi.list](../../frontend/src/services/profile-viewings.js#L55) | `page, status, signal, { sort: … }` |
| H03556 | [request](../../frontend/src/services/viewings.js#L18) | `path, { basePath, ...options }` |
| H03560 | [asInstant](../../frontend/src/services/viewings.js#L60) | `value` |
| H03561 | [asInstant](../../frontend/src/services/viewings.js#L72) | `value` |
| H03562 | [asInstant](../../frontend/src/services/viewings.js#L80) | `value` |
| H03563 | [asInstant](../../frontend/src/services/viewings.js#L86) | `value` |
| H03565 | [hasViewingOffer](../../frontend/src/services/viewings.js#L99) | `item` |
| H03565 | [asInstant](../../frontend/src/services/viewings.js#L99) | `item.offerExpiresAt` |
| H03570 | [call](../../frontend/src/services/viewings.js#L133) | `…, { method: …, body }` |
| H03571 | [call](../../frontend/src/services/viewings.js#L139) | `… + new URLSearchParams({ propertyId, roomTypeId }), { signal }` |
| H03572 | [call](../../frontend/src/services/viewings.js#L145) | `… + encodeURIComponent(id), { method: …, body }` |
| H03573 | [request](../../frontend/src/services/viewings.js#L151) | `… + encodeURIComponent(id) + …, { basePath: …, signal }` |
| H03574 | [call](../../frontend/src/services/viewings.js#L158) | `… + new URLSearchParams({ page, ...(status ? { status } : {}), ...(q ? { q } : {}), ...(sort !== … ? { sort } : {}), }), { signal }` |
| H03575 | [call](../../frontend/src/services/viewings.js#L166) | `… + encodeURIComponent(id), { signal }` |
| H03576 | [call](../../frontend/src/services/viewings.js#L172) | `… + encodeURIComponent(id) + …, { method: …, body }` |
| H03577 | [request](../../frontend/src/services/viewings.js#L178) | `…, { basePath: …, method: …, body }` |
| H03578 | [request](../../frontend/src/services/viewings.js#L184) | `…, { basePath: …, method: …, body }` |
| H03579 | [call](../../frontend/src/services/viewings.js#L190) | `… + encodeURIComponent(id) + …, { method: …, body }` |
| H03580 | [request](../../frontend/src/services/viewings.js#L196) | `… + encodeURIComponent(id) + …, { basePath: …, method: …, body, }` |
| H03581 | [call](../../frontend/src/services/viewings.js#L204) | `… + new URLSearchParams({ page, unread }), { signal }` |
| H03582 | [call](../../frontend/src/services/viewings.js#L210) | `… + encodeURIComponent(id) + …, { method: … }` |
| H04211 | [useHost](../../mobile/src/app/host/viewing.tsx#L71) | — |
| H04211 | [subscribeUiClock](../../mobile/src/app/host/viewing.tsx#L93) | `() => setNowMs(Date.now()), 30_000` |
| H04211 | [stopUiClock](../../mobile/src/app/host/viewing.tsx#L94) | `timer` |
| H04211 | [buildPropertyColorMap](../../mobile/src/app/host/viewing.tsx#L148) | `managedProperties` |
| H04211 | [getHostViewingStatusMeta](../../mobile/src/app/host/viewing.tsx#L213) | `request.status` |
| H04211 | [isViewingEligibleForDecision](../../mobile/src/app/host/viewing.tsx#L214) | `request, nowMs` |
| H04211 | [buildHostViewingTimeline](../../mobile/src/app/host/viewing.tsx#L221) | `request, nowMs` |
| H04211 | [extractTimeHHmm](../../mobile/src/app/host/viewing.tsx#L346) | `request.scheduledDate` |
| H04211 | [formatDayHeadingVi](../../mobile/src/app/host/viewing.tsx#L352) | `extractDateKey(request.scheduledDate), getTodayVietnamKey(nowMs)` |
| H04211 | [extractDateKey](../../mobile/src/app/host/viewing.tsx#L353) | `request.scheduledDate` |
| H04211 | [getTodayVietnamKey](../../mobile/src/app/host/viewing.tsx#L354) | `nowMs` |
| H04211 | [getInitials](../../mobile/src/app/host/viewing.tsx#L438) | `request.renterName` |
| H04211 | [triggerHaptic](../../mobile/src/app/host/viewing.tsx#L548) | `…` |
| H04211 | [triggerHaptic](../../mobile/src/app/host/viewing.tsx#L559) | `…` |
| H04211 | [handleUpdated](../../mobile/src/app/host/viewing.tsx#L598) | `updated, …` |
| H04211 | [handleUpdated](../../mobile/src/app/host/viewing.tsx#L612) | `updated, …` |
| H04218 | [triggerHaptic](../../mobile/src/app/host/viewing.tsx#L197) | `…` |
| H04280 | [useRealtimeResource](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L82) | `[…], event=>{ if(event.type===…){setRevision(value=>value+1);return;} if(Number(event.resourceId)!==bookingId)return; void viewingApi.detail(bookingId` |
| H04280 | [viewingApi.detail](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L85) | `bookingId` |
| H04280 | [load](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L147) | — |
| H04280 | [canModifyPendingViewing](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L268) | `item` |
| H04280 | [resolveImageUrl](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L269) | `roomDetail?.gallery?.[0]?.url &#124;&#124; roomDetail?.summary.imageUrl` |
| H04280 | [router.push](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L370) | `{ pathname: …, params: { propertyId: item.propertyId, roomTypeId: item.roomTypeId, }, }` |
| H04280 | [formatExactPriceVND](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L394) | `roomDetail.summary.price` |
| H04280 | [formatViewingDate](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L413) | `item.scheduledDate` |
| H04280 | [formatViewingTime](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L418) | `item.scheduledDate` |
| H04280 | [router.push](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L470) | `{ pathname: …, params: { propertyId: item.propertyId, roomTypeId: item.roomTypeId, }, }` |
| H04280 | [triggerHaptic](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L515) | `…` |
| H04280 | [triggerHaptic](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L530) | `…` |
| H04281 | [viewingApi.detail](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L117) | `bookingId, controller.signal` |
| H04281 | [fetchAccommodationDetail](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L124) | `appointment.propertyId, appointment.roomTypeId, controller.signal` |
| H04284 | [triggerHaptic](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L187) | `…` |
| H04284 | [openExternal](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L188) | `…` |
| H04285 | [openExternal](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L201) | `…` |
| H04285 | [openExternal](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L205) | `mapUrl` |
| H04286 | [viewingApi.cancel](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L223) | `item.bookingId, reason` |
| H04286 | [triggerHaptic](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L226) | `…` |
| H04287 | [viewingApi.update](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L251) | `item.bookingId, payload` |
| H04287 | [triggerHaptic](../../mobile/src/app/viewings/%5BbookingId%5D.tsx#L254) | `…` |
| H04290 | [useAuth](../../mobile/src/app/viewings/book.tsx#L96) | — |
| H04290 | [buildSelectableDates](../../mobile/src/app/viewings/book.tsx#L115) | — |
| H04290 | [isValidDateTimeSlot](../../mobile/src/app/viewings/book.tsx#L118) | `dates[0].dateStr, t` |
| H04290 | [isValidDateTimeSlot](../../mobile/src/app/viewings/book.tsx#L137) | `pendingBooking.scheduledDate.slice(0, 10), pendingBooking.scheduledDate.slice(11, 16)` |
| H04290 | [load](../../mobile/src/app/viewings/book.tsx#L256) | — |
| H04290 | [canRequestViewing](../../mobile/src/app/viewings/book.tsx#L409) | `user.role` |
| H04290 | [formatViewingDateTime](../../mobile/src/app/viewings/book.tsx#L488) | `createdAppointment.scheduledDate` |
| H04290 | [resolveImageUrl](../../mobile/src/app/viewings/book.tsx#L526) | `detail?.gallery?.[0]?.url &#124;&#124; summary?.imageUrl` |
| H04290 | [formatExactPriceVND](../../mobile/src/app/viewings/book.tsx#L591) | `summary.price` |
| H04290 | [shortenAddress](../../mobile/src/app/viewings/book.tsx#L600) | `summary.address` |
| H04290 | [formatViewingDateTime](../../mobile/src/app/viewings/book.tsx#L615) | `pendingBooking.scheduledDate` |
| H04290 | [setTime](../../mobile/src/app/viewings/book.tsx#L633) | `nextTime` |
| H04290 | [setContactName](../../mobile/src/app/viewings/book.tsx#L653) | `val` |
| H04290 | [setContactPhone](../../mobile/src/app/viewings/book.tsx#L675) | `val` |
| H04290 | [setNote](../../mobile/src/app/viewings/book.tsx#L702) | `val` |
| H04290 | [formatDateStrVi](../../mobile/src/app/viewings/book.tsx#L730) | `date` |
| H04290 | [formatDateStrVi](../../mobile/src/app/viewings/book.tsx#L732) | `date` |
| H04297 | [fetchAccommodationDetail](../../mobile/src/app/viewings/book.tsx#L226) | `propertyId, roomTypeId, controller.signal` |
| H04297 | [canRequestViewing](../../mobile/src/app/viewings/book.tsx#L231) | `user?.role` |
| H04297 | [viewingApi.pending](../../mobile/src/app/viewings/book.tsx#L233) | `propertyId, roomTypeId, controller.signal` |
| H04299 | [setDate](../../mobile/src/app/viewings/book.tsx#L281) | `nextDate` |
| H04299 | [isValidDateTimeSlot](../../mobile/src/app/viewings/book.tsx#L283) | `nextDate, time` |
| H04299 | [setTime](../../mobile/src/app/viewings/book.tsx#L284) | `…` |
| H04300 | [validateViewingForm](../../mobile/src/app/viewings/book.tsx#L296) | `{ date, time, contactName, contactPhone, note, }` |
| H04300 | [triggerHaptic](../../mobile/src/app/viewings/book.tsx#L305) | `…` |
| H04300 | [triggerHaptic](../../mobile/src/app/viewings/book.tsx#L310) | `…` |
| H04301 | [validateViewingForm](../../mobile/src/app/viewings/book.tsx#L323) | `{ date, time, contactName, contactPhone, note, }` |
| H04301 | [viewingApi.update](../../mobile/src/app/viewings/book.tsx#L350) | `pendingBooking!.bookingId, payload` |
| H04301 | [viewingApi.create](../../mobile/src/app/viewings/book.tsx#L351) | `payload` |
| H04301 | [triggerHaptic](../../mobile/src/app/viewings/book.tsx#L356) | `…` |
| H04302 | [useAuth](../../mobile/src/app/viewings/index.tsx#L53) | — |
| H04302 | [useViewingAppointments](../../mobile/src/app/viewings/index.tsx#L72) | `{ status, query: appliedQuery, sort, }` |
| H04302 | [groupAppointments](../../mobile/src/app/viewings/index.tsx#L92) | `data.items` |
| H04302 | [triggerHaptic](../../mobile/src/app/viewings/index.tsx#L123) | `…` |
| H04302 | [router.push](../../mobile/src/app/viewings/index.tsx#L124) | `{ pathname: …, params: { bookingId: String(item.bookingId) }, }` |
| H04302 | [router.push](../../mobile/src/app/viewings/index.tsx#L168) | `…` |
| H04302 | [triggerHaptic](../../mobile/src/app/viewings/index.tsx#L211) | `…` |
| H04302 | [triggerHaptic](../../mobile/src/app/viewings/index.tsx#L224) | `…` |
| H04302 | [triggerHaptic](../../mobile/src/app/viewings/index.tsx#L277) | `…` |
| H04306 | [triggerHaptic](../../mobile/src/app/viewings/index.tsx#L137) | `…` |
| H04487 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L160) | `…` |
| H04487 | [formatDateKeyVi](../../mobile/src/components/host/host-appointment-calendar.tsx#L165) | `cell.dateKey` |
| H04490 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L129) | `…` |
| H04490 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L132) | `…` |
| H04491 | [buildMonthGrid](../../mobile/src/components/host/host-appointment-calendar.tsx#L237) | `monthKey` |
| H04491 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L275) | `…` |
| H04491 | [formatDateKeyVi](../../mobile/src/components/host/host-appointment-calendar.tsx#L280) | `cell.dateKey` |
| H04494 | [buildWeekDays](../../mobile/src/components/host/host-appointment-calendar.tsx#L333) | `selectedDay` |
| H04494 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L367) | `…` |
| H04494 | [formatMonthTitleVi](../../mobile/src/components/host/host-appointment-calendar.tsx#L374) | `activeMonth` |
| H04494 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L389) | `…` |
| H04494 | [handleStep](../../mobile/src/components/host/host-appointment-calendar.tsx#L400) | `-1` |
| H04494 | [handleStep](../../mobile/src/components/host/host-appointment-calendar.tsx#L408) | `1` |
| H04494 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L456) | `…` |
| H04496 | [triggerHaptic](../../mobile/src/components/host/host-appointment-calendar.tsx#L343) | `…` |
| H04496 | [shiftMonthKey](../../mobile/src/components/host/host-appointment-calendar.tsx#L345) | `activeMonth, delta` |
| H04496 | [shiftDateKey](../../mobile/src/components/host/host-appointment-calendar.tsx#L348) | `selectedDay, delta * 7` |
| H04497 | [shiftDateKey](../../mobile/src/components/host/host-appointment-calendar.tsx#L358) | `selectedDay, deltaWeeks * 7` |
| H04507 | [getHostViewingStatusMeta](../../mobile/src/components/host/host-viewing-card.tsx#L65) | `item.status` |
| H04507 | [extractTimeHHmm](../../mobile/src/components/host/host-viewing-card.tsx#L66) | `item.scheduledDate` |
| H04507 | [isViewingEligibleForDecision](../../mobile/src/components/host/host-viewing-card.tsx#L67) | `item, nowMs` |
| H04507 | [getInitials](../../mobile/src/components/host/host-viewing-card.tsx#L144) | `item.renterName` |
| H04507 | [isViewingEligibleForDecision](../../mobile/src/components/host/host-viewing-card.tsx#L214) | `item, nowMs` |
| H04507 | [triggerHaptic](../../mobile/src/components/host/host-viewing-card.tsx#L241) | `…` |
| H04508 | [triggerHaptic](../../mobile/src/components/host/host-viewing-card.tsx#L79) | `…` |
| H04509 | [triggerHaptic](../../mobile/src/components/host/host-viewing-card.tsx#L95) | `…` |
| H04511 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L179) | `…` |
| H04511 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L211) | `…` |
| H04513 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L312) | `…` |
| H04513 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L333) | `…` |
| H04513 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L354) | `…` |
| H04513 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L383) | `…` |
| H04513 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L401) | `…` |
| H04513 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L414) | `…` |
| H04515 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L552) | `…` |
| H04515 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L573) | `…` |
| H04517 | [isViewingEligibleForDecision](../../mobile/src/components/host/host-viewing-sheets.tsx#L675) | `item` |
| H04517 | [extractTimeHHmm](../../mobile/src/components/host/host-viewing-sheets.tsx#L741) | `item.scheduledDate` |
| H04517 | [formatDateKeyVi](../../mobile/src/components/host/host-viewing-sheets.tsx#L741) | `extractDateKey(item.scheduledDate)` |
| H04517 | [extractDateKey](../../mobile/src/components/host/host-viewing-sheets.tsx#L741) | `item.scheduledDate` |
| H04517 | [handleConfirm](../../mobile/src/components/host/host-viewing-sheets.tsx#L813) | — |
| H04518 | [hostViewingApi.decide](../../mobile/src/components/host/host-viewing-sheets.tsx#L692) | `item.bookingId, { status: …, expectedScheduledDate: item.scheduledDate, }` |
| H04518 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L696) | `…` |
| H04520 | [extractTimeHHmm](../../mobile/src/components/host/host-viewing-sheets.tsx#L929) | `item.scheduledDate` |
| H04520 | [formatDateKeyVi](../../mobile/src/components/host/host-viewing-sheets.tsx#L929) | `extractDateKey(item.scheduledDate)` |
| H04520 | [extractDateKey](../../mobile/src/components/host/host-viewing-sheets.tsx#L929) | `item.scheduledDate` |
| H04520 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L945) | `…` |
| H04520 | [handleReject](../../mobile/src/components/host/host-viewing-sheets.tsx#L1003) | — |
| H04521 | [hostViewingApi.decide](../../mobile/src/components/host/host-viewing-sheets.tsx#L905) | `item.bookingId, { status: …, reason: trimmed, expectedScheduledDate: item.scheduledDate, }` |
| H04521 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L910) | `…` |
| H04523 | [formatDateKeyVi](../../mobile/src/components/host/host-viewing-sheets.tsx#L1180) | `dayKey` |
| H04523 | [extractTimeHHmm](../../mobile/src/components/host/host-viewing-sheets.tsx#L1219) | `item.scheduledDate` |
| H04523 | [handleProcessIndividually](../../mobile/src/components/host/host-viewing-sheets.tsx#L1243) | `partial.failed.map(f => f.item)` |
| H04523 | [extractTimeHHmm](../../mobile/src/components/host/host-viewing-sheets.tsx#L1268) | `item.scheduledDate` |
| H04523 | [handleProcessIndividually](../../mobile/src/components/host/host-viewing-sheets.tsx#L1302) | `items` |
| H04523 | [handleBatchSubmit](../../mobile/src/components/host/host-viewing-sheets.tsx#L1334) | — |
| H04524 | [buildBatchApprovalPayload](../../mobile/src/components/host/host-viewing-sheets.tsx#L1087) | `dayKey, items, freeWindow` |
| H04524 | [hostViewingApi.approveBatch](../../mobile/src/components/host/host-viewing-sheets.tsx#L1100) | `payload` |
| H04524 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L1101) | `…` |
| H04525 | [hostViewingApi.approveIndividually](../../mobile/src/components/host/host-viewing-sheets.tsx#L1137) | `targetItems` |
| H04525 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L1147) | `…` |
| H04525 | [triggerHaptic](../../mobile/src/components/host/host-viewing-sheets.tsx#L1151) | `…` |
| H04818 | [useHost](../../mobile/src/components/host/viewings-screen.tsx#L86) | — |
| H04818 | [getTodayVietnamKey](../../mobile/src/components/host/viewings-screen.tsx#L99) | `nowMs` |
| H04818 | [getTodayVietnamKey](../../mobile/src/components/host/viewings-screen.tsx#L105) | — |
| H04818 | [subscribeUiClock](../../mobile/src/components/host/viewings-screen.tsx#L149) | `() => setNowMs(Date.now()), 30_000` |
| H04818 | [stopUiClock](../../mobile/src/components/host/viewings-screen.tsx#L150) | `id` |
| H04818 | [useRealtimeResource](../../mobile/src/components/host/viewings-screen.tsx#L168) | `[…], event=>{if(event.resourceId)void host.store.refreshViewing(Number(event.resourceId));else void host.store.refreshViewingsOnly(true);}, host.allow` |
| H04818 | [buildPropertyColorMap](../../mobile/src/components/host/viewings-screen.tsx#L195) | `managedProperties` |
| H04818 | [indexViewingsByDay](../../mobile/src/components/host/viewings-screen.tsx#L239) | `propertyScopedViewings` |
| H04818 | [extractDateKey](../../mobile/src/components/host/viewings-screen.tsx#L247) | `v.scheduledDate` |
| H04818 | [computeDayStats](../../mobile/src/components/host/viewings-screen.tsx#L253) | `dayViewings` |
| H04818 | [filterAndSortDayViewings](../../mobile/src/components/host/viewings-screen.tsx#L260) | `dayViewings, { search, status: statusFilter, sort: sortOrder, }` |
| H04818 | [groupViewingsByTimeSession](../../mobile/src/components/host/viewings-screen.tsx#L271) | `filteredDayViewings` |
| H04818 | [isViewingEligibleForDecision](../../mobile/src/components/host/viewings-screen.tsx#L279) | `v, nowMs` |
| H04818 | [findNearestDayWithViewings](../../mobile/src/components/host/viewings-screen.tsx#L309) | `propertyScopedViewings, selectedDay` |
| H04818 | [router.push](../../mobile/src/components/host/viewings-screen.tsx#L457) | `{ pathname: …, params: { id: String(item.bookingId) } }` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L482) | `…` |
| H04818 | [formatDayHeadingVi](../../mobile/src/components/host/viewings-screen.tsx#L536) | `selectedDay, todayKey` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L545) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L566) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L597) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L650) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L714) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L726) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L739) | `…` |
| H04818 | [isValidFreeTimeRange](../../mobile/src/components/host/viewings-screen.tsx#L756) | `fromTime, toTime` |
| H04818 | [isValidFreeTimeRange](../../mobile/src/components/host/viewings-screen.tsx#L762) | `fromTime, toTime` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L935) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L1027) | `…` |
| H04818 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L1038) | `…` |
| H04818 | [isValidFreeTimeRange](../../mobile/src/components/host/viewings-screen.tsx#L1114) | `fromTime, toTime` |
| H04838 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L360) | `…` |
| H04840 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L392) | `…` |
| H04840 | [selectEligibleIdsForFreeTime](../../mobile/src/components/host/viewings-screen.tsx#L393) | `filteredDayViewings, { fromTime, toTime, nowMs, maxItems: MAX_BATCH_APPROVAL_ITEMS, }` |
| H04844 | [router.push](../../mobile/src/components/host/viewings-screen.tsx#L826) | `…` |
| H04844 | [router.push](../../mobile/src/components/host/viewings-screen.tsx#L845) | `…` |
| H04844 | [triggerHaptic](../../mobile/src/components/host/viewings-screen.tsx#L890) | `…` |
| H04844 | [handleSelectDay](../../mobile/src/components/host/viewings-screen.tsx#L891) | `nearestOtherDay, false` |
| H04844 | [formatDateKeyVi](../../mobile/src/components/host/viewings-screen.tsx#L897) | `nearestOtherDay` |
| H04848 | [useAuth](../../mobile/src/components/listings/viewing-sheet.tsx#L26) | — |
| H04848 | [useReducedMotionPreference](../../mobile/src/components/listings/viewing-sheet.tsx#L43) | — |
| H04849 | [validateViewingTime](../../mobile/src/components/listings/viewing-sheet.tsx#L56) | `date, time` |
| H04849 | [createViewing](../../mobile/src/components/listings/viewing-sheet.tsx#L60) | `{ propertyId, roomTypeId, contactName: name.trim(), contactPhone: normalizedPhone, scheduledDate, note: note.trim() &#124;&#124; undefined }` |
| H04949 | [buildAppointmentTimeline](../../mobile/src/components/viewings/appointment-status-timeline.tsx#L29) | `item` |
| H04951 | [pad](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L70) | `month` |
| H04951 | [pad](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L70) | `d` |
| H04953 | [buildSelectableDates](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L103) | `nowMs, VIEWING_MAX_DAYS` |
| H04953 | [getViewingDateBounds](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L106) | `nowMs` |
| H04953 | [triggerHaptic](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L150) | `…` |
| H04953 | [handleChoose](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L174) | `opt.dateStr` |
| H04953 | [triggerHaptic](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L195) | `…` |
| H04953 | [formatDateStrVi](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L208) | `selectedDate` |
| H04953 | [formatDateStrVi](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L246) | `bounds.minDate` |
| H04953 | [formatDateStrVi](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L246) | `bounds.maxDate` |
| H04953 | [buildMonthCells](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L272) | `year, month` |
| H04953 | [formatDateStrVi](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L297) | `cell` |
| H04953 | [handleChoose](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L299) | `cell` |
| H04957 | [triggerHaptic](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L130) | `…` |
| H04958 | [isValidDateTimeSlot](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L369) | `selectedDate, slot, nowMs` |
| H04958 | [isValidDateTimeSlot](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L413) | `selectedDate, slot, nowMs` |
| H04958 | [triggerHaptic](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L429) | `…` |
| H04958 | [triggerHaptic](../../mobile/src/components/viewings/booking-date-time-picker.tsx#L457) | `…` |
| H04962 | [resolveImageUrl](../../mobile/src/components/viewings/booking-sheets.tsx#L100) | `imageUrl` |
| H04962 | [formatDateStrVi](../../mobile/src/components/viewings/booking-sheets.tsx#L182) | `date` |
| H04964 | [formatViewingDateTime](../../mobile/src/components/viewings/booking-sheets.tsx#L360) | `appointment.scheduledDate` |
| H04964 | [triggerHaptic](../../mobile/src/components/viewings/booking-sheets.tsx#L375) | `…` |
| H04965 | [formatViewingDateTime](../../mobile/src/components/viewings/booking-sheets.tsx#L558) | `appointment.scheduledDate` |
| H04966 | [isValidDateTimeSlot](../../mobile/src/components/viewings/booking-sheets.tsx#L482) | `nextDate, time` |
| H04967 | [validateViewingForm](../../mobile/src/components/viewings/booking-sheets.tsx#L494) | `{ date, time, contactName: appointment.renterName, contactPhone: appointment.renterPhone, note, }` |
| H04968 | [resolveImageUrl](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L53) | `coverImage` |
| H04968 | [formatViewingDate](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L55) | `item.scheduledDate` |
| H04968 | [formatViewingTime](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L56) | `item.scheduledDate` |
| H04968 | [formatExactPriceVND](../../mobile/src/components/viewings/viewing-appointment-card.tsx#L111) | `roomMeta.price` |
| H05036 | [useAuth](../../mobile/src/hooks/use-viewing-appointments.ts#L37) | — |
| H05036 | [canRequestViewing](../../mobile/src/hooks/use-viewing-appointments.ts#L38) | `user?.role` |
| H05036 | [fetchFirstPage](../../mobile/src/hooks/use-viewing-appointments.ts#L140) | — |
| H05036 | [useRealtimeResource](../../mobile/src/hooks/use-viewing-appointments.ts#L177) | `[…], event=>{ if(event.type===…){refresh();return;} const id=Number(event.resourceId);if(!Number.isSafeInteger(id)&#124;&#124;id<1)return; void viewingApi.detai` |
| H05036 | [refresh](../../mobile/src/hooks/use-viewing-appointments.ts#L178) | — |
| H05036 | [viewingApi.detail](../../mobile/src/hooks/use-viewing-appointments.ts#L180) | `id` |
| H05037 | [viewingApi.list](../../mobile/src/hooks/use-viewing-appointments.ts#L91) | `{ status: options.status, page: 0, q: options.query, sort: options.sort, }, controller.signal` |
| H05361 | [parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L208) | `trimmed` |
| H05361 | [pad2](../../mobile/src/services/host-viewings.ts#L211) | `vn.getUTCMonth() + 1` |
| H05361 | [pad2](../../mobile/src/services/host-viewings.ts#L211) | `vn.getUTCDate()` |
| H05362 | [parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L229) | `trimmed` |
| H05362 | [pad2](../../mobile/src/services/host-viewings.ts#L232) | `vn.getUTCHours()` |
| H05362 | [pad2](../../mobile/src/services/host-viewings.ts#L232) | `vn.getUTCMinutes()` |
| H05363 | [pad2](../../mobile/src/services/host-viewings.ts#L242) | `vn.getUTCMonth() + 1` |
| H05363 | [pad2](../../mobile/src/services/host-viewings.ts#L242) | `vn.getUTCDate()` |
| H05366 | [pad2](../../mobile/src/services/host-viewings.ts#L276) | `date.getUTCMonth() + 1` |
| H05366 | [pad2](../../mobile/src/services/host-viewings.ts#L276) | `date.getUTCDate()` |
| H05367 | [parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L285) | `dateKey` |
| H05367 | [formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L286) | `new Date(base.getTime() + deltaDays * DAY_MS)` |
| H05368 | [pad2](../../mobile/src/services/host-viewings.ts#L297) | `d.getUTCMonth() + 1` |
| H05369 | [isValidDateKey](../../mobile/src/services/host-viewings.ts#L308) | `dateKey` |
| H05371 | [isValidDateKey](../../mobile/src/services/host-viewings.ts#L332) | `dateKey` |
| H05371 | [parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L333) | `dateKey` |
| H05371 | [formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L337) | `dateKey` |
| H05372 | [parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L348) | `iso` |
| H05372 | [pad2](../../mobile/src/services/host-viewings.ts#L351) | `vn.getUTCHours()` |
| H05372 | [pad2](../../mobile/src/services/host-viewings.ts#L351) | `vn.getUTCMinutes()` |
| H05372 | [pad2](../../mobile/src/services/host-viewings.ts#L351) | `vn.getUTCDate()` |
| H05372 | [pad2](../../mobile/src/services/host-viewings.ts#L351) | `vn.getUTCMonth() + 1` |
| H05373 | [parseDateKeyUtc](../../mobile/src/services/host-viewings.ts#L371) | `anchorDateKey` |
| H05373 | [formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L378) | `d` |
| H05374 | [formatUtcDateKey](../../mobile/src/services/host-viewings.ts#L407) | `d` |
| H05376 | [extractDateKey](../../mobile/src/services/host-viewings.ts#L457) | `item.scheduledDate` |
| H05378 | [parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L511) | `item.scheduledDate` |
| H05380 | [foldVi](../../mobile/src/services/host-viewings.ts#L550) | `search` |
| H05380 | [extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L559) | `item.scheduledDate` |
| H05380 | [foldVi](../../mobile/src/services/host-viewings.ts#L564) | `[item.renterName, item.renterPhone, item.roomType, item.propertyName, item.note] .filter(Boolean) .join(…)` |
| H05381 | [extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L607) | `item.scheduledDate` |
| H05382 | [isValidFreeTimeRange](../../mobile/src/services/host-viewings.ts#L656) | `fromTime, toTime` |
| H05382 | [isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L662) | `item, nowMs` |
| H05382 | [extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L663) | `item.scheduledDate` |
| H05383 | [extractDateKey](../../mobile/src/services/host-viewings.ts#L688) | `v.scheduledDate` |
| H05384 | [pad2](../../mobile/src/services/host-viewings.ts#L712) | `Math.floor(total / 60)` |
| H05384 | [pad2](../../mobile/src/services/host-viewings.ts#L712) | `total % 60` |
| H05385 | [pad2](../../mobile/src/services/host-viewings.ts#L724) | `Math.floor(total / 60)` |
| H05385 | [pad2](../../mobile/src/services/host-viewings.ts#L724) | `total % 60` |
| H05386 | [isValidDateKey](../../mobile/src/services/host-viewings.ts#L742) | `dayKey` |
| H05386 | [extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L745) | `i.scheduledDate` |
| H05386 | [isValidFreeTimeRange](../../mobile/src/services/host-viewings.ts#L753) | `freeWindow.fromTime, freeWindow.toTime` |
| H05386 | [addOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L760) | `to` |
| H05386 | [subtractOneMinuteHHmm](../../mobile/src/services/host-viewings.ts#L761) | `from` |
| H05387 | [formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L801) | `item.createdAt` |
| H05387 | [isViewingEligibleForDecision](../../mobile/src/services/host-viewings.ts#L807) | `item, nowMs` |
| H05387 | [extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L820) | `item.scheduledDate` |
| H05387 | [formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L820) | `extractDateKey(item.scheduledDate)` |
| H05387 | [extractDateKey](../../mobile/src/services/host-viewings.ts#L820) | `item.scheduledDate` |
| H05387 | [formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L829) | `item.processedAt` |
| H05387 | [parseHostViewingInstant](../../mobile/src/services/host-viewings.ts#L832) | `item.scheduledDate` |
| H05387 | [extractTimeHHmm](../../mobile/src/services/host-viewings.ts#L836) | `item.scheduledDate` |
| H05387 | [formatDateKeyVi](../../mobile/src/services/host-viewings.ts#L836) | `extractDateKey(item.scheduledDate)` |
| H05387 | [extractDateKey](../../mobile/src/services/host-viewings.ts#L836) | `item.scheduledDate` |
| H05387 | [formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L845) | `item.processedAt` |
| H05387 | [formatVietnamTimestamp](../../mobile/src/services/host-viewings.ts#L853) | `item.processedAt` |
| H05388 | [tokenStore.get](../../mobile/src/services/host-viewings.ts#L876) | — |
| H05388 | [hostRequest](../../mobile/src/services/host-viewings.ts#L883) | `…, token, controller.signal` |
| H05390 | [tokenStore.get](../../mobile/src/services/host-viewings.ts#L914) | — |
| H05390 | [hostRequest](../../mobile/src/services/host-viewings.ts#L921) | `…, token, controller.signal, { status: payload.status, expectedScheduledDate: payload.expectedScheduledDate, ...(payload.status === … && payload.reaso` |
| H05392 | [tokenStore.get](../../mobile/src/services/host-viewings.ts#L951) | — |
| H05392 | [hostRequest](../../mobile/src/services/host-viewings.ts#L958) | `…, token, controller.signal, payload, …` |
| H05804 | [pad](../../mobile/src/services/viewing-appointments.ts#L234) | `month` |
| H05804 | [pad](../../mobile/src/services/viewing-appointments.ts#L234) | `day` |
| H05804 | [pad](../../mobile/src/services/viewing-appointments.ts#L235) | `hours` |
| H05804 | [pad](../../mobile/src/services/viewing-appointments.ts#L235) | `minutes` |
| H05806 | [getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L260) | `nowMs` |
| H05806 | [pad](../../mobile/src/services/viewing-appointments.ts#L278) | `month` |
| H05806 | [pad](../../mobile/src/services/viewing-appointments.ts#L278) | `day` |
| H05808 | [buildSelectableDates](../../mobile/src/services/viewing-appointments.ts#L297) | `nowMs, VIEWING_MAX_DAYS` |
| H05809 | [getViewingDateBounds](../../mobile/src/services/viewing-appointments.ts#L323) | `nowMs` |
| H05812 | [isValidDateTimeSlot](../../mobile/src/services/viewing-appointments.ts#L393) | `input.date, input.time, nowMs` |
| H05812 | [isValidVietnamPhone](../../mobile/src/services/viewing-appointments.ts#L405) | `input.contactPhone` |
| H05812 | [normalizeVietnamPhone](../../mobile/src/services/viewing-appointments.ts#L423) | `input.contactPhone` |
| H05813 | [parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L442) | `item.scheduledDate` |
| H05814 | [parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L462) | `item.scheduledDate` |
| H05815 | [isUpcomingAppointment](../../mobile/src/services/viewing-appointments.ts#L482) | `item, nowMs` |
| H05817 | [parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L507) | `iso` |
| H05817 | [getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L509) | `ts` |
| H05818 | [parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L519) | `iso` |
| H05818 | [getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L521) | `ts` |
| H05818 | [pad](../../mobile/src/services/viewing-appointments.ts#L529) | `parts.day` |
| H05818 | [pad](../../mobile/src/services/viewing-appointments.ts#L529) | `parts.month` |
| H05820 | [parseVietnamInstant](../../mobile/src/services/viewing-appointments.ts#L540) | `iso` |
| H05820 | [getVietnamDateParts](../../mobile/src/services/viewing-appointments.ts#L542) | `ts` |
| H05820 | [pad](../../mobile/src/services/viewing-appointments.ts#L550) | `parts.day` |
| H05820 | [pad](../../mobile/src/services/viewing-appointments.ts#L550) | `parts.month` |
| H05822 | [formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L576) | `item.createdAt` |
| H05822 | [formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L592) | `item.scheduledDate` |
| H05822 | [formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L601) | `item.processedAt` |
| H05822 | [formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L607) | `item.scheduledDate` |
| H05822 | [isUpcomingAppointment](../../mobile/src/services/viewing-appointments.ts#L609) | `item` |
| H05822 | [formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L616) | `item.processedAt` |
| H05822 | [formatViewingDateTime](../../mobile/src/services/viewing-appointments.ts#L624) | `item.processedAt` |
| H05823 | [tokenStore.get](../../mobile/src/services/viewing-appointments.ts#L646) | — |
| H05823 | [requestJson](../../mobile/src/services/viewing-appointments.ts#L650) | `…, { ...init, headers: { Accept: …, ...(init.body ? { …: … } : {}), Authorization: …, ...(init.headers as Record<string, string> &#124; undefined), }, }` |
| H05823 | [getApiBase](../../mobile/src/services/viewing-appointments.ts#L650) | — |
| H05824 | [authorizedJson](../../mobile/src/services/viewing-appointments.ts#L692) | `…, { method: …, signal }, …` |
| H05825 | [authorizedJson](../../mobile/src/services/viewing-appointments.ts#L726) | `…, { method: …, signal }, …` |
| H05826 | [authorizedJson](../../mobile/src/services/viewing-appointments.ts#L743) | `…, { method: …, signal }, …` |
| H05827 | [authorizedJson](../../mobile/src/services/viewing-appointments.ts#L766) | `…, { method: …, body: JSON.stringify(payload), signal }, …` |
| H05828 | [authorizedJson](../../mobile/src/services/viewing-appointments.ts#L790) | `…, { method: …, body: JSON.stringify(payload), signal }, …` |
| H05829 | [authorizedJson](../../mobile/src/services/viewing-appointments.ts#L814) | `…, { method: …, body: JSON.stringify({ reason: reason?.trim() &#124;&#124; … }), signal, }, …` |
| H05992 | [loadTs](../../mobile/tests/viewing-appointments.test.ts#L71) | `…, { …: { getApiBase: () => …, requestJson: options.requestJson ?? (async () => { throw new Error(…); }), }, …: { tokenStore: { get: async () => (opt` |
| H06272 | [service.detail](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L46) | `id` |
| H06273 | [viewingService.applyAvailability](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L61) | `request` |
| H06274 | [viewingService.approveBatch](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L77) | `request` |
| H06275 | [service.availableRooms](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L92) | `id` |
| H06276 | [viewingService.decide](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L107) | `id, request` |
| H06277 | [service.getViewings](../../src/main/java/org/hlrcs/controller/HostViewingController.java#L122) | — |
| H06493 | [service.respondOffer](../../src/main/java/org/hlrcs/controller/ViewingController.java#L47) | `id, request` |
| H06494 | [updates.subscribe](../../src/main/java/org/hlrcs/controller/ViewingController.java#L62) | `auth.getCurrentUser().getUserId()` |
| H06494 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/controller/ViewingController.java#L62) | — |
| H06495 | [service.create](../../src/main/java/org/hlrcs/controller/ViewingController.java#L78) | `request` |
| H06496 | [service.list](../../src/main/java/org/hlrcs/controller/ViewingController.java#L96) | `status, page, q, sort` |
| H06497 | [service.pending](../../src/main/java/org/hlrcs/controller/ViewingController.java#L111) | `propertyId, roomTypeId` |
| H06498 | [service.update](../../src/main/java/org/hlrcs/controller/ViewingController.java#L126) | `id, request` |
| H06499 | [service.cancel](../../src/main/java/org/hlrcs/controller/ViewingController.java#L141) | `id, request` |
| H06500 | [service.detail](../../src/main/java/org/hlrcs/controller/ViewingController.java#L156) | `id` |
| H06501 | [service.inbox](../../src/main/java/org/hlrcs/controller/ViewingController.java#L170) | `unread, page` |
| H06502 | [service.markRead](../../src/main/java/org/hlrcs/controller/ViewingController.java#L183) | `id` |
| H08133 | [bookings.findByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/service/HostViewingService.java#L37) | `id, authService.getCurrentUser().getUserId()` |
| H08133 | [authService.getCurrentUser](../../src/main/java/org/hlrcs/service/HostViewingService.java#L37) | — |
| H08134 | [bookings.findByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/service/HostViewingService.java#L54) | `id, authService.getCurrentUser().getUserId()` |
| H08134 | [authService.getCurrentUser](../../src/main/java/org/hlrcs/service/HostViewingService.java#L54) | — |
| H08134 | [rooms.countPublicVacancies](../../src/main/java/org/hlrcs/service/HostViewingService.java#L56) | `java.util.List.of(booking.getRoomType().getRoomTypeId())` |
| H08135 | [authService.getCurrentUser](../../src/main/java/org/hlrcs/service/HostViewingService.java#L69) | — |
| H08135 | [properties.findByOwner_UserIdOrderByPropertyIdAsc](../../src/main/java/org/hlrcs/service/HostViewingService.java#L70) | `ownerId` |
| H08135 | [bookings.findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/service/HostViewingService.java#L72) | `ownerId` |
| H08135 | [registrations.countByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/service/HostViewingService.java#L75) | `ownerId, RegistrationStatus.PENDING` |
| H09181 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ViewingService.java#L82) | `currentId()` |
| H09181 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L82) | — |
| H09181 | [publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L83) | `request.propertyId(), request.roomTypeId()` |
| H09181 | [contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L90) | `request.contactPhone()` |
| H09181 | [request.contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L90) | — |
| H09181 | [optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L92) | `request.note()` |
| H09181 | [validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L104) | `date, now` |
| H09181 | [pendingFor](../../src/main/java/org/hlrcs/service/ViewingService.java#L105) | `renter.getUserId(), type.getRoomTypeId()` |
| H09181 | [bookings.save](../../src/main/java/org/hlrcs/service/ViewingService.java#L109) | `…` |
| H09181 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L111) | `booking, owner, Event.REQUESTED, …` |
| H09181 | [smsReminders.enqueue](../../src/main/java/org/hlrcs/service/ViewingService.java#L112) | `booking` |
| H09182 | [pendingFor](../../src/main/java/org/hlrcs/service/ViewingService.java#L125) | `currentId(), roomTypeId` |
| H09182 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L125) | — |
| H09183 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L142) | — |
| H09183 | [bookings.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L143) | `id, renterId` |
| H09183 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L143) | — |
| H09183 | [bookings.findForDecision](../../src/main/java/org/hlrcs/service/ViewingService.java#L144) | `id` |
| H09183 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ViewingService.java#L151) | `renterId` |
| H09183 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L154) | — |
| H09183 | [publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L155) | `request.propertyId(), request.roomTypeId()` |
| H09183 | [validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L158) | `date, LocalDateTime.now(VIEWING_ZONE)` |
| H09183 | [requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L164) | `booking, LocalDateTime.now(VIEWING_ZONE)` |
| H09183 | [contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L167) | `request.contactPhone()` |
| H09183 | [request.contactPhone](../../src/main/java/org/hlrcs/service/ViewingService.java#L167) | — |
| H09183 | [optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L168) | `request.note()` |
| H09183 | [clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L169) | `booking` |
| H09183 | [publishChange](../../src/main/java/org/hlrcs/service/ViewingService.java#L170) | `booking` |
| H09184 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L186) | — |
| H09184 | [page](../../src/main/java/org/hlrcs/service/ViewingService.java#L187) | `page, …` |
| H09184 | [bookings.searchMine](../../src/main/java/org/hlrcs/service/ViewingService.java#L196) | `userId, status, q, PageRequest.of(pageable.getPageNumber(), 20, ordering)` |
| H09184 | [accommodations.publicCoverImages](../../src/main/java/org/hlrcs/service/ViewingService.java#L198) | `items.stream().map(Viewing::roomTypeId).distinct().toList()` |
| H09184 | [bookings.countMine](../../src/main/java/org/hlrcs/service/ViewingService.java#L205) | `userId` |
| H09184 | [bookings.countByRenter_UserIdAndStatusAndScheduledDateAfter](../../src/main/java/org/hlrcs/service/ViewingService.java#L206) | `userId, BookingStatus.APPROVED, LocalDateTime.now(VIEWING_ZONE)` |
| H09185 | [bookings.findByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L222) | `id, currentId()` |
| H09185 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L222) | — |
| H09186 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ViewingService.java#L238) | — |
| H09186 | [bookings.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L239) | `id, renter.getUserId()` |
| H09186 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L239) | — |
| H09186 | [bookings.findForDecision](../../src/main/java/org/hlrcs/service/ViewingService.java#L240) | `id` |
| H09186 | [requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L247) | `booking, now` |
| H09186 | [optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L251) | `request.reason()` |
| H09186 | [clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L252) | `booking` |
| H09186 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L253) | `booking, booking.getRoomType().getProperty().getOwner(), Event.CANCELLED, …` |
| H09187 | [decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L267) | `id, request, auth.getCurrentUser()` |
| H09187 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ViewingService.java#L267) | — |
| H09188 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ViewingService.java#L293) | — |
| H09188 | [decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L295) | `item.bookingId(), new Decision(BookingStatus.APPROVED, null, item.expectedScheduledDate()), host` |
| H09189 | [validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L319) | `request.to(), now` |
| H09189 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ViewingService.java#L324) | — |
| H09189 | [bookings.existsByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L328) | `item.bookingId(), host.getUserId()` |
| H09189 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L328) | — |
| H09189 | [bookings.findForDecision](../../src/main/java/org/hlrcs/service/ViewingService.java#L329) | `item.bookingId()` |
| H09189 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L330) | — |
| H09189 | [requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L334) | `booking, now` |
| H09189 | [publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L338) | `booking.getRoomType().getProperty().getPropertyId(), booking.getRoomType().getRoomTypeId()` |
| H09189 | [requireVacancy](../../src/main/java/org/hlrcs/service/ViewingService.java#L339) | `booking` |
| H09189 | [decide](../../src/main/java/org/hlrcs/service/ViewingService.java#L342) | `item.bookingId(), new Decision(BookingStatus.APPROVED, null, item.expectedScheduledDate()), host` |
| H09189 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L349) | `booking, booking.getRenter(), Event.TIME_OFFERED, …` |
| H09190 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L371) | — |
| H09190 | [bookings.existsByBookingIdAndRenter_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L372) | `id, renterId` |
| H09190 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L372) | — |
| H09190 | [bookings.findForDecision](../../src/main/java/org/hlrcs/service/ViewingService.java#L373) | `id` |
| H09190 | [requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L380) | `booking, now` |
| H09190 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L383) | `booking, host, Event.OFFER_DECLINED, …` |
| H09190 | [clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L384) | `booking` |
| H09190 | [validateDate](../../src/main/java/org/hlrcs/service/ViewingService.java#L390) | `booking.getOfferFrom(), now` |
| H09190 | [publicType](../../src/main/java/org/hlrcs/service/ViewingService.java#L391) | `booking.getRoomType().getProperty().getPropertyId(), booking.getRoomType().getRoomTypeId()` |
| H09190 | [requireVacancy](../../src/main/java/org/hlrcs/service/ViewingService.java#L392) | `booking` |
| H09190 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ViewingService.java#L393) | `renterId` |
| H09190 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L400) | `booking, booking.getRenter(), Event.APPROVED, …` |
| H09190 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L401) | `booking, host, Event.OFFER_ACCEPTED, …` |
| H09191 | [rooms.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc](../../src/main/java/org/hlrcs/service/ViewingService.java#L414) | `type, type.getProperty(), …` |
| H09193 | [bookings.existsByBookingIdAndRoomType_Property_Owner_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L438) | `id, host.getUserId()` |
| H09193 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L438) | — |
| H09193 | [bookings.findForDecision](../../src/main/java/org/hlrcs/service/ViewingService.java#L439) | `id` |
| H09193 | [missing](../../src/main/java/org/hlrcs/service/ViewingService.java#L440) | — |
| H09193 | [optionalText](../../src/main/java/org/hlrcs/service/ViewingService.java#L446) | `request.reason()` |
| H09193 | [requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L459) | `booking, LocalDateTime.now(VIEWING_ZONE)` |
| H09193 | [rooms.findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc](../../src/main/java/org/hlrcs/service/ViewingService.java#L463) | `type, type.getProperty(), …` |
| H09193 | [requireReviewWindow](../../src/main/java/org/hlrcs/service/ViewingService.java#L468) | `booking, now` |
| H09193 | [clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L473) | `booking` |
| H09193 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L475) | `booking, booking.getRenter(), Event.APPROVED, …` |
| H09193 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L477) | `booking, booking.getRenter(), Event.REJECTED, …` |
| H09194 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L492) | — |
| H09194 | [page](../../src/main/java/org/hlrcs/service/ViewingService.java#L493) | `page, …` |
| H09194 | [notifications.findByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/service/ViewingService.java#L494) | `id, pageable` |
| H09194 | [notifications.findByRecipient_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L495) | `id, pageable` |
| H09194 | [notifications.countByRecipient_UserIdAndReadFalse](../../src/main/java/org/hlrcs/service/ViewingService.java#L497) | `id` |
| H09195 | [notifications.findByNotificationIdAndRecipient_UserId](../../src/main/java/org/hlrcs/service/ViewingService.java#L510) | `id, currentId()` |
| H09195 | [currentId](../../src/main/java/org/hlrcs/service/ViewingService.java#L510) | — |
| H09195 | [realtime.record](../../src/main/java/org/hlrcs/service/ViewingService.java#L513) | `…, … + notification.getNotificationId(), List.of(… + notification.getRecipient().getUserId())` |
| H09195 | [events.publishEvent](../../src/main/java/org/hlrcs/service/ViewingService.java#L514) | `new ViewingUpdates.Changed(notification.getRecipient().getUserId())` |
| H09196 | [notifications.save](../../src/main/java/org/hlrcs/service/ViewingService.java#L525) | `…` |
| H09196 | [realtime.record](../../src/main/java/org/hlrcs/service/ViewingService.java#L529) | `…, … + notification.getNotificationId(), List.of(… + recipient.getUserId())` |
| H09196 | [publishChange](../../src/main/java/org/hlrcs/service/ViewingService.java#L530) | `booking` |
| H09197 | [realtime.record](../../src/main/java/org/hlrcs/service/ViewingService.java#L539) | `…, booking.getBookingId(), …` |
| H09197 | [events.publishEvent](../../src/main/java/org/hlrcs/service/ViewingService.java#L540) | `new ViewingUpdates.Changed(booking.getRenter().getUserId())` |
| H09197 | [events.publishEvent](../../src/main/java/org/hlrcs/service/ViewingService.java#L541) | `new ViewingUpdates.Changed(booking.getRoomType().getProperty().getOwner().getUserId())` |
| H09198 | [bookings.findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc](../../src/main/java/org/hlrcs/service/ViewingService.java#L552) | `renterId, roomTypeId, BookingStatus.PENDING` |
| H09200 | [bookings.findReviewDueIds](../../src/main/java/org/hlrcs/service/ViewingService.java#L583) | `BookingStatus.PENDING, cutoff, PageRequest.of(0, 50)` |
| H09200 | [bookings.findOfferDueIds](../../src/main/java/org/hlrcs/service/ViewingService.java#L584) | `BookingStatus.PENDING, now, PageRequest.of(0, 50)` |
| H09200 | [bookings.findForDecision](../../src/main/java/org/hlrcs/service/ViewingService.java#L586) | `id` |
| H09200 | [clearOffer](../../src/main/java/org/hlrcs/service/ViewingService.java#L593) | `booking` |
| H09200 | [notify](../../src/main/java/org/hlrcs/service/ViewingService.java#L594) | `booking, booking.getRenter(), Event.EXPIRED, …` |
| H09204 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ViewingService.java#L646) | — |
| H09209 | [repository.save](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L60) | `reminder` |
| H09210 | [repository.findTop20ByStateOrderByBookingId](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L71) | `State.QUEUED` |
| H09210 | [claim](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L74) | `id` |
| H09210 | [sms.send](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L78) | `delivery.phone(), delivery.content()` |
| H09210 | [finish](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L79) | `id, State.SENT, providerId, …` |
| H09210 | [finish](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L81) | `id, State.FAILED, null, …` |
| H09211 | [repository.findLocked](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L96) | `id` |
| H09211 | [configured](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L101) | — |
| H09213 | [repository.findLocked](../../src/main/java/org/hlrcs/service/ViewingSmsReminders.java#L134) | `id` |
| H09215 | [remove](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L42) | `userId, emitter` |
| H09215 | [remove](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L44) | `userId, emitter` |
| H09215 | [send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L50) | `userId, emitter` |
| H09216 | [send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L62) | `event.userId(), emitter` |
| H09217 | [emitter.send](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L73) | `SseEmitter.event().data(…)` |
| H09217 | [remove](../../src/main/java/org/hlrcs/service/ViewingUpdates.java#L75) | `userId, emitter` |
| H10123 | [reminders.deleteAll](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L70) | — |
| H10123 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L71) | `UserRole.ROOM_HOST` |
| H10123 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L72) | `UserRole.USER` |
| H10123 | [registrations.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L73) | `…` |
| H10123 | [properties.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L75) | `Property.builder().owner(host).registration(registration).name(…).status(…).build()` |
| H10123 | [types.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L77) | `…` |
| H10123 | [rooms.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L79) | `…` |
| H10124 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L88) | `updates, host` |
| H10124 | [request](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L88) | — |
| H10124 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L89) | `updates, renter` |
| H10124 | [request](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L89) | — |
| H10124 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L90) | `updates, account(UserRole.ROOM_HOST)` |
| H10124 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L90) | `UserRole.ROOM_HOST` |
| H10124 | [request](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L90) | — |
| H10124 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L92) | `create(renter, payload(appointment)).andExpect(status().isOk())` |
| H10124 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L92) | `renter, payload(appointment)` |
| H10124 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L92) | `appointment` |
| H10124 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L93) | `renter, id, payload(appointment.plusMinutes(5))` |
| H10124 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L93) | `appointment.plusMinutes(5)` |
| H10124 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L94) | `host, id, …, …` |
| H10125 | [rooms.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L103) | `…` |
| H10125 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L105) | `create(renter, payload(appointment.plusHours(3))).andExpect(status().isOk())` |
| H10125 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L105) | `renter, payload(appointment.plusHours(3))` |
| H10125 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L105) | `appointment.plusHours(3)` |
| H10125 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L106) | `host, first, …, …` |
| H10125 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L107) | `create(renter, payload(appointment.plusHours(2))).andExpect(status().isOk())` |
| H10125 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L107) | `renter, payload(appointment.plusHours(2))` |
| H10125 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L107) | `appointment.plusHours(2)` |
| H10125 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L108) | `host, second, …, …` |
| H10125 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L109) | `create(renter, payload(appointment.plusHours(1))).andExpect(status().isOk())` |
| H10125 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L109) | `renter, payload(appointment.plusHours(1))` |
| H10125 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L109) | `appointment.plusHours(1)` |
| H10125 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L110) | `account(UserRole.USER), payload(appointment.plusHours(4))` |
| H10125 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L110) | `UserRole.USER` |
| H10125 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L110) | `appointment.plusHours(4)` |
| H10125 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L111) | `VIEWINGS + …, renter` |
| H10125 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L119) | `VIEWINGS + …, renter` |
| H10125 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L120) | `VIEWINGS + …, renter` |
| H10125 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L122) | `VIEWINGS + …, renter` |
| H10125 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L124) | `VIEWINGS + …, renter` |
| H10126 | [rooms.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L130) | `…` |
| H10126 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L132) | `…` |
| H10126 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L132) | `renter, payload(appointment)` |
| H10126 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L132) | `appointment` |
| H10126 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L136) | `create(renter, payload(appointment)).andExpect(status().isOk())` |
| H10126 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L136) | `renter, payload(appointment)` |
| H10126 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L136) | `appointment` |
| H10126 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L137) | `renter, payload(appointment, …)` |
| H10126 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L137) | `appointment, …` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L139) | `VIEWINGS + …, renter` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L140) | `VIEWINGS + … + id, account(UserRole.USER)` |
| H10126 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L140) | `UserRole.USER` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L141) | `…, host` |
| H10126 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L143) | `getAs(INBOX + …, host).andExpect(jsonPath(…).value(1))` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L143) | `INBOX + …, host` |
| H10126 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L148) | `renter` |
| H10126 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L150) | `host` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L153) | `INBOX + …, host` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L155) | `INBOX, host` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L157) | `account(UserRole.ROOM_HOST), id, …, …` |
| H10126 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L157) | `UserRole.ROOM_HOST` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L158) | `renter, id, …, …` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L159) | `account(UserRole.ADMIN), id, …, …` |
| H10126 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L159) | `UserRole.ADMIN` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L160) | `host, id, …, …` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L161) | `host, id, …, …` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L162) | `host, id, …, …` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L163) | `host, id, …, …` |
| H10126 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L164) | `renter, payload(appointment)` |
| H10126 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L164) | `appointment` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L167) | `VIEWINGS + … + id, renter` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L170) | `INBOX, renter` |
| H10126 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L173) | `create(renter, payload(appointment.plusHours(1)))` |
| H10126 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L173) | `renter, payload(appointment.plusHours(1))` |
| H10126 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L173) | `appointment.plusHours(1)` |
| H10126 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L174) | `host, nextId, …, …` |
| H10126 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L177) | `INBOX, renter` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L183) | `null, payload(appointment)` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L183) | `appointment` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L184) | `account(UserRole.STAFF), payload(appointment)` |
| H10127 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L184) | `UserRole.STAFF` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L184) | `appointment` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L185) | `host, payload(appointment)` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L185) | `appointment` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L186) | `renter, payload(appointment.minusDays(2))` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L186) | `appointment.minusDays(2)` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L187) | `appointment` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L189) | `renter, invalid` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L192) | `renter, invalid` |
| H10127 | [properties.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L195) | `property` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L196) | `renter, payload(appointment)` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L196) | `appointment` |
| H10127 | [properties.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L198) | `property` |
| H10127 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L199) | `account(UserRole.ROOM_HOST), payload(appointment)` |
| H10127 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L199) | `UserRole.ROOM_HOST` |
| H10127 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L199) | `appointment` |
| H10127 | [bookings.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L201) | `…` |
| H10127 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L203) | `host, expiredId, …, …` |
| H10127 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L204) | `host, expiredId, …, …` |
| H10128 | [rooms.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L210) | `…` |
| H10128 | [race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `()->create(renter, payload(appointment)), ()->create(renter, payload(appointment))` |
| H10128 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `renter, payload(appointment)` |
| H10128 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `appointment` |
| H10128 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `renter, payload(appointment)` |
| H10128 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L212) | `appointment` |
| H10128 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L213) | `sent[0].andExpect(status().isOk())` |
| H10128 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L214) | `sent[1].andExpect(status().isOk())` |
| H10128 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L215) | `INBOX, host` |
| H10128 | [race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L217) | `()->decide(host, id, …, …), ()->decide(host, id, …, …)` |
| H10128 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L217) | `host, id, …, …` |
| H10128 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L217) | `host, id, …, …` |
| H10128 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L221) | `INBOX, renter` |
| H10129 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L228) | `renter, payload(lastDay.plusMinutes(1))` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L228) | `lastDay.plusMinutes(1)` |
| H10129 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L229) | `create(renter, payload(lastDay)).andExpect(status().isOk())` |
| H10129 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L229) | `renter, payload(lastDay)` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L229) | `lastDay` |
| H10129 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L230) | `renter, payload(appointment)` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L230) | `appointment` |
| H10129 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L233) | `pending, renter` |
| H10129 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L234) | `account(UserRole.USER), id, payload(appointment)` |
| H10129 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L234) | `UserRole.USER` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L234) | `appointment` |
| H10129 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L235) | `renter, id, payload(lastDay.plusMinutes(1))` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L235) | `lastDay.plusMinutes(1)` |
| H10129 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L236) | `renter, id, payload(appointment, …)` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L236) | `appointment, …` |
| H10129 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L238) | `INBOX, host` |
| H10129 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L241) | `availability, account(UserRole.ROOM_HOST)` |
| H10129 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L241) | `UserRole.ROOM_HOST` |
| H10129 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L242) | `availability, host` |
| H10129 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L243) | `host, id, …, …` |
| H10129 | [rooms.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L244) | `…` |
| H10129 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L246) | `availability, host` |
| H10129 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L247) | `host` |
| H10129 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L251) | `host, id, …, …` |
| H10129 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L252) | `renter, id, payload(appointment)` |
| H10129 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L252) | `appointment` |
| H10130 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L263) | `user` |
| H10131 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L270) | `create(renter, payload(appointment)).andExpect(status().isOk())` |
| H10131 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L270) | `renter, payload(appointment)` |
| H10131 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L270) | `appointment` |
| H10131 | [cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L271) | `host, id` |
| H10131 | [cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L272) | `account(UserRole.USER), id` |
| H10131 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L272) | `UserRole.USER` |
| H10131 | [cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L274) | `renter, id` |
| H10131 | [cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L277) | `renter, id` |
| H10131 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L278) | `host, id, …, …` |
| H10131 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L279) | `…, host` |
| H10131 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L280) | `INBOX, host` |
| H10131 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L284) | `INBOX, renter` |
| H10132 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L290) | `create(renter, payload(appointment)).andExpect(status().isOk())` |
| H10132 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L290) | `renter, payload(appointment)` |
| H10132 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L290) | `appointment` |
| H10132 | [race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L291) | `()->cancel(renter, id), ()->decide(host, id, …, …)` |
| H10132 | [cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L291) | `renter, id` |
| H10132 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L291) | `host, id, …, …` |
| H10132 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L295) | `getAs(INBOX, host)` |
| H10132 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L295) | `INBOX, host` |
| H10132 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L296) | `getAs(INBOX, renter)` |
| H10132 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L296) | `INBOX, renter` |
| H10132 | [cancel](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L298) | `renter, id` |
| H10133 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L308) | `user` |
| H10134 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L316) | `renter, payload(now.plusMinutes(29))` |
| H10134 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L316) | `now.plusMinutes(29)` |
| H10134 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L317) | `create(renter, payload(now.plusMinutes(31))).andExpect(status().isOk())` |
| H10134 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L317) | `renter, payload(now.plusMinutes(31))` |
| H10134 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L317) | `now.plusMinutes(31)` |
| H10134 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L318) | `renter, id, payload(now.plusMinutes(29))` |
| H10134 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L318) | `now.plusMinutes(29)` |
| H10134 | [bookings.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L322) | `expired` |
| H10134 | [bookings.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L323) | `…` |
| H10134 | [bookings.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L325) | `…` |
| H10134 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L328) | `host, id, …, …` |
| H10134 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L329) | `renter, id, payload(appointment)` |
| H10134 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L329) | `appointment` |
| H10134 | [viewingService.expirePending](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L330) | — |
| H10134 | [viewingService.expirePending](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L331) | — |
| H10134 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L333) | `VIEWINGS + … + id, renter` |
| H10134 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L335) | `INBOX, renter` |
| H10135 | [rooms.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L344) | `…` |
| H10135 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L347) | `create(renter, payload(firstSlot)).andExpect(status().isOk())` |
| H10135 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L347) | `renter, payload(firstSlot)` |
| H10135 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L347) | `firstSlot` |
| H10135 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L348) | `UserRole.USER` |
| H10135 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L350) | `create(otherRenter, payload(later)).andExpect(status().isOk())` |
| H10135 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L350) | `otherRenter, payload(later)` |
| H10135 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L350) | `later` |
| H10135 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L360) | `account(UserRole.ROOM_HOST)` |
| H10135 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L360) | `UserRole.ROOM_HOST` |
| H10135 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L363) | `host` |
| H10135 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L366) | `host` |
| H10135 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L369) | `INBOX, renter` |
| H10135 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L372) | `host` |
| H10135 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L375) | `INBOX, renter` |
| H10135 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L376) | `INBOX, otherRenter` |
| H10136 | [vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L382) | — |
| H10136 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L384) | `create(renter, payload(day)).andExpect(status().isOk())` |
| H10136 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L384) | `renter, payload(day)` |
| H10136 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L384) | `day` |
| H10136 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L385) | `UserRole.USER` |
| H10136 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L386) | `create(guest, payload(day.plusHours(4))).andExpect(status().isOk())` |
| H10136 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L386) | `guest, payload(day.plusHours(4))` |
| H10136 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L386) | `day.plusHours(4)` |
| H10136 | [availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L387) | `day, day.plusHours(1), java.util.List.of(snapshot(inside)), java.util.List.of(snapshot(outside))` |
| H10136 | [snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L387) | `inside` |
| H10136 | [snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L387) | `outside` |
| H10136 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L388) | `…, host, batch` |
| H10136 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L391) | `INBOX, guest` |
| H10136 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L393) | `endpoint, renter, Map.of(…, 1, …, true)` |
| H10136 | [race](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L394) | `()->asPost(endpoint, guest, Map.of(…, 1, …, true)), ()->asPost(endpoint, guest, Map.of(…, 1, …, true))` |
| H10136 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L394) | `endpoint, guest, Map.of(…, 1, …, true)` |
| H10136 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L395) | `endpoint, guest, Map.of(…, 1, …, true)` |
| H10136 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L398) | `INBOX, guest` |
| H10137 | [vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L405) | — |
| H10137 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L406) | `create(renter, payload(slot)).andExpect(status().isOk())` |
| H10137 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L406) | `renter, payload(slot)` |
| H10137 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L406) | `slot` |
| H10137 | [offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L407) | `id, slot.minusHours(3), slot.minusHours(2)` |
| H10137 | [offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L408) | `id, slot.minusHours(2), slot.minusHours(1)` |
| H10137 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L409) | `VIEWINGS + … + id + …, renter, Map.of(…, 1, …, true)` |
| H10137 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L410) | `INBOX, renter` |
| H10137 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L411) | `VIEWINGS + … + id + …, renter, Map.of(…, 2, …, false)` |
| H10137 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L413) | `VIEWINGS + … + id + …, renter, Map.of(…, 2, …, true)` |
| H10137 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L414) | `renter, payload(slot.plusDays(1))` |
| H10137 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L414) | `slot.plusDays(1)` |
| H10137 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L415) | `INBOX, host` |
| H10138 | [vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L421) | — |
| H10138 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L422) | `create(renter, payload(slot)).andExpect(status().isOk())` |
| H10138 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L422) | `renter, payload(slot)` |
| H10138 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L422) | `slot` |
| H10138 | [availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L423) | `slot.minusHours(3), slot.minusHours(2), java.util.List.of(), java.util.List.of(snapshot(id))` |
| H10138 | [snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L423) | `id` |
| H10138 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L424) | `…, account(UserRole.ROOM_HOST), batch` |
| H10138 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L424) | `UserRole.ROOM_HOST` |
| H10138 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L426) | `…, host, unconfirmed` |
| H10138 | [offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L427) | `id, slot.minusHours(3), slot.minusHours(2)` |
| H10138 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L428) | `…, host, batch` |
| H10138 | [rooms.saveAndFlush](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L429) | `room` |
| H10138 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L430) | `VIEWINGS + … + id + …, renter, Map.of(…, 1, …, true)` |
| H10138 | [getAs](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L433) | `INBOX, renter` |
| H10139 | [vacancy](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L439) | — |
| H10139 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L440) | `create(renter, payload(slot)).andExpect(status().isOk())` |
| H10139 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L440) | `renter, payload(slot)` |
| H10139 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L440) | `slot` |
| H10139 | [offer](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L441) | `id, slot.plusHours(2), slot.plusHours(3)` |
| H10139 | [bookings.saveAndFlush](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L442) | `b` |
| H10139 | [viewingService.expirePending](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L443) | — |
| H10139 | [update](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L444) | `renter, id, payload(slot.plusDays(1))` |
| H10139 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L444) | `slot.plusDays(1)` |
| H10139 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L445) | `VIEWINGS + … + id + …, renter, Map.of(…, 1, …, true)` |
| H10139 | [bookings.saveAndFlush](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L447) | `b` |
| H10139 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L448) | `VIEWINGS + … + id + …, renter, Map.of(…, 1, …, true)` |
| H10139 | [viewingService.expirePending](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L449) | — |
| H10140 | [users.saveAndFlush](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L455) | `host` |
| H10140 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L456) | `create(renter, payload(appointment)).andExpect(status().isOk())` |
| H10140 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L456) | `renter, payload(appointment)` |
| H10140 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L456) | `appointment` |
| H10140 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L457) | `renter, payload(appointment)` |
| H10140 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L457) | `appointment` |
| H10140 | [sms.send](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L459) | `org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyString()` |
| H10140 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L466) | `create(account(UserRole.USER), payload(appointment)).andExpect(status().isOk())` |
| H10140 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L466) | `account(UserRole.USER), payload(appointment)` |
| H10140 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L466) | `UserRole.USER` |
| H10140 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L466) | `appointment` |
| H10140 | [sms.send](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L467) | `org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyString()` |
| H10141 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L477) | `create(renter, payload(appointment)).andExpect(status().isOk())` |
| H10141 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L477) | `renter, payload(appointment)` |
| H10141 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L477) | `appointment` |
| H10141 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L481) | `create(account(UserRole.USER), payload(appointment)).andExpect(status().isOk())` |
| H10141 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L481) | `account(UserRole.USER), payload(appointment)` |
| H10141 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L481) | `UserRole.USER` |
| H10141 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L481) | `appointment` |
| H10141 | [data](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L484) | `create(account(UserRole.USER), payload(appointment)).andExpect(status().isOk())` |
| H10141 | [create](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L484) | `account(UserRole.USER), payload(appointment)` |
| H10141 | [account](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L484) | `UserRole.USER` |
| H10141 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L484) | `appointment` |
| H10141 | [decide](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L485) | `host, done, …, …` |
| H10142 | [rooms.saveAndFlush](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L496) | `…` |
| H10145 | [asPost](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | `…, host, availability(from, to, java.util.List.of(), java.util.List.of(snapshot(id)))` |
| H10145 | [availability](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | `from, to, java.util.List.of(), java.util.List.of(snapshot(id))` |
| H10145 | [snapshot](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L517) | `id` |
| H10146 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L524) | `user` |
| H10148 | [payload](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L551) | `date, …` |
| H10150 | [users.save](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L574) | `…` |
| H10151 | [jwt.generateTokenFromUser](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L585) | `user` |
| H10152 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L595) | `user` |
| H10153 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L606) | `user` |
| H10154 | [token](../../src/test/java/org/hlrcs/ViewingFlowTests.java#L617) | `user` |
