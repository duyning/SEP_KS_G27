# M12 · Dịch vụ và xét duyệt

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/src/components/ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01017 ServiceAreaSelect](../../frontend/src/components/ServiceAreaSelect.jsx#L20) | — | `{ value, customValue, otherEnabled, onChange, error, customError }` | `JSXElement` | [H03399 areaList](../../frontend/src/services/service-areas.js#L45)<br>[H01018 update](../../frontend/src/components/ServiceAreaSelect.jsx#L29) | — | `error` |
| [H01018 update](../../frontend/src/components/ServiceAreaSelect.jsx#L29) | [H01017 ServiceAreaSelect](../../frontend/src/components/ServiceAreaSelect.jsx#L20) · [E00992](../../frontend/src/components/ServiceAreaSelect.jsx#L33) · [E00993](../../frontend/src/components/ServiceAreaSelect.jsx#L38) · [E00994](../../frontend/src/components/ServiceAreaSelect.jsx#L43) · [E00995](../../frontend/src/components/ServiceAreaSelect.jsx#L50) · [E00996](../../frontend/src/components/ServiceAreaSelect.jsx#L50) | `name, next` | `CallExpression` | — | — | — |

## [frontend/src/components/ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01022 ServiceReportForm](../../frontend/src/components/ServiceComplaints.jsx#L29) | — | `{ service, onClose }` | `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192) | — | `contentLength < 10` · `!user` · `sent` · `contentTouched &#124;&#124; content.length > 0` · `busy` |
| [H01023 submit](../../frontend/src/components/ServiceComplaints.jsx#L47) | [E01006](../../frontend/src/components/ServiceComplaints.jsx#L57) | `e` | — | [H03422 serviceFeedbackApi.report](../../frontend/src/services/service-feedback.js#L90) | — | `busy` · `contentError` · `err` |
| [H01024 DetailIcon](../../frontend/src/components/ServiceComplaints.jsx#L71) | — | `{ type }` | `JSXElement` | — | — | `type === 'refresh'` · `type === 'user'` · `type === 'provider'` · `type === 'clock'` · `type === 'remove'` · `type === 'message'` · `type === 'shield'` · `type === 'loading'` |
| [H01025 ComplaintDetail](../../frontend/src/components/ServiceComplaints.jsx#L98) | — | `{ id, onChanged, onBack }` | `ArrowFunctionExpression` · `JSXElement` · `JSXFragment` | [H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21) | — | `requestingResponse` · `!controller.signal.aborted` · `c.outcome === 'REMOVE'` · `data.canExplain` · `event.action === 'REMOVE'` · `value === 'REMOVE'` · `action === value` · `action === 'REQUEST_EXPLANATION'` … |
| [H01026 send](../../frontend/src/components/ServiceComplaints.jsx#L130) | [E01012](../../frontend/src/components/ServiceComplaints.jsx#L163) | `e` | — | [H03425 serviceFeedbackApi.explain](../../frontend/src/services/service-feedback.js#L112)<br>[H03426 serviceFeedbackApi.decide](../../frontend/src/services/service-feedback.js#L119) | — | `biểu thức tại dòng 77` · `data.canExplain` · `next.complaint.status === 'RESOLVED'` · `err.status === 409` · `err` |
| [H01027 ServiceComplaints](../../frontend/src/components/ServiceComplaints.jsx#L189) | — | `{ scope = …, renderList }` | `ConditionalExpression` · `ArrowFunctionExpression` · `JSXElement` · `CallExpression` | [H03423 serviceFeedbackApi.complaints](../../frontend/src/services/service-feedback.js#L98)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21) | — | `scope === 'staff'` · `scope === 'mine'` · `value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))` · `!controller.signal.aborted` · `selected` · `renderList` · `scope === 'incoming'` · `rows.some(row => row.responseRequested)` … |
| [H01028 refresh](../../frontend/src/components/ServiceComplaints.jsx#L216) | [E01018](../../frontend/src/components/ServiceComplaints.jsx#L217) | — | `CallExpression` | — | — | — |

## [frontend/src/components/ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01033 FeedbackUpload](../../frontend/src/components/ServiceFeedbackMedia.jsx#L22) | — | `{ images, onChange, disabled }` | `ArrowFunctionExpression` · `JSXElement` | [H03428 feedbackImageError](../../frontend/src/services/service-feedback.js#L133) | — | — |
| [H01034 PrivateImage](../../frontend/src/components/ServiceFeedbackMedia.jsx#L49) | — | `{ url, index }` | `ArrowFunctionExpression` · `ConditionalExpression` | [H03427 serviceFeedbackApi.image](../../frontend/src/services/service-feedback.js#L125) | — | `!controller.signal.aborted` · `error` · `src` |
| [H01035 FeedbackImages](../../frontend/src/components/ServiceFeedbackMedia.jsx#L68) | — | `{ urls, privateImages = false }` | `JSXElement` | — | — | `privateImages` |

## [frontend/src/components/ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01049 ServiceManagement](../../frontend/src/components/ServiceManagement.jsx#L32) | — | `{ onClose }` | `ArrowFunctionExpression` · `JSXElement` | [H03443 serviceRegistrationApi.mine](../../frontend/src/services/service-registration.js#L101)<br>[H03442 serviceRegistrationApi.services](../../frontend/src/services/service-registration.js#L87)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21)<br>[H01050 pending](../../frontend/src/components/ServiceManagement.jsx#L61) | — | `!controller.signal.aborted` · `editor` · `deletion` · `busy` · `loading` · `row.publicEligible` · `row.serviceState === 'DELETED'` · `row.listingDecision === 'REJECT'` … |
| [H01050 pending](../../frontend/src/components/ServiceManagement.jsx#L61) | [H01049 ServiceManagement](../../frontend/src/components/ServiceManagement.jsx#L32) | `serviceId` | `CallExpression` | — | — | — |
| [H01051 finish](../../frontend/src/components/ServiceManagement.jsx#L69) | [H01052 remove](../../frontend/src/components/ServiceManagement.jsx#L78) · [E01051](../../frontend/src/components/ServiceManagement.jsx#L86) · [E01062](../../frontend/src/components/ServiceManagement.jsx#L100) | — | — | — | — | — |
| [H01052 remove](../../frontend/src/components/ServiceManagement.jsx#L78) | [E01053](../../frontend/src/components/ServiceManagement.jsx#L88) | `event` | — | [H03440 serviceRegistrationApi.remove](../../frontend/src/services/service-registration.js#L58)<br>[H01051 finish](../../frontend/src/components/ServiceManagement.jsx#L69) | — | `busy` · `err` |

## [frontend/src/components/ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01056 ServiceRatingUpload](../../frontend/src/components/ServiceRatingUpload.jsx#L23) | — | `{ images, onChange, disabled }` | `ArrowFunctionExpression` · `JSXElement` | [H01057 add](../../frontend/src/components/ServiceRatingUpload.jsx#L43) | — | `dragging` · `disabled` · `error` |
| [H01057 add](../../frontend/src/components/ServiceRatingUpload.jsx#L43) | [H01056 ServiceRatingUpload](../../frontend/src/components/ServiceRatingUpload.jsx#L23) · [E01069](../../frontend/src/components/ServiceRatingUpload.jsx#L50) · [E01070](../../frontend/src/components/ServiceRatingUpload.jsx#L51) | `files` | — | [H03428 feedbackImageError](../../frontend/src/services/service-feedback.js#L133) | — | `disabled` · `!message` |

## [frontend/src/components/ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01058 StarIcon](../../frontend/src/components/ServiceRatings.jsx#L30) | — | `{ filled = true }` | `JSXElement` | — | — | `filled` |
| [H01059 Stars](../../frontend/src/components/ServiceRatings.jsx#L49) | — | `{ value, badge = true }` | `JSXElement` | — | — | — |
| [H01060 authorInitials](../../frontend/src/components/ServiceRatings.jsx#L75) | [H01063 RatingCard](../../frontend/src/components/ServiceRatings.jsx#L209) | `name` | `StringLiteral` · `CallExpression` | — | — | `!parts.length` |
| [H01061 RatingOverview](../../frontend/src/components/ServiceRatings.jsx#L87) | — | `{ data, activeStars, onSelectStar }` | `JSXElement` | — | — | `!data.total` · `data.counts?.[0] > 0` · `data.total` · `selected` |
| [H01062 RatingPicker](../../frontend/src/components/ServiceRatings.jsx#L161) | — | `{ score, onChange, disabled }` | `JSXElement` | — | — | `score === ''` · `shown !== null && value <= shown` · `shown === null` |
| [H01063 RatingCard](../../frontend/src/components/ServiceRatings.jsx#L209) | — | `{ row, isOwner, onChanged }` | `JSXElement` | [H01060 authorInitials](../../frontend/src/components/ServiceRatings.jsx#L75) | — | `row.reply` · `busy` |
| [H01064 send](../../frontend/src/components/ServiceRatings.jsx#L225) | [E01078](../../frontend/src/components/ServiceRatings.jsx#L274) | `e` | — | [H03421 serviceFeedbackApi.reply](../../frontend/src/services/service-feedback.js#L83) | — | `busy` · `err` |
| [H01065 ServiceRatings](../../frontend/src/components/ServiceRatings.jsx#L305) | — | `{ service, onSummaryChange }` | `ArrowFunctionExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H03419 serviceFeedbackApi.ratings](../../frontend/src/services/service-feedback.js#L68)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21) | — | `!c.signal.aborted` · `result` · `data?.counts?.[0] > 0` · `value === ''` · `count === 0` · `loading` · `stars !== ''` · `!user` … |
| [H01066 submit](../../frontend/src/components/ServiceRatings.jsx#L374) | [E01087](../../frontend/src/components/ServiceRatings.jsx#L536) | `e` | — | [H03420 serviceFeedbackApi.rate](../../frontend/src/services/service-feedback.js#L76) | — | `busy` · `err.status === 409` · `err` |

## [frontend/src/components/ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48) | — | `{ onClose, applicationId, createNew = false, editService }` | `ArrowFunctionExpression` · `ObjectExpression` · `JSXElement` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H01070 isIdentity](../../frontend/src/components/ServiceRegistrationModal.jsx#L130)<br>[H03446 serviceRegistrationApi.categories](../../frontend/src/services/service-registration.js#L133)<br>[H03443 serviceRegistrationApi.mine](../../frontend/src/services/service-registration.js#L101)<br>[H03447 serviceRegistrationApi.current](../../frontend/src/services/service-registration.js#L143)<br>[H03400 splitServiceAreas](../../frontend/src/services/service-areas.js#L60)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21)<br>[H03451 validateServiceRegistrationFields](../../frontend/src/services/service-registration.js#L206)<br>[H03401 serviceAreaText](../../frontend/src/services/service-areas.js#L76)<br>[H01075 download](../../frontend/src/components/ServiceRegistrationModal.jsx#L248)<br>[H03431 serviceFileName](../../frontend/src/services/service-form.js#L38)<br>[H03437 identityLabel](../../frontend/src/services/service-registration.js#L29)<br>[H01073 validateField](../../frontend/src/components/ServiceRegistrationModal.jsx#L196)<br>[H01068 clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L106) … | — | `!focusError.current` · `target?.disabled` · `target` · `!submitted` · `supplement` · `!user` · `applicationId` · `!registration` … |
| [H01068 clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L106) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48)<br>[H01072 update](../../frontend/src/components/ServiceRegistrationModal.jsx#L182) · [E01101](../../frontend/src/components/ServiceRegistrationModal.jsx#L301) · [E01102](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) · [E01110](../../frontend/src/components/ServiceRegistrationModal.jsx#L318) · [E01111](../../frontend/src/components/ServiceRegistrationModal.jsx#L319) · [E01112](../../frontend/src/components/ServiceRegistrationModal.jsx#L322) | `name` | `Identifier` · `CallExpression` | — | — | `!previous[name]` |
| [H01069 feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L114) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48)<br>[H01076 field](../../frontend/src/components/ServiceRegistrationModal.jsx#L264) | `name, hint` | `JSXElement` | — | — | `fieldErrors[name]` |
| [H01070 isIdentity](../../frontend/src/components/ServiceRegistrationModal.jsx#L130) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48) | `doc` | `CallExpression` | — | — | — |
| [H01071 close](../../frontend/src/components/ServiceRegistrationModal.jsx#L174) | [E01092](../../frontend/src/components/ServiceRegistrationModal.jsx#L266) | — | — | — | — | `!busy` |
| [H01072 update](../../frontend/src/components/ServiceRegistrationModal.jsx#L182) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48) · [E01091](../../frontend/src/components/ServiceRegistrationModal.jsx#L264) · [E01103](../../frontend/src/components/ServiceRegistrationModal.jsx#L310) · [E01104](../../frontend/src/components/ServiceRegistrationModal.jsx#L311) · [E01105](../../frontend/src/components/ServiceRegistrationModal.jsx#L312) · [E01106](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) · [E01107](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) · [E01108](../../frontend/src/components/ServiceRegistrationModal.jsx#L314) | `e` | — | [H03434 suggestedPriceUnit](../../frontend/src/services/service-price.js#L25)<br>[H01068 clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L106) | — | `name === 'priceUnit'` · `name === 'categoryId' && !unitChosen.current` · `['otherAreasEnabled', 'customServiceAreas'].includes(name)` · `name === 'otherAreasEnabled'` |
| [H01073 validateField](../../frontend/src/components/ServiceRegistrationModal.jsx#L196) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48) · [E01099](../../frontend/src/components/ServiceRegistrationModal.jsx#L298) | `name` | — | [H03451 validateServiceRegistrationFields](../../frontend/src/services/service-registration.js#L206) | — | `!name` |
| [H01074 submit](../../frontend/src/components/ServiceRegistrationModal.jsx#L211) | [E01100](../../frontend/src/components/ServiceRegistrationModal.jsx#L298) | `event` | — | [H03451 validateServiceRegistrationFields](../../frontend/src/services/service-registration.js#L206)<br>[H03433 normalizePriceUnit](../../frontend/src/services/service-price.js#L15)<br>[H03399 areaList](../../frontend/src/services/service-areas.js#L45)<br>[H03445 serviceRegistrationApi.change](../../frontend/src/services/service-registration.js#L120)<br>[H03449 serviceRegistrationApi.resubmit](../../frontend/src/services/service-registration.js#L180)<br>[H03448 serviceRegistrationApi.submit](../../frontend/src/services/service-registration.js#L159)<br>[H03454 serviceRegistrationFieldErrors](../../frontend/src/services/service-registration.js#L256)<br>[H03447 serviceRegistrationApi.current](../../frontend/src/services/service-registration.js#L143) | — | `inFlight.current` · `Object.keys(errors).length` · `form.pricingType === 'NEGOTIABLE'` · `editService` · `supplement` · `controller.signal.aborted` · `err.status === 409` · `!supplement && !editService && !createNew` … |
| [H01075 download](../../frontend/src/components/ServiceRegistrationModal.jsx#L248) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48) · [E01097](../../frontend/src/components/ServiceRegistrationModal.jsx#L291) · [E01109](../../frontend/src/components/ServiceRegistrationModal.jsx#L317) | `document` | — | [H03450 serviceRegistrationApi.document](../../frontend/src/services/service-registration.js#L196) | — | `err` |
| [H01076 field](../../frontend/src/components/ServiceRegistrationModal.jsx#L264) | [H01067 ServiceRegistrationModal](../../frontend/src/components/ServiceRegistrationModal.jsx#L48) | `name, label, props = {}` | `JSXElement` | [H01069 feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L114) | — | — |
| [H01077 onBlur](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | — | `event` | — | [H03433 normalizePriceUnit](../../frontend/src/services/service-price.js#L15) | — | — |

## [frontend/src/components/ServiceRequestModal.jsx](../../frontend/src/components/ServiceRequestModal.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01078 ServiceRequestModal](../../frontend/src/components/ServiceRequestModal.jsx#L22) | — | `{ service, onClose, onSuccess }` | `JSXElement` | — | — | `confirming` |
| [H01079 close](../../frontend/src/components/ServiceRequestModal.jsx#L39) | [E01115](../../frontend/src/components/ServiceRequestModal.jsx#L45) · [E01118](../../frontend/src/components/ServiceRequestModal.jsx#L55) | — | — | — | — | `sending.current` · `confirming` · `dirty.current` |

## [frontend/src/components/ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01080 vietnamMinute](../../frontend/src/components/ServiceRequests.jsx#L26) | [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42) · [E01130](../../frontend/src/components/ServiceRequests.jsx#L152) | — | `CallExpression` | — | — | — |
| [H01081 requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L33) | [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42) | `text` | `JSXFragment` | — | — | — |
| [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42) | — | `{ service, onBusyChange, onDirtyChange, onSuccess, onCancel }` | `Identifier` · `ArrowFunctionExpression` · `JSXElement` · `NullLiteral` | [H01893 useAuth](../../frontend/src/context/AuthContext.jsx#L192)<br>[H02664 authApi.me](../../frontend/src/services/auth.js#L137)<br>[H01081 requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L33)<br>[H01085 blur](../../frontend/src/components/ServiceRequests.jsx#L117)<br>[H01084 update](../../frontend/src/components/ServiceRequests.jsx#L110)<br>[H01080 vietnamMinute](../../frontend/src/components/ServiceRequests.jsx#L26)<br>[H01086 setSchedule](../../frontend/src/components/ServiceRequests.jsx#L123) | — | `!user?.userId` · `controller.signal.aborted &#124;&#124; profile.userId !== user.userId` · `!editedFields.current.has(name)` · `profile.phoneNumber` · `!controller.signal.aborted` · `!user` · `user.userId === service.providerId` · `result` … |
| [H01083 validate](../../frontend/src/components/ServiceRequests.jsx#L95) | [H01084 update](../../frontend/src/components/ServiceRequests.jsx#L110)<br>[H01085 blur](../../frontend/src/components/ServiceRequests.jsx#L117)<br>[H01087 submit](../../frontend/src/components/ServiceRequests.jsx#L134) | `value = form` | `Identifier` | [H03459 vietnamSchedule](../../frontend/src/services/service-requests.js#L48) | — | `!value.contactName.trim()` · `!/^(0&#124;\+84)[35789][0-9]{8}$/.test(value.contactPhone.trim())` · `value.description.trim().length < 10` · `err` |
| [H01084 update](../../frontend/src/components/ServiceRequests.jsx#L110) | [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42)<br>[H01086 setSchedule](../../frontend/src/components/ServiceRequests.jsx#L123) · [E01125](../../frontend/src/components/ServiceRequests.jsx#L149) · [E01127](../../frontend/src/components/ServiceRequests.jsx#L150) · [E01129](../../frontend/src/components/ServiceRequests.jsx#L151) · [E01135](../../frontend/src/components/ServiceRequests.jsx#L157) | `name, value` | — | [H01083 validate](../../frontend/src/components/ServiceRequests.jsx#L95) | — | — |
| [H01085 blur](../../frontend/src/components/ServiceRequests.jsx#L117) | [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42) · [E01124](../../frontend/src/components/ServiceRequests.jsx#L149) · [E01126](../../frontend/src/components/ServiceRequests.jsx#L150) · [E01128](../../frontend/src/components/ServiceRequests.jsx#L151) · [E01131](../../frontend/src/components/ServiceRequests.jsx#L152) | `name` | `CallExpression` | [H01083 validate](../../frontend/src/components/ServiceRequests.jsx#L95) | — | — |
| [H01086 setSchedule](../../frontend/src/components/ServiceRequests.jsx#L123) | [H01082 ServiceRequestForm](../../frontend/src/components/ServiceRequests.jsx#L42) · [E01132](../../frontend/src/components/ServiceRequests.jsx#L153) · [E01133](../../frontend/src/components/ServiceRequests.jsx#L154) · [E01134](../../frontend/src/components/ServiceRequests.jsx#L155) | `day, hh, mm` | `CallExpression` | [H01084 update](../../frontend/src/components/ServiceRequests.jsx#L110) | — | — |
| [H01087 submit](../../frontend/src/components/ServiceRequests.jsx#L134) | [E01123](../../frontend/src/components/ServiceRequests.jsx#L145) | `event` | — | [H01083 validate](../../frontend/src/components/ServiceRequests.jsx#L95)<br>[H03463 serviceRequestsApi.submit](../../frontend/src/services/service-requests.js#L82)<br>[H03459 vietnamSchedule](../../frontend/src/services/service-requests.js#L48) | — | `lock.current` · `Object.keys(errors).length` · `onSuccess` · `err` |
| [H01088 ServiceRequests](../../frontend/src/components/ServiceRequests.jsx#L175) | — | `{ onClose }` | `ArrowFunctionExpression` · `JSXElement` | [H00700 useToast](../../frontend/src/components/PortalUI.jsx#L45)<br>[H01934 useServiceLive](../../frontend/src/hooks/useServiceLive.js#L21)<br>[H03460 requestTime](../../frontend/src/services/service-requests.js#L60) | — | `!controller.signal.aborted` · `loading` · `!error && !rows.length` · `mode === 'mine'` · `choice.decision === 'ACCEPTED'` · `choice.decision === 'REJECTED'` · `busy` |
| [H01089 respond](../../frontend/src/components/ServiceRequests.jsx#L204) | [E01146](../../frontend/src/components/ServiceRequests.jsx#L235) | `event` | — | [H03464 serviceRequestsApi.respond](../../frontend/src/services/service-requests.js#L89) | — | `lock.current &#124;&#124; !choice` · `choice.decision === 'REJECTED'` · `reason.trim()` · `reason.trim().length < 10` · `row.requestId === updated.requestId` · `updated.status === 'ACCEPTED'` · `err.status === 409` · `err` |

## [frontend/src/components/services/ServiceDetailView.jsx](../../frontend/src/components/services/ServiceDetailView.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01731 providerInitials](../../frontend/src/components/services/ServiceDetailView.jsx#L43) | [H01734 ServiceDetailView](../../frontend/src/components/services/ServiceDetailView.jsx#L83) | `name` | `StringLiteral` · `CallExpression` | — | — | `!parts.length` |
| [H01732 pricingModeLabel](../../frontend/src/components/services/ServiceDetailView.jsx#L55) | [H01734 ServiceDetailView](../../frontend/src/components/services/ServiceDetailView.jsx#L83) | `row` | `StringLiteral` · `ConditionalExpression` | — | — | `row.pricingType === 'NEGOTIABLE'` · `row.pricingType === 'FROM'` · `row.priceUnit` |
| [H01733 priceEyebrow](../../frontend/src/components/services/ServiceDetailView.jsx#L71) | [H01734 ServiceDetailView](../../frontend/src/components/services/ServiceDetailView.jsx#L83) | `row` | `StringLiteral` | — | — | `row.pricingType === 'NEGOTIABLE'` · `row.pricingType === 'FROM'` |
| [H01734 ServiceDetailView](../../frontend/src/components/services/ServiceDetailView.jsx#L83) | — | `{ row, user, onContact, onOpenRequest, onOpenReport, }` | `JSXElement` | [H03399 areaList](../../frontend/src/services/service-areas.js#L45)<br>[H03401 serviceAreaText](../../frontend/src/services/service-areas.js#L76)<br>[H03407 serviceCategoryStyle](../../frontend/src/services/service-category.js#L22)<br>[H01732 pricingModeLabel](../../frontend/src/components/services/ServiceDetailView.jsx#L55)<br>[H01733 priceEyebrow](../../frontend/src/components/services/ServiceDetailView.jsx#L71)<br>[H01731 providerInitials](../../frontend/src/components/services/ServiceDetailView.jsx#L43) | — | `areas.length > 2` · `row.imageUrls?.length` · `row.imageUrl` · `areas.length > 0` · `row.contactEmail` · `isOwner` |

## [frontend/src/pages/public/ServiceDetailPage.jsx](../../frontend/src/pages/public/ServiceDetailPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02483 ServiceDetailPage](../../frontend/src/pages/public/ServiceDetailPage.jsx#L11) | — | — | `JSXElement` | — | — | — |

## [frontend/src/pages/public/ServicesPage.jsx](../../frontend/src/pages/public/ServicesPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02484 ServicesPage](../../frontend/src/pages/public/ServicesPage.jsx#L11) | — | — | `JSXElement` | — | — | — |

## [frontend/src/pages/staff/StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02590 ReportList](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L24) | — | `{ rows, filtered, filter, setFilter, loading, error, refresh, onSelect }` | `JSXElement` | — | — | `loading &#124;&#124; error` · `value` · `loading` · `filter` · `row.outcome === 'REMOVE'` |
| [H02591 StaffServiceComplaintsPage](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L44) | — | — | `JSXElement` | — | — | — |

## [src/main/java/org/hlrcs/controller/PublicServiceController.java](../../src/main/java/org/hlrcs/controller/PublicServiceController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06355 PublicServiceController.positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L44) | [H06358 PublicServiceController.image](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L88)<br>[H06359 PublicServiceController.list](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L106)<br>[H06361 PublicServiceController.detail](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L134) | `value · String` | `Integer` | — | — | `(!value.matches(…) &#124;&#124; Long.parseLong(value) > Integer.MAX_VALUE) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H06356 PublicServiceController.pricingLabel](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L56) | [H06357 PublicServiceController.dto](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L68) | `row · org.hlrcs.entity.Service` | `String` | — | — | `(….equals(row.getPricingType())) → trả về sớm` · `(row.getPrice() == null) → trả về sớm` |
| [H06357 PublicServiceController.dto](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L68) | — | `row · org.hlrcs.entity.Service` | `Listing` | [H06356 PublicServiceController.pricingLabel](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L56) | — | — |
| [H06358 PublicServiceController.image](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L88) | — | `id · String @PathVariable` · `index · int @RequestParam(defaultValue = "0")` | `org.springframework.http.ResponseEntity<byte[]>` | [H06355 PublicServiceController.positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L44) | `A00279` · `services` | `(source.getImageContent() == null) → dừng bằng ngoại lệ` · `ResourceNotFoundException` |
| [H06359 PublicServiceController.list](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L106) | — | `categoryId · String @RequestParam(required = false)` | `ApiResponse<List<Listing>>` | [H07368 ServiceRepository.findByStatusOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L44)<br>[H07369 ServiceRepository.findByStatusAndCategory_CategoryIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L51)<br>[H06355 PublicServiceController.positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L44) | `A00280` · `services` | — |
| [H06360 PublicServiceController.categories](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L120) | — | — | `ApiResponse<List<Category>>` | — | `A00281` · `service_categories` | — |
| [H06361 PublicServiceController.detail](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L134) | — | `id · String @PathVariable` | `ApiResponse<Listing>` | [H06355 PublicServiceController.positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L44) | `A00282` · `services` | — |

## [src/main/java/org/hlrcs/controller/ServiceComplaintController.java](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06432 ServiceComplaintController.mine](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L43) | — | — | `ApiResponse<?>` | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128) | `A00350` | — |
| [H06433 ServiceComplaintController.incoming](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L52) | — | — | `ApiResponse<?>` | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128) | `A00351` | — |
| [H06434 ServiceComplaintController.list](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L61) | — | — | `ApiResponse<?>` | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128) | `A00352` | — |
| [H06435 ServiceComplaintController.detail](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L73) | — | `id · Integer @PathVariable` | `ApiResponse<?>` | [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `A00353` | — |
| [H06436 ServiceComplaintController.submit](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L83) | — | `input · Input @Valid @RequestPart("details")` · `images · List<MultipartFile> @RequestPart(value = "image", required = false)` | `ResponseEntity<?>` | [H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166) | `A00354` | — |
| [H06437 ServiceComplaintController.explain](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L96) | — | `id · Integer @PathVariable` · `input · Explanation @Valid @RequestPart("details")` · `images · List<MultipartFile> @RequestPart(value = "image", required = false)` | `ApiResponse<?>` | [H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220) | `A00355` | — |
| [H06438 ServiceComplaintController.review](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L110) | — | `id · Integer @PathVariable` · `input · Decision @Valid @RequestBody` | `ApiResponse<?>` | [H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | `A00356` | — |
| [H06439 ServiceComplaintController.image](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L123) | — | `id · Integer @PathVariable` · `index · int @PathVariable` | `ResponseEntity<byte[]>` | [H08994 ServiceComplaintService.image](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L275) | `A00357` | — |
| [H06440 ServiceComplaintController.eventImage](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L135) | — | `id · Integer @PathVariable` · `eventId · Integer @PathVariable` · `index · int @PathVariable` | `ResponseEntity<byte[]>` | [H08994 ServiceComplaintService.image](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L275) | `A00358` | — |

## [src/main/java/org/hlrcs/controller/ServiceRatingController.java](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06441 ServiceRatingController.list](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L41) | — | `id · Integer @PathVariable` · `stars · Integer @RequestParam(required = false)` · `page · int @RequestParam(defaultValue = "0")` | `ApiResponse<ServiceRatingService.Results>` | [H09007 ServiceRatingService.list](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L86) | `A00359` | — |
| [H06442 ServiceRatingController.submit](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L54) | — | `id · Integer @PathVariable` · `input · Input @Valid @RequestPart("details")` · `images · List<MultipartFile> @RequestPart(value = "image", required = false)` | `ResponseEntity<ApiResponse<ServiceRatingService.Rating>>` | [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112) | `A00360` | — |
| [H06443 ServiceRatingController.reply](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L70) | — | `id · Integer @PathVariable` · `input · Reply @Valid @RequestBody` | `ApiResponse<ServiceRatingService.Rating>` | [H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139) | `A00361` | — |
| [H06444 ServiceRatingController.image](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L83) | — | `id · Integer @PathVariable` · `ratingId · Integer @PathVariable` · `index · int @PathVariable` | `ResponseEntity<byte[]>` | [H06445 ServiceRatingController.imageResponse](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L93)<br>[H09010 ServiceRatingService.image](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L157) | `A00362` | — |
| [H06445 ServiceRatingController.imageResponse](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L93) | [H06444 ServiceRatingController.image](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L83) | `file · StaffService.FileContent` | `ResponseEntity<byte[]>` | — | — | — |

## [src/main/java/org/hlrcs/controller/ServiceRegistrationController.java](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06446 ServiceRegistrationController.remove](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L44) | — | `id · Integer @PathVariable` · `request · CancellationRequest @Valid @RequestBody` | `ApiResponse<ServiceRegistrationService.RegistrationInfo>` | [H09021 ServiceRegistrationService.remove](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L119) | `A00363` | — |
| [H06447 ServiceRegistrationController.cancel](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L59) | — | `id · Integer @PathVariable` · `request · CancellationRequest @Valid @RequestBody` | `ApiResponse<ServiceRegistrationService.RegistrationInfo>` | [H09022 ServiceRegistrationService.cancel](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L149) | `A00364` | — |
| [H06448 ServiceRegistrationController.categories](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L73) | — | — | `ApiResponse<List<Category>>` | — | `A00365` · `service_categories` | — |
| [H06449 ServiceRegistrationController.current](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L87) | — | — | `ApiResponse<ServiceRegistrationService.State>` | [H09017 ServiceRegistrationService.current](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L67) | `A00366` | — |
| [H06450 ServiceRegistrationController.mine](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L98) | — | — | `ApiResponse<List<ServiceRegistrationService.RegistrationInfo>>` | [H09018 ServiceRegistrationService.mine](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L82) | `A00367` | — |
| [H06451 ServiceRegistrationController.myServices](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L109) | — | — | `ApiResponse<List<ServiceRegistrationService.RegistrationInfo>>` | [H09019 ServiceRegistrationService.myServices](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L94) | `A00368` | — |
| [H06452 ServiceRegistrationController.change](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L120) | — | `id · Integer @PathVariable` · `details · org.hlrcs.dto.request.ServiceChangeRequest @Valid @RequestPart("details")` · `image · List<MultipartFile> @RequestPart(value = "image", required = false)` · `idCardFront · MultipartFile @RequestPart(value = "idCardFront", required = false)` · `idCardBack · MultipartFile @RequestPart(value = "idCardBack", required = false)` | `ApiResponse<ServiceRegistrationService.RegistrationInfo>` | [H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177) | `A00369` | — |
| [H06453 ServiceRegistrationController.image](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L137) | — | `id · Integer @PathVariable` · `index · int @RequestParam(defaultValue = "0")` | `ResponseEntity<byte[]>` | [H09026 ServiceRegistrationService.image](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L266) | `A00370` | — |
| [H06454 ServiceRegistrationController.submit](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L153) | — | `details · ServiceRegistrationRequest @Valid @RequestPart("details")` · `documents · List<MultipartFile> @RequestPart(value = "documents", required = false)` · `image · List<MultipartFile> @RequestPart(value = "image", required = false)` · `idCardFront · MultipartFile @RequestPart(value = "idCardFront", required = false)` · `idCardBack · MultipartFile @RequestPart(value = "idCardBack", required = false)` | `ResponseEntity<ApiResponse<ServiceRegistrationService.RegistrationInfo>>` | [H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335) | `A00371` | — |
| [H06455 ServiceRegistrationController.document](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L172) | — | `id · Integer @PathVariable` | `ResponseEntity<byte[]>` | [H09035 ServiceRegistrationService.document](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L494) | `A00372` | — |
| [H06456 ServiceRegistrationController.resubmit](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L187) | — | `id · Integer @PathVariable` · `details · ServiceResubmissionRequest @Valid @RequestPart("details")` · `documents · List<MultipartFile> @RequestPart(value = "documents", required = false)` · `image · List<MultipartFile> @RequestPart(value = "image", required = false)` · `idCardFront · MultipartFile @RequestPart(value = "idCardFront", required = false)` · `idCardBack · MultipartFile @RequestPart(value = "idCardBack", required = false)` | `ApiResponse<ServiceRegistrationService.RegistrationInfo>` | [H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | `A00373` | — |

## [src/main/java/org/hlrcs/controller/ServiceRequestController.java](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06457 ServiceRequestController.mine](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L37) | — | — | `ApiResponse<List<ServiceRequestService.Result>>` | [H09037 ServiceRequestService.mine](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L61) | `A00374` | — |
| [H06458 ServiceRequestController.incoming](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L46) | — | — | `ApiResponse<List<ServiceRequestService.Result>>` | [H09038 ServiceRequestService.incoming](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L71) | `A00375` | — |
| [H06459 ServiceRequestController.detail](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L56) | — | `id · Integer @PathVariable` | `ApiResponse<ServiceRequestService.Result>` | [H09039 ServiceRequestService.detail](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L83) | `A00376` | — |
| [H06460 ServiceRequestController.submit](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L66) | — | `input · ServiceRequestInput @Valid @RequestBody` | `ResponseEntity<ApiResponse<ServiceRequestService.Result>>` | [H09041 ServiceRequestService.submit](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L107) | `A00377` | — |
| [H06461 ServiceRequestController.respond](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L78) | — | `id · Integer @PathVariable` · `input · Response @Valid @RequestBody` | `ApiResponse<ServiceRequestService.Result>` | [H09042 ServiceRequestService.respond](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L135) | `A00378` | — |

## [src/main/java/org/hlrcs/controller/ServiceReviewController.java](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06462 ServiceReviewController.supplement](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L41) | — | `id · Integer @PathVariable` · `value · Supplement @Valid @RequestBody` | `ApiResponse<ServiceReviewService.Detail>` | [H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | `A00379` | — |
| [H06463 ServiceReviewController.list](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L54) | — | — | `ApiResponse<List<ServiceRegistrationService.RegistrationInfo>>` | [H09043 ServiceReviewService.list](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L53) | `A00380` | — |
| [H06464 ServiceReviewController.detail](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L65) | — | `id · Integer @PathVariable` | `ApiResponse<ServiceReviewService.Detail>` | [H09046 ServiceReviewService.detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L89) | `A00381` | — |
| [H06465 ServiceReviewController.review](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L76) | — | `id · Integer @PathVariable` · `value · Review @Valid @RequestBody` | `ApiResponse<ServiceReviewService.Detail>` | [H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145) | `A00382` | — |
| [H06466 ServiceReviewController.file](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L90) | — | `id · Integer @PathVariable` · `fileId · Integer @PathVariable` | `ResponseEntity<byte[]>` | [H09047 ServiceReviewService.file](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L106) | `A00383` | — |

## [src/main/java/org/hlrcs/entity/ServiceComplaint.java](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06744 ServiceComplaint.workflowStatus](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L42) | [H06746 ServiceComplaint.awaitingResponse](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L52) | — | `String` | — | — | — |
| [H06745 ServiceComplaint.resolution](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L47) | — | — | `String` | — | — | — |
| [H06746 ServiceComplaint.awaitingResponse](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L52) | — | — | `boolean` | [H06744 ServiceComplaint.workflowStatus](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L42) | — | — |

## [src/main/java/org/hlrcs/entity/ServiceRegistration.java](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06747 ServiceRegistration.imageCount](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L177) | [H06748 ServiceRegistration.imageAt](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L186) | — | `int` | — | — | — |
| [H06748 ServiceRegistration.imageAt](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L186) | — | `index · int` | `ServiceImage` | [H06747 ServiceRegistration.imageCount](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L177) | — | `(index < 0 &#124;&#124; index >= imageCount()) → dừng bằng ngoại lệ` · `org.hlrcs.exception.ResourceNotFoundException` |

## [src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java](../../src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07345 ServiceComplaintEventRepository.findByComplaint_ComplaintIdOrderByEventIdAsc](../../src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java#L23) | [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `id · Integer` | `List<ServiceComplaintEvent>` | — | — | — |

## [src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07346 ServiceComplaintRepository.findAllByOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L23) | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128)<br>[H09076 StaffService.dashboard](../../src/main/java/org/hlrcs/service/StaffService.java#L314) | — | `List<ServiceComplaint>` | — | — | — |
| [H07347 ServiceComplaintRepository.findByService_Provider_UserIdOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L30) | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128) | `id · Integer` | `List<ServiceComplaint>` | — | — | — |
| [H07348 ServiceComplaintRepository.findByReporter_UserIdOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L37) | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128) | `id · Integer` | `List<ServiceComplaint>` | — | — | — |
| [H07349 ServiceComplaintRepository.existsByService_ServiceIdAndReporter_UserIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L44) | [H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166)<br>[H10364 ServiceFeedbackUnitTests.rejectsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L240) | `serviceId · Integer` · `reporterId · Integer` · `statuses · List<String>` | `boolean` | — | — | — |
| [H07350 ServiceComplaintRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L53) | [H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220)<br>[H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | `id · Integer` | `Optional<ServiceComplaint>` | — | — | — |

## [src/main/java/org/hlrcs/repository/ServiceRatingRepository.java](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07353 ServiceRatingRepository.existsByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L25) | [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112)<br>[H10359 ServiceFeedbackUnitTests.rejectsRating](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L119) | `serviceId · Integer` · `authorId · Integer` | `boolean` | — | — | — |
| [H07354 ServiceRatingRepository.findByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L32) | [H09007 ServiceRatingService.list](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L86) | `serviceId · Integer` · `authorId · Integer` | `Optional<ServiceRating>` | — | — | — |
| [H07355 ServiceRatingRepository.ratings](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L40) | [H09007 ServiceRatingService.list](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L86) | `id · Integer` · `stars · Integer` · `pageable · Pageable` | `Page<ServiceRating>` | — | — | — |
| [H07356 ServiceRatingRepository.counts](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L49) | [H09007 ServiceRatingService.list](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L86) | `id · Integer` | `List<Object[]>` | — | — | — |
| [H07357 ServiceRatingRepository.findForReply](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L59) | [H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139)<br>[H10357 ServiceFeedbackUnitTests.prepareFixtures](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L71)<br>[H10362 ServiceFeedbackUnitTests.rejectsReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L185) | `id · Integer` | `Optional<ServiceRating>` | — | — | — |

## [src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07358 ServiceRegistrationRepository.existsByTargetService_ServiceIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L24) | [H09021 ServiceRegistrationService.remove](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L119)<br>[H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H10371 ServiceOwnerRemovalTest.rejectsRepeatedRemovalAndPendingChanges](../../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L71)<br>[H10429 ServiceUpdateUnitTests.utc09RejectsASecondOpenProposal](../../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L228) | `serviceId · Integer` · `statuses · List<RegistrationStatus>` | `boolean` | — | — | — |
| [H07359 ServiceRegistrationRepository.existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L31) | [H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335) | `userId · Integer` · `name · String` · `statuses · List<RegistrationStatus>` | `boolean` | — | — | — |
| [H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38) | [H09022 ServiceRegistrationService.cancel](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L149)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233)<br>[H10410 ServiceReviewUnitTests.setUp](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L85)<br>[H10412 ServiceReviewUnitTests.prepare](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L145) | `id · Integer @org.springframework.data.repository.query.Param("id")` | `java.util.Optional<ServiceRegistration>` | — | — | — |
| [H07361 ServiceRegistrationRepository.findAllByOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L46) | [H09043 ServiceReviewService.list](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L53)<br>[H09076 StaffService.dashboard](../../src/main/java/org/hlrcs/service/StaffService.java#L314) | — | `List<ServiceRegistration>` | — | — | — |
| [H07362 ServiceRegistrationRepository.findByAssignedStaff_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L52) | — | `staffId · Integer` | `List<ServiceRegistration>` | — | — | — |
| [H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59) | [H09017 ServiceRegistrationService.current](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L67)<br>[H09018 ServiceRegistrationService.mine](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L82)<br>[H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305)<br>[H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10073 ServiceRegistrationTests.invalidSubmissionsRollbackTheWholeProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L871)<br>[H10075 ServiceRegistrationTests.concurrentRequestsCreateOnlyOnePendingProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L902) | `userId · Integer` | `List<ServiceRegistration>` | — | — | — |
| [H07364 ServiceRegistrationRepository.existsByUser_UserIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L66) | [H09027 ServiceRegistrationService.restriction](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L284) | `userId · Integer` · `statuses · List<RegistrationStatus>` | `boolean` | — | — | — |

## [src/main/java/org/hlrcs/repository/ServiceRequestRepository.java](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H07371 ServiceRequestRepository.findByCustomer_UserIdOrderByRequestIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L25) | [H09037 ServiceRequestService.mine](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L61) | `userId · Integer` | `List<ServiceRequest>` | — | — | — |
| [H07372 ServiceRequestRepository.findByService_Provider_UserIdOrderByRequestIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L32) | [H09038 ServiceRequestService.incoming](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L71) | `userId · Integer` | `List<ServiceRequest>` | — | — | — |
| [H07373 ServiceRequestRepository.findForResponse](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L41) | [H09042 ServiceRequestService.respond](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L135) | `id · Integer @Param("id")` | `Optional<ServiceRequest>` | — | — | — |

## [src/main/java/org/hlrcs/service/ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08974 ServiceAreaPolicy.ServiceAreaPolicy](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L21) | — | — | — | — | — | — |
| [H08975 ServiceAreaPolicy.clean](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L28) | — | `value · String` | `String` | — | — | — |
| [H08976 ServiceAreaPolicy.displayName](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L36) | — | `value · String` | `String` | — | — | — |
| [H08977 ServiceAreaPolicy.split](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L48) | [H08978 ServiceAreaPolicy.normalize](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L59) | `value · String` · `separator · String` | `List<String>` | — | — | `(value == null) → trả về sớm` |
| [H08978 ServiceAreaPolicy.normalize](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L59) | — | `standardValue · String` · `customValue · String` · `otherEnabled · boolean` | `Areas` | [H08977 ServiceAreaPolicy.split](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L48) | — | `(customInput.stream().map((s)->s.toLowerCase(Locale.ROOT)).distinct().count() > 5) → dừng bằng ngoại lệ` · `(otherEnabled && customInput.isEmpty()) → dừng bằng ngoại lệ` · `(original.stream().anyMatch((s)->!ALL.equalsIgnoreCase(s)) &#124;&#124; !customInput.isEmpty() &#124;&#124; otherEnabled) → dừng bằng ngoại lệ` · `(item.length() < 2 &#124;&#124; item.length() > 100) → dừng bằng ngoại lệ` · `(ALL.equalsIgnoreCase(item)) → dừng bằng ngoại lệ` · `(custom.size() > 5) → dừng bằng ngoại lệ` · `(custom.values().stream().anyMatch((s)->s.length() < 2 &#124;&#124; s.length() > 100)) → dừng bằng ngoại lệ` · `(standard.isEmpty() && custom.isEmpty()) → dừng bằng ngoại lệ` … |

## [src/main/java/org/hlrcs/service/ServiceComplaintService.java](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08979 ServiceComplaintService.missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L52) | [H08984 ServiceComplaintService.accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L94)<br>[H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220)<br>[H08994 ServiceComplaintService.image](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L275) | — | `AppException` | — | — | — |
| [H08980 ServiceComplaintService.staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L60) | [H08981 ServiceComplaintService.requireStaff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68)<br>[H08984 ServiceComplaintService.accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L94)<br>[H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `actor · User` | `boolean` | — | — | — |
| [H08981 ServiceComplaintService.requireStaff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68) | [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128)<br>[H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | — | `void` | [H08980 ServiceComplaintService.staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L60)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(!staff(auth.getCurrentUser())) → dừng bằng ngoại lệ` · `AppException` |
| [H08982 ServiceComplaintService.owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L76) | [H08983 ServiceComplaintService.impartial](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L84)<br>[H08984 ServiceComplaintService.accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L94)<br>[H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147)<br>[H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220) | `c · ServiceComplaint` · `actor · User` | `boolean` | — | — | — |
| [H08983 ServiceComplaintService.impartial](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L84) | [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147)<br>[H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | `c · ServiceComplaint` · `actor · User` | `boolean` | [H08982 ServiceComplaintService.owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L76) | — | — |
| [H08984 ServiceComplaintService.accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L94) | [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147)<br>[H08994 ServiceComplaintService.image](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L275) | `id · Integer` | `ServiceComplaint` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08980 ServiceComplaintService.staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L60)<br>[H08982 ServiceComplaintService.owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L76)<br>[H08979 ServiceComplaintService.missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L52) | `service_complaints` | `(!staff(actor) && !owner(c, actor) && !c.getReporter().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ` |
| [H08985 ServiceComplaintService.summary](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L107) | [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `c · ServiceComplaint` | `Summary` | — | — | — |
| [H08986 ServiceComplaintService.urls](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L118) | [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `base · String` · `count · int` | `List<String>` | — | — | — |
| [H08987 ServiceComplaintService.list](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L128) | [H06432 ServiceComplaintController.mine](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L43)<br>[H06433 ServiceComplaintController.incoming](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L52)<br>[H06434 ServiceComplaintController.list](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L61) | `scope · String` | `List<Summary>` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08981 ServiceComplaintService.requireStaff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68)<br>[H07346 ServiceComplaintRepository.findAllByOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L23)<br>[H07347 ServiceComplaintRepository.findByService_Provider_UserIdOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L30)<br>[H07348 ServiceComplaintRepository.findByReporter_UserIdOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L37) | `service_complaints` | `AppException` |
| [H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | [H06435 ServiceComplaintController.detail](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L73)<br>[H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166)<br>[H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220)<br>[H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | `id · Integer` | `Detail` | [H08984 ServiceComplaintService.accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L94)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08985 ServiceComplaintService.summary](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L107)<br>[H08980 ServiceComplaintService.staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L60)<br>[H08982 ServiceComplaintService.owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L76)<br>[H08986 ServiceComplaintService.urls](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L118)<br>[H07345 ServiceComplaintEventRepository.findByComplaint_ComplaintIdOrderByEventIdAsc](../../src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java#L23)<br>[H08983 ServiceComplaintService.impartial](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L84) | `service_complaint_events` | — |
| [H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166) | [H06436 ServiceComplaintController.submit](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L83)<br>[H10363 ServiceFeedbackUnitTests.submitsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L213)<br>[H10364 ServiceFeedbackUnitTests.rejectsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L240)<br>[H10365 ServiceFeedbackUnitTests.propagatesComplaintImageReadFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L267) | `serviceId · Integer` · `content · String` · `images · List<MultipartFile>` | `Detail` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H07349 ServiceComplaintRepository.existsByService_ServiceIdAndReporter_UserIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L44)<br>[H09015 ServiceRealtime.complaint](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L51)<br>[H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `services` · `users` · `service_complaints` | `(!publication.isPublic(listing)) → dừng bằng ngoại lệ` · `(listing.getProvider().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ` · `(complaints.existsByService_ServiceIdAndReporter_UserIdAndStatusIn(serviceId, actor.getUserId(), OPEN)) → dừng bằng ngoại lệ` · `AppException` |
| [H08990 ServiceComplaintService.fresh](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L191) | [H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220)<br>[H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | `c · ServiceComplaint` · `revision · int` | `void` | — | — | `(c.getRevision() != revision &#124;&#124; !OPEN.contains(c.getStatus())) → dừng bằng ngoại lệ` · `AppException` |
| [H08991 ServiceComplaintService.event](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L201) | [H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220)<br>[H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | `c · ServiceComplaint` · `action · String` · `content · String` · `images · List<ServiceImage>` | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09015 ServiceRealtime.complaint](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L51) | `service_complaint_events` · `moderation_logs` · `service_complaints` | — |
| [H08992 ServiceComplaintService.explain](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L220) | [H06437 ServiceComplaintController.explain](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L96) | `id · Integer` · `revision · int` · `content · String` · `images · List<MultipartFile>` | `Detail` | [H07350 ServiceComplaintRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L53)<br>[H08982 ServiceComplaintService.owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L76)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08979 ServiceComplaintService.missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L52)<br>[H08990 ServiceComplaintService.fresh](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L191)<br>[H08991 ServiceComplaintService.event](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L201)<br>[H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `service_complaints` | `(!owner(c, auth.getCurrentUser())) → dừng bằng ngoại lệ` · `(!c.awaitingResponse()) → dừng bằng ngoại lệ` · `AppException` |
| [H08993 ServiceComplaintService.review](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L241) | [H06438 ServiceComplaintController.review](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L110) | `id · Integer` · `revision · int` · `action · String` · `content · String` | `Detail` | [H08981 ServiceComplaintService.requireStaff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68)<br>[H07350 ServiceComplaintRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L53)<br>[H08983 ServiceComplaintService.impartial](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L84)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H08990 ServiceComplaintService.fresh](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L191)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09011 ServiceRealtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27)<br>[H08991 ServiceComplaintService.event](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L201)<br>[H09013 ServiceRealtime.listing](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39)<br>[H08988 ServiceComplaintService.detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L147) | `service_complaints` · `users` · `services` | `(!impartial(c, auth.getCurrentUser())) → dừng bằng ngoại lệ` · `(!Set.of(…, …, …).contains(action)) → dừng bằng ngoại lệ` · `(action.equals(…) && c.awaitingResponse()) → dừng bằng ngoại lệ` · `AppException` |
| [H08994 ServiceComplaintService.image](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L275) | [H06439 ServiceComplaintController.image](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L123)<br>[H06440 ServiceComplaintController.eventImage](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L135) | `id · Integer` · `eventId · Integer` · `index · int` | `StaffService.FileContent` | [H08984 ServiceComplaintService.accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L94)<br>[H08979 ServiceComplaintService.missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L52) | `service_complaint_events` | `(!e.getComplaint().getComplaintId().equals(id)) → dừng bằng ngoại lệ` · `(index < 0 &#124;&#124; index >= images.size()) → dừng bằng ngoại lệ` |

## [src/main/java/org/hlrcs/service/ServiceFeedbackImages.java](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08995 ServiceFeedbackImages.ServiceFeedbackImages](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L21) | — | — | — | — | — | — |
| [H08996 ServiceFeedbackImages.read](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L29) | — | `files · List<MultipartFile>` | `List<ServiceImage>` | — | — | `(files == null) → trả về sớm` · `(files.size() > 5) → dừng bằng ngoại lệ` · `(file.isEmpty() &#124;&#124; file.getSize() > 5L * 1024 * 1024) → dừng bằng ngoại lệ` · `(!valid) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08997 ServiceFeedbackImages.text](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L55) | — | `value · String` · `min · int` | `String` | — | — | `(content.length() < min &#124;&#124; content.length() > 3000) → dừng bằng ngoại lệ` · `BadRequestException` |

## [src/main/java/org/hlrcs/service/ServiceRatingService.java](../../src/main/java/org/hlrcs/service/ServiceRatingService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09004 ServiceRatingService.missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L49) | [H09005 ServiceRatingService.publicService](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L59)<br>[H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112)<br>[H09010 ServiceRatingService.image](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L157) | — | `AppException` | — | — | — |
| [H09005 ServiceRatingService.publicService](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L59) | [H09007 ServiceRatingService.list](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L86)<br>[H09010 ServiceRatingService.image](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L157) | `id · Integer` | `org.hlrcs.entity.Service` | [H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H09004 ServiceRatingService.missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L49) | `services` | `(!publication.isPublic(row)) → dừng bằng ngoại lệ` |
| [H09006 ServiceRatingService.dto](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L71) | [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112)<br>[H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139) | `r · ServiceRating` | `Rating` | — | — | — |
| [H09007 ServiceRatingService.list](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L86) | [H06441 ServiceRatingController.list](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L41) | `serviceId · Integer` · `stars · Integer` · `page · int` | `Results` | [H09005 ServiceRatingService.publicService](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L59)<br>[H07355 ServiceRatingRepository.ratings](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L40)<br>[H07356 ServiceRatingRepository.counts](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L49)<br>[H07354 ServiceRatingRepository.findByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L32)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `service_ratings` | `(stars != null && (stars < 0 &#124;&#124; stars > 5) &#124;&#124; page < 0) → dừng bằng ngoại lệ` · `AppException` |
| [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112) | [H06442 ServiceRatingController.submit](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L54)<br>[H10358 ServiceFeedbackUnitTests.submitsRatingAtStarBoundary](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L95)<br>[H10359 ServiceFeedbackUnitTests.rejectsRating](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L119)<br>[H10360 ServiceFeedbackUnitTests.propagatesRatingImageReadFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L146) | `serviceId · Integer` · `stars · int` · `content · String` · `images · List<MultipartFile>` | `Rating` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H09004 ServiceRatingService.missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L49)<br>[H07353 ServiceRatingRepository.existsByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L25)<br>[H09016 ServiceRealtime.rating](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57)<br>[H09006 ServiceRatingService.dto](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L71) | `services` · `users` · `service_ratings` | `(!publication.isPublic(row)) → dừng bằng ngoại lệ` · `(actor.getUserId().equals(row.getProvider().getUserId())) → dừng bằng ngoại lệ` · `(stars < 0 &#124;&#124; stars > 5) → dừng bằng ngoại lệ` · `(ratings.existsByService_ServiceIdAndAuthor_UserId(serviceId, actor.getUserId())) → dừng bằng ngoại lệ` · `AppException` |
| [H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139) | [H06443 ServiceRatingController.reply](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L70)<br>[H10361 ServiceFeedbackUnitTests.savesOwnersReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L164)<br>[H10362 ServiceFeedbackUnitTests.rejectsReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L185) | `id · Integer` · `content · String` | `Rating` | [H07357 ServiceRatingRepository.findForReply](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L59)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09016 ServiceRealtime.rating](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L57)<br>[H09006 ServiceRatingService.dto](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L71) | `service_ratings` | `(!r.getService().getProvider().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ` · `(r.getReply() != null) → dừng bằng ngoại lệ` · `AppException` |
| [H09010 ServiceRatingService.image](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L157) | [H06444 ServiceRatingController.image](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L83) | `serviceId · Integer` · `ratingId · Integer` · `index · int` | `StaffService.FileContent` | [H09005 ServiceRatingService.publicService](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L59)<br>[H09004 ServiceRatingService.missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L49) | `service_ratings` | `(!r.getService().getServiceId().equals(serviceId) &#124;&#124; index < 0 &#124;&#124; index >= r.getImages().size()) → dừng bằng ngoại lệ` |

## [src/main/java/org/hlrcs/service/ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09017 ServiceRegistrationService.current](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L67) | [H06449 ServiceRegistrationController.current](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L87) | — | `State` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59)<br>[H09027 ServiceRegistrationService.restriction](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L284)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `service_registrations` | — |
| [H09018 ServiceRegistrationService.mine](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L82) | [H06450 ServiceRegistrationController.mine](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L98) | — | `List<RegistrationInfo>` | [H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `service_registrations` | — |
| [H09019 ServiceRegistrationService.myServices](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L94) | [H06451 ServiceRegistrationController.myServices](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L109) | — | `List<RegistrationInfo>` | [H07365 ServiceRepository.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L23)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `services` | — |
| [H09020 ServiceRegistrationService.canManage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L107) | [H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H10410 ServiceReviewUnitTests.setUp](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L85)<br>[H10412 ServiceReviewUnitTests.prepare](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L145) | `userId · Integer` | `boolean` | [H09002 ServicePublicationService.hasCapability](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L34) | — | — |
| [H09021 ServiceRegistrationService.remove](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L119) | [H06446 ServiceRegistrationController.remove](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L44)<br>[H10369 ServiceOwnerRemovalTest.removesImmediatelyAndRetainsRegistrationWithAudit](../../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L48)<br>[H10370 ServiceOwnerRemovalTest.rejectsOtherOwnerAndStaleVersionWithoutWrites](../../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L62)<br>[H10371 ServiceOwnerRemovalTest.rejectsRepeatedRemovalAndPendingChanges](../../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L71) | `serviceId · Integer` · `revision · int` | `RegistrationInfo` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07358 ServiceRegistrationRepository.existsByTargetService_ServiceIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L24)<br>[H09011 ServiceRealtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27)<br>[H09013 ServiceRealtime.listing](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `users` · `services` · `service_registrations` · `moderation_logs` | `(….equals(listing.getStatus()) &#124;&#124; listing.getRevision() != revision) → dừng bằng ngoại lệ` · `(listing.getRegistration() == null) → dừng bằng ngoại lệ` · `AppException` |
| [H09022 ServiceRegistrationService.cancel](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L149) | [H06447 ServiceRegistrationController.cancel](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L59) | `id · Integer` · `revision · int` | `RegistrationInfo` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `service_registrations` · `users` · `moderation_logs` | `(row.getStatus() != RegistrationStatus.PENDING &#124;&#124; row.getRevision() != revision) → dừng bằng ngoại lệ` · `AppException` |
| [H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177) | [H06452 ServiceRegistrationController.change](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L120)<br>[H10423 ServiceUpdateUnitTests.utc03StopsWhenTheOwnerCannotBeLocked](../../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L183)<br>[H10438 ServiceUpdateUnitTests.utc18PropagatesAnAreaPolicyFailureWithoutWriting](../../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L292)<br>[H10439 ServiceUpdateUnitTests.submit](../../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L307)<br>[H10440 ServiceUpdateUnitTests.assertRejected](../../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L336) | `serviceId · Integer` · `request · org.hlrcs.dto.request.ServiceChangeRequest` · `images · List<MultipartFile>` · `idCardFront · MultipartFile` · `idCardBack · MultipartFile` | `RegistrationInfo` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09002 ServicePublicationService.hasCapability](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L34)<br>[H07358 ServiceRegistrationRepository.existsByTargetService_ServiceIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L24)<br>[H09029 ServiceRegistrationService.validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L313)<br>[H07365 ServiceRepository.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L23)<br>[H09028 ServiceRegistrationService.normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L299)<br>[H09024 ServiceRegistrationService.saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L227)<br>[H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33)<br>[H09032 ServiceRegistrationService.saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L424)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `users` · `services` · `service_registrations` · `service_categories` · `moderation_logs` · `service_documents` | `(request.note().trim().length() < 10) → dừng bằng ngoại lệ` · `(previous == null) → dừng bằng ngoại lệ` · `(request.details() == null) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H09024 ServiceRegistrationService.saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L227) | [H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | `row · ServiceRegistration` · `images · List<MultipartFile>` | `void` | [H09025 ServiceRegistrationService.validateImage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L244) | — | `(images == null &#124;&#124; images.isEmpty()) → trả về sớm` · `(images.size() > 5) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09025 ServiceRegistrationService.validateImage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L244) | [H09024 ServiceRegistrationService.saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L227) | `image · MultipartFile` | `org.hlrcs.entity.ServiceImage` | — | — | `(image.isEmpty() &#124;&#124; image.getSize() > 5L * 1024 * 1024) → dừng bằng ngoại lệ` · `(!valid) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09026 ServiceRegistrationService.image](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L266) | [H06453 ServiceRegistrationController.image](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L137) | `id · Integer` · `index · int` | `StaffService.FileContent` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `service_registrations` | `AppException` |
| [H09027 ServiceRegistrationService.restriction](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L284) | [H09017 ServiceRegistrationService.current](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L67)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335) | `userId · Integer` | `String` | [H09002 ServicePublicationService.hasCapability](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L34)<br>[H07364 ServiceRegistrationRepository.existsByUser_UserIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L66) | `service_registrations` | `(publication.hasCapability(userId)) → trả về sớm` · `(registrations.existsByUser_UserIdAndStatusIn(userId, List.of(RegistrationStatus.APPROVED))) → trả về sớm` |
| [H09028 ServiceRegistrationService.normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L299) | [H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H09029 ServiceRegistrationService.validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L313)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | `value · String` | `String` | — | — | `(value == null &#124;&#124; value.trim().isEmpty()) → trả về sớm` · `(unit.length() < 2 &#124;&#124; unit.length() > 20) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09029 ServiceRegistrationService.validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L313) | [H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | `value · ServiceRegistrationRequest` | `void` | [H09028 ServiceRegistrationService.normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L299) | — | `(!phone.matches(…)) → dừng bằng ngoại lệ` · `(….equals(value.pricingType()) ? value.price() != null : value.price() == null &#124;&#124; value.price().signum() <= 0) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335) | [H06454 ServiceRegistrationController.submit](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L153) | `value · ServiceRegistrationRequest` · `files · List<MultipartFile>` · `images · List<MultipartFile>` · `idCardFront · MultipartFile` · `idCardBack · MultipartFile` | `RegistrationInfo` | [H09029 ServiceRegistrationService.validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L313)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09027 ServiceRegistrationService.restriction](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L284)<br>[H07366 ServiceRepository.existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L30)<br>[H07359 ServiceRegistrationRepository.existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L31)<br>[H09028 ServiceRegistrationService.normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L299)<br>[H09033 ServiceRegistrationService.saveFile](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L445)<br>[H09024 ServiceRegistrationService.saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L227)<br>[H09032 ServiceRegistrationService.saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L424)<br>[H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `service_categories` · `users` · `services` · `service_registrations` | `(images == null &#124;&#124; images.isEmpty()) → dừng bằng ngoại lệ` · `(files.size() > 5) → dừng bằng ngoại lệ` · `(!restriction(user.getUserId()).equals(…)) → dừng bằng ngoại lệ` · `(listings.existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot(user.getUserId(), value.serviceName().trim(), …)) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | [H06456 ServiceRegistrationController.resubmit](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L187) | `id · Integer` · `request · ServiceResubmissionRequest` · `uploads · List<MultipartFile>` · `images · List<MultipartFile>` · `idCardFront · MultipartFile` · `idCardBack · MultipartFile` | `RegistrationInfo` | [H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H09002 ServicePublicationService.hasCapability](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L34)<br>[H09029 ServiceRegistrationService.validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L313)<br>[H09024 ServiceRegistrationService.saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L227)<br>[H09028 ServiceRegistrationService.normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L299)<br>[H09033 ServiceRegistrationService.saveFile](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L445)<br>[H09032 ServiceRegistrationService.saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L424)<br>[H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | `service_registrations` · `users` · `services` · `service_categories` · `moderation_logs` · `service_documents` | `(row.getStatus() != RegistrationStatus.NEEDS_SUPPLEMENT &#124;&#124; row.getRevision() != request.revision()) → dừng bằng ngoại lệ` · `(note.length() < 10) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H09032 ServiceRegistrationService.saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L424) | [H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | `row · ServiceRegistration` · `front · MultipartFile` · `back · MultipartFile` | `void` | — | `service_documents` | `(upload == null) → bỏ qua lượt này` |
| [H09033 ServiceRegistrationService.saveFile](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L445) | [H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374) | `row · ServiceRegistration` · `file · MultipartFile` | `void` | — | `service_documents` | `(file == null &#124;&#124; file.isEmpty() &#124;&#124; file.getSize() > 10L * 1024 * 1024) → dừng bằng ngoại lệ` · `(!valid) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469) | [H09017 ServiceRegistrationService.current](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L67)<br>[H09019 ServiceRegistrationService.myServices](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L94)<br>[H09021 ServiceRegistrationService.remove](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L119)<br>[H09022 ServiceRegistrationService.cancel](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L149)<br>[H09023 ServiceRegistrationService.change](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L177)<br>[H09030 ServiceRegistrationService.submit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L335)<br>[H09031 ServiceRegistrationService.resubmit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L374)<br>[H09046 ServiceReviewService.detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L89) | `row · ServiceRegistration` | `RegistrationInfo` | [H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H09002 ServicePublicationService.hasCapability](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L34)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44) | `services` · `service_documents` | — |
| [H09035 ServiceRegistrationService.document](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L494) | [H06455 ServiceRegistrationController.document](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L172) | `id · Integer` | `ServiceDocument` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `service_documents` | — |

## [src/main/java/org/hlrcs/service/ServiceRequestService.java](../../src/main/java/org/hlrcs/service/ServiceRequestService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09036 ServiceRequestService.dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L47) | [H09039 ServiceRequestService.detail](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L83)<br>[H09041 ServiceRequestService.submit](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L107)<br>[H09042 ServiceRequestService.respond](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L135) | `r · ServiceRequest` | `Result` | [H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44) | — | — |
| [H09037 ServiceRequestService.mine](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L61) | [H06457 ServiceRequestController.mine](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L37) | — | `List<Result>` | [H07371 ServiceRequestRepository.findByCustomer_UserIdOrderByRequestIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L25)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `service_requests` | — |
| [H09038 ServiceRequestService.incoming](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L71) | [H06458 ServiceRequestController.incoming](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L46) | — | `List<Result>` | [H07372 ServiceRequestRepository.findByService_Provider_UserIdOrderByRequestIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L32)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `service_requests` | — |
| [H09039 ServiceRequestService.detail](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L83) | [H06459 ServiceRequestController.detail](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L56) | `id · Integer` | `Result` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09040 ServiceRequestService.missing](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L95)<br>[H09036 ServiceRequestService.dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L47) | `service_requests` | `(!r.getCustomer().getUserId().equals(actor) && !r.getService().getProvider().getUserId().equals(actor)) → dừng bằng ngoại lệ` |
| [H09040 ServiceRequestService.missing](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L95) | [H09039 ServiceRequestService.detail](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L83)<br>[H09042 ServiceRequestService.respond](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L135) | — | `AppException` | — | — | — |
| [H09041 ServiceRequestService.submit](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L107) | [H06460 ServiceRequestController.submit](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L66) | `input · ServiceRequestInput` | `Result` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H09014 ServiceRealtime.request](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L45)<br>[H09036 ServiceRequestService.dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L47) | `services` · `users` · `service_requests` | `(!publication.isPublic(listing)) → dừng bằng ngoại lệ` · `(listing.getProvider().getUserId().equals(customer.getUserId())) → dừng bằng ngoại lệ` · `(!input.scheduledAt().toInstant().isAfter(Instant.now())) → dừng bằng ngoại lệ` · `(input.description().trim().length() < 10) → dừng bằng ngoại lệ` · `AppException` |
| [H09042 ServiceRequestService.respond](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L135) | [H06461 ServiceRequestController.respond](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L78) | `id · Integer` · `decision · String` · `reason · String` · `revision · int` | `Result` | [H07373 ServiceRequestRepository.findForResponse](../../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L41)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09040 ServiceRequestService.missing](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L95)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H09014 ServiceRealtime.request](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L45)<br>[H09036 ServiceRequestService.dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L47) | `service_requests` · `users` | `(!r.getService().getProvider().getUserId().equals(actor.getUserId())) → dừng bằng ngoại lệ` · `(!….equals(r.getStatus()) &#124;&#124; revision != r.getRevision()) → dừng bằng ngoại lệ` · `(!Set.of(…, …).contains(decision)) → dừng bằng ngoại lệ` · `(note.length() > 2000 &#124;&#124; (….equals(decision) && note.length() < 10)) → dừng bằng ngoại lệ` · `(….equals(decision) && (!publication.isPublic(r.getService()) &#124;&#124; !r.getScheduledAt().isAfter(Instant.now()))) → dừng bằng ngoại lệ` · `AppException` |

## [src/main/java/org/hlrcs/service/ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09043 ServiceReviewService.list](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L53) | [H06463 ServiceReviewController.list](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L54) | — | `List<ServiceRegistrationService.RegistrationInfo>` | [H09045 ServiceReviewService.requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L76)<br>[H07361 ServiceRegistrationRepository.findAllByOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L46) | `service_registrations` | — |
| [H09044 ServiceReviewService.accessible](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L65) | [H09046 ServiceReviewService.detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L89)<br>[H09047 ServiceReviewService.file](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L106) | `id · Integer` | `ServiceRegistration` | [H09045 ServiceReviewService.requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L76) | `service_registrations` | — |
| [H09045 ServiceReviewService.requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L76) | [H09043 ServiceReviewService.list](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L53)<br>[H09044 ServiceReviewService.accessible](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L65)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | — | `(!Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole()) &#124;&#124; actor.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `AppException` |
| [H09046 ServiceReviewService.detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L89) | [H06464 ServiceReviewController.detail](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L65)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | `id · Integer` | `Detail` | [H09044 ServiceReviewService.accessible](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L65)<br>[H09034 ServiceRegistrationService.info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L469)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `moderation_logs` | — |
| [H09047 ServiceReviewService.file](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L106) | [H06466 ServiceReviewController.file](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L90) | `id · Integer` · `fileId · Integer` | `StaffService.FileContent` | [H09044 ServiceReviewService.accessible](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L65) | `service_documents` | `ResourceNotFoundException` |
| [H09048 ServiceReviewService.pending](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L122) | [H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | `row · ServiceRegistration` | `void` | — | — | `(row.getStatus() != RegistrationStatus.PENDING) → dừng bằng ngoại lệ` · `AppException` |
| [H09049 ServiceReviewService.audit](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L131) | [H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | `row · ServiceRegistration` · `action · String` · `reason · String` | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `moderation_logs` | — |
| [H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145) | [H06465 ServiceReviewController.review](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L76)<br>[H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `id · Integer` · `capabilityDecision · String` · `listingDecision · String` · `reason · String` · `revision · int` | `Detail` | [H09045 ServiceReviewService.requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L76)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38)<br>[H09048 ServiceReviewService.pending](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L122)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09011 ServiceRealtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L27)<br>[H09020 ServiceRegistrationService.canManage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L107)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H06856 CapabilityRepository.findByCode](../../src/main/java/org/hlrcs/repository/CapabilityRepository.java#L27)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H07365 ServiceRepository.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L23)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33)<br>[H09013 ServiceRealtime.listing](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L39) … | `service_registrations` · `users` · `service_documents` · `capabilities` · `user_capabilities` · `services` · `moderation_logs` | `((!approved && note.length() < 10) &#124;&#124; note.length() > 2000) → dừng bằng ngoại lệ` · `(capabilityDecision.equals(…) && listingDecision.equals(…)) → dừng bằng ngoại lệ` · `(actor.getUserId().equals(row.getUser().getUserId())) → dừng bằng ngoại lệ` · `(row.getRevision() != revision) → dừng bằng ngoại lệ` · `(owner.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ` · `(target != null && !Objects.equals(target.getProvider().getUserId(), owner.getUserId())) → dừng bằng ngoại lệ` · `(listings.existsByRegistration_RegistrationId(id)) → dừng bằng ngoại lệ` · `BadRequestException, AppException` |
| [H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | [H06462 ServiceReviewController.supplement](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L41)<br>[H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `id · Integer` · `reason · String` · `revision · int` | `Detail` | [H09045 ServiceReviewService.requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L76)<br>[H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09048 ServiceReviewService.pending](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L122)<br>[H09012 ServiceRealtime.application](../../src/main/java/org/hlrcs/service/ServiceRealtime.java#L33)<br>[H09049 ServiceReviewService.audit](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L131)<br>[H09052 ServiceReviewService.notifyApplicant](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L258)<br>[H09046 ServiceReviewService.detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L89) | `service_registrations` | `(row.getUser().getUserId().equals(auth.getCurrentUser().getUserId())) → dừng bằng ngoại lệ` · `(row.getRevision() != revision) → dừng bằng ngoại lệ` · `(note.length() < 10 &#124;&#124; note.length() > 2000) → dừng bằng ngoại lệ` · `AppException, BadRequestException` |
| [H09052 ServiceReviewService.notifyApplicant](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L258) | [H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233) | `row · ServiceRegistration` · `kind · String` · `title · String` · `content · String` | `void` | [H08237 NoticeService.send](../../src/main/java/org/hlrcs/service/NoticeService.java#L40) | — | — |

## [src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java](../../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10028 ServiceComplaintCompatibilityTests.legacyReportsRetainResolutionAndOutstandingRequests](../../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java#L15) | — | — | `void` | — | — | — |
| [H10029 ServiceComplaintCompatibilityTests.responseIsIndependentOfPendingStatusAndNeverActionableAfterResolution](../../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java#L25) | — | — | `void` | — | — | — |

## [src/test/java/org/hlrcs/ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H07379 UserNoticeRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L29) | `user_notices` | — |
| [H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252)<br>[H07379 UserNoticeRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L29) | `user_notices` | — |
| [H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252)<br>[H07379 UserNoticeRepository.findByRecipient_UserId](../../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L29) | `user_notices` | `RuntimeException` |
| [H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) | `users` · `service_registrations` · `services` · `user_capabilities` | — |
| [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113)<br>[H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511) … | — | `User` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138) | — | — |
| [H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113)<br>[H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511) … | `role · UserRole` | `User` | — | `users` | — |
| [H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | [H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10048 ServiceRegistrationTests.identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L289)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581) | `path · String` | `URI` | — | — | — |
| [H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511) … | `user · User` | `String` | [H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168) | [H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10048 ServiceRegistrationTests.identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L289)<br>[H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H10069 ServiceRegistrationTests.serviceOwnerCapabilityDoesNotReplaceAnyAccountRoleAndOwnerSeesPublicationResult](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L764)<br>[H10070 ServiceRegistrationTests.publicCatalogueFiltersDatabaseCategoriesAndOmitsEveryIneligibleState](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L793)<br>[H10071 ServiceRegistrationTests.submissionPersistsFullProfileAndPrivateDocumentsWithoutGrantingCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L829)<br>[H10072 ServiceRegistrationTests.submissionRequiresIdentityButAllowsNoGeneralDocuments](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L855)<br>[H10073 ServiceRegistrationTests.invalidSubmissionsRollbackTheWholeProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L871)<br>[H10074 ServiceRegistrationTests.existingCapabilityAllowsMoreServicesWhileSupplementBlocksUnapprovedApplicant](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L885) … | — | `Map<String, Object>` | — | `service_categories` | — |
| [H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179) | [H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626)<br>[H10066 ServiceRegistrationTests.capabilityAndListingDecisionsAreIndependentAndRejectionsDoNotPublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L705)<br>[H10069 ServiceRegistrationTests.serviceOwnerCapabilityDoesNotReplaceAnyAccountRoleAndOwnerSeesPublicationResult](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L764)<br>[H10070 ServiceRegistrationTests.publicCatalogueFiltersDatabaseCategoriesAndOmitsEveryIneligibleState](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L793)<br>[H10071 ServiceRegistrationTests.submissionPersistsFullProfileAndPrivateDocumentsWithoutGrantingCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L829)<br>[H10086 ServiceRegistrationTests.customerRequestsFollowApprovedListingAndOwnerResponse](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1103) | `token · String` · `path · String` | `HttpResponse<String>` | [H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190) | [H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10070 ServiceRegistrationTests.publicCatalogueFiltersDatabaseCategoriesAndOmitsEveryIneligibleState](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L793)<br>[H10071 ServiceRegistrationTests.submissionPersistsFullProfileAndPrivateDocumentsWithoutGrantingCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L829)<br>[H10072 ServiceRegistrationTests.submissionRequiresIdentityButAllowsNoGeneralDocuments](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L855)<br>[H10073 ServiceRegistrationTests.invalidSubmissionsRollbackTheWholeProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L871)<br>[H10074 ServiceRegistrationTests.existingCapabilityAllowsMoreServicesWhileSupplementBlocksUnapprovedApplicant](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L885)<br>[H10075 ServiceRegistrationTests.concurrentRequestsCreateOnlyOnePendingProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L902) | `token · String` · `data · Map<String, Object>` · `fileContent · String` · `count · int` | `HttpResponse<String>` | [H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10052 ServiceRegistrationTests.identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L355)<br>[H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252)<br>[H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10064 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657)<br>[H10065 ServiceRegistrationTests.everyStaffAndAdminCanReadAndReviewWithoutAssignment](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L670)<br>[H10067 ServiceRegistrationTests.reviewRejectsUnauthorizedInvalidAndSelfReviewButAdminInheritsStaffReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L725) … | `token · String` · `method · String` · `path · String` · `data · Object` | `HttpResponse<String>` | [H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626)<br>[H10064 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657)<br>[H10065 ServiceRegistrationTests.everyStaffAndAdminCanReadAndReviewWithoutAssignment](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L670) … | `owner · User` | `int` | [H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168) | — | — |
| [H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626)<br>[H10064 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657)<br>[H10065 ServiceRegistrationTests.everyStaffAndAdminCanReadAndReviewWithoutAssignment](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L670) … | `owner · User` · `details · Map<String, Object>` | `int` | [H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156) | — | — |
| [H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243) | [H10030 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10033 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511)<br>[H10064 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657)<br>[H10065 ServiceRegistrationTests.everyStaffAndAdminCanReadAndReviewWithoutAssignment](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L670)<br>[H10066 ServiceRegistrationTests.capabilityAndListingDecisionsAreIndependentAndRejectionsDoNotPublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L705)<br>[H10067 ServiceRegistrationTests.reviewRejectsUnauthorizedInvalidAndSelfReviewButAdminInheritsStaffReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L725)<br>[H10068 ServiceRegistrationTests.concurrentReviewsDoNotDuplicateCapabilityListingOrAudit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L745) … | `staff · String` · `id · int` · `cap · String` · `listing · String` · `reason · String` | `HttpResponse<String>` | [H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252) | — | — |
| [H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252) | [H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10032 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626)<br>[H10072 ServiceRegistrationTests.submissionRequiresIdentityButAllowsNoGeneralDocuments](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L855) | `staff · String` · `id · int` · `cap · String` · `listing · String` · `reason · String` · `revision · int` | `HttpResponse<String>` | [H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | — | — |
| [H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261) | [H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511)<br>[H10077 ServiceRegistrationTests.rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L933)<br>[H10078 ServiceRegistrationTests.report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L942)<br>[H10080 ServiceRegistrationTests.ratingsSupportZeroStarsFilteringOnePerUserAndOwnerReply](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L955)<br>[H10081 ServiceRegistrationTests.concurrentRatingsPersistOnlyOnceAndImagesAreValidated](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L991)<br>[H10082 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004)<br>[H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052)<br>[H10086 ServiceRegistrationTests.customerRequestsFollowApprovedListingAndOwnerResponse](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1103) | `token · String` · `path · String` · `details · Object` · `document · boolean` · `image · byte[]` · `moreImages · byte[][]` | `HttpResponse<String>` | [H10052 ServiceRegistrationTests.identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L355)<br>[H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10047 ServiceRegistrationTests.identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L278) | [H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305)<br>[H10052 ServiceRegistrationTests.identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L355) | — | `byte[]` | — | — | — |
| [H10048 ServiceRegistrationTests.identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L289) | [H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305) | `token · String` · `sides · List<String>` · `identity · byte[]` · `mime · String` | `HttpResponse<String>` | [H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10049 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10048 ServiceRegistrationTests.identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L289)<br>[H10047 ServiceRegistrationTests.identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L278)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59) | `service_registrations` | — |
| [H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252) | `service_documents` · `service_registrations` · `user_capabilities` · `services` | — |
| [H10051 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | `service_documents` | — |
| [H10052 ServiceRegistrationTests.identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L355) | [H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581) | `bytes · java.io.ByteArrayOutputStream` · `boundary · String` | `void` | [H10047 ServiceRegistrationTests.identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L278) | — | — |
| [H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366) | [H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10048 ServiceRegistrationTests.identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L289)<br>[H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511)<br>[H10080 ServiceRegistrationTests.ratingsSupportZeroStarsFilteringOnePerUserAndOwnerReply](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L955)<br>[H10081 ServiceRegistrationTests.concurrentRatingsPersistOnlyOnceAndImagesAreValidated](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L991)<br>[H10082 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004)<br>[H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052) | — | `byte[]` | — | — | — |
| [H10054 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366) | `service_registrations` | — |
| [H10055 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261) | `service_registrations` · `services` · `user_capabilities` · `moderation_logs` | — |
| [H10056 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37) | `service_registrations` · `services` | `RuntimeException` |
| [H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581) | `service_registrations` · `services` · `service_documents` | — |
| [H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252) … | `services` · `service_documents` · `user_capabilities` | `RuntimeException` |
| [H10059 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H07365 ServiceRepository.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L23)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42) | `services` · `user_capabilities` | — |
| [H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572) | [H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626)<br>[H10064 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657) | `staff · String` · `id · int` · `revision · int` | `HttpResponse<String>` | [H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | — | — |
| [H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581) | [H10031 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74)<br>[H10050 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320)<br>[H10057 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438)<br>[H10058 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486)<br>[H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595)<br>[H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626)<br>[H10072 ServiceRegistrationTests.submissionRequiresIdentityButAllowsNoGeneralDocuments](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L855) | `token · String` · `id · int` · `revision · int` · `keep · List<Integer>` · `content · String` · `count · int` | `HttpResponse<String>` | [H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10052 ServiceRegistrationTests.identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L355)<br>[H10036 ServiceRegistrationTests.uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L149) | — | — |
| [H10062 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) … | `service_documents` · `service_registrations` · `user_capabilities` · `services` · `moderation_logs` | — |
| [H10063 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37) | `service_documents` · `service_registrations` · `user_capabilities` · `services` | `RuntimeException` |
| [H10064 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10060 ServiceRegistrationTests.supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L572)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) | `moderation_logs` · `service_registrations` · `services` · `user_capabilities` | `RuntimeException` |
| [H10065 ServiceRegistrationTests.everyStaffAndAdminCanReadAndReviewWithoutAssignment](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L670) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) | `user_capabilities` · `services` · `moderation_logs` | — |
| [H10066 ServiceRegistrationTests.capabilityAndListingDecisionsAreIndependentAndRejectionsDoNotPublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L705) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H07377 UserCapabilityRepository.findByUser_UserIdAndStatus](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `user_capabilities` · `services` · `moderation_logs` | — |
| [H10067 ServiceRegistrationTests.reviewRejectsUnauthorizedInvalidAndSelfReviewButAdminInheritsStaffReview](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L725) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) | `user_capabilities` | — |
| [H10068 ServiceRegistrationTests.concurrentReviewsDoNotDuplicateCapabilityListingOrAudit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L745) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `user_capabilities` · `services` · `moderation_logs` | `RuntimeException` |
| [H10069 ServiceRegistrationTests.serviceOwnerCapabilityDoesNotReplaceAnyAccountRoleAndOwnerSeesPublicationResult](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L764) | — | — | `void` | [H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179) | `users` | — |
| [H10070 ServiceRegistrationTests.publicCatalogueFiltersDatabaseCategoriesAndOmitsEveryIneligibleState](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L793) | — | — | `void` | [H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179) | `service_categories` · `services` · `users` · `service_registrations` | — |
| [H10071 ServiceRegistrationTests.submissionPersistsFullProfileAndPrivateDocumentsWithoutGrantingCapability](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L829) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) | `service_registrations` · `user_capabilities` | — |
| [H10072 ServiceRegistrationTests.submissionRequiresIdentityButAllowsNoGeneralDocuments](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L855) | — | — | `void` | [H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10061 ServiceRegistrationTests.resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L581)<br>[H10045 ServiceRegistrationTests.reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L252) | `service_registrations` | — |
| [H10073 ServiceRegistrationTests.invalidSubmissionsRollbackTheWholeProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L871) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59) | `service_registrations` | — |
| [H10074 ServiceRegistrationTests.existingCapabilityAllowsMoreServicesWhileSupplementBlocksUnapprovedApplicant](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L885) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H06856 CapabilityRepository.findByCode](../../src/main/java/org/hlrcs/repository/CapabilityRepository.java#L27)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168) | `user_capabilities` · `capabilities` · `service_registrations` · `service_categories` | — |
| [H10075 ServiceRegistrationTests.concurrentRequestsCreateOnlyOnePendingProfile](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L902) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10040 ServiceRegistrationTests.submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L190)<br>[H07363 ServiceRegistrationRepository.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59) | `service_registrations` | `RuntimeException` |
| [H10076 ServiceRegistrationTests.publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L922) | [H10080 ServiceRegistrationTests.ratingsSupportZeroStarsFilteringOnePerUserAndOwnerReply](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L955)<br>[H10081 ServiceRegistrationTests.concurrentRatingsPersistOnlyOnceAndImagesAreValidated](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L991)<br>[H10082 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004)<br>[H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052)<br>[H10084 ServiceRegistrationTests.staffCannotModerateOwnServiceOrOwnReportAndConcurrentDecisionsAreSafe](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1078) | `owner · User` · `staff · String` | `int` | [H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58) | `services` | — |
| [H10077 ServiceRegistrationTests.rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L933) | [H10080 ServiceRegistrationTests.ratingsSupportZeroStarsFilteringOnePerUserAndOwnerReply](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L955)<br>[H10081 ServiceRegistrationTests.concurrentRatingsPersistOnlyOnceAndImagesAreValidated](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L991)<br>[H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052) | `who · String` · `id · int` · `stars · int` · `image · byte[]` | `HttpResponse<String>` | [H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261) | — | — |
| [H10078 ServiceRegistrationTests.report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L942) | [H10082 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004)<br>[H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052)<br>[H10084 ServiceRegistrationTests.staffCannotModerateOwnServiceOrOwnReportAndConcurrentDecisionsAreSafe](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1078) | `who · String` · `id · int` · `image · byte[]` | `HttpResponse<String>` | [H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261) | — | — |
| [H10079 ServiceRegistrationTests.decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L951) | [H10082 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004)<br>[H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052)<br>[H10084 ServiceRegistrationTests.staffCannotModerateOwnServiceOrOwnReportAndConcurrentDecisionsAreSafe](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1078) | `who · String` · `id · int` · `revision · int` · `action · String` | `HttpResponse<String>` | [H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | — | — |
| [H10080 ServiceRegistrationTests.ratingsSupportZeroStarsFilteringOnePerUserAndOwnerReply](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L955) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10076 ServiceRegistrationTests.publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L922)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10077 ServiceRegistrationTests.rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L933)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366) | — | — |
| [H10081 ServiceRegistrationTests.concurrentRatingsPersistOnlyOnceAndImagesAreValidated](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L991) | — | — | `void` | [H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10076 ServiceRegistrationTests.publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L922)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10077 ServiceRegistrationTests.rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L933)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | — | `RuntimeException` |
| [H10082 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10076 ServiceRegistrationTests.publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L922)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10078 ServiceRegistrationTests.report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L942)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10079 ServiceRegistrationTests.decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L951)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `moderation_logs` | — |
| [H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10076 ServiceRegistrationTests.publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L922)<br>[H10077 ServiceRegistrationTests.rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L933)<br>[H10053 ServiceRegistrationTests.cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L366)<br>[H10078 ServiceRegistrationTests.report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L942)<br>[H10079 ServiceRegistrationTests.decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L951)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10085 ServiceRegistrationTests.customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1097)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243) | `services` | — |
| [H10084 ServiceRegistrationTests.staffCannotModerateOwnServiceOrOwnReportAndConcurrentDecisionsAreSafe](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1078) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10076 ServiceRegistrationTests.publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L922)<br>[H10078 ServiceRegistrationTests.report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L942)<br>[H10079 ServiceRegistrationTests.decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L951)<br>[H07017 ModerationLogRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) | `moderation_logs` | `RuntimeException` |
| [H10085 ServiceRegistrationTests.customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1097) | [H10083 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052)<br>[H10086 ServiceRegistrationTests.customerRequestsFollowApprovedListingAndOwnerResponse](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1103)<br>[H10087 ServiceRegistrationTests.requestsValidateFutureTimeAndCannotAcceptDisabledListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1140)<br>[H10088 ServiceRegistrationTests.requestResponsesSerializeAndRevokedCapabilityCannotAccept](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1162) | `serviceId · int` | `Map<String, Object>` | — | — | — |
| [H10086 ServiceRegistrationTests.customerRequestsFollowApprovedListingAndOwnerResponse](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1103) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10038 ServiceRegistrationTests.details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L168)<br>[H10046 ServiceRegistrationTests.serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L261)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10039 ServiceRegistrationTests.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L179)<br>[H10085 ServiceRegistrationTests.customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1097) | `services` | — |
| [H10087 ServiceRegistrationTests.requestsValidateFutureTimeAndCannotAcceptDisabledListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1140) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10085 ServiceRegistrationTests.customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1097)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211) | `services` | — |
| [H10088 ServiceRegistrationTests.requestResponsesSerializeAndRevokedCapabilityCannotAccept](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1162) | — | — | `void` | [H10034 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L128)<br>[H10035 ServiceRegistrationTests.account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L138)<br>[H10037 ServiceRegistrationTests.token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L156)<br>[H10042 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L223)<br>[H10043 ServiceRegistrationTests.application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L232)<br>[H10044 ServiceRegistrationTests.review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L243)<br>[H07370 ServiceRepository.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58)<br>[H10041 ServiceRegistrationTests.api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L211)<br>[H10085 ServiceRegistrationTests.customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1097)<br>[H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) | `services` · `user_capabilities` | `RuntimeException` |

## [src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10357 ServiceFeedbackUnitTests.prepareFixtures](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L71) | — | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H07357 ServiceRatingRepository.findForReply](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L59) | `services` · `users` · `service_ratings` | — |
| [H10358 ServiceFeedbackUnitTests.submitsRatingAtStarBoundary](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L95) | — | `id · String` · `stars · int` · `withImage · boolean` | `void` | [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112) | — | — |
| [H10359 ServiceFeedbackUnitTests.rejectsRating](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L119) | — | `id · String` · `scenario · String` · `stars · int` · `status · HttpStatus` | `void` | [H10366 ServiceFeedbackUnitTests.prepareSubmissionScenario](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L286)<br>[H07353 ServiceRatingRepository.existsByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L25)<br>[H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112)<br>[H10367 ServiceFeedbackUnitTests.assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L301) | `service_ratings` | — |
| [H10360 ServiceFeedbackUnitTests.propagatesRatingImageReadFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L146) | — | `id · String` | `void` | [H09008 ServiceRatingService.submit](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L112) | — | — |
| [H10361 ServiceFeedbackUnitTests.savesOwnersReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L164) | — | `id · String` | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139) | — | — |
| [H10362 ServiceFeedbackUnitTests.rejectsReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L185) | — | `id · String` · `scenario · String` · `status · HttpStatus` | `void` | [H07357 ServiceRatingRepository.findForReply](../../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L59)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H09009 ServiceRatingService.reply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L139)<br>[H10367 ServiceFeedbackUnitTests.assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L301) | `service_ratings` | `AssertionError` |
| [H10363 ServiceFeedbackUnitTests.submitsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L213) | — | `id · String` | `void` | [H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166) | `service_complaints` | — |
| [H10364 ServiceFeedbackUnitTests.rejectsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L240) | — | `id · String` · `scenario · String` · `status · HttpStatus` | `void` | [H10366 ServiceFeedbackUnitTests.prepareSubmissionScenario](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L286)<br>[H07349 ServiceComplaintRepository.existsByService_ServiceIdAndReporter_UserIdAndStatusIn](../../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L44)<br>[H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166)<br>[H10367 ServiceFeedbackUnitTests.assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L301) | `service_complaints` | — |
| [H10365 ServiceFeedbackUnitTests.propagatesComplaintImageReadFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L267) | — | `id · String` | `void` | [H08989 ServiceComplaintService.submit](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L166) | — | — |
| [H10366 ServiceFeedbackUnitTests.prepareSubmissionScenario](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L286) | [H10359 ServiceFeedbackUnitTests.rejectsRating](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L119)<br>[H10364 ServiceFeedbackUnitTests.rejectsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L240) | `scenario · String` | `void` | [H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09003 ServicePublicationService.isPublic](../../src/main/java/org/hlrcs/service/ServicePublicationService.java#L44)<br>[H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69) | `services` · `users` | — |
| [H10367 ServiceFeedbackUnitTests.assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L301) | [H10359 ServiceFeedbackUnitTests.rejectsRating](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L119)<br>[H10362 ServiceFeedbackUnitTests.rejectsReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L185)<br>[H10364 ServiceFeedbackUnitTests.rejectsComplaint](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L240) | `id · String` · `status · HttpStatus` · `expected · String` · `failure · AppException` | `void` | — | — | — |

## [src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10395 Scenario.toString](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L44) | — | — | `String` | — | — | — |
| [H10396 ServiceRatingFlowUnitTest.scenarios](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L50) | — | — | `Stream<Scenario>` | — | — | — |
| [H10397 ServiceRatingFlowUnitTest.str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L63) | [H10399 ServiceRatingFlowUnitTest.value](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L77)<br>[H10401 ServiceRatingFlowUnitTest.files](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L103)<br>[H10403 ServiceRatingFlowUnitTest.execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L132) | `n · JsonNode` · `key · String` | `String` | — | — | — |
| [H10398 ServiceRatingFlowUnitTest.flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L70) | [H10403 ServiceRatingFlowUnitTest.execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L132) | `n · JsonNode` · `key · String` · `fallback · boolean` | `boolean` | — | — | — |
| [H10399 ServiceRatingFlowUnitTest.value](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L77) | [H10403 ServiceRatingFlowUnitTest.execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L132) | `n · JsonNode` · `key · String` · `fallback · String` | `String` | [H10397 ServiceRatingFlowUnitTest.str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L63) | — | — |
| [H10400 ServiceRatingFlowUnitTest.bytes](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L84) | [H10401 ServiceRatingFlowUnitTest.files](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L103) | `f · JsonNode` | `byte[]` | — | — | — |
| [H10401 ServiceRatingFlowUnitTest.files](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L103) | [H10403 ServiceRatingFlowUnitTest.execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L132) | `input · JsonNode` | `List<MultipartFile>` | [H10397 ServiceRatingFlowUnitTest.str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L63)<br>[H10400 ServiceRatingFlowUnitTest.bytes](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L84) | — | `(input.isNull()) → trả về sớm` |
| [H10402 ServiceRatingFlowUnitTest.serviceCase](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L121) | — | `scenario · Scenario` | `void` | [H10403 ServiceRatingFlowUnitTest.execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L132) | — | — |
| [H10403 ServiceRatingFlowUnitTest.execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L132) | [H10402 ServiceRatingFlowUnitTest.serviceCase](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L121) | `c · JsonNode` · `helpers · org.mockito.MockedStatic<ServiceFeedbackImages>` | `void` | [H10397 ServiceRatingFlowUnitTest.str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L63)<br>[H10398 ServiceRatingFlowUnitTest.flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L70)<br>[H10399 ServiceRatingFlowUnitTest.value](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L77)<br>[H10401 ServiceRatingFlowUnitTest.files](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L103) | — | `AssertionError` |

## [src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10404 Scenario.toString](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L36) | — | — | `String` | — | — | — |
| [H10405 ServiceRegistrationSubmitUnitTest.scenarios](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L42) | — | — | `Stream<Scenario>` | — | — | — |
| [H10406 ServiceRegistrationSubmitUnitTest.text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L57) | [H10407 ServiceRegistrationSubmitUnitTest.submit](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L65)<br>[H10409 ServiceRegistrationSubmitUnitTest.uploads](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L218) | `n · JsonNode` · `key · String` | `String` | — | — | — |
| [H10407 ServiceRegistrationSubmitUnitTest.submit](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L65) | — | `scenario · Scenario` | `void` | [H10406 ServiceRegistrationSubmitUnitTest.text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L57)<br>[H10409 ServiceRegistrationSubmitUnitTest.uploads](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L218)<br>[H10408 ServiceRegistrationSubmitUnitTest.identity](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L205) | — | `(ServiceIdentityPolicy.isIdentity(row)) → trả về sớm` |
| [H10408 ServiceRegistrationSubmitUnitTest.identity](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L205) | [H10407 ServiceRegistrationSubmitUnitTest.submit](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L65) | `name · String` | `MultipartFile` | — | — | — |
| [H10409 ServiceRegistrationSubmitUnitTest.uploads](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L218) | [H10407 ServiceRegistrationSubmitUnitTest.submit](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L65) | `specs · JsonNode` | `List<MultipartFile>` | [H10406 ServiceRegistrationSubmitUnitTest.text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L57) | — | `(specs.isNull()) → trả về sớm` |

## [src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10410 ServiceReviewUnitTests.setUp](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L85) | — | — | `void` | [H07527 AuthService.getCurrentUser](../../src/main/java/org/hlrcs/service/AuthService.java#L69)<br>[H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H07351 ServiceDocumentRepository.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24)<br>[H06856 CapabilityRepository.findByCode](../../src/main/java/org/hlrcs/repository/CapabilityRepository.java#L27)<br>[H09020 ServiceRegistrationService.canManage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L107) | `service_registrations` · `users` · `service_documents` · `capabilities` | — |
| [H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | — | `id · int` · `action · String` · `capability · String` · `listing · String` · `reasonSize · String` · `revision · int` · `fixture · String` · `expected · String` · `caseType · String` | `void` | [H10412 ServiceReviewUnitTests.prepare](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L145)<br>[H10415 ServiceReviewUnitTests.expectedFailure](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L338)<br>[H09050 ServiceReviewService.review](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L145)<br>[H09051 ServiceReviewService.requestSupplement](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L233)<br>[H10418 ServiceReviewUnitTests.recordMessage](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L389)<br>[H10414 ServiceReviewUnitTests.assertSuccess](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L243) | — | — |
| [H10412 ServiceReviewUnitTests.prepare](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L145) | [H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `fixture · String` | `void` | [H07376 UserCapabilityRepository.findByUser_UserId](../../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34)<br>[H10413 ServiceReviewUnitTests.attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L232)<br>[H07365 ServiceRepository.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L23)<br>[H07360 ServiceRegistrationRepository.findForReview](../../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38)<br>[H07393 UserRepository.findForRegistrationUpdate](../../src/main/java/org/hlrcs/repository/UserRepository.java#L67)<br>[H09020 ServiceRegistrationService.canManage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L107)<br>[H06856 CapabilityRepository.findByCode](../../src/main/java/org/hlrcs/repository/CapabilityRepository.java#L27)<br>[H07367 ServiceRepository.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37) | `user_capabilities` · `services` · `service_registrations` · `users` · `capabilities` | — |
| [H10413 ServiceReviewUnitTests.attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L232) | [H10412 ServiceReviewUnitTests.prepare](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L145) | `operation · String` | `void` | — | — | — |
| [H10414 ServiceReviewUnitTests.assertSuccess](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L243) | [H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `expected · String` · `fixture · String` · `capability · String` · `listing · String` · `note · String` | `void` | — | — | — |
| [H10415 ServiceReviewUnitTests.expectedFailure](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L338) | [H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `expected · String` | `ExpectedFailure` | [H10416 ServiceReviewUnitTests.badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L370)<br>[H10417 ServiceReviewUnitTests.conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L380) | — | `AssertionError` |
| [H10416 ServiceReviewUnitTests.badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L370) | [H10415 ServiceReviewUnitTests.expectedFailure](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L338) | `message · String` | `ExpectedFailure` | — | — | — |
| [H10417 ServiceReviewUnitTests.conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L380) | [H10415 ServiceReviewUnitTests.expectedFailure](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L338) | `message · String` | `ExpectedFailure` | — | — | — |
| [H10418 ServiceReviewUnitTests.recordMessage](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L389) | [H10411 ServiceReviewUnitTests.reviewsApplication](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `id · int` · `actual · AppException` | `void` | — | — | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I01839](../../frontend/src/components/ServiceAreaSelect.jsx#L45) | `H01017` | `!event.target.checked` | `ExpressionStatement` | Không |
| [I01844](../../frontend/src/components/ServiceComplaints.jsx#L49) | `H01023` | `busy` | `ReturnStatement` | Không |
| [I01845](../../frontend/src/components/ServiceComplaints.jsx#L51) | `H01023` | `contentError` | `ReturnStatement` | Không |
| [I01846](../../frontend/src/components/ServiceComplaints.jsx#L56) | `H01022` | `!busy` | `ExpressionStatement` | Không |
| [I01847](../../frontend/src/components/ServiceComplaints.jsx#L117) | `H01025` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I01848](../../frontend/src/components/ServiceComplaints.jsx#L118) | `H01025` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01849](../../frontend/src/components/ServiceComplaints.jsx#L118) | `H01025` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01850](../../frontend/src/components/ServiceComplaints.jsx#L132) | `H01026` | `busy &#124;&#124; content.trim().length < 10 &#124;&#124; (!data.canExplain && (!action &#124;&#124; (action === … && !confirmRemove)))` | `ReturnStatement` | Không |
| [I01851](../../frontend/src/components/ServiceComplaints.jsx#L136) | `H01026` | `err.status === 409` | `BlockStatement` | Không |
| [I01852](../../frontend/src/components/ServiceComplaints.jsx#L206) | `H01027` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01853](../../frontend/src/components/ServiceComplaints.jsx#L207) | `H01027` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01854](../../frontend/src/components/ServiceComplaints.jsx#L207) | `H01027` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01855](../../frontend/src/components/ServiceComplaints.jsx#L217) | `H01027` | `selected` | `ReturnStatement` | Không |
| [I01856](../../frontend/src/components/ServiceComplaints.jsx#L219) | `H01027` | `renderList` | `ReturnStatement` | Không |
| [I01858](../../frontend/src/components/ServiceFeedbackMedia.jsx#L36) | `H01033` | `!message` | `ExpressionStatement` | Không |
| [I01859](../../frontend/src/components/ServiceFeedbackMedia.jsx#L56) | `H01034` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I01860](../../frontend/src/components/ServiceFeedbackMedia.jsx#L57) | `H01034` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01861](../../frontend/src/components/ServiceFeedbackMedia.jsx#L58) | `H01034` | `objectUrl` | `ExpressionStatement` | Không |
| [I01879](../../frontend/src/components/ServiceManagement.jsx#L48) | `H01049` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I01880](../../frontend/src/components/ServiceManagement.jsx#L49) | `H01049` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01881](../../frontend/src/components/ServiceManagement.jsx#L50) | `H01049` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01882](../../frontend/src/components/ServiceManagement.jsx#L80) | `H01052` | `busy` | `ReturnStatement` | Không |
| [I01883](../../frontend/src/components/ServiceManagement.jsx#L86) | `H01049` | `editor` | `ReturnStatement` | Không |
| [I01884](../../frontend/src/components/ServiceManagement.jsx#L87) | `H01049` | `deletion` | `ReturnStatement` | Không |
| [I01885](../../frontend/src/components/ServiceManagement.jsx#L87) | `H01049` | `!busy` | `BlockStatement` | Không |
| [I01894](../../frontend/src/components/ServiceRatingUpload.jsx#L44) | `H01057` | `disabled` | `ReturnStatement` | Không |
| [I01895](../../frontend/src/components/ServiceRatingUpload.jsx#L46) | `H01057` | `!message` | `ExpressionStatement` | Không |
| [I01896](../../frontend/src/components/ServiceRatingUpload.jsx#L50) | `H01056` | `!disabled` | `ExpressionStatement` | Không |
| [I01897](../../frontend/src/components/ServiceRatingUpload.jsx#L50) | `H01056` | `!e.currentTarget.contains(e.relatedTarget)` | `ExpressionStatement` | Không |
| [I01898](../../frontend/src/components/ServiceRatings.jsx#L77) | `H01060` | `!parts.length` | `ReturnStatement` | Không |
| [I01899](../../frontend/src/components/ServiceRatings.jsx#L88) | `H01061` | `!data.total` | `BlockStatement` | Không |
| [I01900](../../frontend/src/components/ServiceRatings.jsx#L176) | `H01062` | `!disabled` | `ExpressionStatement` | Không |
| [I01901](../../frontend/src/components/ServiceRatings.jsx#L228) | `H01064` | `busy` | `ReturnStatement` | Không |
| [I01902](../../frontend/src/components/ServiceRatings.jsx#L341) | `H01065` | `!c.signal.aborted` | `BlockStatement` | Không |
| [I01903](../../frontend/src/components/ServiceRatings.jsx#L347) | `H01065` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I01904](../../frontend/src/components/ServiceRatings.jsx#L350) | `H01065` | `!c.signal.aborted` | `ExpressionStatement` | Không |
| [I01905](../../frontend/src/components/ServiceRatings.jsx#L377) | `H01066` | `busy` | `ReturnStatement` | Không |
| [I01906](../../frontend/src/components/ServiceRatings.jsx#L391) | `H01066` | `err.status === 409` | `ExpressionStatement` | Không |
| [I01907](../../frontend/src/components/ServiceRegistrationModal.jsx#L87) | `H01067` | `!focusError.current` | `ReturnStatement` | Không |
| [I01908](../../frontend/src/components/ServiceRegistrationModal.jsx#L89) | `H01067` | `target?.disabled` | `ReturnStatement` | Không |
| [I01909](../../frontend/src/components/ServiceRegistrationModal.jsx#L90) | `H01067` | `target` | `BlockStatement` | Không |
| [I01910](../../frontend/src/components/ServiceRegistrationModal.jsx#L94) | `H01067` | `!submitted` | `ReturnStatement` | Không |
| [I01911](../../frontend/src/components/ServiceRegistrationModal.jsx#L106) | `H01068` | `!previous[name]` | `ReturnStatement` | Không |
| [I01912](../../frontend/src/components/ServiceRegistrationModal.jsx#L137) | `H01067` | `!user` | `BlockStatement` | Không |
| [I01913](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `H01067` | `!registration` | `ThrowStatement` | Không |
| [I01914](../../frontend/src/components/ServiceRegistrationModal.jsx#L141) | `H01067` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I01915](../../frontend/src/components/ServiceRegistrationModal.jsx#L145) | `H01067` | `editService &#124;&#124; (!createNew && current.registration?.status === …)` | `BlockStatement` | Không |
| [I01916](../../frontend/src/components/ServiceRegistrationModal.jsx#L146) | `H01067` | `editService` | `ExpressionStatement` | Không |
| [I01917](../../frontend/src/components/ServiceRegistrationModal.jsx#L147) | `H01067` | `!editService && !createNew && current.registration?.status === …` | `BlockStatement` | Không |
| [I01918](../../frontend/src/components/ServiceRegistrationModal.jsx#L152) | `H01067` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01919](../../frontend/src/components/ServiceRegistrationModal.jsx#L153) | `H01067` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01920](../../frontend/src/components/ServiceRegistrationModal.jsx#L157) | `H01067` | `fresh.registration?.status === … && state?.registration?.status !== …` | `BlockStatement` | Không |
| [I01921](../../frontend/src/components/ServiceRegistrationModal.jsx#L162) | `H01067` | `loading &#124;&#124; busy` | `ReturnStatement` | Không |
| [I01922](../../frontend/src/components/ServiceRegistrationModal.jsx#L174) | `H01071` | `!busy` | `ExpressionStatement` | Không |
| [I01923](../../frontend/src/components/ServiceRegistrationModal.jsx#L184) | `H01072` | `name === …` | `ExpressionStatement` | Không |
| [I01924](../../frontend/src/components/ServiceRegistrationModal.jsx#L186) | `H01072` | `[…, …].includes(name)` | `ExpressionStatement` | Không |
| [I01925](../../frontend/src/components/ServiceRegistrationModal.jsx#L187) | `H01072` | `name === …` | `ExpressionStatement` | Không |
| [I01926](../../frontend/src/components/ServiceRegistrationModal.jsx#L197) | `H01073` | `!name` | `ReturnStatement` | Không |
| [I01927](../../frontend/src/components/ServiceRegistrationModal.jsx#L214) | `H01074` | `inFlight.current` | `ReturnStatement` | Không |
| [I01928](../../frontend/src/components/ServiceRegistrationModal.jsx#L219) | `H01074` | `Object.keys(errors).length` | `BlockStatement` | Không |
| [I01929](../../frontend/src/components/ServiceRegistrationModal.jsx#L226) | `H01074` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I01930](../../frontend/src/components/ServiceRegistrationModal.jsx#L229) | `H01074` | `controller.signal.aborted` | `ReturnStatement` | Không |
| [I01931](../../frontend/src/components/ServiceRegistrationModal.jsx#L232) | `H01074` | `Object.keys(errors).length` | `BlockStatement` | Có |
| [I01932](../../frontend/src/components/ServiceRegistrationModal.jsx#L235) | `H01074` | `err.status === 409` | `BlockStatement` | Không |
| [I01933](../../frontend/src/components/ServiceRegistrationModal.jsx#L236) | `H01074` | `!supplement && !editService && !createNew` | `BlockStatement` | Không |
| [I01934](../../frontend/src/components/ServiceRegistrationModal.jsx#L239) | `H01074` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01935](../../frontend/src/components/ServiceRegistrationModal.jsx#L302) | `H01067` | `!chosen.length` | `ReturnStatement` | Không |
| [I01936](../../frontend/src/components/ServiceRegistrationModal.jsx#L325) | `H01067` | `invalid` | `ExpressionStatement` | Có |
| [I01937](../../frontend/src/components/ServiceRequestModal.jsx#L30) | `H01078` | `confirming` | `ExpressionStatement` | Có |
| [I01938](../../frontend/src/components/ServiceRequestModal.jsx#L40) | `H01079` | `sending.current` | `ReturnStatement` | Không |
| [I01939](../../frontend/src/components/ServiceRequestModal.jsx#L41) | `H01079` | `confirming` | `BlockStatement` | Không |
| [I01940](../../frontend/src/components/ServiceRequestModal.jsx#L42) | `H01079` | `dirty.current` | `ExpressionStatement` | Có |
| [I01941](../../frontend/src/components/ServiceRequests.jsx#L56) | `H01082` | `!user?.userId` | `ReturnStatement` | Không |
| [I01942](../../frontend/src/components/ServiceRequests.jsx#L59) | `H01082` | `controller.signal.aborted &#124;&#124; profile.userId !== user.userId` | `ReturnStatement` | Không |
| [I01943](../../frontend/src/components/ServiceRequests.jsx#L64) | `H01082` | `!editedFields.current.has(name)` | `BlockStatement` | Không |
| [I01944](../../frontend/src/components/ServiceRequests.jsx#L73) | `H01082` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01945](../../frontend/src/components/ServiceRequests.jsx#L97) | `H01083` | `!value.contactName.trim()` | `ExpressionStatement` | Không |
| [I01946](../../frontend/src/components/ServiceRequests.jsx#L98) | `H01083` | `!/^(0&#124;\+84)[35789][0-9]{8}$/.test(value.contactPhone.trim())` | `ExpressionStatement` | Không |
| [I01947](../../frontend/src/components/ServiceRequests.jsx#L99) | `H01083` | `value.description.trim().length < 10` | `ExpressionStatement` | Không |
| [I01948](../../frontend/src/components/ServiceRequests.jsx#L124) | `H01082` | `!user` | `ReturnStatement` | Không |
| [I01949](../../frontend/src/components/ServiceRequests.jsx#L125) | `H01082` | `user.userId === service.providerId` | `ReturnStatement` | Không |
| [I01950](../../frontend/src/components/ServiceRequests.jsx#L136) | `H01087` | `lock.current` | `ReturnStatement` | Không |
| [I01951](../../frontend/src/components/ServiceRequests.jsx#L138) | `H01087` | `Object.keys(errors).length` | `ReturnStatement` | Không |
| [I01952](../../frontend/src/components/ServiceRequests.jsx#L140) | `H01087` | `onSuccess` | `ExpressionStatement` | Có |
| [I01953](../../frontend/src/components/ServiceRequests.jsx#L152) | `H01082` | `!e.currentTarget.contains(e.relatedTarget)` | `ExpressionStatement` | Không |
| [I01954](../../frontend/src/components/ServiceRequests.jsx#L190) | `H01088` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01955](../../frontend/src/components/ServiceRequests.jsx#L191) | `H01088` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01956](../../frontend/src/components/ServiceRequests.jsx#L192) | `H01088` | `!controller.signal.aborted` | `ExpressionStatement` | Không |
| [I01957](../../frontend/src/components/ServiceRequests.jsx#L206) | `H01089` | `lock.current &#124;&#124; !choice` | `ReturnStatement` | Không |
| [I01958](../../frontend/src/components/ServiceRequests.jsx#L211) | `H01089` | `err.status === 409` | `ExpressionStatement` | Không |
| [I01959](../../frontend/src/components/ServiceRequests.jsx#L214) | `H01088` | `!busy` | `ExpressionStatement` | Không |
| [I01960](../../frontend/src/components/ServiceRequests.jsx#L234) | `H01088` | `!busy` | `ExpressionStatement` | Không |
| [I02901](../../frontend/src/components/services/ServiceDetailView.jsx#L45) | `H01731` | `!parts.length` | `ReturnStatement` | Không |
| [I02902](../../frontend/src/components/services/ServiceDetailView.jsx#L56) | `H01732` | `row.pricingType === …` | `ReturnStatement` | Không |
| [I02903](../../frontend/src/components/services/ServiceDetailView.jsx#L57) | `H01732` | `row.pricingType === …` | `BlockStatement` | Không |
| [I02904](../../frontend/src/components/services/ServiceDetailView.jsx#L72) | `H01733` | `row.pricingType === …` | `ReturnStatement` | Không |
| [I02905](../../frontend/src/components/services/ServiceDetailView.jsx#L73) | `H01733` | `row.pricingType === …` | `ReturnStatement` | Không |
| [I08726](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L45) | `H06355` | `(!value.matches(…) &#124;&#124; Long.parseLong(value) > Integer.MAX_VALUE)` | `THROW` | Không |
| [I08727](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L57) | `H06356` | `(….equals(row.getPricingType()))` | `RETURN` | Không |
| [I08728](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L58) | `H06356` | `(row.getPrice() == null)` | `RETURN` | Không |
| [I08729](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L70) | `H06357` | `(providerName == null &#124;&#124; providerName.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I08730](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L92) | `H06358` | `(source.getImageContent() == null)` | `THROW` | Không |
| [I08971](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L187) | `H06748` | `(index < 0 &#124;&#124; index >= imageCount())` | `THROW` | Không |
| [I11695](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L49) | `H08977` | `(value == null)` | `RETURN` | Không |
| [I11696](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L62) | `H08978` | `(customInput.stream().map((s)->s.toLowerCase(Locale.ROOT)).distinct().count() > 5)` | `THROW` | Không |
| [I11697](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L64) | `H08978` | `(otherEnabled && customInput.isEmpty())` | `THROW` | Không |
| [I11698](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L65) | `H08978` | `(original.stream().anyMatch(ALL::equalsIgnoreCase))` | `IF` | Không |
| [I11699](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L66) | `H08978` | `(original.stream().anyMatch((s)->!ALL.equalsIgnoreCase(s)) &#124;&#124; !customInput.isEmpty() &#124;&#124; otherEnabled)` | `THROW` | Không |
| [I11700](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L75) | `H08978` | `(canonical.isPresent())` | `EXPRESSION_STATEMENT` | Có |
| [I11701](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L79) | `H08978` | `(item.length() < 2 &#124;&#124; item.length() > 100)` | `THROW` | Không |
| [I11702](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L80) | `H08978` | `(ALL.equalsIgnoreCase(item))` | `THROW` | Không |
| [I11703](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L82) | `H08978` | `(canonical.isPresent())` | `EXPRESSION_STATEMENT` | Có |
| [I11704](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L85) | `H08978` | `(custom.size() > 5)` | `THROW` | Không |
| [I11705](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L86) | `H08978` | `(custom.values().stream().anyMatch((s)->s.length() < 2 &#124;&#124; s.length() > 100))` | `THROW` | Không |
| [I11706](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L88) | `H08978` | `(standard.isEmpty() && custom.isEmpty())` | `THROW` | Không |
| [I11707](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68) | `H08981` | `(!staff(auth.getCurrentUser()))` | `THROW` | Không |
| [I11708](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L97) | `H08984` | `(!staff(actor) && !owner(c, actor) && !c.getReporter().getUserId().equals(actor.getUserId()))` | `THROW` | Không |
| [I11709](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L172) | `H08989` | `(!publication.isPublic(listing))` | `THROW` | Không |
| [I11710](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L173) | `H08989` | `(listing.getProvider().getUserId().equals(actor.getUserId()))` | `THROW` | Không |
| [I11711](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L174) | `H08989` | `(complaints.existsByService_ServiceIdAndReporter_UserIdAndStatusIn(serviceId, actor.getUserId(), OPEN))` | `THROW` | Không |
| [I11712](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L192) | `H08990` | `(c.getRevision() != revision &#124;&#124; !OPEN.contains(c.getStatus()))` | `THROW` | Không |
| [I11713](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L223) | `H08992` | `(!owner(c, auth.getCurrentUser()))` | `THROW` | Không |
| [I11714](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L225) | `H08992` | `(!c.awaitingResponse())` | `THROW` | Không |
| [I11715](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L245) | `H08993` | `(!impartial(c, auth.getCurrentUser()))` | `THROW` | Không |
| [I11716](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L247) | `H08993` | `(!Set.of(…, …, …).contains(action))` | `THROW` | Không |
| [I11717](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L248) | `H08993` | `(action.equals(…) && c.awaitingResponse())` | `THROW` | Không |
| [I11718](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L263) | `H08993` | `(….equals(action))` | `EXPRESSION_STATEMENT` | Không |
| [I11719](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L278) | `H08994` | `(eventId == null)` | `EXPRESSION_STATEMENT` | Có |
| [I11720](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L281) | `H08994` | `(!e.getComplaint().getComplaintId().equals(id))` | `THROW` | Không |
| [I11721](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L284) | `H08994` | `(index < 0 &#124;&#124; index >= images.size())` | `THROW` | Không |
| [I11722](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L31) | `H08996` | `(files == null)` | `RETURN` | Không |
| [I11723](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L32) | `H08996` | `(files.size() > 5)` | `THROW` | Không |
| [I11724](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L34) | `H08996` | `(file.isEmpty() &#124;&#124; file.getSize() > 5L * 1024 * 1024)` | `THROW` | Không |
| [I11725](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L43) | `H08996` | `(!valid)` | `THROW` | Không |
| [I11726](../../src/main/java/org/hlrcs/service/ServiceFeedbackImages.java#L57) | `H08997` | `(content.length() < min &#124;&#124; content.length() > 3000)` | `THROW` | Không |
| [I11732](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L61) | `H09005` | `(!publication.isPublic(row))` | `THROW` | Không |
| [I11733](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L88) | `H09007` | `(stars != null && (stars < 0 &#124;&#124; stars > 5) &#124;&#124; page < 0)` | `THROW` | Không |
| [I11734](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L119) | `H09008` | `(!publication.isPublic(row))` | `THROW` | Không |
| [I11735](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L120) | `H09008` | `(actor.getUserId().equals(row.getProvider().getUserId()))` | `THROW` | Không |
| [I11736](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L121) | `H09008` | `(stars < 0 &#124;&#124; stars > 5)` | `THROW` | Không |
| [I11737](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L122) | `H09008` | `(ratings.existsByService_ServiceIdAndAuthor_UserId(serviceId, actor.getUserId()))` | `THROW` | Không |
| [I11738](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L143) | `H09009` | `(!r.getService().getProvider().getUserId().equals(actor.getUserId()))` | `THROW` | Không |
| [I11739](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L144) | `H09009` | `(r.getReply() != null)` | `THROW` | Không |
| [I11740](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L160) | `H09010` | `(!r.getService().getServiceId().equals(serviceId) &#124;&#124; index < 0 &#124;&#124; index >= r.getImages().size())` | `THROW` | Không |
| [I11743](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L124) | `H09021` | `(….equals(listing.getStatus()) &#124;&#124; listing.getRevision() != revision)` | `THROW` | Không |
| [I11744](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L126) | `H09021` | `(registrations.existsByTargetService_ServiceIdAndStatusIn(serviceId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))` | `THROW` | Không |
| [I11745](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L128) | `H09021` | `(listing.getRegistration() == null)` | `THROW` | Không |
| [I11746](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L155) | `H09022` | `(row.getStatus() != RegistrationStatus.PENDING &#124;&#124; row.getRevision() != revision)` | `THROW` | Không |
| [I11747](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L182) | `H09023` | `(!publication.hasCapability(owner.getUserId()) &#124;&#124; ….equals(listing.getStatus()) &#124;&#124; listing.getRevision() != request.serviceRevision())` | `THROW` | Không |
| [I11748](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L184) | `H09023` | `(registrations.existsByTargetService_ServiceIdAndStatusIn(serviceId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))` | `THROW` | Không |
| [I11749](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L186) | `H09023` | `(request.note().trim().length() < 10)` | `THROW` | Không |
| [I11750](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L188) | `H09023` | `(previous == null)` | `THROW` | Không |
| [I11751](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L195) | `H09023` | `(….equals(request.operation()))` | `IF` | Không |
| [I11752](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L196) | `H09023` | `(request.details() == null)` | `THROW` | Không |
| [I11753](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L199) | `H09023` | `(listings.findByProvider_UserIdOrderByServiceIdDesc(owner.getUserId()).stream().anyMatch((s)->!s.getServiceId().equals(serviceId) && !….equals(s.getStatus()) && s.getServiceName().equalsIgnoreCase(value.serviceName().trim())))` | `THROW` | Không |
| [I11754](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L208) | `H09023` | `(….equals(request.operation()))` | `EXPRESSION_STATEMENT` | Không |
| [I11755](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L214) | `H09023` | `(!….equals(request.operation()))` | `EXPRESSION_STATEMENT` | Không |
| [I11756](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L228) | `H09024` | `(images == null &#124;&#124; images.isEmpty())` | `RETURN` | Không |
| [I11757](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L229) | `H09024` | `(images.size() > 5)` | `THROW` | Không |
| [I11758](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L245) | `H09025` | `(image.isEmpty() &#124;&#124; image.getSize() > 5L * 1024 * 1024)` | `THROW` | Không |
| [I11759](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L253) | `H09025` | `(!valid)` | `THROW` | Không |
| [I11760](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L270) | `H09026` | `((!row.getUser().getUserId().equals(actor.getUserId()) && !Set.of(org.hlrcs.entity.enums.UserRole.STAFF, org.hlrcs.entity.enums.UserRole.ADMIN).contains(actor.getRole())) &#124;&#124; row.getImageContent() == null)` | `THROW` | Không |
| [I11761](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L285) | `H09027` | `(publication.hasCapability(userId))` | `RETURN` | Không |
| [I11762](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L286) | `H09027` | `(registrations.existsByUser_UserIdAndStatusIn(userId, List.of(RegistrationStatus.APPROVED)))` | `RETURN` | Không |
| [I11763](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L287) | `H09027` | `(registrations.existsByUser_UserIdAndStatusIn(userId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))` | `RETURN` | Không |
| [I11764](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L300) | `H09028` | `(value == null &#124;&#124; value.trim().isEmpty())` | `RETURN` | Không |
| [I11765](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L302) | `H09028` | `(unit.length() < 2 &#124;&#124; unit.length() > 20)` | `THROW` | Không |
| [I11766](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L316) | `H09029` | `(value.applicantName().trim().length() < 2 &#124;&#124; value.serviceName().trim().length() < 3 &#124;&#124; value.description().trim().length() < 20)` | `THROW` | Không |
| [I11767](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L320) | `H09029` | `(!phone.matches(…))` | `THROW` | Không |
| [I11768](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L321) | `H09029` | `(….equals(value.pricingType()) ? value.price() != null : value.price() == null &#124;&#124; value.price().signum() <= 0)` | `THROW` | Không |
| [I11769](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L338) | `H09030` | `(images == null &#124;&#124; images.isEmpty())` | `THROW` | Không |
| [I11770](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L341) | `H09030` | `(files == null)` | `EXPRESSION_STATEMENT` | Không |
| [I11771](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L342) | `H09030` | `(files.size() > 5)` | `THROW` | Không |
| [I11772](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L346) | `H09030` | `(!restriction(user.getUserId()).equals(…))` | `THROW` | Không |
| [I11773](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L347) | `H09030` | `(listings.existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot(user.getUserId(), value.serviceName().trim(), …))` | `THROW` | Không |
| [I11774](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L349) | `H09030` | `(registrations.existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn(user.getUserId(), value.serviceName().trim(), List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)))` | `THROW` | Không |
| [I11775](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L378) | `H09031` | `(row.getStatus() != RegistrationStatus.NEEDS_SUPPLEMENT &#124;&#124; row.getRevision() != request.revision())` | `THROW` | Không |
| [I11776](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L381) | `H09031` | `((row.getTargetService() == null && listings.existsByRegistration_RegistrationId(id)) &#124;&#124; (row.getTargetService() != null && (!publication.hasCapability(row.getUser().getUserId()) &#124;&#124; ….equals(row.getTargetService().getStatus()))))` | `THROW` | Không |
| [I11777](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L386) | `H09031` | `(note.length() < 10)` | `THROW` | Không |
| [I11778](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L389) | `H09031` | `(new HashSet<>(keep).size() != keep.size() &#124;&#124; keep.stream().anyMatch((key)->oldFiles.stream().noneMatch((f)->key.equals(f.getDocumentId()))))` | `THROW` | Không |
| [I11779](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L392) | `H09031` | `(oldFiles.stream().filter((f)->keep.contains(f.getDocumentId()) && !ServiceIdentityPolicy.isIdentity(f)).count() + files.size() > 5)` | `THROW` | Không |
| [I11780](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L403) | `H09031` | `(!keep.contains(file.getDocumentId()))` | `EXPRESSION_STATEMENT` | Có |
| [I11781](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L406) | `H09031` | `(!….equals(row.getOperation()))` | `EXPRESSION_STATEMENT` | Không |
| [I11782](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L429) | `H09032` | `(upload == null)` | `CONTINUE` | Không |
| [I11783](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L432) | `H09032` | `(type.equals(old.getDocumentType()))` | `EXPRESSION_STATEMENT` | Không |
| [I11784](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L446) | `H09033` | `(file == null &#124;&#124; file.isEmpty() &#124;&#124; file.getSize() > 10L * 1024 * 1024)` | `THROW` | Không |
| [I11785](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L456) | `H09033` | `(!valid)` | `THROW` | Không |
| [I11786](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L86) | `H09039` | `(!r.getCustomer().getUserId().equals(actor) && !r.getService().getProvider().getUserId().equals(actor))` | `THROW` | Không |
| [I11787](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L113) | `H09041` | `(!publication.isPublic(listing))` | `THROW` | Không |
| [I11788](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L114) | `H09041` | `(listing.getProvider().getUserId().equals(customer.getUserId()))` | `THROW` | Không |
| [I11789](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L115) | `H09041` | `(!input.scheduledAt().toInstant().isAfter(Instant.now()))` | `THROW` | Không |
| [I11790](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L116) | `H09041` | `(input.description().trim().length() < 10)` | `THROW` | Không |
| [I11791](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L139) | `H09042` | `(!r.getService().getProvider().getUserId().equals(actor.getUserId()))` | `THROW` | Không |
| [I11792](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L142) | `H09042` | `(!….equals(r.getStatus()) &#124;&#124; revision != r.getRevision())` | `THROW` | Không |
| [I11793](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L143) | `H09042` | `(!Set.of(…, …).contains(decision))` | `THROW` | Không |
| [I11794](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L145) | `H09042` | `(note.length() > 2000 &#124;&#124; (….equals(decision) && note.length() < 10))` | `THROW` | Không |
| [I11795](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L146) | `H09042` | `(….equals(decision) && (!publication.isPublic(r.getService()) &#124;&#124; !r.getScheduledAt().isAfter(Instant.now())))` | `THROW` | Không |
| [I11796](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L78) | `H09045` | `(!Set.of(UserRole.STAFF, UserRole.ADMIN).contains(actor.getRole()) &#124;&#124; actor.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I11797](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L110) | `H09047` | `(!file.getRegistration().getRegistrationId().equals(id) &#124;&#124; file.getFileContent() == null &#124;&#124; !Set.of(…, …, …, …).contains(Objects.toString(file.getContentType(), …)))` | `THROW` | Không |
| [I11798](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L123) | `H09048` | `(row.getStatus() != RegistrationStatus.PENDING)` | `THROW` | Không |
| [I11799](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L149) | `H09050` | `(!Set.of(…, …).contains(Objects.toString(capabilityDecision, …)) &#124;&#124; !Set.of(…, …).contains(Objects.toString(listingDecision, …)))` | `THROW` | Không |
| [I11800](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L153) | `H09050` | `(approved && note.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I11801](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L154) | `H09050` | `((!approved && note.length() < 10) &#124;&#124; note.length() > 2000)` | `THROW` | Không |
| [I11802](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L155) | `H09050` | `(capabilityDecision.equals(…) && listingDecision.equals(…))` | `THROW` | Không |
| [I11803](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L157) | `H09050` | `(actor.getUserId().equals(row.getUser().getUserId()))` | `THROW` | Không |
| [I11804](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L160) | `H09050` | `(row.getRevision() != revision)` | `THROW` | Không |
| [I11805](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L162) | `H09050` | `(owner.getStatus() != UserStatus.ACTIVE)` | `THROW` | Không |
| [I11806](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L165) | `H09050` | `(target != null && !Objects.equals(target.getProvider().getUserId(), owner.getUserId()))` | `THROW` | Không |
| [I11807](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L167) | `H09050` | `(target != null && ….equals(listingDecision) && (!submissions.canManage(owner.getUserId()) &#124;&#124; ….equals(target.getStatus()) &#124;&#124; !Objects.equals(row.getServiceRevision(), target.getRevision())))` | `THROW` | Không |
| [I11808](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L171) | `H09050` | `(!….equals(row.getOperation()) && (approveCapability &#124;&#124; ….equals(listingDecision)))` | `EXPRESSION_STATEMENT` | Không |
| [I11809](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L173) | `H09050` | `(approveCapability && target == null)` | `IF` | Không |
| [I11810](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L174) | `H09050` | `(!….equals(row.getOperation()) && files.stream().anyMatch((f)->f.getFileContent() == null &#124;&#124; f.getFileContent().length == 0))` | `THROW` | Không |
| [I11811](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L179) | `H09050` | `(!….equals(capability.getStatus()))` | `EXPRESSION_STATEMENT` | Không |
| [I11812](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L181) | `H09050` | `(listingDecision.equals(…))` | `IF` | Không |
| [I11813](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L182) | `H09050` | `(!….equals(row.getOperation()) && listings.findByProvider_UserIdOrderByServiceIdDesc(owner.getUserId()).stream().anyMatch((s)->(target == null &#124;&#124; !s.getServiceId().equals(target.getServiceId())) && !….equals(s.getStatus()) && s.getServiceName().equalsIgnoreCase(row.getServiceName().trim())))` | `THROW` | Không |
| [I11814](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L186) | `H09050` | `(row.getServiceName() == null &#124;&#124; row.getServiceName().isBlank() &#124;&#124; row.getDescription() == null &#124;&#124; row.getDescription().isBlank() &#124;&#124; (row.getServiceArea() == null &#124;&#124; row.getServiceArea().isBlank()) && (row.getCustomServiceAreas() == null &#124;&#124; row.getCustomServiceAreas().isBlank()) &#124;&#124; row.getContactInfo() == null &#124;&#124; row.getContactInfo().isBlank() &#124;&#124; !Set.of(…, …, …).contains(Objects.toString(row.getPricingType(), …)) &#124;&#124; (!….equals(row.getPricingType()) && (row.getPrice() == null &#124;&#124; row.getPrice().signum() <= 0)))` | `THROW` | Không |
| [I11815](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L191) | `H09050` | `(listings.existsByRegistration_RegistrationId(id))` | `THROW` | Không |
| [I11816](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L193) | `H09050` | `(target != null && target.getRegistration() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11817](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L194) | `H09050` | `(….equals(row.getOperation()))` | `EXPRESSION_STATEMENT` | Có |
| [I11818](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L209) | `H09050` | `(row.getTargetService() != null)` | `EXPRESSION_STATEMENT` | Không |
| [I11819](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L237) | `H09051` | `(row.getUser().getUserId().equals(auth.getCurrentUser().getUserId()))` | `THROW` | Không |
| [I11820](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L239) | `H09051` | `(row.getRevision() != revision)` | `THROW` | Không |
| [I11821](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L241) | `H09051` | `(note.length() < 10 &#124;&#124; note.length() > 2000)` | `THROW` | Không |
| [I12411](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L63) | `H10030` | `(decisions.get(0).equals(…) && decisions.get(1).equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12412](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L181) | `H10039` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12413](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L202) | `H10040` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12414](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L213) | `H10041` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12415](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L214) | `H10041` | `(data != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12416](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L265) | `H10046` | `(document)` | `EXPRESSION_STATEMENT` | Không |
| [I12417](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L266) | `H10046` | `(image != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12418](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L268) | `H10046` | `(!path.endsWith(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12419](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L548) | `H10059` | `(publicRow.path(…).asInt() == id)` | `EXPRESSION_STATEMENT` | Không |
| [I12420](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L591) | `H10061` | `(token != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12421](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L769) | `H10069` | `(pricingType.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12645](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L127) | `H10359` | `(scenario.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12646](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L247) | `H10364` | `(scenario.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12647](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L306) | `H10367` | `(evidence != null)` | `VARIABLE` | Không |
| [I12648](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L93) | `H10400` | `(f.has(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12649](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L104) | `H10401` | `(input.isNull())` | `RETURN` | Không |
| [I12650](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L111) | `H10401` | `(f.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Có |
| [I12651](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L144) | `H10403` | `(pre.has(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12652](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L145) | `H10403` | `(pre.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Không |
| [I12653](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L146) | `H10403` | `(pre.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Không |
| [I12654](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L152) | `H10403` | `(pre.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Không |
| [I12655](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L166) | `H10403` | `(authentication.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12656](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L167) | `H10403` | `(authentication.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12657](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L184) | `H10403` | `(images != null)` | `ENHANCED_FOR_LOOP` | Không |
| [I12658](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L188) | `H10403` | `(pre.has(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12659](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L191) | `H10403` | `(pre.path(…).asText().equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12660](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L201) | `H10403` | `(!expected.get(…).isNull())` | `VARIABLE` | Không |
| [I12661](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L205) | `H10403` | `(thrown instanceof AppException app)` | `EXPRESSION_STATEMENT` | Không |
| [I12662](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L206) | `H10403` | `(!failure.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I12663](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L207) | `H10403` | `(helperFailure != null)` | `EXPRESSION_STATEMENT` | Không |
| [I12664](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L230) | `H10403` | `(pre.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Có |
| [I12665](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L231) | `H10403` | `(!authentication.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12666](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L232) | `H10403` | `(!items.isEmpty())` | `VARIABLE` | Không |
| [I12667](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L235) | `H10403` | `(op.equals(…) &#124;&#124; op.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12668](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L236) | `H10403` | `(op.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12669](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L238) | `H10403` | `(!op.equals(…) && !op.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12670](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L100) | `H10407` | `(ServiceIdentityPolicy.isIdentity(row))` | `RETURN` | Không |
| [I12671](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L132) | `H10407` | `(!expected.path(…).isNull())` | `VARIABLE` | Có |
| [I12672](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L136) | `H10407` | `(!expected.path(…).isNull())` | `EXPRESSION_STATEMENT` | Không |
| [I12673](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L137) | `H10407` | `(error instanceof AppException app)` | `EXPRESSION_STATEMENT` | Không |
| [I12674](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L140) | `H10407` | `(!fault.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I12675](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L185) | `H10407` | `(pre.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Không |
| [I12676](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L219) | `H10409` | `(specs.isNull())` | `RETURN` | Không |
| [I12677](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L222) | `H10409` | `(spec.isNull())` | `EXPRESSION_STATEMENT` | Không |
| [I12678](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L229) | `H10409` | `(spec.path(…).asBoolean())` | `EXPRESSION_STATEMENT` | Có |
| [I12679](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L113) | `H10411` | `(expected.equals(…))` | `EXPRESSION_STATEMENT` | Có |
| [I12680](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L115) | `H10411` | `(failure != null)` | `VARIABLE` | Có |
| [I12681](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L267) | `H10414` | `(status == NEEDS_SUPPLEMENT)` | `EXPRESSION_STATEMENT` | Không |
| [I12682](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L292) | `H10414` | `(expected.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12683](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L296) | `H10414` | `(expected.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12684](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L315) | `H10414` | `((expected.equals(…) &#124;&#124; expected.equals(…)) && !fixture.equals(…))` | `VARIABLE` | Có |
| [I12685](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L322) | `H10414` | `(fixture.equals(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12686](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L391) | `H10418` | `(evidence != null)` | `VARIABLE` | Không |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L03466 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L33) | `H01017` | `event` | — | 36 |
| [L03467 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L37) | `H01017` | `area` | `STANDARD_SERVICE_AREAS.map` | 42 |
| [L03468 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L38) | `H01017` | `event` | — | 41 |
| [L03469 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L39) | `H01017` | `item` | `selected.filter` | 39 |
| [L03470 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L43) | `H01017` | `event` | — | 46 |
| [L03471 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L50) | `H01017` | `event` | — | 50 |
| [L03472 ServiceAreaSelect.jsx](../../frontend/src/components/ServiceAreaSelect.jsx#L50) | `H01017` | — | — | 50 |
| [L03474 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L56) | `H01022` | — | — | 56 |
| [L03475 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L59) | `H01022` | — | — | 59 |
| [L03476 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L59) | `H01022` | `e` | — | 59 |
| [L03477 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L115) | `H01025` | — | `useEffect` | 120 |
| [L03478 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L117) | `H01025` | `d` | `api.complaint(id, controller.signal).then` | 117 |
| [L03479 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L118) | `H01025` | `err` | `api.complaint(id, controller.signal).then(d => { if (!controller.signal.aborted) { setData(d); setAction(…); } }) .catch` | 118 |
| [L03480 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L118) | `H01025` | — | `api.complaint(id, controller.signal).then(d => { if (!controller.signal.aborted) { setData(d); setAction(…); } }) .catch(err => { if (!controller.` | 118 |
| [L03481 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L119) | `H01025` | — | — | 119 |
| [L03482 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L121) | `H01025` | `signal` | `useServiceLive` | 121 |
| [L03483 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L121) | `H01025` | `fresh` | `useServiceLive` | 121 |
| [L03484 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L136) | `H01026` | `value` | `setReload` | 136 |
| [L03485 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L139) | `H01025` | `event` | `data?.history.slice().reverse().find` | 139 |
| [L03486 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L147) | `H01025` | `event` | `[...data.history].reverse().find` | 147 |
| [L03487 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L154) | `H01025` | `event` | `data.history.some` | 154 |
| [L03488 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L154) | `H01025` | — | `() => { const reply = [...data.history].reverse().find(event => event.action === …); return <><p className=…>{reply.content}</p><FeedbackImages ur` | 154 |
| [L03489 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L154) | `H01025` | `event` | `[...data.history].reverse().find` | 154 |
| [L03490 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L157) | `H01025` | `event` | `data.history.map` | 157 |
| [L03491 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L161) | `H01025` | — | — | 161 |
| [L03492 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L167) | `H01025` | `[value, label, hint, icon]` | `[ […, …, …, …], […, …, …, …], ].map` | 169 |
| [L03493 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L168) | `H01025` | `e` | — | 168 |
| [L03494 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L171) | `H01025` | — | — | 171 |
| [L03495 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L171) | `H01025` | `e` | — | 171 |
| [L03496 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L173) | `H01025` | `e` | — | 173 |
| [L03497 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L196) | `H01027` | — | `useState` | 200 |
| [L03498 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L204) | `H01027` | — | `useEffect` | 209 |
| [L03499 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L206) | `H01027` | `data` | `api.complaints(scope, controller.signal).then` | 206 |
| [L03500 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L207) | `H01027` | `err` | `api.complaints(scope, controller.signal).then(data => { if (!controller.signal.aborted) setRows(data); }) .catch` | 207 |
| [L03501 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L207) | `H01027` | — | `api.complaints(scope, controller.signal).then(data => { if (!controller.signal.aborted) setRows(data); }) .catch(err => { if (!controller.signal.a` | 207 |
| [L03502 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L208) | `H01027` | — | — | 208 |
| [L03503 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L210) | `H01027` | `signal` | `useServiceLive` | 210 |
| [L03504 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L210) | `H01027` | `fresh` | `useServiceLive` | 210 |
| [L03505 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L216) | `H01028` | `n` | `setReload` | 216 |
| [L03506 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L217) | `H01027` | — | — | 217 |
| [L03507 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L218) | `H01027` | `row` | `rows.filter` | 218 |
| [L03508 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L221) | `H01027` | `row` | `rows.some` | 221 |
| [L03509 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L221) | `H01027` | `row` | `rows.filter` | 221 |
| [L03510 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L222) | `H01027` | `[value, label]` | `Object.entries(complaintLabels).map` | 222 |
| [L03511 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L222) | `H01027` | — | — | 222 |
| [L03512 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L222) | `H01027` | `row` | `rows.filter` | 222 |
| [L03513 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L225) | `H01027` | `row` | `filtered.map` | 225 |
| [L03514 ServiceComplaints.jsx](../../frontend/src/components/ServiceComplaints.jsx#L225) | `H01027` | — | — | 225 |
| [L03518 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L28) | `H01033` | — | `useEffect` | 31 |
| [L03519 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L29) | `H01033` | `file` | `images.map` | 29 |
| [L03520 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L30) | `H01033` | — | — | 30 |
| [L03521 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L30) | `H01033` | `url` | `urls.forEach` | 30 |
| [L03522 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L34) | `H01033` | `e` | — | 37 |
| [L03523 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L39) | `H01033` | `url, i` | `previews.map` | 39 |
| [L03524 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L39) | `H01033` | — | — | 39 |
| [L03525 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L39) | `H01033` | `_, index` | `images.filter` | 39 |
| [L03526 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L53) | `H01034` | — | `useEffect` | 59 |
| [L03527 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L56) | `H01034` | `blob` | `api.image(url, controller.signal).then` | 56 |
| [L03528 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L57) | `H01034` | `err` | `api.image(url, controller.signal).then(blob => { if (!controller.signal.aborted) { objectUrl = URL.createObjectURL(blob); setSrc(objectUrl); } })` | 57 |
| [L03529 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L58) | `H01034` | — | — | 58 |
| [L03530 ServiceFeedbackMedia.jsx](../../frontend/src/components/ServiceFeedbackMedia.jsx#L69) | `H01035` | `url, i` | `urls.map` | 69 |
| [L03566 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L46) | `H01049` | — | `useEffect` | 52 |
| [L03567 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L48) | `H01049` | `[data, listings]` | `Promise.all([api.mine(controller.signal), api.services(controller.signal)]).then` | 48 |
| [L03568 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L49) | `H01049` | `err` | `Promise.all([api.mine(controller.signal), api.services(controller.signal)]).then(([data, listings]) => { if (!controller.signal.aborted) { setRows` | 49 |
| [L03569 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L50) | `H01049` | — | `Promise.all([api.mine(controller.signal), api.services(controller.signal)]).then(([data, listings]) => { if (!controller.signal.aborted) { setRows` | 50 |
| [L03570 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L51) | `H01049` | — | — | 51 |
| [L03571 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L53) | `H01049` | `signal` | `useServiceLive` | 53 |
| [L03572 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L53) | `H01049` | `[data, listings]` | `useServiceLive` | 53 |
| [L03573 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L54) | `H01049` | `row` | `rows.some` | 54 |
| [L03574 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L54) | `H01049` | `row` | `rows.some` | 54 |
| [L03575 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L61) | `H01050` | `row` | `rows.some` | 61 |
| [L03576 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L62) | `H01049` | `row` | `services.filter` | 62 |
| [L03577 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L69) | `H01051` | `v` | `setRevision` | 69 |
| [L03578 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L87) | `H01049` | — | — | 87 |
| [L03579 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L90) | `H01049` | — | — | 90 |
| [L03580 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L93) | `H01049` | — | — | 93 |
| [L03581 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L95) | `H01049` | — | — | 95 |
| [L03582 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L95) | `H01049` | `v` | `setRevision` | 95 |
| [L03583 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L97) | `H01049` | `row` | `visibleServices.map` | 97 |
| [L03584 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L97) | `H01049` | — | — | 97 |
| [L03585 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L97) | `H01049` | — | — | 97 |
| [L03586 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L100) | `H01049` | `row` | `rows.map` | 100 |
| [L03587 ServiceManagement.jsx](../../frontend/src/components/ServiceManagement.jsx#L100) | `H01049` | — | — | 100 |
| [L03596 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L32) | `H01056` | — | `useEffect` | 35 |
| [L03597 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L33) | `H01056` | `file` | `images.map` | 33 |
| [L03598 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L34) | `H01056` | — | — | 34 |
| [L03599 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L34) | `H01056` | `url` | `urls.forEach` | 34 |
| [L03600 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L50) | `H01056` | `e` | — | 50 |
| [L03601 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L50) | `H01056` | `e` | — | 50 |
| [L03602 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L50) | `H01056` | `e` | — | 50 |
| [L03603 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L51) | `H01056` | `e` | — | 51 |
| [L03604 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L56) | `H01056` | `url, i` | `previews.map` | 58 |
| [L03605 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L57) | `H01056` | — | — | 57 |
| [L03606 ServiceRatingUpload.jsx](../../frontend/src/components/ServiceRatingUpload.jsx#L57) | `H01056` | `_, index` | `images.filter` | 57 |
| [L03607 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L52) | `H01059` | `n` | `[1, 2, 3, 4, 5].map` | 62 |
| [L03608 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L78) | `H01060` | `part` | `parts.slice(-2).map` | 78 |
| [L03609 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L118) | `H01061` | `value` | `levels.map` | 149 |
| [L03610 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L127) | `H01061` | — | — | 127 |
| [L03611 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L170) | `H01062` | — | — | 170 |
| [L03612 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L172) | `H01062` | `value` | `[1, 2, 3, 4, 5].map` | 192 |
| [L03613 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L176) | `H01062` | — | — | 176 |
| [L03614 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L185) | `H01062` | `e` | — | 185 |
| [L03615 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L186) | `H01062` | — | — | 186 |
| [L03616 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L187) | `H01062` | — | — | 187 |
| [L03617 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L281) | `H01063` | `e` | — | 281 |
| [L03618 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L334) | `H01065` | — | `useEffect` | 353 |
| [L03619 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L340) | `H01065` | `result` | `api.ratings(service.serviceId, stars, page, c.signal) .then` | 345 |
| [L03620 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L346) | `H01065` | `err` | `api.ratings(service.serviceId, stars, page, c.signal) .then(result => { if (!c.signal.aborted) { setData(result); onSummaryChange?.(result ? { ave` | 348 |
| [L03621 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L349) | `H01065` | — | `api.ratings(service.serviceId, stars, page, c.signal) .then(result => { if (!c.signal.aborted) { setData(result); onSummaryChange?.(result ? { ave` | 351 |
| [L03622 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L352) | `H01065` | — | — | 352 |
| [L03623 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L356) | `H01065` | `signal` | `useServiceLive` | 356 |
| [L03624 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L357) | `H01065` | `result` | `useServiceLive` | 362 |
| [L03625 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L388) | `H01066` | `n` | `setReload` | 388 |
| [L03626 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L391) | `H01066` | `n` | `setReload` | 391 |
| [L03627 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L414) | `H01065` | `val` | — | 417 |
| [L03628 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L423) | `H01065` | `value` | `filterValues.map` | 442 |
| [L03629 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L432) | `H01065` | — | — | 435 |
| [L03630 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L456) | `H01065` | — | — | 456 |
| [L03631 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L456) | `H01065` | `n` | `setReload` | 456 |
| [L03632 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L477) | `H01065` | `row` | `data.items.map` | 484 |
| [L03633 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L482) | `H01065` | — | — | 482 |
| [L03634 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L482) | `H01065` | `n` | `setReload` | 482 |
| [L03635 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L493) | `H01065` | — | — | 493 |
| [L03636 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L493) | `H01065` | `p` | `setPage` | 493 |
| [L03637 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L503) | `H01065` | — | — | 503 |
| [L03638 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L503) | `H01065` | `p` | `setPage` | 503 |
| [L03639 ServiceRatings.jsx](../../frontend/src/components/ServiceRatings.jsx#L551) | `H01065` | `e` | — | 551 |
| [L03640 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L64) | `H01067` | — | `useEffect` | 64 |
| [L03641 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L64) | `H01067` | — | — | 64 |
| [L03642 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L68) | `H01067` | — | `useEffect` | 68 |
| [L03643 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L68) | `H01067` | `file` | `image.map` | 68 |
| [L03644 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L68) | `H01067` | — | — | 68 |
| [L03645 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L68) | `H01067` | `url` | `urls.forEach` | 68 |
| [L03646 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L86) | `H01067` | — | `useEffect` | 92 |
| [L03647 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L93) | `H01067` | — | `useEffect` | 98 |
| [L03648 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L106) | `H01068` | `previous` | `setFieldErrors` | 106 |
| [L03649 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L130) | `H01070` | `side` | `identitySides.some` | 130 |
| [L03650 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L131) | `H01067` | `doc` | `previousDocuments.filter` | 131 |
| [L03651 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L132) | `H01067` | `doc` | `previousDocuments.filter` | 132 |
| [L03652 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L133) | `H01067` | `doc` | `generalDocuments.filter` | 133 |
| [L03653 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L136) | `H01067` | — | `useEffect` | 155 |
| [L03654 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `H01067` | `rows` | `api.mine(controller.signal).then` | 140 |
| [L03655 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `H01067` | `row` | `rows.find` | 140 |
| [L03656 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `H01067` | `[rows, current]` | `Promise.all([api.categories(controller.signal), (applicationId ? api.mine(controller.signal).then(rows => { const registration = rows.find(row =>` | 152 |
| [L03657 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L143) | `H01067` | `doc` | `(current.registration?.documents&#124;&#124;[]).map` | 143 |
| [L03658 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L146) | `H01067` | `previous` | `setForm` | 146 |
| [L03659 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L146) | `H01067` | `key` | `Object.keys(previous).map` | 146 |
| [L03660 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L149) | `H01067` | `previous` | `setForm` | 149 |
| [L03661 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L149) | `H01067` | `key` | `Object.keys(previous).map` | 149 |
| [L03662 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L152) | `H01067` | `err` | `Promise.all([api.categories(controller.signal), (applicationId ? api.mine(controller.signal).then(rows => { const registration = rows.find(row =>` | 152 |
| [L03663 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L153) | `H01067` | — | `Promise.all([api.categories(controller.signal), (applicationId ? api.mine(controller.signal).then(rows => { const registration = rows.find(row =>` | 153 |
| [L03664 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L154) | `H01067` | — | — | 154 |
| [L03665 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `H01067` | `signal` | `useServiceLive` | 156 |
| [L03666 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `H01067` | `rows` | `api.mine(signal).then` | 156 |
| [L03667 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `H01067` | `row` | `rows.find` | 156 |
| [L03668 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `H01067` | `fresh` | `useServiceLive` | 159 |
| [L03669 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L157) | `H01067` | `v` | `setReload` | 157 |
| [L03670 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L161) | `H01067` | — | `useEffect` | 168 |
| [L03671 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L163) | `H01067` | — | `setTimeout` | 166 |
| [L03672 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L165) | `H01067` | `previous` | `setFieldErrors` | 165 |
| [L03673 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L165) | `H01067` | `[key]` | `Object.entries(errors).filter` | 165 |
| [L03674 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L167) | `H01067` | — | — | 167 |
| [L03675 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L185) | `H01072` | `previous` | `setForm` | 185 |
| [L03676 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L185) | `H01072` | `item` | `categories.find` | 185 |
| [L03677 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L201) | `H01073` | `previous` | `setFieldErrors` | 201 |
| [L03678 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L254) | `H01075` | — | `setTimeout` | 254 |
| [L03679 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L270) | `H01067` | — | — | 270 |
| [L03680 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L270) | `H01067` | `v` | `setReload` | 270 |
| [L03681 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L291) | `H01067` | `doc` | `row.documents.map` | 293 |
| [L03682 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L291) | `H01067` | — | — | 291 |
| [L03683 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L296) | `H01067` | — | — | 296 |
| [L03684 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L296) | `H01067` | `value` | `setReload` | 296 |
| [L03685 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L298) | `H01067` | `event` | — | 298 |
| [L03686 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L301) | `H01067` | `e` | — | 306 |
| [L03687 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) | `H01067` | `url, index` | `preview.map` | 307 |
| [L03688 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) | `H01067` | — | — | 307 |
| [L03689 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) | `H01067` | `previous` | `setImage` | 307 |
| [L03690 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) | `H01067` | `_, i` | `previous.filter` | 307 |
| [L03691 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L310) | `H01067` | `cat` | `categories.map` | 310 |
| [L03692 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | `H01067` | `event` | — | 313 |
| [L03693 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | `H01067` | `value` | `PRICE_UNITS.map` | 313 |
| [L03694 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | `H01077` | `previous` | `setForm` | 313 |
| [L03695 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L318) | `H01067` | `name, file` | — | 318 |
| [L03696 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L318) | `H01067` | `previous` | `setIdentity` | 318 |
| [L03697 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L319) | `H01067` | `e` | — | 319 |
| [L03698 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L322) | `H01067` | `event` | — | 327 |
| [L03699 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L324) | `H01067` | `file` | `files.map` | 324 |
| [L03700 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L325) | `H01067` | `old` | `setFieldErrors` | 325 |
| [L03701 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L328) | `H01067` | `file, index` | `documents.map` | 330 |
| [L03702 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L329) | `H01067` | — | — | 329 |
| [L03703 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L329) | `H01067` | `old` | `setDocuments` | 329 |
| [L03704 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L329) | `H01067` | `_, i` | `old.filter` | 329 |
| [L03705 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L331) | `H01067` | `doc` | `generalDocuments.map` | 335 |
| [L03706 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L332) | `H01067` | `event` | — | 333 |
| [L03707 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L333) | `H01067` | `old` | `setRetained` | 333 |
| [L03708 ServiceRegistrationModal.jsx](../../frontend/src/components/ServiceRegistrationModal.jsx#L333) | `H01067` | `id` | `old.filter` | 333 |
| [L03709 ServiceRequestModal.jsx](../../frontend/src/components/ServiceRequestModal.jsx#L29) | `H01078` | — | `useEffect` | 32 |
| [L03710 ServiceRequestModal.jsx](../../frontend/src/components/ServiceRequestModal.jsx#L50) | `H01078` | — | — | 50 |
| [L03711 ServiceRequestModal.jsx](../../frontend/src/components/ServiceRequestModal.jsx#L55) | `H01078` | `value` | — | 55 |
| [L03712 ServiceRequestModal.jsx](../../frontend/src/components/ServiceRequestModal.jsx#L56) | `H01078` | `value` | — | 56 |
| [L03713 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L55) | `H01082` | — | `useEffect` | 76 |
| [L03714 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L58) | `H01082` | `profile` | `authApi.me(controller.signal).then` | 72 |
| [L03715 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L61) | `H01082` | `previous` | `setForm` | 70 |
| [L03716 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L72) | `H01082` | — | `authApi.me(controller.signal).then(profile => { if (controller.signal.aborted &#124;&#124; profile.userId !== user.userId) return; const contact = { contact` | 74 |
| [L03717 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L75) | `H01082` | — | — | 75 |
| [L03718 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L85) | `H01082` | `_, i` | `Array.from` | 85 |
| [L03719 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L86) | `H01082` | `_, i` | `Array.from` | 86 |
| [L03720 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L110) | `H01084` | `key` | `Object.keys(next).some` | 110 |
| [L03721 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L110) | `H01084` | `previous` | `setFieldErrors` | 110 |
| [L03722 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L117) | `H01085` | `previous` | `setFieldErrors` | 117 |
| [L03723 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L149) | `H01082` | — | — | 149 |
| [L03724 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L149) | `H01082` | `e` | — | 149 |
| [L03725 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L150) | `H01082` | — | — | 150 |
| [L03726 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L150) | `H01082` | `e` | — | 150 |
| [L03727 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L151) | `H01082` | — | — | 151 |
| [L03728 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L151) | `H01082` | `e` | — | 151 |
| [L03729 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L152) | `H01082` | — | — | 152 |
| [L03730 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L152) | `H01082` | `e` | — | 152 |
| [L03731 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L153) | `H01082` | `e` | — | 153 |
| [L03732 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L154) | `H01082` | `e` | — | 154 |
| [L03733 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L154) | `H01082` | `h` | `hours.map` | 154 |
| [L03734 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L155) | `H01082` | `e` | — | 155 |
| [L03735 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L155) | `H01082` | `m` | `minutes.map` | 155 |
| [L03736 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L157) | `H01082` | `e` | — | 157 |
| [L03737 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L188) | `H01088` | — | `useEffect` | 194 |
| [L03738 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L190) | `H01088` | `data` | `api[mode] (controller.signal).then` | 190 |
| [L03739 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L191) | `H01088` | `err` | `api[mode] (controller.signal).then(data => { if (!controller.signal.aborted) setRows(data); }) .catch` | 191 |
| [L03740 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L192) | `H01088` | — | `api[mode] (controller.signal).then(data => { if (!controller.signal.aborted) setRows(data); }) .catch(err => { if (!controller.signal.aborted) setE` | 192 |
| [L03741 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L193) | `H01088` | — | — | 193 |
| [L03742 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L195) | `H01088` | `signal` | `useServiceLive` | 195 |
| [L03743 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L195) | `H01088` | `data` | `useServiceLive` | 195 |
| [L03744 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L210) | `H01089` | `previous` | `setRows` | 210 |
| [L03745 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L210) | `H01089` | `row` | `previous.map` | 210 |
| [L03746 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L214) | `H01088` | — | — | 214 |
| [L03747 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L217) | `H01088` | — | — | 217 |
| [L03748 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L218) | `H01088` | — | — | 218 |
| [L03749 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L223) | `H01088` | `row` | `rows.map` | 232 |
| [L03750 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L230) | `H01088` | — | — | 230 |
| [L03751 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L230) | `H01088` | — | — | 230 |
| [L03752 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L234) | `H01088` | — | — | 234 |
| [L03753 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L237) | `H01088` | `e` | — | 237 |
| [L03754 ServiceRequests.jsx](../../frontend/src/components/ServiceRequests.jsx#L238) | `H01088` | — | — | 238 |
| [L05326 ServiceDetailView.jsx](../../frontend/src/components/services/ServiceDetailView.jsx#L46) | `H01731` | `part` | `parts.slice(-2).map` | 46 |
| [L05327 ServiceDetailView.jsx](../../frontend/src/components/services/ServiceDetailView.jsx#L210) | `H01734` | `item` | `areas.map` | 212 |
| [L05328 ServiceDetailView.jsx](../../frontend/src/components/services/ServiceDetailView.jsx#L280) | `H01734` | — | — | 280 |
| [L05329 ServiceDetailView.jsx](../../frontend/src/components/services/ServiceDetailView.jsx#L365) | `H01734` | — | — | 365 |
| [L07858 StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L26) | `H02590` | `[value, [label, tone]]` | `[[…, […, …]], ...Object.entries(statuses)].map` | 26 |
| [L07859 StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L26) | `H02590` | `row` | `rows.filter` | 26 |
| [L07860 StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L29) | `H02590` | — | — | 29 |
| [L07861 StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L30) | `H02590` | `row` | `filtered.map` | 38 |
| [L07862 StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L36) | `H02590` | — | — | 36 |
| [L07863 StaffServiceComplaintsPage.jsx](../../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx#L45) | `H02591` | `props` | — | 45 |
| [L14156 PublicServiceController.java](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L75) | `H06357` | `/*missing*/ i` | — | 75 |
| [L14157 PublicServiceController.java](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L90) | `H06358` | — | — | 90 |
| [L14158 PublicServiceController.java](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L122) | `H06360` | `/*missing*/ c` | — | 122 |
| [L14159 PublicServiceController.java](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L136) | `H06361` | — | — | 136 |
| [L14161 ServiceRegistrationController.java](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L76) | `H06448` | `/*missing*/ c` | — | 76 |
| [L14889 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L39) | `H08976` | `/*missing*/ match` | — | 39 |
| [L14890 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L50) | `H08977` | `/*missing*/ s` | — | 50 |
| [L14891 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L62) | `H08978` | `/*missing*/ s` | — | 62 |
| [L14892 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L66) | `H08978` | `/*missing*/ s` | — | 66 |
| [L14893 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L74) | `H08978` | `/*missing*/ s` | — | 74 |
| [L14894 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L81) | `H08978` | `/*missing*/ s` | — | 81 |
| [L14895 ServiceAreaPolicy.java](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L86) | `H08978` | `/*missing*/ s` | — | 86 |
| [L14896 ServiceComplaintService.java](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L118) | `H08986` | `/*missing*/ i` | — | 118 |
| [L14897 ServiceComplaintService.java](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L152) | `H08988` | `/*missing*/ e` | — | 153 |
| [L14899 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L97) | `H09019` | `/*missing*/ listing` | — | 97 |
| [L14900 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L98) | `H09019` | `/*missing*/ listing` | — | 98 |
| [L14901 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L122) | `H09021` | `/*missing*/ s` | — | 122 |
| [L14902 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L123) | `H09021` | — | — | 123 |
| [L14903 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L152) | `H09022` | `/*missing*/ r` | — | 152 |
| [L14904 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L153) | `H09022` | — | — | 153 |
| [L14905 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L180) | `H09023` | `/*missing*/ s` | — | 180 |
| [L14906 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L181) | `H09023` | — | — | 181 |
| [L14907 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L199) | `H09023` | `/*missing*/ s` | — | 200 |
| [L14908 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L202) | `H09023` | — | — | 202 |
| [L14909 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L207) | `H09023` | `/*missing*/ i` | — | 207 |
| [L14910 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L268) | `H09026` | — | — | 268 |
| [L14911 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L343) | `H09030` | — | — | 343 |
| [L14912 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L345) | `H09030` | — | — | 345 |
| [L14913 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L376) | `H09031` | `/*missing*/ r` | — | 376 |
| [L14914 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L377) | `H09031` | — | — | 377 |
| [L14915 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L389) | `H09031` | `/*missing*/ key` | — | 389 |
| [L14916 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L389) | `H09031` | `/*missing*/ f` | — | 389 |
| [L14917 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L392) | `H09031` | `/*missing*/ f` | — | 392 |
| [L14918 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L396) | `H09031` | — | — | 396 |
| [L14919 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L476) | `H09034` | `/*missing*/ d` | — | 476 |
| [L14920 ServiceRegistrationService.java](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L497) | `H09035` | — | — | 497 |
| [L14921 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L66) | `H09044` | — | — | 66 |
| [L14922 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L94) | `H09046` | `/*missing*/ l` | — | 94 |
| [L14923 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L109) | `H09047` | — | — | 109 |
| [L14924 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L156) | `H09050` | — | — | 156 |
| [L14925 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L174) | `H09050` | `/*missing*/ f` | — | 174 |
| [L14926 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L176) | `H09050` | — | — | 176 |
| [L14927 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L177) | `H09050` | `/*missing*/ c` | — | 177 |
| [L14928 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L178) | `H09050` | — | — | 178 |
| [L14929 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L183) | `H09050` | `/*missing*/ s` | — | 184 |
| [L14930 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L207) | `H09050` | `/*missing*/ f` | — | 207 |
| [L14931 ServiceReviewService.java](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L236) | `H09051` | — | — | 236 |
| [L15294 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L106) | `H10032` | — | — | 106 |
| [L15295 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L107) | `H10032` | — | — | 107 |
| [L15296 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L401) | `H10055` | `/*missing*/ l` | — | 401 |
| [L15297 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L425) | `H10056` | — | — | 427 |
| [L15298 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L428) | `H10056` | — | — | 430 |
| [L15299 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L492) | `H10058` | — | — | 492 |
| [L15300 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L495) | `H10058` | `/*missing*/ r` | — | 495 |
| [L15301 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L643) | `H10063` | — | — | 643 |
| [L15302 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L661) | `H10064` | — | — | 661 |
| [L15303 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L662) | `H10064` | — | — | 662 |
| [L15304 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L694) | `H10065` | `/*missing*/ s` | — | 694 |
| [L15305 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L719) | `H10066` | `/*missing*/ log` | — | 719 |
| [L15306 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L748) | `H10068` | — | — | 751 |
| [L15307 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L753) | `H10068` | — | — | 756 |
| [L15308 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L904) | `H10075` | — | — | 907 |
| [L15309 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L997) | `H10081` | — | — | 997 |
| [L15310 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1084) | `H10084` | — | — | 1084 |
| [L15311 ServiceRegistrationTests.java](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1172) | `H10088` | — | — | 1172 |
| [L15697 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L83) | `H10357` | `/*missing*/ call` | — | 87 |
| [L15698 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L100) | `H10358` | — | — | 100 |
| [L15699 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L101) | `H10358` | — | — | 101 |
| [L15700 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L103) | `H10358` | `/*missing*/ saved` | — | 104 |
| [L15701 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L130) | `H10359` | — | — | 130 |
| [L15702 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L151) | `H10360` | — | — | 151 |
| [L15703 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L152) | `H10360` | — | — | 152 |
| [L15704 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L154) | `H10360` | — | — | 154 |
| [L15705 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L169) | `H10361` | — | — | 169 |
| [L15706 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L202) | `H10362` | — | — | 202 |
| [L15707 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L216) | `H10363` | `/*missing*/ call` | — | 220 |
| [L15708 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L224) | `H10363` | — | — | 224 |
| [L15709 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L225) | `H10363` | — | — | 225 |
| [L15710 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L227) | `H10363` | `/*missing*/ saved` | — | 230 |
| [L15711 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L251) | `H10364` | — | — | 251 |
| [L15712 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L272) | `H10365` | — | — | 272 |
| [L15713 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L273) | `H10365` | — | — | 273 |
| [L15714 ServiceFeedbackUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L275) | `H10365` | — | — | 275 |
| [L15723 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L53) | `H10396` | `/*missing*/ c` | — | 53 |
| [L15724 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L151) | `H10403` | `/*missing*/ x` | — | 151 |
| [L15725 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L152) | `H10403` | `/*missing*/ x` | — | 152 |
| [L15726 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L154) | `H10403` | `/*missing*/ x` | — | 154 |
| [L15727 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L185) | `H10403` | — | — | 185 |
| [L15728 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L186) | `H10403` | — | — | 186 |
| [L15729 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L191) | `H10403` | — | — | 191 |
| [L15730 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L192) | `H10403` | — | — | 192 |
| [L15731 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L194) | `H10403` | — | — | 200 |
| [L15732 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L235) | `H10403` | — | — | 235 |
| [L15733 ServiceRatingFlowUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L236) | `H10403` | — | — | 236 |
| [L15734 ServiceRegistrationSubmitUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L46) | `H10405` | `/*missing*/ row` | — | 46 |
| [L15735 ServiceRegistrationSubmitUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L95) | `H10407` | `/*missing*/ inv` | — | 97 |
| [L15736 ServiceRegistrationSubmitUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L98) | `H10407` | `/*missing*/ inv` | — | 102 |
| [L15737 ServiceRegistrationSubmitUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L103) | `H10407` | `/*missing*/ inv` | — | 103 |
| [L15738 ServiceRegistrationSubmitUnitTest.java](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L133) | `H10407` | — | — | 133 |
| [L15739 ServiceReviewUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L114) | `H10411` | — | — | 114 |
| [L15740 ServiceReviewUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L117) | `H10411` | — | — | 117 |
| [L15741 ServiceReviewUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L118) | `H10411` | — | — | 118 |
| [L15742 ServiceReviewUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L259) | `H10414` | `/*missing*/ title` | — | 259 |
| [L15743 ServiceReviewUnitTests.java](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L259) | `H10414` | `/*missing*/ content` | — | 259 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H01017 | [areaList](../../frontend/src/components/ServiceAreaSelect.jsx#L22) | `value` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L34) | `…, event.target.checked ? ALL_SERVICE_AREAS : …` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L35) | `…, false` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L35) | `…, …` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L40) | `…, next.join(…)` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L44) | `…, event.target.checked` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L45) | `…, …` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L50) | `…, event.target.value` |
| H01017 | [update](../../frontend/src/components/ServiceAreaSelect.jsx#L50) | `…, areaList(customValue).join(…)` |
| H01017 | [areaList](../../frontend/src/components/ServiceAreaSelect.jsx#L50) | `customValue` |
| H01022 | [useAuth](../../frontend/src/components/ServiceComplaints.jsx#L30) | — |
| H01023 | [api.report](../../frontend/src/components/ServiceComplaints.jsx#L53) | `service.serviceId, content.trim(), images` |
| H01025 | [useServiceLive](../../frontend/src/components/ServiceComplaints.jsx#L121) | `signal => api.complaint(id, signal), fresh => { setData(fresh); setLoading(false); }, { enabled: !busy, identity: id }` |
| H01026 | [api.explain](../../frontend/src/components/ServiceComplaints.jsx#L134) | `id, data.complaint.revision, content.trim(), images` |
| H01026 | [api.decide](../../frontend/src/components/ServiceComplaints.jsx#L134) | `id, data.complaint.revision, action, content.trim()` |
| H01027 | [api.complaints](../../frontend/src/components/ServiceComplaints.jsx#L206) | `scope, controller.signal` |
| H01027 | [useServiceLive](../../frontend/src/components/ServiceComplaints.jsx#L210) | `signal => api.complaints(scope, signal), fresh => { setRows(fresh); setError(…); setLoading(false); }, { identity: scope }` |
| H01027 | [api.complaints](../../frontend/src/components/ServiceComplaints.jsx#L210) | `scope, signal` |
| H01033 | [feedbackImageError](../../frontend/src/components/ServiceFeedbackMedia.jsx#L36) | `next` |
| H01034 | [api.image](../../frontend/src/components/ServiceFeedbackMedia.jsx#L56) | `url, controller.signal` |
| H01049 | [api.mine](../../frontend/src/components/ServiceManagement.jsx#L48) | `controller.signal` |
| H01049 | [api.services](../../frontend/src/components/ServiceManagement.jsx#L48) | `controller.signal` |
| H01049 | [useServiceLive](../../frontend/src/components/ServiceManagement.jsx#L53) | `signal => Promise.all([api.mine(signal), api.services(signal)]), ([data, listings]) => { setRows(data); setServices(listings); setError(…); setLoading` |
| H01049 | [api.mine](../../frontend/src/components/ServiceManagement.jsx#L53) | `signal` |
| H01049 | [api.services](../../frontend/src/components/ServiceManagement.jsx#L53) | `signal` |
| H01049 | [pending](../../frontend/src/components/ServiceManagement.jsx#L97) | `row.serviceId` |
| H01049 | [pending](../../frontend/src/components/ServiceManagement.jsx#L97) | `row.serviceId` |
| H01049 | [pending](../../frontend/src/components/ServiceManagement.jsx#L97) | `row.serviceId` |
| H01049 | [pending](../../frontend/src/components/ServiceManagement.jsx#L97) | `row.serviceId` |
| H01052 | [api.remove](../../frontend/src/components/ServiceManagement.jsx#L82) | `deletion.serviceId, deletion.serviceRevision` |
| H01052 | [finish](../../frontend/src/components/ServiceManagement.jsx#L82) | — |
| H01056 | [add](../../frontend/src/components/ServiceRatingUpload.jsx#L50) | `e.dataTransfer.files` |
| H01056 | [add](../../frontend/src/components/ServiceRatingUpload.jsx#L51) | `e.target.files` |
| H01057 | [feedbackImageError](../../frontend/src/components/ServiceRatingUpload.jsx#L46) | `next` |
| H01063 | [authorInitials](../../frontend/src/components/ServiceRatings.jsx#L245) | `row.authorName` |
| H01064 | [api.reply](../../frontend/src/components/ServiceRatings.jsx#L232) | `row.ratingId, reply.trim()` |
| H01065 | [useAuth](../../frontend/src/components/ServiceRatings.jsx#L306) | — |
| H01065 | [api.ratings](../../frontend/src/components/ServiceRatings.jsx#L339) | `service.serviceId, stars, page, c.signal` |
| H01065 | [useServiceLive](../../frontend/src/components/ServiceRatings.jsx#L355) | `signal => api.ratings(service.serviceId, stars, page, signal), result => { setData(result); onSummaryChange?.(result ? { average: result.average, tota` |
| H01065 | [api.ratings](../../frontend/src/components/ServiceRatings.jsx#L356) | `service.serviceId, stars, page, signal` |
| H01066 | [api.rate](../../frontend/src/components/ServiceRatings.jsx#L381) | `service.serviceId, Number(score), content.trim(), images` |
| H01067 | [useAuth](../../frontend/src/components/ServiceRegistrationModal.jsx#L49) | — |
| H01067 | [isIdentity](../../frontend/src/components/ServiceRegistrationModal.jsx#L131) | `doc` |
| H01067 | [isIdentity](../../frontend/src/components/ServiceRegistrationModal.jsx#L132) | `doc` |
| H01067 | [api.categories](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `controller.signal` |
| H01067 | [api.mine](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `controller.signal` |
| H01067 | [api.current](../../frontend/src/components/ServiceRegistrationModal.jsx#L140) | `controller.signal` |
| H01067 | [splitServiceAreas](../../frontend/src/components/ServiceRegistrationModal.jsx#L146) | `editService` |
| H01067 | [splitServiceAreas](../../frontend/src/components/ServiceRegistrationModal.jsx#L149) | `row` |
| H01067 | [useServiceLive](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `signal => applicationId ? api.mine(signal).then(rows => ({ canRegister: false, reason: …, registration: rows.find(row => String(row.registrationId, fr` |
| H01067 | [api.mine](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `signal` |
| H01067 | [api.current](../../frontend/src/components/ServiceRegistrationModal.jsx#L156) | `signal` |
| H01067 | [validateServiceRegistrationFields](../../frontend/src/components/ServiceRegistrationModal.jsx#L164) | `form, documents, { ...identityOptions, customUnit, retainedCount: retainedGeneralCount, image, imageRequired: !editService && !supplement, note, noteR` |
| H01067 | [serviceAreaText](../../frontend/src/components/ServiceRegistrationModal.jsx#L282) | `row` |
| H01067 | [download](../../frontend/src/components/ServiceRegistrationModal.jsx#L291) | `doc` |
| H01067 | [serviceFileName](../../frontend/src/components/ServiceRegistrationModal.jsx#L292) | `identityLabel(doc)` |
| H01067 | [identityLabel](../../frontend/src/components/ServiceRegistrationModal.jsx#L292) | `doc` |
| H01067 | [validateField](../../frontend/src/components/ServiceRegistrationModal.jsx#L298) | `event.target.name` |
| H01067 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L305) | `…` |
| H01067 | [feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L306) | `…, …` |
| H01067 | [serviceFileName](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) | `image[index]?.name` |
| H01067 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L307) | `…` |
| H01067 | [field](../../frontend/src/components/ServiceRegistrationModal.jsx#L308) | `…, …, { minLength: 2, maxLength: 100 }` |
| H01067 | [field](../../frontend/src/components/ServiceRegistrationModal.jsx#L309) | `…, …, { minLength: 3, maxLength: 255 }` |
| H01067 | [feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L311) | `…, … + form.description.trim().length + …` |
| H01067 | [update](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | `{ target: { name: …, value: event.target.value === … ? … : event.target.value } }` |
| H01067 | [field](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | `…, …, { required: true, minLength: 2, maxLength: 20, placeholder: …, onBlur: event => { const unit = normalizePriceUnit(event.target.value); setForm(p` |
| H01067 | [field](../../frontend/src/components/ServiceRegistrationModal.jsx#L315) | `…, …, { type: …, maxLength: 30 }` |
| H01067 | [field](../../frontend/src/components/ServiceRegistrationModal.jsx#L316) | `…, …, { type: …, maxLength: 255, required: false }` |
| H01067 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L318) | `name` |
| H01067 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L319) | `…` |
| H01067 | [feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L319) | `…, …` |
| H01067 | [validateRegistrationFile](../../frontend/src/components/ServiceRegistrationModal.jsx#L324) | `file, true` |
| H01067 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L326) | `…` |
| H01067 | [feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L336) | `…` |
| H01072 | [suggestedPriceUnit](../../frontend/src/components/ServiceRegistrationModal.jsx#L185) | `categories.find(item => String(item.categoryId) === String(value))?.name &#124;&#124; …` |
| H01072 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L185) | `name` |
| H01072 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L186) | `…` |
| H01072 | [clearFieldError](../../frontend/src/components/ServiceRegistrationModal.jsx#L187) | `…` |
| H01073 | [validateServiceRegistrationFields](../../frontend/src/components/ServiceRegistrationModal.jsx#L198) | `form, documents, { ...identityOptions, customUnit, retainedCount: retainedGeneralCount, image, imageRequired: !editService && !supplement, note, noteR` |
| H01074 | [validateServiceRegistrationFields](../../frontend/src/components/ServiceRegistrationModal.jsx#L215) | `form, documents, { ...identityOptions, customUnit, retainedCount: retainedGeneralCount, image, imageRequired: !editService && !supplement, note, noteR` |
| H01074 | [normalizePriceUnit](../../frontend/src/components/ServiceRegistrationModal.jsx#L223) | `form.priceUnit` |
| H01074 | [areaList](../../frontend/src/components/ServiceRegistrationModal.jsx#L223) | `form.customServiceAreas` |
| H01074 | [api.change](../../frontend/src/components/ServiceRegistrationModal.jsx#L224) | `editService.serviceId, { operation: …, serviceRevision: editService.serviceRevision, details, note }, image, controller.signal, identity` |
| H01074 | [api.resubmit](../../frontend/src/components/ServiceRegistrationModal.jsx#L224) | `state.registration.registrationId, { details, revision: state.registration.revision, retainedDocumentIds: retained, note }, documents, image, controll` |
| H01074 | [api.submit](../../frontend/src/components/ServiceRegistrationModal.jsx#L225) | `details, documents, image, controller.signal, identity` |
| H01074 | [serviceRegistrationFieldErrors](../../frontend/src/components/ServiceRegistrationModal.jsx#L230) | `err` |
| H01074 | [api.current](../../frontend/src/components/ServiceRegistrationModal.jsx#L236) | — |
| H01075 | [api.document](../../frontend/src/components/ServiceRegistrationModal.jsx#L251) | `document.documentId` |
| H01076 | [feedback](../../frontend/src/components/ServiceRegistrationModal.jsx#L264) | `name, hints[name]` |
| H01077 | [normalizePriceUnit](../../frontend/src/components/ServiceRegistrationModal.jsx#L313) | `event.target.value` |
| H01082 | [useAuth](../../frontend/src/components/ServiceRequests.jsx#L43) | — |
| H01082 | [authApi.me](../../frontend/src/components/ServiceRequests.jsx#L58) | `controller.signal` |
| H01082 | [requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L149) | `…` |
| H01082 | [blur](../../frontend/src/components/ServiceRequests.jsx#L149) | `…` |
| H01082 | [update](../../frontend/src/components/ServiceRequests.jsx#L149) | `…, e.target.value` |
| H01082 | [requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L150) | `…` |
| H01082 | [blur](../../frontend/src/components/ServiceRequests.jsx#L150) | `…` |
| H01082 | [update](../../frontend/src/components/ServiceRequests.jsx#L150) | `…, e.target.value` |
| H01082 | [requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L151) | `…` |
| H01082 | [blur](../../frontend/src/components/ServiceRequests.jsx#L151) | `…` |
| H01082 | [update](../../frontend/src/components/ServiceRequests.jsx#L151) | `…, e.target.value` |
| H01082 | [vietnamMinute](../../frontend/src/components/ServiceRequests.jsx#L152) | — |
| H01082 | [blur](../../frontend/src/components/ServiceRequests.jsx#L152) | `…` |
| H01082 | [requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L153) | `…` |
| H01082 | [setSchedule](../../frontend/src/components/ServiceRequests.jsx#L153) | `e.target.value, hour, minute` |
| H01082 | [requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L154) | `…` |
| H01082 | [setSchedule](../../frontend/src/components/ServiceRequests.jsx#L154) | `date, e.target.value, minute` |
| H01082 | [requiredLabel](../../frontend/src/components/ServiceRequests.jsx#L155) | `…` |
| H01082 | [setSchedule](../../frontend/src/components/ServiceRequests.jsx#L155) | `date, hour, e.target.value` |
| H01082 | [update](../../frontend/src/components/ServiceRequests.jsx#L157) | `…, e.target.value` |
| H01083 | [vietnamSchedule](../../frontend/src/components/ServiceRequests.jsx#L100) | `value.scheduledAt` |
| H01084 | [validate](../../frontend/src/components/ServiceRequests.jsx#L110) | `next` |
| H01085 | [validate](../../frontend/src/components/ServiceRequests.jsx#L117) | — |
| H01086 | [update](../../frontend/src/components/ServiceRequests.jsx#L123) | `…, day + … + hh + … + mm` |
| H01087 | [validate](../../frontend/src/components/ServiceRequests.jsx#L137) | — |
| H01087 | [api.submit](../../frontend/src/components/ServiceRequests.jsx#L140) | `{ ...form, serviceId: service.serviceId, scheduledAt: vietnamSchedule(form.scheduledAt) }` |
| H01087 | [vietnamSchedule](../../frontend/src/components/ServiceRequests.jsx#L140) | `form.scheduledAt` |
| H01088 | [useToast](../../frontend/src/components/ServiceRequests.jsx#L176) | — |
| H01088 | [useServiceLive](../../frontend/src/components/ServiceRequests.jsx#L195) | `signal => api[mode] (signal), data => { setRows(data); setError(…); setLoading(false); }, { enabled: !busy, identity: mode }` |
| H01088 | [requestTime](../../frontend/src/components/ServiceRequests.jsx#L226) | `row.handledAt` |
| H01089 | [api.respond](../../frontend/src/components/ServiceRequests.jsx#L209) | `choice.row.requestId, { decision: choice.decision, reason: choice.decision === … ? (reason.trim() ? (reason.trim().length < 10 ? … + reason.trim() : r` |
| H01734 | [areaList](../../frontend/src/components/services/ServiceDetailView.jsx#L93) | `serviceAreaText(row)` |
| H01734 | [serviceAreaText](../../frontend/src/components/services/ServiceDetailView.jsx#L93) | `row` |
| H01734 | [serviceCategoryStyle](../../frontend/src/components/services/ServiceDetailView.jsx#L138) | `row.categoryName` |
| H01734 | [serviceAreaText](../../frontend/src/components/services/ServiceDetailView.jsx#L160) | `row` |
| H01734 | [pricingModeLabel](../../frontend/src/components/services/ServiceDetailView.jsx#L198) | `row` |
| H01734 | [priceEyebrow](../../frontend/src/components/services/ServiceDetailView.jsx#L252) | `row` |
| H01734 | [providerInitials](../../frontend/src/components/services/ServiceDetailView.jsx#L262) | `providerName` |
| H01734 | [serviceAreaText](../../frontend/src/components/services/ServiceDetailView.jsx#L267) | `row` |
| H01734 | [priceEyebrow](../../frontend/src/components/services/ServiceDetailView.jsx#L344) | `row` |
| H06357 | [pricingLabel](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L73) | `row` |
| H06358 | [positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L90) | `id` |
| H06359 | [services.findByStatusOrderByServiceIdDesc](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L108) | `…` |
| H06359 | [services.findByStatusAndCategory_CategoryIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L109) | `…, positiveId(categoryId)` |
| H06359 | [positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L109) | `categoryId` |
| H06361 | [positiveId](../../src/main/java/org/hlrcs/controller/PublicServiceController.java#L136) | `id` |
| H06432 | [service.list](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L43) | `…` |
| H06433 | [service.list](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L52) | `…` |
| H06434 | [service.list](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L62) | `…` |
| H06435 | [service.detail](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L73) | `id` |
| H06436 | [service.submit](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L85) | `input.serviceId(), input.content(), images` |
| H06437 | [service.explain](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L99) | `id, input.revision(), input.content(), images` |
| H06438 | [service.review](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L112) | `id, input.revision(), input.action(), input.content()` |
| H06439 | [service.image](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L124) | `id, null, index` |
| H06440 | [service.image](../../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L137) | `id, eventId, index` |
| H06441 | [service.list](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L43) | `id, stars, page` |
| H06442 | [service.submit](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L58) | `id, input.stars().intValueExact(), input.content(), images` |
| H06443 | [service.reply](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L73) | `id, input.content()` |
| H06444 | [imageResponse](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L85) | `service.image(id, ratingId, index)` |
| H06444 | [service.image](../../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L85) | `id, ratingId, index` |
| H06446 | [service.remove](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L47) | `id, request.revision()` |
| H06447 | [service.cancel](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L62) | `id, request.revision()` |
| H06449 | [service.current](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L88) | — |
| H06450 | [service.mine](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L99) | — |
| H06451 | [service.myServices](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L110) | — |
| H06452 | [service.change](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L126) | `id, details, image, idCardFront, idCardBack` |
| H06453 | [service.image](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L139) | `id, index` |
| H06454 | [service.submit](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L160) | `details, documents, image, idCardFront, idCardBack` |
| H06455 | [service.document](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L174) | `id` |
| H06456 | [service.resubmit](../../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L194) | `id, details, documents, image, idCardFront, idCardBack` |
| H06457 | [service.mine](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L37) | — |
| H06458 | [service.incoming](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L46) | — |
| H06459 | [service.detail](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L56) | `id` |
| H06460 | [service.submit](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L67) | `input` |
| H06461 | [service.respond](../../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L79) | `id, input.decision(), input.reason(), input.revision()` |
| H06462 | [service.requestSupplement](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L43) | `id, value.reason(), value.revision()` |
| H06463 | [service.list](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L54) | — |
| H06464 | [service.detail](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L65) | `id` |
| H06465 | [service.review](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L78) | `id, value.capabilityDecision(), value.listingDecision(), value.reason(), value.revision()` |
| H06466 | [service.file](../../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L92) | `id, fileId` |
| H06746 | [workflowStatus](../../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L52) | — |
| H06748 | [imageCount](../../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L187) | — |
| H08978 | [split](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L60) | `standardValue, …` |
| H08978 | [split](../../src/main/java/org/hlrcs/service/ServiceAreaPolicy.java#L61) | `customValue, …` |
| H08981 | [staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68) | `auth.getCurrentUser()` |
| H08981 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L68) | — |
| H08983 | [owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L84) | `c, actor` |
| H08984 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L96) | — |
| H08984 | [staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L97) | `actor` |
| H08984 | [owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L97) | `c, actor` |
| H08984 | [missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L97) | — |
| H08987 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L129) | — |
| H08987 | [requireStaff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L132) | — |
| H08987 | [complaints.findAllByOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L132) | — |
| H08987 | [complaints.findByService_Provider_UserIdOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L133) | `id` |
| H08987 | [complaints.findByReporter_UserIdOrderByComplaintIdDesc](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L134) | `id` |
| H08988 | [accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L148) | `id` |
| H08988 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L148) | — |
| H08988 | [summary](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L150) | `c` |
| H08988 | [staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L150) | `actor` |
| H08988 | [owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L150) | `c, actor` |
| H08988 | [urls](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L151) | `base + …, c.getImages().size()` |
| H08988 | [events.findByComplaint_ComplaintIdOrderByEventIdAsc](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L152) | `id` |
| H08988 | [urls](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L153) | `base + … + e.getEventId() + …, e.getImages().size()` |
| H08988 | [staff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L154) | `actor` |
| H08988 | [impartial](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L154) | `c, actor` |
| H08988 | [owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L154) | `c, actor` |
| H08989 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L168) | — |
| H08989 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L170) | `listing.getProvider().getUserId()` |
| H08989 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L172) | `listing` |
| H08989 | [complaints.existsByService_ServiceIdAndReporter_UserIdAndStatusIn](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L174) | `serviceId, actor.getUserId(), OPEN` |
| H08989 | [complaints.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L179) | `c` |
| H08989 | [realtime.complaint](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L180) | `c` |
| H08989 | [detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L181) | `c.getComplaintId()` |
| H08991 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L202) | — |
| H08991 | [events.save](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L204) | `e` |
| H08991 | [logs.save](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L205) | `…` |
| H08991 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L205) | — |
| H08991 | [complaints.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L207) | `c` |
| H08991 | [realtime.complaint](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L208) | `c` |
| H08992 | [complaints.findForReview](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L222) | `id` |
| H08992 | [owner](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L223) | `c, auth.getCurrentUser()` |
| H08992 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L223) | — |
| H08992 | [missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L223) | — |
| H08992 | [fresh](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L224) | `c, revision` |
| H08992 | [event](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L228) | `c, …, note, photos` |
| H08992 | [detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L229) | `id` |
| H08993 | [requireStaff](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L243) | — |
| H08993 | [complaints.findForReview](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L244) | `id` |
| H08993 | [impartial](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L245) | `c, auth.getCurrentUser()` |
| H08993 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L245) | — |
| H08993 | [fresh](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L246) | `c, revision` |
| H08993 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L251) | `listing.getProvider().getUserId()` |
| H08993 | [realtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L253) | `listing` |
| H08993 | [services.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L259) | `listing` |
| H08993 | [event](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L262) | `c, action, note, new ArrayList<>()` |
| H08993 | [realtime.listing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L263) | `listing, previouslyPublic` |
| H08993 | [detail](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L264) | `id` |
| H08994 | [accessible](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L276) | `id` |
| H08994 | [missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L281) | — |
| H08994 | [missing](../../src/main/java/org/hlrcs/service/ServiceComplaintService.java#L284) | — |
| H09005 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L61) | `row` |
| H09005 | [missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L61) | — |
| H09007 | [publicService](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L87) | `serviceId` |
| H09007 | [ratings.ratings](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L89) | `serviceId, stars, PageRequest.of(page, 10)` |
| H09007 | [ratings.counts](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L92) | `serviceId` |
| H09007 | [ratings.findByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L98) | `serviceId, auth.getCurrentUser().getUserId()` |
| H09007 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L98) | — |
| H09008 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L114) | — |
| H09008 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L117) | `row.getProvider().getUserId()` |
| H09008 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L119) | `row` |
| H09008 | [missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L119) | — |
| H09008 | [ratings.existsByService_ServiceIdAndAuthor_UserId](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L122) | `serviceId, actor.getUserId()` |
| H09008 | [ratings.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L127) | `rating` |
| H09008 | [realtime.rating](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L127) | `rating` |
| H09008 | [dto](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L127) | `rating` |
| H09009 | [ratings.findForReply](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L141) | `id` |
| H09009 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L142) | — |
| H09009 | [ratings.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L146) | `r` |
| H09009 | [realtime.rating](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L146) | `r` |
| H09009 | [dto](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L146) | `r` |
| H09010 | [publicService](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L158) | `serviceId` |
| H09010 | [missing](../../src/main/java/org/hlrcs/service/ServiceRatingService.java#L160) | — |
| H09017 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L69) | — |
| H09017 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L70) | `userId` |
| H09017 | [restriction](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L71) | `userId` |
| H09017 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L72) | `rows.get(0)` |
| H09018 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L84) | `auth.getCurrentUser().getUserId()` |
| H09018 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L84) | — |
| H09019 | [listings.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L96) | `auth.getCurrentUser().getUserId()` |
| H09019 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L96) | — |
| H09019 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L98) | `listing.getRegistration()` |
| H09020 | [publication.hasCapability](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L107) | `userId` |
| H09021 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L121) | `auth.getCurrentUser().getUserId()` |
| H09021 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L121) | — |
| H09021 | [registrations.existsByTargetService_ServiceIdAndStatusIn](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L126) | `serviceId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)` |
| H09021 | [realtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L129) | `listing` |
| H09021 | [listings.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L132) | `listing` |
| H09021 | [realtime.listing](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L133) | `listing, previouslyPublic` |
| H09021 | [logs.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L134) | `…` |
| H09021 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L136) | `listing.getRegistration()` |
| H09022 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L151) | — |
| H09022 | [registrations.findForReview](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L152) | `id` |
| H09022 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L157) | `actor.getUserId()` |
| H09022 | [registrations.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L160) | `row` |
| H09022 | [realtime.application](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L161) | `row` |
| H09022 | [logs.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L162) | `…` |
| H09022 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L164) | `row` |
| H09023 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L179) | `auth.getCurrentUser().getUserId()` |
| H09023 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L179) | — |
| H09023 | [publication.hasCapability](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L182) | `owner.getUserId()` |
| H09023 | [registrations.existsByTargetService_ServiceIdAndStatusIn](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L184) | `serviceId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)` |
| H09023 | [validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L197) | `value` |
| H09023 | [listings.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L199) | `owner.getUserId()` |
| H09023 | [normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L205) | `value.priceUnit()` |
| H09023 | [saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L208) | `row, images` |
| H09023 | [registrations.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L209) | `row` |
| H09023 | [realtime.application](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L210) | `row` |
| H09023 | [documents.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L212) | `…` |
| H09023 | [saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L214) | `row, idCardFront, idCardBack` |
| H09023 | [logs.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L215) | `…` |
| H09023 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L217) | `row` |
| H09024 | [validateImage](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L231) | `image` |
| H09026 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L269) | — |
| H09027 | [publication.hasCapability](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L285) | `userId` |
| H09027 | [registrations.existsByUser_UserIdAndStatusIn](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L286) | `userId, List.of(RegistrationStatus.APPROVED)` |
| H09027 | [registrations.existsByUser_UserIdAndStatusIn](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L287) | `userId, List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)` |
| H09029 | [normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L314) | `value.priceUnit()` |
| H09030 | [validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L337) | `value` |
| H09030 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L345) | `auth.getCurrentUser().getUserId()` |
| H09030 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L345) | — |
| H09030 | [restriction](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L346) | `user.getUserId()` |
| H09030 | [listings.existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L347) | `user.getUserId(), value.serviceName().trim(), …` |
| H09030 | [registrations.existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L349) | `user.getUserId(), value.serviceName().trim(), List.of(RegistrationStatus.PENDING, RegistrationStatus.NEEDS_SUPPLEMENT)` |
| H09030 | [registrations.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L351) | `…` |
| H09030 | [normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L353) | `value.priceUnit()` |
| H09030 | [saveFile](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L357) | `row, file` |
| H09030 | [saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L358) | `row, images` |
| H09030 | [saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L359) | `row, idCardFront, idCardBack` |
| H09030 | [realtime.application](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L360) | `row` |
| H09030 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L361) | `row` |
| H09031 | [registrations.findForReview](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L376) | `id` |
| H09031 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L376) | — |
| H09031 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L380) | `row.getUser().getUserId()` |
| H09031 | [listings.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L381) | `id` |
| H09031 | [publication.hasCapability](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L381) | `row.getUser().getUserId()` |
| H09031 | [validate](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L383) | `request.details()` |
| H09031 | [saveImages](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L384) | `row, images` |
| H09031 | [normalizePriceUnit](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L398) | `value.priceUnit()` |
| H09031 | [saveFile](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L401) | `row, file` |
| H09031 | [documents.delete](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L403) | `file` |
| H09031 | [saveIdentity](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L406) | `row, idCardFront, idCardBack` |
| H09031 | [registrations.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L411) | `row` |
| H09031 | [realtime.application](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L412) | `row` |
| H09031 | [logs.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L413) | `…` |
| H09031 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L413) | — |
| H09031 | [info](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L415) | `row` |
| H09032 | [documents.delete](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L432) | `old` |
| H09032 | [documents.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L433) | `replacement` |
| H09033 | [documents.save](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L458) | `…` |
| H09034 | [listings.findByRegistration_RegistrationId](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L470) | `row.getRegistrationId()` |
| H09034 | [publication.hasCapability](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L481) | `row.getUser().getUserId()` |
| H09034 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L482) | `listing` |
| H09035 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRegistrationService.java#L496) | — |
| H09036 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L52) | `r.getService()` |
| H09037 | [requests.findByCustomer_UserIdOrderByRequestIdDesc](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L62) | `auth.getCurrentUser().getUserId()` |
| H09037 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L62) | — |
| H09038 | [requests.findByService_Provider_UserIdOrderByRequestIdDesc](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L72) | `auth.getCurrentUser().getUserId()` |
| H09038 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L72) | — |
| H09039 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L85) | — |
| H09039 | [missing](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L86) | — |
| H09039 | [dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L87) | `r` |
| H09041 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L109) | — |
| H09041 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L111) | `listing.getProvider().getUserId()` |
| H09041 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L113) | `listing` |
| H09041 | [requests.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L122) | `r` |
| H09041 | [realtime.request](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L122) | `r` |
| H09041 | [dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L122) | `r` |
| H09042 | [requests.findForResponse](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L137) | `id` |
| H09042 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L138) | — |
| H09042 | [missing](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L139) | — |
| H09042 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L140) | `actor.getUserId()` |
| H09042 | [publication.isPublic](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L146) | `r.getService()` |
| H09042 | [requests.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L149) | `r` |
| H09042 | [realtime.request](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L149) | `r` |
| H09042 | [dto](../../src/main/java/org/hlrcs/service/ServiceRequestService.java#L149) | `r` |
| H09043 | [requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L55) | — |
| H09043 | [registrations.findAllByOrderByRegistrationIdDesc](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L56) | — |
| H09044 | [requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L67) | — |
| H09045 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L77) | — |
| H09046 | [accessible](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L91) | `id` |
| H09046 | [submissions.info](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L93) | `application` |
| H09046 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L93) | `…, id` |
| H09047 | [accessible](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L108) | `id` |
| H09049 | [logs.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L132) | `…` |
| H09049 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L132) | — |
| H09050 | [requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L147) | — |
| H09050 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L148) | — |
| H09050 | [registrations.findForReview](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L156) | `id` |
| H09050 | [pending](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L159) | `row` |
| H09050 | [users.findForRegistrationUpdate](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L161) | `row.getUser().getUserId()` |
| H09050 | [realtime.isPublic](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L164) | `target` |
| H09050 | [submissions.canManage](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L167) | `owner.getUserId()` |
| H09050 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L169) | `id` |
| H09050 | [capabilityTypes.findByCode](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L176) | `…` |
| H09050 | [capabilities.findByUser_UserId](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L177) | `owner.getUserId()` |
| H09050 | [capabilities.save](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L179) | `capability` |
| H09050 | [listings.findByProvider_UserIdOrderByServiceIdDesc](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L182) | `owner.getUserId()` |
| H09050 | [listings.existsByRegistration_RegistrationId](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L191) | `id` |
| H09050 | [listings.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L201) | `listing` |
| H09050 | [registrations.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L208) | `row` |
| H09050 | [realtime.application](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L209) | `row` |
| H09050 | [realtime.listing](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L209) | `row.getTargetService(), previouslyPublic` |
| H09050 | [logs.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L212) | `…` |
| H09050 | [notifyApplicant](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L218) | `row, kind, approved ? … : …, result + … + (approved ? … : …) + note` |
| H09050 | [detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L220) | `id` |
| H09051 | [requireReviewer](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L235) | — |
| H09051 | [registrations.findForReview](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L236) | `id` |
| H09051 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L237) | — |
| H09051 | [pending](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L238) | `row` |
| H09051 | [auth.getCurrentUser](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L243) | — |
| H09051 | [registrations.saveAndFlush](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L245) | `row` |
| H09051 | [realtime.application](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L246) | `row` |
| H09051 | [audit](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L247) | `row, …, … + row.getRevision() + … + note` |
| H09051 | [notifyApplicant](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L248) | `row, …, …, … + note` |
| H09051 | [detail](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L250) | `id` |
| H09052 | [notices.send](../../src/main/java/org/hlrcs/service/ServiceReviewService.java#L264) | `row.getUser(), …, kind, title + … + row.getServiceName(), operation + … + row.getRegistrationId() + … + content, … + row.getRegistrationId(), … + row.getRegistrationId(), row.getRegistrationId(), null, null` |
| H10030 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L52) | — |
| H10030 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L52) | `owner` |
| H10030 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L52) | `account()` |
| H10030 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L52) | — |
| H10030 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L52) | `owner` |
| H10030 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L53) | `token(account(UserRole.STAFF)), id, decisions.get(0), decisions.get(1), …` |
| H10030 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L53) | `account(UserRole.STAFF)` |
| H10030 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L53) | `UserRole.STAFF` |
| H10030 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L55) | `own, …, …, null` |
| H10030 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L65) | `stranger, …, … + notification.path(…).asString() + …, null` |
| H10030 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L66) | `own, …, … + notification.path(…).asString() + …, null` |
| H10030 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L67) | `own, …, …, null` |
| H10030 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L68) | `token(account(UserRole.ADMIN)), id, decisions.get(0), decisions.get(1), …` |
| H10030 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L68) | `account(UserRole.ADMIN)` |
| H10030 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L68) | `UserRole.ADMIN` |
| H10030 | [notices.findByRecipient_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L69) | `owner.getUserId()` |
| H10031 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | — |
| H10031 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | `owner` |
| H10031 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | `account()` |
| H10031 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | — |
| H10031 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | `account(UserRole.STAFF)` |
| H10031 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | `UserRole.STAFF` |
| H10031 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L75) | `owner` |
| H10031 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L80) | `staff, id, 0` |
| H10031 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L81) | `staff, id, 0` |
| H10031 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L82) | `own, …, …, null` |
| H10031 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L85) | `own, id, 1, List.of(), …, 0` |
| H10031 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L86) | `staff, id, 2` |
| H10031 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L87) | `own, id, 3, List.of(), …, 0` |
| H10031 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L88) | `staff, id, …, …, …, 4` |
| H10031 | [notices.findByRecipient_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L89) | `owner.getUserId()` |
| H10031 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L92) | `stranger, …, …, null` |
| H10032 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | — |
| H10032 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | `owner` |
| H10032 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | `account(UserRole.STAFF)` |
| H10032 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | `UserRole.STAFF` |
| H10032 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | `account(UserRole.ADMIN)` |
| H10032 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | `UserRole.ADMIN` |
| H10032 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L101) | `owner` |
| H10032 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L102) | `own, id, …, …, …` |
| H10032 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L103) | `staff, id, …, …, …` |
| H10032 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L104) | `staff, id, …, …, …, 1` |
| H10032 | [notices.findByRecipient_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L105) | `owner.getUserId()` |
| H10032 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L106) | `staff, id, …, …, …` |
| H10032 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L107) | `admin, id, …, …, …` |
| H10032 | [notices.findByRecipient_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L109) | `owner.getUserId()` |
| H10033 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L114) | — |
| H10033 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L114) | `owner` |
| H10033 | [users.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L115) | `…` |
| H10033 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L117) | `token(actor), id, …, …, …` |
| H10033 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L117) | `actor` |
| H10033 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L119) | `id` |
| H10033 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L120) | `owner.getUserId()` |
| H10034 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L129) | `UserRole.USER` |
| H10035 | [users.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L139) | `…` |
| H10037 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L157) | `…, HttpResponse.BodyHandlers.ofString()` |
| H10037 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L157) | `…` |
| H10039 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L180) | `… + path` |
| H10039 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L182) | `request.GET().build(), HttpResponse.BodyHandlers.ofString()` |
| H10040 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L197) | — |
| H10040 | [identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L199) | `bytes, boundary` |
| H10040 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L201) | `…` |
| H10040 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L203) | `request.POST(HttpRequest.BodyPublishers.ofByteArray(bytes.toByteArray())).build(), HttpResponse.BodyHandlers.ofString()` |
| H10041 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L212) | `path` |
| H10041 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L215) | `…, HttpResponse.BodyHandlers.ofString()` |
| H10042 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L224) | `owner, details()` |
| H10042 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L224) | — |
| H10043 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L233) | `token(owner), details, …, 1` |
| H10043 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L233) | `owner` |
| H10044 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L244) | `staff, id, cap, listing, reason, 0` |
| H10045 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L253) | `staff, …, … + id + …, Map.of(…, cap, …, listing, …, reason, …, revision)` |
| H10046 | [identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L268) | `bytes, boundary` |
| H10046 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L270) | `…, HttpResponse.BodyHandlers.ofString()` |
| H10046 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L270) | `path` |
| H10048 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L292) | — |
| H10048 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L294) | — |
| H10048 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L300) | `…, HttpResponse.BodyHandlers.ofString()` |
| H10048 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L300) | `…` |
| H10049 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L306) | — |
| H10049 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L306) | `owner` |
| H10049 | [identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L308) | `own, sides, identityImage(), …` |
| H10049 | [identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L308) | — |
| H10049 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L309) | `owner.getUserId()` |
| H10049 | [identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L312) | `own, List.of(…, …), bytes, …` |
| H10049 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L313) | `owner.getUserId()` |
| H10049 | [identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L315) | `own, List.of(…, …), identityImage(), …` |
| H10049 | [identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L315) | — |
| H10049 | [identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L316) | `own, List.of(…, …), ….getBytes(), …` |
| H10049 | [identitySubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L317) | `own, List.of(…, …), identityImage(), …` |
| H10049 | [identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L317) | — |
| H10050 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L321) | — |
| H10050 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L321) | `owner` |
| H10050 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L321) | `account(UserRole.STAFF)` |
| H10050 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L321) | `UserRole.STAFF` |
| H10050 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L322) | `id` |
| H10050 | [documents.deleteAll](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L323) | `evidence.stream().filter(org.hlrcs.service.ServiceIdentityPolicy::isIdentity).toList()` |
| H10050 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L324) | `staff, id, …, …, …` |
| H10050 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L325) | `staff, id, …, …, …` |
| H10050 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L327) | `owner.getUserId()` |
| H10050 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L328) | `id` |
| H10050 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L329) | `staff, id, 0` |
| H10050 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L330) | `token(owner), id, 1, List.of(), …, 0` |
| H10050 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L330) | `owner` |
| H10050 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L331) | `staff, id, …, …, …, 2` |
| H10050 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L332) | — |
| H10050 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L332) | `second` |
| H10050 | [documents.deleteAll](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L333) | `documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc(secondId)` |
| H10050 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L333) | `secondId` |
| H10050 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L334) | `staff, secondId, …, …, …` |
| H10051 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | — |
| H10051 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | `owner` |
| H10051 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | `owner` |
| H10051 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | `account()` |
| H10051 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | — |
| H10051 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | `account(UserRole.STAFF)` |
| H10051 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L338) | `UserRole.STAFF` |
| H10051 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L339) | `id` |
| H10051 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L342) | `own, … + file.getDocumentId()` |
| H10051 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L345) | `null, … + file.getDocumentId()` |
| H10051 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L346) | `stranger, … + file.getDocumentId()` |
| H10051 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L347) | `staff, …, … + id + … + file.getDocumentId(), null` |
| H10052 | [identityImage](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L358) | — |
| H10054 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L369) | — |
| H10054 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L369) | `owner` |
| H10054 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L371) | `own, …, details(), false, image` |
| H10054 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L371) | — |
| H10054 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L375) | `owner.getUserId()` |
| H10054 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L377) | `own, …, details(), false, cover()` |
| H10054 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L377) | — |
| H10054 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L377) | — |
| H10055 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L385) | — |
| H10055 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L385) | `owner` |
| H10055 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L385) | `account(UserRole.STAFF)` |
| H10055 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L385) | `UserRole.STAFF` |
| H10055 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L386) | `owner` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L387) | `null, …, path, Map.of(…, 0)` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L388) | `token(account()), …, path, Map.of(…, 0)` |
| H10055 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L388) | `account()` |
| H10055 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L388) | — |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L389) | `staff, …, path, Map.of(…, 0)` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L390) | `own, …, path, Map.of()` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L391) | `own, …, path, Map.of(…, 1)` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L392) | `own, …, path, Map.of(…, 0)` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L396) | `own, …, path, Map.of(…, 1)` |
| H10055 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L397) | `staff, id, …, …, …` |
| H10055 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L398) | `own, …` |
| H10055 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L399) | `id` |
| H10055 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L400) | `owner.getUserId()` |
| H10055 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L401) | `…, id` |
| H10055 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L402) | `owner` |
| H10055 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L403) | `staff, next, …, …, …` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L404) | `own, …, … + next + …, Map.of(…, 1)` |
| H10055 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L405) | `next` |
| H10055 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L407) | — |
| H10055 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L408) | `own, … + serviceId + …, proposal, false, null` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L411) | `own, …, … + changeId + …, Map.of(…, 0)` |
| H10055 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L412) | `null, …, … + serviceId, null` |
| H10056 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L424) | — |
| H10056 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L424) | `owner` |
| H10056 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L424) | `account(UserRole.STAFF)` |
| H10056 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L424) | `UserRole.STAFF` |
| H10056 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L424) | `owner` |
| H10056 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L426) | `own, …, … + id + …, Map.of(…, 0)` |
| H10056 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L429) | `staff, id, …, …, …` |
| H10056 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L434) | `id` |
| H10057 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L439) | — |
| H10057 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L439) | `owner` |
| H10057 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L439) | `account(UserRole.STAFF)` |
| H10057 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L439) | `UserRole.STAFF` |
| H10057 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L439) | `account()` |
| H10057 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L439) | — |
| H10057 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | `own, base, details(), true, cover(), cover(), cover(), cover(), cover(), cover()` |
| H10057 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L441) | — |
| H10057 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L442) | `own, base, details(), true, cover(), ….getBytes()` |
| H10057 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L442) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L442) | — |
| H10057 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L443) | `owner.getUserId()` |
| H10057 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L444) | `own, base, details(), true, cover(), cover(), cover()` |
| H10057 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L444) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L444) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L444) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L444) | — |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L448) | `own, …, base + … + app + …, null` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L449) | `staff, …, base + … + app + …, null` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L450) | `outsider, …, base + … + app + …, null` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L451) | `own, …, base + … + app + …, null` |
| H10057 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L452) | `staff, app, …, …, …` |
| H10057 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L453) | `staff, app, …, …, …` |
| H10057 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L458) | `app` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L460) | `null, …, publicPath, null` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L461) | `null, …, publicPath + …, null` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L462) | `null, …, publicPath + …, null` |
| H10057 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L463) | — |
| H10057 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L464) | `own, base + … + id + …, edit, false, cover(), cover()` |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L464) | — |
| H10057 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L464) | — |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L467) | `null, …, publicPath + …, null` |
| H10057 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L468) | `staff, changeId, …, …, …` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L469) | `null, …, publicPath + …, null` |
| H10057 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L470) | `null, …, publicPath + …, null` |
| H10057 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L471) | `own, base + … + id + …, Map.of(…, …, …, 2, …, details(), …, …), false, null` |
| H10057 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L471) | — |
| H10057 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L475) | `staff, pendingId, 0` |
| H10057 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L476) | `pendingId` |
| H10057 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L477) | `own, pendingId, 1, List.of(fileId), …, 0` |
| H10058 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L487) | — |
| H10058 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L487) | `owner` |
| H10058 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L487) | `account(UserRole.STAFF)` |
| H10058 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L487) | `UserRole.STAFF` |
| H10058 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L487) | `owner` |
| H10058 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L488) | `staff, app, …, …, …` |
| H10058 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L489) | `app` |
| H10058 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L491) | — |
| H10058 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L492) | `own, path, edit, false, cover()` |
| H10058 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L492) | — |
| H10058 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L496) | `staff, changeId, 0` |
| H10058 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L497) | `changeId` |
| H10058 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L498) | `own, changeId, 1, List.of(file), …, 0` |
| H10058 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L499) | `staff, changeId, …, …, …, 2` |
| H10058 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L500) | `null, …, … + id + …, null` |
| H10058 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L501) | `own, path, Map.of(…, …, …, 2, …, …), false, null` |
| H10058 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L503) | `owner.getUserId()` |
| H10058 | [capabilities.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L503) | `cap` |
| H10058 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L504) | `staff, deletionId, …, …, …` |
| H10058 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L506) | `staff, deletionId, …, …, …` |
| H10058 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L507) | `owner.getUserId()` |
| H10058 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L508) | `null, …, … + id + …, null` |
| H10059 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L512) | — |
| H10059 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L512) | `owner` |
| H10059 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L512) | `account(UserRole.STAFF)` |
| H10059 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L512) | `UserRole.STAFF` |
| H10059 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L513) | — |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L514) | `own, …, original, true, cover()` |
| H10059 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L514) | — |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L516) | `null, …, … + app + …, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L517) | `staff, …, … + app + …, null` |
| H10059 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L518) | `staff, app, …, …, …` |
| H10059 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L519) | `app` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L520) | `null, …, … + id + …, null` |
| H10059 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L521) | — |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L522) | `own, …, more, true, cover()` |
| H10059 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L522) | — |
| H10059 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L524) | `staff, secondApp, …, …, …` |
| H10059 | [listings.findByProvider_UserIdOrderByServiceIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L525) | `owner.getUserId()` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L526) | `null, …, … + id, null` |
| H10059 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L527) | — |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L530) | `token(account()), path, request, false, null` |
| H10059 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L530) | `account()` |
| H10059 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L530) | — |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L531) | `own, path, request, false, ….getBytes()` |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L533) | `own, path, request, false, cover()` |
| H10059 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L533) | — |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L535) | `own, path, request, false, cover()` |
| H10059 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L535) | — |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L536) | `null, …, … + id, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L537) | `null, …, … + id, null` |
| H10059 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L538) | `staff, changeId, …, …, …` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L539) | `null, …, … + id, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L540) | `null, …, … + id, null` |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L541) | `own, path, request, false, cover()` |
| H10059 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L541) | — |
| H10059 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L543) | `staff, changeId, …, …, …` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L544) | `null, …, … + id, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L545) | `null, …, … + id, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L546) | `null, …, …, null` |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L553) | `own, path, request, false, null` |
| H10059 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L555) | `own, path, remove, false, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L557) | `null, …, … + id, null` |
| H10059 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L558) | `staff, deleteId, …, …, …` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L559) | `null, …, … + id, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L560) | `null, …, … + id + …, null` |
| H10059 | [capabilities.findByUser_UserIdAndStatus](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L562) | `owner.getUserId(), …` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L563) | `own, …, …, null` |
| H10059 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L564) | `token(account()), …, …, null` |
| H10059 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L564) | `account()` |
| H10059 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L564) | — |
| H10060 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L573) | `staff, …, … + id + …, Map.of(…, …, …, revision)` |
| H10061 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L582) | — |
| H10061 | [identityParts](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L588) | `bytes, boundary` |
| H10061 | [uri](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L590) | `… + id + …` |
| H10061 | [client.send](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L592) | `request.POST(HttpRequest.BodyPublishers.ofByteArray(bytes.toByteArray())).build(), HttpResponse.BodyHandlers.ofString()` |
| H10062 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L596) | — |
| H10062 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L596) | `owner` |
| H10062 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L596) | `owner` |
| H10062 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L597) | `account(UserRole.STAFF)` |
| H10062 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L597) | `UserRole.STAFF` |
| H10062 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L597) | `account(UserRole.ADMIN)` |
| H10062 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L597) | `UserRole.ADMIN` |
| H10062 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L598) | `id` |
| H10062 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L599) | `staff, id, 0` |
| H10062 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L600) | `admin, id, 0` |
| H10062 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L601) | `ownerToken, …` |
| H10062 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L605) | `ownerToken, id, 1, List.of(oldFile), …, 1` |
| H10062 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L606) | `owner.getUserId()` |
| H10062 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L607) | `id` |
| H10062 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L608) | `ownerToken, id, 1, List.of(oldFile), …, 1` |
| H10062 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L609) | `staff, id, …, …, …, 0` |
| H10062 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L610) | `owner.getUserId()` |
| H10062 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L611) | `id` |
| H10062 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L612) | `admin, id, 2` |
| H10062 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L613) | `ownerToken, id, 3, List.of(), …, 1` |
| H10062 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L614) | `ownerToken, … + oldFile` |
| H10062 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L615) | `admin, id, …, …, …, 4` |
| H10062 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L616) | `ownerToken, …` |
| H10062 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L618) | `null, …, … + receipt.path(…).asInt(), null` |
| H10062 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L619) | `…, id` |
| H10063 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L627) | — |
| H10063 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L627) | `owner` |
| H10063 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L627) | `owner` |
| H10063 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L627) | `account(UserRole.STAFF)` |
| H10063 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L627) | `UserRole.STAFF` |
| H10063 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L628) | `id` |
| H10063 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L629) | — |
| H10063 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L629) | `other` |
| H10063 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L629) | `other` |
| H10063 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L630) | `otherId` |
| H10063 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L631) | `own, id, 0` |
| H10063 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L632) | `staff, id, 0` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L633) | `null, id, 1, List.of(file), …, 0` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L634) | `foreign, id, 1, List.of(file), …, 0` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L635) | `own, id, 1, List.of(foreignFile), …, 0` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L636) | `own, id, 1, List.of(file, file), …, 0` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L638) | `own, id, 1, List.of(file), …, 5` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L639) | `own, id, 1, List.of(), …, 1` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L643) | `own, id, 1, List.of(file), …, 0` |
| H10063 | [first.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L645) | — |
| H10063 | [second.get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L645) | — |
| H10063 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L646) | `foreign, … + file` |
| H10063 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L647) | `owner.getUserId()` |
| H10063 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L648) | `staff, id, …, …, …, 2` |
| H10063 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L649) | `own, id, 3, List.of(file), …, 0` |
| H10063 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L650) | `id` |
| H10064 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L658) | — |
| H10064 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L658) | `owner` |
| H10064 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L658) | `account(UserRole.STAFF)` |
| H10064 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L658) | `UserRole.STAFF` |
| H10064 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L659) | `staff, …, … + id + …, Map.of(…, …, …, 0)` |
| H10064 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L660) | `staff, …, … + id + …, Map.of(…, …, …, …, …, …)` |
| H10064 | [supplement](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L661) | `staff, id, 0` |
| H10064 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L662) | `staff, id, …, …, …` |
| H10064 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L664) | `…, id` |
| H10064 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L666) | `id` |
| H10064 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L667) | `owner.getUserId()` |
| H10065 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L671) | — |
| H10065 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L671) | `owner` |
| H10065 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L671) | `account(UserRole.ADMIN)` |
| H10065 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L671) | `UserRole.ADMIN` |
| H10065 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L672) | `UserRole.STAFF` |
| H10065 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L672) | `staff` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L674) | `staffToken, …, path, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L675) | `admin, …, path, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L676) | `null, …, …, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L677) | `staffToken, …, path, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L680) | `staffToken, …, path + … + fileId, null` |
| H10065 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L683) | `account(UserRole.STAFF)` |
| H10065 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L683) | `UserRole.STAFF` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L684) | `otherStaff, …, path + … + fileId, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L685) | `otherStaff, …, …, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L686) | `otherStaff, …, …, null` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L687) | `token(owner), …, path, null` |
| H10065 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L687) | `owner` |
| H10065 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L688) | `staffToken, id, …, …, …` |
| H10065 | [capabilities.findByUser_UserIdAndStatus](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L693) | `owner.getUserId(), …` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L695) | `null, …, … + published.getServiceId(), null` |
| H10065 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L698) | `staffToken, id, …, …, …` |
| H10065 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L699) | `admin, id, …, …, …` |
| H10065 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L700) | `…, id` |
| H10065 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L701) | `owner.getUserId()` |
| H10065 | [capabilities.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L701) | `cap` |
| H10065 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L702) | `null, …, … + published.getServiceId(), null` |
| H10066 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L706) | `UserRole.STAFF` |
| H10066 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L706) | `staff` |
| H10066 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L707) | — |
| H10066 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L707) | `rejected` |
| H10066 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L708) | `staffToken, rejectedId, …, …, …` |
| H10066 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L709) | `rejected.getUserId()` |
| H10066 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L710) | `rejectedId` |
| H10066 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L711) | — |
| H10066 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L711) | `provider` |
| H10066 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L712) | `staffToken, providerId, …, …, …` |
| H10066 | [capabilities.findByUser_UserIdAndStatus](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L713) | `provider.getUserId(), …` |
| H10066 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L714) | `providerId` |
| H10066 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L715) | `token(provider), …` |
| H10066 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L715) | `provider` |
| H10066 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L718) | `…, providerId` |
| H10067 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L726) | — |
| H10067 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L726) | `owner` |
| H10067 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L727) | `account(UserRole.ADMIN)` |
| H10067 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L727) | `UserRole.ADMIN` |
| H10067 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L727) | `UserRole.STAFF` |
| H10067 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L727) | `staff` |
| H10067 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L728) | `null, …, …, null` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L729) | `token(owner), id, …, …, …` |
| H10067 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L729) | `owner` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L730) | `token(account(UserRole.ROOM_HOST)), id, …, …, …` |
| H10067 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L730) | `account(UserRole.ROOM_HOST)` |
| H10067 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L730) | `UserRole.ROOM_HOST` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L731) | `staffToken, id, …, …, …` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L732) | `staffToken, id, …, …, …` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L733) | `staffToken, id, …, …, …` |
| H10067 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L734) | `owner.getUserId()` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L735) | `admin, id, …, …, …` |
| H10067 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L736) | `staff` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L737) | `staffToken, self, …, …, …` |
| H10067 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L738) | `admin, self, …, …, …` |
| H10068 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L746) | — |
| H10068 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L746) | `owner` |
| H10068 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L746) | `UserRole.STAFF` |
| H10068 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L746) | `staff` |
| H10068 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L747) | `account(UserRole.ADMIN)` |
| H10068 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L747) | `UserRole.ADMIN` |
| H10068 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L749) | `staffToken, id, …, …, …` |
| H10068 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L754) | `admin, id, …, …, …` |
| H10068 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L759) | `owner.getUserId()` |
| H10068 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L760) | `id` |
| H10068 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L761) | `…, id` |
| H10069 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L765) | `account(UserRole.ADMIN)` |
| H10069 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L765) | `UserRole.ADMIN` |
| H10069 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L767) | — |
| H10069 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L770) | `role` |
| H10069 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L770) | `owner, values` |
| H10069 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L770) | `owner` |
| H10069 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L771) | `ownerToken, …, …, null` |
| H10069 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L774) | `admin, applicationId, …, …, …` |
| H10069 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L777) | `ownerToken, …, …, null` |
| H10069 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L780) | `ownerToken, …` |
| H10069 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L788) | `null, …, … + receipt.path(…).asInt(), null` |
| H10070 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L794) | `account(UserRole.STAFF)` |
| H10070 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L794) | `UserRole.STAFF` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L795) | `null, …, …, null` |
| H10070 | [categories.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L797) | `ServiceCategory.builder().name(… + UUID.randomUUID()).build()` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L798) | `null, …, … + category.getCategoryId(), null` |
| H10070 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L799) | — |
| H10070 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L799) | — |
| H10070 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L800) | `token(owner), values, …, 1` |
| H10070 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L800) | `owner` |
| H10070 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L802) | `reviewer, id, …, …, …` |
| H10070 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L803) | `id` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L804) | `null, …, … + category.getCategoryId(), null` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L815) | `null, …, … + invalid, null` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L816) | `null, …, …, null` |
| H10070 | [listings.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L817) | `published` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L818) | `null, …, … + serviceId, null` |
| H10070 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L819) | `token(owner), …` |
| H10070 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L819) | `owner` |
| H10070 | [listings.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L820) | `published` |
| H10070 | [users.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L821) | `owner` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L822) | `null, …, … + serviceId, null` |
| H10070 | [users.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L823) | `owner` |
| H10070 | [registrations.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L824) | `registration` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L825) | `null, …, … + serviceId, null` |
| H10070 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L826) | `null, …, … + category.getCategoryId(), null` |
| H10071 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L830) | — |
| H10071 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L830) | `applicant` |
| H10071 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L831) | `auth, …` |
| H10071 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L832) | `auth, …` |
| H10071 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L833) | `auth, details(), …, 1` |
| H10071 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L833) | — |
| H10071 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L844) | `applicant.getUserId()` |
| H10071 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L846) | `auth, … + fileId` |
| H10071 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L847) | `token(account()), … + fileId` |
| H10071 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L847) | `account()` |
| H10071 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L847) | — |
| H10071 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L848) | `null, … + fileId` |
| H10071 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L849) | `auth, …` |
| H10071 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L852) | `auth, details(), …, 1` |
| H10071 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L852) | — |
| H10072 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L856) | `account()` |
| H10072 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L856) | — |
| H10072 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L857) | `auth, details(), …, 0` |
| H10072 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L857) | — |
| H10072 | [registrations.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L864) | `row` |
| H10072 | [resubmit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L865) | `auth, id, row.getRevision(), List.of(), …, 0` |
| H10072 | [reviewRevision](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L868) | `token(account(UserRole.STAFF)), id, …, …, …, 1` |
| H10072 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L868) | `account(UserRole.STAFF)` |
| H10072 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L868) | `UserRole.STAFF` |
| H10073 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L872) | — |
| H10073 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L872) | `applicant` |
| H10073 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L873) | `null, details(), …, 1` |
| H10073 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L873) | — |
| H10073 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L874) | `auth, details(), …, 1` |
| H10073 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L874) | — |
| H10073 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L875) | `auth, details(), …, 6` |
| H10073 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L875) | — |
| H10073 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L879) | — |
| H10073 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L880) | `auth, value, …, 1` |
| H10073 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L882) | `applicant.getUserId()` |
| H10074 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L886) | — |
| H10074 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L886) | `applicant` |
| H10074 | [capabilities.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L887) | `…` |
| H10074 | [capabilityTypes.findByCode](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L887) | `…` |
| H10074 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L888) | `auth, details(), …, 1` |
| H10074 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L888) | — |
| H10074 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L889) | — |
| H10074 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L889) | `other` |
| H10074 | [registrations.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L890) | `…` |
| H10074 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L892) | `otherAuth, details(), …, 1` |
| H10074 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L892) | — |
| H10074 | [registrations.save](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L893) | `previous` |
| H10074 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L894) | — |
| H10074 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L895) | `otherAuth, value, …, 1` |
| H10075 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L903) | — |
| H10075 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L903) | `applicant` |
| H10075 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L903) | — |
| H10075 | [submit](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L905) | `auth, value, …, 1` |
| H10075 | [registrations.findByUser_UserIdOrderByRegistrationIdDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L912) | `applicant.getUserId()` |
| H10076 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L923) | `owner` |
| H10076 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L924) | `staff, id, …, …, …` |
| H10076 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L925) | `id` |
| H10077 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L934) | `who, … + id + …, Map.of(…, stars, …, …), false, image` |
| H10078 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L943) | `who, …, Map.of(…, id, …, …), false, image` |
| H10079 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L952) | `who, …, … + id + …, Map.of(…, revision, …, action, …, …)` |
| H10080 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L956) | — |
| H10080 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L956) | `owner` |
| H10080 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L956) | `account(UserRole.STAFF)` |
| H10080 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L956) | `UserRole.STAFF` |
| H10080 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L956) | `account()` |
| H10080 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L956) | — |
| H10080 | [publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L957) | `owner, staff` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L958) | `null, …, path, null` |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L959) | `own, id, 5, null` |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L960) | `customer, id, -1, null` |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L961) | `customer, id, 6, null` |
| H10080 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L962) | `customer, path, Map.of(…, 5.9, …, …), false, null` |
| H10080 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L963) | `customer, path, Map.of(…, 2.5, …, …), false, null` |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L964) | `customer, id, 0, ….getBytes()` |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L965) | `customer, id, 0, cover()` |
| H10080 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L965) | — |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L967) | `customer, id, 5, null` |
| H10080 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L968) | `token(account()), id, 5, null` |
| H10080 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L968) | `account()` |
| H10080 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L968) | — |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L969) | `null, …, path, null` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L972) | `customer, …, path + …, null` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L975) | `null, …, path + …, null` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L976) | `null, …, path + …, null` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L977) | `null, …, rating.path(…).get(0).asString(), null` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L978) | `null, …, path + … + ratingId + …, null` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L980) | `customer, …, replyPath, Map.of(…, …)` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L981) | `staff, …, replyPath, Map.of(…, …)` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L982) | `own, …, replyPath, Map.of(…, …)` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L983) | `own, …, replyPath, Map.of(…, …)` |
| H10080 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L984) | `null, …, path, null` |
| H10081 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L992) | `account(UserRole.STAFF)` |
| H10081 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L992) | `UserRole.STAFF` |
| H10081 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L992) | `account()` |
| H10081 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L992) | — |
| H10081 | [publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L993) | `account(), staff` |
| H10081 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L993) | — |
| H10081 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L994) | `customer, path, Map.of(…, 5, …, …), false, null` |
| H10081 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | `customer, path, Map.of(…, 5, …, …), false, cover(), cover(), cover(), cover(), cover(), cover()` |
| H10081 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | — |
| H10081 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | — |
| H10081 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | — |
| H10081 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | — |
| H10081 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | — |
| H10081 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L995) | — |
| H10081 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L996) | `customer, id, 5, new byte[5 * 1024 * 1024 + 1]` |
| H10081 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L997) | `customer, id, 4, null` |
| H10081 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1001) | `null, …, path, null` |
| H10082 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | — |
| H10082 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `owner` |
| H10082 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `account()` |
| H10082 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | — |
| H10082 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `account()` |
| H10082 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | — |
| H10082 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `account(UserRole.STAFF)` |
| H10082 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `UserRole.STAFF` |
| H10082 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `account(UserRole.ADMIN)` |
| H10082 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1005) | `UserRole.ADMIN` |
| H10082 | [publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1006) | `owner, staff` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1007) | `null, …, …, null` |
| H10082 | [report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1008) | `own, id, null` |
| H10082 | [report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1009) | `customer, id, ….getBytes()` |
| H10082 | [report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1010) | `customer, id, cover()` |
| H10082 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1010) | — |
| H10082 | [report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1013) | `customer, id, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1014) | `null, …, image, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1015) | `outsider, …, image, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1016) | `outsider, …, path, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1017) | `actor, …, image, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1018) | `customer, …, …, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1019) | `staff, …, …, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1020) | `staff, …, …, null` |
| H10082 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1021) | `staff, complaintId, 0, …` |
| H10082 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1026) | `staff, complaintId, 1, …` |
| H10082 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1027) | `admin, complaintId, 0, …` |
| H10082 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1029) | `customer, path + …, explanation, false, cover()` |
| H10082 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1029) | — |
| H10082 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1030) | `own, path + …, explanation, false, ….getBytes()` |
| H10082 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1031) | `own, path + …, explanation, false, cover()` |
| H10082 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1031) | — |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1038) | `outsider, …, proof, null` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1039) | `staff, …, proof, null` |
| H10082 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1040) | `own, path + …, explanation, false, null` |
| H10082 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1041) | `admin, complaintId, 2, …` |
| H10082 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1047) | `staff, complaintId, 3, …` |
| H10082 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1048) | `null, …, … + id, null` |
| H10082 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1049) | `…, complaintId` |
| H10083 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1053) | — |
| H10083 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1053) | `owner` |
| H10083 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1053) | `account(UserRole.STAFF)` |
| H10083 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1053) | `UserRole.STAFF` |
| H10083 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1053) | `account()` |
| H10083 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1053) | — |
| H10083 | [publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1054) | `owner, staff` |
| H10083 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1055) | `customer, id, 3, cover()` |
| H10083 | [cover](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1055) | — |
| H10083 | [report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1056) | `customer, id, null` |
| H10083 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1057) | `staff, complaintId, 0, …` |
| H10083 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1060) | `null, …, path, null` |
| H10083 | [rate](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1061) | `token(account()), id, 5, null` |
| H10083 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1061) | `account()` |
| H10083 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1061) | — |
| H10083 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1062) | `customer, …, …, customerRequest(id)` |
| H10083 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1062) | `id` |
| H10083 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1063) | — |
| H10083 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1064) | `own, … + id + …, Map.of(…, …, …, listings.findById(id).orElseThrow().getRevision(), …, value, …, …), false, null` |
| H10083 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1068) | `staff, proposal, …, …, …` |
| H10083 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1069) | `null, …, … + id, null` |
| H10083 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1070) | `null, …, …, null` |
| H10083 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1071) | `own, …, …, null` |
| H10084 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1079) | `UserRole.STAFF` |
| H10084 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1079) | `owner` |
| H10084 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1079) | `account(UserRole.STAFF)` |
| H10084 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1079) | `UserRole.STAFF` |
| H10084 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1079) | `account(UserRole.ADMIN)` |
| H10084 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1079) | `UserRole.ADMIN` |
| H10084 | [publicListing](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1080) | `owner, staff` |
| H10084 | [report](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1081) | `staff, id, null` |
| H10084 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1082) | `own, complaintId, 0, …` |
| H10084 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1083) | `staff, complaintId, 0, …` |
| H10084 | [decide](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1084) | `admin, complaintId, 0, …` |
| H10084 | [logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1088) | `…, complaintId` |
| H10086 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1104) | — |
| H10086 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1104) | — |
| H10086 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1105) | `owner` |
| H10086 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1105) | `customer` |
| H10086 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1105) | `account()` |
| H10086 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1105) | — |
| H10086 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1105) | `account(UserRole.STAFF)` |
| H10086 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1105) | `UserRole.STAFF` |
| H10086 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1106) | `owner` |
| H10086 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1107) | `staff, app, …, …, …` |
| H10086 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1108) | `app` |
| H10086 | [details](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1109) | — |
| H10086 | [serviceMultipart](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1110) | `own, … + serviceId + …, Map.of(…, …, …, 1, …, revised, …, …), false, null` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1114) | `staff, …, … + proposalId, null` |
| H10086 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1117) | `staff, proposalId, …, …, …` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1118) | `null, …, … + serviceId, null` |
| H10086 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1119) | `own, …` |
| H10086 | [get](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1120) | `outsider, …` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1121) | `null, …, …, customerRequest(serviceId)` |
| H10086 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1121) | `serviceId` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1122) | `own, …, …, customerRequest(serviceId)` |
| H10086 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1122) | `serviceId` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1123) | `guest, …, …, customerRequest(serviceId)` |
| H10086 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1123) | `serviceId` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1127) | `outsider, …, … + id, null` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1128) | `outsider, …, … + id + …, Map.of(…, …, …, 0)` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1129) | `own, …, …, null` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1130) | `outsider, …, …, null` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1131) | `own, …, … + id + …, Map.of(…, …, …, 0)` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1133) | `guest, …, … + id, null` |
| H10086 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1137) | `own, …, … + id + …, Map.of(…, …, …, …, …, 0)` |
| H10087 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1141) | — |
| H10087 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1141) | `owner` |
| H10087 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1141) | `account()` |
| H10087 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1141) | — |
| H10087 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1141) | `account(UserRole.STAFF)` |
| H10087 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1141) | `UserRole.STAFF` |
| H10087 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1142) | `owner` |
| H10087 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1142) | `staff, app, …, …, …` |
| H10087 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1143) | `app` |
| H10087 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1144) | `serviceId` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1145) | `customer, …, …, past` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1147) | `customer, …, …, past` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1148) | `customer, …, …, customerRequest(serviceId)` |
| H10087 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1148) | `serviceId` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1149) | `own, …, … + id + …, Map.of(…, …, …, …, …, 0)` |
| H10087 | [listings.saveAndFlush](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1150) | `listing` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1151) | `customer, …, …, customerRequest(serviceId)` |
| H10087 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1151) | `serviceId` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1152) | `own, …, … + id + …, Map.of(…, …, …, 0)` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1153) | `customer, …, … + id, null` |
| H10087 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1154) | `own, …, … + id + …, Map.of(…, …, …, …, …, 0)` |
| H10088 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1163) | — |
| H10088 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1163) | `owner` |
| H10088 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1163) | `account()` |
| H10088 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1163) | — |
| H10088 | [token](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1163) | `account(UserRole.STAFF)` |
| H10088 | [account](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1163) | `UserRole.STAFF` |
| H10088 | [application](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1164) | `owner` |
| H10088 | [review](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1164) | `staff, app, …, …, …` |
| H10088 | [listings.findByRegistration_RegistrationId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1165) | `app` |
| H10088 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1166) | `customer, …, …, customerRequest(serviceId)` |
| H10088 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1166) | `serviceId` |
| H10088 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1167) | `owner.getUserId()` |
| H10088 | [capabilities.saveAndFlush](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1167) | `cap` |
| H10088 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1168) | `customer, …, …, customerRequest(serviceId)` |
| H10088 | [customerRequest](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1168) | `serviceId` |
| H10088 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1169) | `own, …, … + id + …, Map.of(…, …, …, 0)` |
| H10088 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1170) | `null, …, … + serviceId, null` |
| H10088 | [capabilities.saveAndFlush](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1171) | `cap` |
| H10088 | [api](../../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1172) | `own, …, … + id + …, Map.of(…, …, …, 0)` |
| H10357 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L73) | — |
| H10357 | [users.findForRegistrationUpdate](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L75) | `OWNER_ID` |
| H10357 | [publication.isPublic](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L76) | `listing` |
| H10357 | [ratings.findForReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L82) | `FEEDBACK_ID` |
| H10357 | [ratings.saveAndFlush](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L83) | `any(ServiceRating.class)` |
| H10358 | [ratingService.submit](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L102) | `SERVICE_ID, stars, CONTENT, input` |
| H10359 | [prepareSubmissionScenario](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L126) | `scenario` |
| H10359 | [ratings.existsByService_ServiceIdAndAuthor_UserId](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L128) | `SERVICE_ID, CUSTOMER_ID` |
| H10359 | [ratingService.submit](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L130) | `SERVICE_ID, stars, CONTENT, null` |
| H10359 | [assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L138) | `id, status, expected, failure` |
| H10360 | [ratingService.submit](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L154) | `SERVICE_ID, 3, CONTENT, files` |
| H10361 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L167) | — |
| H10361 | [ratingService.reply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L170) | `FEEDBACK_ID, CONTENT` |
| H10361 | [result.reply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L173) | — |
| H10362 | [ratings.findForReply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L190) | `FEEDBACK_ID` |
| H10362 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L195) | — |
| H10362 | [ratingService.reply](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L202) | `FEEDBACK_ID, CONTENT` |
| H10362 | [assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L205) | `id, status, expected, failure` |
| H10363 | [complaints.saveAndFlush](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L216) | `any(ServiceComplaint.class)` |
| H10363 | [complaintService.submit](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L226) | `SERVICE_ID, CONTENT, files` |
| H10364 | [prepareSubmissionScenario](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L246) | `scenario` |
| H10364 | [complaints.existsByService_ServiceIdAndReporter_UserIdAndStatusIn](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L248) | `SERVICE_ID, CUSTOMER_ID, OPEN` |
| H10364 | [complaintService.submit](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L251) | `SERVICE_ID, CONTENT, files` |
| H10364 | [assertFailure](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L259) | `id, status, expected, failure` |
| H10365 | [complaintService.submit](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L275) | `SERVICE_ID, CONTENT, files` |
| H10366 | [users.findForRegistrationUpdate](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L289) | `OWNER_ID` |
| H10366 | [publication.isPublic](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L290) | `listing` |
| H10366 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L291) | — |
| H10399 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L77) | `n, key` |
| H10401 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L110) | `f, …` |
| H10401 | [bytes](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L112) | `f` |
| H10402 | [execute](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L124) | `scenario.data(), helpers` |
| H10403 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L144) | `pre, …` |
| H10403 | [flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L147) | `pre, …, op.equals(…)` |
| H10403 | [flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L149) | `pre, …, true` |
| H10403 | [flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L150) | `pre, …, true` |
| H10403 | [flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L151) | `pre, …, true` |
| H10403 | [ratings.saveAndFlush](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L154) | `any()` |
| H10403 | [flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L155) | `pre, …, true` |
| H10403 | [flag](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L156) | `pre, …, true` |
| H10403 | [value](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L165) | `pre, …, …` |
| H10403 | [files](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L181) | `in.get(…)` |
| H10403 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L181) | `in, …` |
| H10403 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L190) | `expected, …` |
| H10403 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L190) | `expected, …` |
| H10403 | [str](../../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L204) | `expected, …` |
| H10407 | [registrations.save](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L95) | `any()` |
| H10407 | [documents.save](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L98) | `any()` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L124) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L125) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L125) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L125) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L127) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L127) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L127) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L127) | `in, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L128) | `in, …` |
| H10407 | [uploads](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L129) | `in.get(…)` |
| H10407 | [uploads](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L130) | `in.get(…)` |
| H10407 | [identity](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L133) | `…` |
| H10407 | [identity](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L133) | `…` |
| H10407 | [identity](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L142) | `…` |
| H10407 | [identity](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L142) | `…` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L155) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L156) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L157) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L158) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L159) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L160) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L161) | `expected, …` |
| H10407 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L162) | `expected, …` |
| H10409 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L227) | `spec, …` |
| H10409 | [text](../../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L228) | `spec, …` |
| H10410 | [auth.getCurrentUser](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L87) | — |
| H10410 | [registrations.findForReview](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L88) | `ID` |
| H10410 | [users.findForRegistrationUpdate](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L89) | `OWNER_ID` |
| H10410 | [documents.findByRegistration_RegistrationIdOrderByDocumentIdAsc](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L94) | `ID` |
| H10410 | [capabilityTypes.findByCode](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L95) | `…` |
| H10410 | [submissions.canManage](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L96) | `OWNER_ID` |
| H10411 | [prepare](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L109) | `fixture` |
| H10411 | [expectedFailure](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L112) | `expected` |
| H10411 | [service.review](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L114) | `ID, capability, listing, reason, revision` |
| H10411 | [service.requestSupplement](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L117) | `ID, reason, revision` |
| H10411 | [service.review](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L118) | `ID, capability, listing, reason, revision` |
| H10411 | [recordMessage](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L120) | `id, actual` |
| H10411 | [service.requestSupplement](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L125) | `ID, reason, revision` |
| H10411 | [service.review](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L126) | `ID, capability, listing, reason, revision` |
| H10411 | [assertSuccess](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L128) | `expected, fixture, capability, listing, reason == null ? DEFAULT_NOTE : reason.trim()` |
| H10412 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L151) | `OWNER_ID` |
| H10412 | [capabilities.findByUser_UserId](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L154) | `OWNER_ID` |
| H10412 | [attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L156) | `…` |
| H10412 | [listings.findByProvider_UserIdOrderByServiceIdDesc](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L159) | `OWNER_ID` |
| H10412 | [attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L162) | `…` |
| H10412 | [registrations.findForReview](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L171) | `ID` |
| H10412 | [users.findForRegistrationUpdate](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L176) | `OWNER_ID` |
| H10412 | [attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L179) | `…` |
| H10412 | [attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L183) | `…` |
| H10412 | [submissions.canManage](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L184) | `OWNER_ID` |
| H10412 | [attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L187) | `…` |
| H10412 | [attachTarget](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L191) | `…` |
| H10412 | [capabilityTypes.findByCode](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L196) | `…` |
| H10412 | [listings.findByProvider_UserIdOrderByServiceIdDesc](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L198) | `OWNER_ID` |
| H10412 | [listings.existsByRegistration_RegistrationId](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L214) | `ID` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L340) | `…` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L341) | `…` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L342) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L347) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L348) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L349) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L350) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L351) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L352) | `…` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L353) | `…` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L354) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L355) | `…` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L356) | `…` |
| H10415 | [conflict](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L357) | `…` |
| H10415 | [badRequest](../../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L358) | `…` |
