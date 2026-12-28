# M09 · Bản đồ và địa chỉ

Tìm mã H để tra ngược điểm gọi. Các kiểu dữ liệu và điều kiện là phần trích của khai báo hoặc thân hàm. Dấu … thay cho literal hoặc phần rút gọn. Khi nhiều overload cùng tên, mở dòng định nghĩa để kiểm tra. Các liên kết sâu được giới hạn theo cột, danh sách lời gọi bên dưới chứa đối số.

[Tiến độ chung](../DOCUMENTATION_PROGRESS.md) · [Tệp](../FILE_INDEX.md) · [Điểm vào HTTP](../API_DOCUMENTATION.md)


## [frontend/scripts/check-google-location.cjs](../../frontend/scripts/check-google-location.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00099 setup](../../frontend/scripts/check-google-location.cjs#L20) | [H00111 main](../../frontend/scripts/check-google-location.cjs#L54) | `page` | `CallExpression` | — | — | `url==='/api/auth/me'` · `url==='/api/host/property-registrations/eligibility'` · `url==='/api/host/property-registrations/current'` · `Error` |
| [H00100 result](../../frontend/scripts/check-google-location.cjs#L30) | [H00108 geocode](../../frontend/scripts/check-google-location.cjs#L37) | `area=…, lat=21.0188` | `ObjectExpression` | — | — | — |
| [H00101 lat](../../frontend/scripts/check-google-location.cjs#L30) | — | — | `Identifier` | — | — | — |
| [H00102 lng](../../frontend/scripts/check-google-location.cjs#L30) | — | — | `NumericLiteral` | — | — | — |
| [H00103 constructor](../../frontend/scripts/check-google-location.cjs#L33) | — | `element` | — | — | — | — |
| [H00104 addListener](../../frontend/scripts/check-google-location.cjs#L33) | — | `name, fn` | `ObjectExpression` | — | — | — |
| [H00105 remove](../../frontend/scripts/check-google-location.cjs#L33) | — | — | `UnaryExpression` | — | — | — |
| [H00106 panTo](../../frontend/scripts/check-google-location.cjs#L33) | — | `point` | — | — | — | — |
| [H00107 constructor](../../frontend/scripts/check-google-location.cjs#L35) | — | `options` | — | — | — | — |
| [H00108 geocode](../../frontend/scripts/check-google-location.cjs#L37) | — | `query` | `ObjectExpression` | [H00100 result](../../frontend/scripts/check-google-location.cjs#L30) | — | `query.address?.includes('Slow')` · `query.address?.includes('No result')` · `query.address?.includes('Ambiguous')` · `query.address?.includes('Approximate')` · `throw` |
| [H00109 importLibrary](../../frontend/scripts/check-google-location.cjs#L38) | — | `name` | `ConditionalExpression` | — | — | `name==='maps'` · `name==='marker'` |
| [H00110 trigger](../../frontend/scripts/check-google-location.cjs#L38) | — | — | — | — | — | — |
| [H00111 main](../../frontend/scripts/check-google-location.cjs#L54) | — | — | — | [H00099 setup](../../frontend/scripts/check-google-location.cjs#L20) | — | `width!==768` |
| [H00112 lat](../../frontend/scripts/check-google-location.cjs#L70) | — | — | `NumericLiteral` | — | — | — |
| [H00113 lng](../../frontend/scripts/check-google-location.cjs#L70) | — | — | `NumericLiteral` | — | — | — |

## [frontend/scripts/check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00195 check](../../frontend/scripts/check-location-search-ai.cjs#L29) | — | — | `CallExpression` · `BinaryExpression` · `LogicalExpression` · `ArrayExpression` | [H00196 respond](../../frontend/scripts/check-location-search-ai.cjs#L51)<br>[H00197 checkDialogPadding](../../frontend/scripts/check-location-search-ai.cjs#L223) | — | `window === window.top && location.origin === origin` · `url.pathname === '/api/auth/me'` · `url.pathname.endsWith('/location/nearby')` · `url.pathname === '/api/properties/search'` · `url.pathname === '/api/properties/recommendations'` · `aiMode === 'clarify'` · `aiMode === 'error'` · `aiMode === 'empty'` … |
| [H00196 respond](../../frontend/scripts/check-location-search-ai.cjs#L51) | [H00195 check](../../frontend/scripts/check-location-search-ai.cjs#L29) | `data` | `CallExpression` | — | — | — |
| [H00197 checkDialogPadding](../../frontend/scripts/check-location-search-ai.cjs#L223) | [H00195 check](../../frontend/scripts/check-location-search-ai.cjs#L29) | `path` | `CallExpression` | — | — | — |

## [frontend/scripts/check-property-location.cjs](../../frontend/scripts/check-property-location.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00243 open](../../frontend/scripts/check-property-location.cjs#L39) | — | — | — | — | — | — |
| [H00244 draft](../../frontend/scripts/check-property-location.cjs#L44) | — | — | `CallExpression` | — | — | — |

## [frontend/scripts/check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00324 ok](../../frontend/scripts/check-vietmap-location.cjs#L19) | — | `data` | `CallExpression` | — | — | — |
| [H00325 open](../../frontend/scripts/check-vietmap-location.cjs#L42) | — | — | — | — | — | — |
| [H00326 draft](../../frontend/scripts/check-vietmap-location.cjs#L47) | — | — | `CallExpression` | — | — | — |

## [frontend/src/components/GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00516 MapFallback](../../frontend/src/components/GoogleMapCanvas.jsx#L24) | — | `{children}` | `JSXFragment` | — | — | — |
| [H00517 getDerivedStateFromError](../../frontend/src/components/GoogleMapCanvas.jsx#L32) | — | — | `ObjectExpression` | — | — | — |
| [H00518 render](../../frontend/src/components/GoogleMapCanvas.jsx#L34) | — | — | `ConditionalExpression` | — | — | `this.state.failed` |
| [H00519 GoogleMapCanvas](../../frontend/src/components/GoogleMapCanvas.jsx#L41) | — | `props` | `JSXElement` | — | — | `props.browse &#124;&#124; props.onSelect` |
| [H00520 release](../../frontend/src/components/GoogleMapCanvas.jsx#L56) | [H00521 disposeMarker](../../frontend/src/components/GoogleMapCanvas.jsx#L63)<br>[H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96) | `action` | — | — | — | `catch` |
| [H00521 disposeMarker](../../frontend/src/components/GoogleMapCanvas.jsx#L63) | [H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96) | `item` | — | [H00520 release](../../frontend/src/components/GoogleMapCanvas.jsx#L56) | — | — |
| [H00522 createHouseIcon](../../frontend/src/components/GoogleMapCanvas.jsx#L70) | [H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96) | — | `Identifier` | — | — | — |
| [H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96) | — | `{ points=[], markers=[], onSelect, onMarkerSelect, selectedKey, focusRequest, focusPoint, label, fallback, preview=false }` | `ArrowFunctionExpression` · `JSXElement` | [H02793 loadGoogleMaps](../../frontend/src/services/google-maps.js#L18)<br>[H00527 fail](../../frontend/src/components/GoogleMapCanvas.jsx#L141)<br>[H00526 fit](../../frontend/src/components/GoogleMapCanvas.jsx#L123)<br>[H00525 attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L116)<br>[H00520 release](../../frontend/src/components/GoogleMapCanvas.jsx#L56)<br>[H00521 disposeMarker](../../frontend/src/components/GoogleMapCanvas.jsx#L63)<br>[H00522 createHouseIcon](../../frontend/src/components/GoogleMapCanvas.jsx#L70) | — | `failed` · `!active` · `!host.current&#124;&#124;!points.length` · `preview` · `e.latLng&&!e.placeId` · `active` · `ready` · `!r&#124;&#124;!ready&#124;&#124;failed` … |
| [H00524 markFailed](../../frontend/src/components/GoogleMapCanvas.jsx#L108) | [H00525 attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L116)<br>[H00527 fail](../../frontend/src/components/GoogleMapCanvas.jsx#L141) | — | — | — | — | — |
| [H00525 attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L116) | [H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96)<br>[H00526 fit](../../frontend/src/components/GoogleMapCanvas.jsx#L123)<br>[H00528 click](../../frontend/src/components/GoogleMapCanvas.jsx#L188)<br>[H00529 drag](../../frontend/src/components/GoogleMapCanvas.jsx#L197) · [E00286](../../frontend/src/components/GoogleMapCanvas.jsx#L218) · [E00287](../../frontend/src/components/GoogleMapCanvas.jsx#L219) | `action` | — | [H00524 markFailed](../../frontend/src/components/GoogleMapCanvas.jsx#L108) | — | `catch` |
| [H00526 fit](../../frontend/src/components/GoogleMapCanvas.jsx#L123) | [H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96) · [E00288](../../frontend/src/components/GoogleMapCanvas.jsx#L220) | — | — | [H00525 attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L116) | — | `!r` · `values.length===1` · `values.length` |
| [H00527 fail](../../frontend/src/components/GoogleMapCanvas.jsx#L141) | [H00523 GoogleMapRuntime](../../frontend/src/components/GoogleMapCanvas.jsx#L96) | — | — | [H00524 markFailed](../../frontend/src/components/GoogleMapCanvas.jsx#L108) | — | `active` |
| [H00528 click](../../frontend/src/components/GoogleMapCanvas.jsx#L188) | — | — | `CallExpression` | [H00525 attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L116) | — | `!current` · `current.popup` |
| [H00529 drag](../../frontend/src/components/GoogleMapCanvas.jsx#L197) | — | — | `CallExpression` | [H00525 attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L116) | — | `!position` · `typeof position.lat==='function'` · `typeof position.lng==='function'` · `Number.isFinite(lat)&&Number.isFinite(lng)` |
| [H00530 remove](../../frontend/src/components/GoogleMapCanvas.jsx#L202) | — | — | `CallExpression` | — | — | — |
| [H00531 remove](../../frontend/src/components/GoogleMapCanvas.jsx#L203) | — | — | `CallExpression` | — | — | — |

## [frontend/src/components/PropertyLocationMap.jsx](../../frontend/src/components/PropertyLocationMap.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H00732 PropertyLocationMap](../../frontend/src/components/PropertyLocationMap.jsx#L16) | — | `props` | `JSXElement` | — | — | — |

## [frontend/src/components/VerificationLocationMap.jsx](../../frontend/src/components/VerificationLocationMap.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01137 VerificationLocationMap](../../frontend/src/components/VerificationLocationMap.jsx#L18) | — | `{ summary, submission }` | `JSXElement` | [H03546 verificationLocation](../../frontend/src/services/verification-detail.js#L16) | — | — |

## [frontend/src/components/VietMapLayer.jsx](../../frontend/src/components/VietMapLayer.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01138 loadSdk](../../frontend/src/components/VietMapLayer.jsx#L21) | [H01139 VietMapLayer](../../frontend/src/components/VietMapLayer.jsx#L38) | — | `Identifier` | — | — | `throw` |
| [H01139 VietMapLayer](../../frontend/src/components/VietMapLayer.jsx#L38) | — | `{ view, revision, onLoading, onReady, onFailure }` | `ArrowFunctionExpression` · `NullLiteral` | [H01138 loadSdk](../../frontend/src/components/VietMapLayer.jsx#L21)<br>[H02871 vietmapStyleUrl](../../frontend/src/services/map-provider.js#L32)<br>[H01140 fail](../../frontend/src/components/VietMapLayer.jsx#L53) | — | `!active` · `catch` |
| [H01140 fail](../../frontend/src/components/VietMapLayer.jsx#L53) | [H01139 VietMapLayer](../../frontend/src/components/VietMapLayer.jsx#L38)<br>[H01142 contextLost](../../frontend/src/components/VietMapLayer.jsx#L70)<br>[H01143 error](../../frontend/src/components/VietMapLayer.jsx#L76) | `status` | — | — | — | `!active &#124;&#124; failed` |
| [H01141 ready](../../frontend/src/components/VietMapLayer.jsx#L63) | — | — | — | — | — | `!active &#124;&#124; failed` |
| [H01142 contextLost](../../frontend/src/components/VietMapLayer.jsx#L70) | — | — | `CallExpression` | [H01140 fail](../../frontend/src/components/VietMapLayer.jsx#L53) | — | — |
| [H01143 error](../../frontend/src/components/VietMapLayer.jsx#L76) | — | `event` | — | [H01140 fail](../../frontend/src/components/VietMapLayer.jsx#L53) | — | `!loaded &#124;&#124; [401,403,423,429].includes(status) &#124;&#124; /\/tiles\//.test(event.error?.message &#124;&#124; '')` |

## [frontend/src/components/property-registration/PropertyLocationStep.jsx](../../frontend/src/components/property-registration/PropertyLocationStep.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01594 PropertyLocationStep](../../frontend/src/components/property-registration/PropertyLocationStep.jsx#L22) | — | `{ data, errors, submitting, lookup, inputProps, onApplyLookup, onSelectLocation }` | `JSXElement` | — | — | `area === 'Tân Xã'` |

## [frontend/src/components/search/SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01665 SearchLocationFilter](../../frontend/src/components/search/SearchLocationFilter.jsx#L49) | — | `{ selectedLocation = null, radiusKm = null, pickMode = false, locating = false, locationFeedback = …, onDismissFeedback, onSelectLocation, onRadiu` | `ConditionalExpression` · `Identifier` · `ArrowFunctionExpression` · `ArrayExpression` · `CallExpression` · `JSXElement` | [H03377 parseRadiusKm](../../frontend/src/services/search-origin.js#L201)<br>[H03375 parseCoordinatePair](../../frontend/src/services/search-origin.js#L182)<br>[H03373 matchPredefinedLocations](../../frontend/src/services/search-origin.js#L151)<br>[H03380 describeSelectedLocation](../../frontend/src/services/search-origin.js#L256)<br>[H01670 pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L280)<br>[H01672 handlePresetRadiusClick](../../frontend/src/components/search/SearchLocationFilter.jsx#L379) | — | `radiusKm != null && !isPresetRadius` · `prevRadiusKmRef.current === radiusKm` · `radiusKm == null &#124;&#124; RADIUS_PRESETS.includes(radiusKm)` · `parsed.valid && parsed.value === radiusKm` · `selectedLocation` · `!dropdownOpen` · `!trimmedQuery` · `!dropdownOpen &#124;&#124; trimmedQuery.length < 2 &#124;&#124; coordinateMatch` … |
| [H01666 handlePointerDown](../../frontend/src/components/search/SearchLocationFilter.jsx#L134) | — | `event` | — | — | — | `comboboxRef.current && !comboboxRef.current.contains(event.target)` |
| [H01667 coordinateMatch](../../frontend/src/components/search/SearchLocationFilter.jsx#L146) | — | — | `CallExpression` | — | — | — |
| [H01668 localMatches](../../frontend/src/components/search/SearchLocationFilter.jsx#L152) | — | — | `ArrayExpression` · `CallExpression` | — | — | `!trimmedQuery` |
| [H01669 combinedSuggestions](../../frontend/src/components/search/SearchLocationFilter.jsx#L201) | — | — | `Identifier` | — | — | `coordinateMatch` · `localLabels.has(item.display.toLowerCase())` · `item.commune` |
| [H01670 pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L280) | [H01665 SearchLocationFilter](../../frontend/src/components/search/SearchLocationFilter.jsx#L49)<br>[H01671 handlePlaceKeyDown](../../frontend/src/components/search/SearchLocationFilter.jsx#L337) · [E02093](../../frontend/src/components/search/SearchLocationFilter.jsx#L565) | `item` | — | [H03025 publicLocationApi.place](../../frontend/src/services/public-location.js#L108) | — | `item.kind === 'predefined'` · `item.kind === 'coordinate' &#124;&#124; (Number.isFinite(item.originLat) && Number.isFinite(item.originLng))` · `item.refId` · `err` |
| [H01671 handlePlaceKeyDown](../../frontend/src/components/search/SearchLocationFilter.jsx#L337) | [E02091](../../frontend/src/components/search/SearchLocationFilter.jsx#L520) | `event` | — | [H01670 pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L280) | — | `!dropdownOpen && (event.key === 'ArrowDown' &#124;&#124; event.key === 'ArrowUp')` · `event.key === 'Escape'` · `!dropdownOpen` · `event.key === 'ArrowDown'` · `combinedSuggestions.length` · `event.key === 'ArrowUp'` · `prev <= 0` · `event.key === 'Enter'` … |
| [H01672 handlePresetRadiusClick](../../frontend/src/components/search/SearchLocationFilter.jsx#L379) | [H01665 SearchLocationFilter](../../frontend/src/components/search/SearchLocationFilter.jsx#L49) · [E02097](../../frontend/src/components/search/SearchLocationFilter.jsx#L674) · [E02098](../../frontend/src/components/search/SearchLocationFilter.jsx#L684) | `km` | — | — | — | `!selectedLocation` |
| [H01673 handleCustomRadiusToggle](../../frontend/src/components/search/SearchLocationFilter.jsx#L397) | [E02099](../../frontend/src/components/search/SearchLocationFilter.jsx#L692) | — | — | — | — | `!selectedLocation` |
| [H01674 handleReset](../../frontend/src/components/search/SearchLocationFilter.jsx#L411) | [E02087](../../frontend/src/components/search/SearchLocationFilter.jsx#L468) · [E02088](../../frontend/src/components/search/SearchLocationFilter.jsx#L480) | — | — | — | — | — |

## [frontend/src/components/search/SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H01675 money](../../frontend/src/components/search/SearchMapWorkspace.jsx#L94) | [H01692 RoomPopupCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L446)<br>[H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) | `value` | `CallExpression` | — | — | — |
| [H01676 stopPropagation](../../frontend/src/components/search/SearchMapWorkspace.jsx#L100) | — | `el` | — | — | — | `el` |
| [H01677 createPropertyPinIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L114) | [H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) | `group, { selected = false, hovered = false } = {}` | `CallExpression` | [H02865 formatPinPriceLabel](../../frontend/src/services/map-clustering.js#L136) | — | `group.rooms.length > 1` · `selected` · `hovered` |
| [H01678 createClusterIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L142) | [H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) | `cluster` | `CallExpression` | [H02864 formatShortPrice](../../frontend/src/services/map-clustering.js#L125) | — | — |
| [H01679 escapeHtml](../../frontend/src/components/search/SearchMapWorkspace.jsx#L160) | [H01680 createSearchOriginIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L174) | `value` | `CallExpression` | — | — | — |
| [H01680 createSearchOriginIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L174) | [H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) | `label` | `CallExpression` | [H01679 escapeHtml](../../frontend/src/components/search/SearchMapWorkspace.jsx#L160) | — | — |
| [H01681 focusMapPoints](../../frontend/src/components/search/SearchMapWorkspace.jsx#L197) | [H01683 MapRuntimeController](../../frontend/src/components/search/SearchMapWorkspace.jsx#L235)<br>[H01690 MapControlBar](../../frontend/src/components/search/SearchMapWorkspace.jsx#L353) · [E02103](../../frontend/src/components/search/SearchMapWorkspace.jsx#L381) | `map, points, animate = false` | — | — | — | `points.length === 1` · `points.length > 1` |
| [H01682 isInteractiveMapTarget](../../frontend/src/components/search/SearchMapWorkspace.jsx#L219) | [H01685 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L272) | `target` | `BooleanLiteral` · `CallExpression` | — | — | `!target &#124;&#124; typeof target.closest !== 'function'` |
| [H01683 MapRuntimeController](../../frontend/src/components/search/SearchMapWorkspace.jsx#L235) | — | `{ points, cardSelectSignal, markerRefs, pickMode, onMapPickLocation, onZoomChange, onUserViewportMoved, onPopupStateChange, programmaticMoveRef, o` | `ArrowFunctionExpression` · `Identifier` · `NullLiteral` | [H01681 focusMapPoints](../../frontend/src/components/search/SearchMapWorkspace.jsx#L197) | — | `!cardSelectSignal?.seq &#124;&#124; !cardSelectSignal.point` · `marker` |
| [H01684 pointsKey](../../frontend/src/components/search/SearchMapWorkspace.jsx#L251) | — | — | `CallExpression` | — | — | — |
| [H01685 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L272) | — | `event` | — | [H01682 isInteractiveMapTarget](../../frontend/src/components/search/SearchMapWorkspace.jsx#L219) | — | `!pickModeRef.current &#124;&#124; !onMapPickRef.current` · `isInteractiveMapTarget(event.originalEvent?.target)` |
| [H01686 zoomend](../../frontend/src/components/search/SearchMapWorkspace.jsx#L282) | — | — | — | — | — | `programmaticMoveRef.current` |
| [H01687 dragend](../../frontend/src/components/search/SearchMapWorkspace.jsx#L291) | — | — | — | — | — | — |
| [H01688 popupopen](../../frontend/src/components/search/SearchMapWorkspace.jsx#L296) | — | — | — | — | — | — |
| [H01689 popupclose](../../frontend/src/components/search/SearchMapWorkspace.jsx#L300) | — | — | — | — | — | — |
| [H01690 MapControlBar](../../frontend/src/components/search/SearchMapWorkspace.jsx#L353) | — | `{ points, expanded, onExpand, onLocateUser, locating, programmaticMoveRef, }` | `JSXElement` | [H01681 focusMapPoints](../../frontend/src/components/search/SearchMapWorkspace.jsx#L197) | — | `locating` · `expanded` |
| [H01691 RoomThumb](../../frontend/src/components/search/SearchMapWorkspace.jsx#L425) | — | `{ room }` | `JSXElement` | — | — | `!room.imageUrl &#124;&#124; failed` |
| [H01692 RoomPopupCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L446) | — | `{ group, selectedId, origin, selectedLocation, onSelectRoom }` | `JSXElement` | [H03382 withSearchOrigin](../../frontend/src/services/search-origin.js#L295)<br>[H02869 accommodationDetailUrl](../../frontend/src/services/map-location.js#L40)<br>[H03372 predefinedLocationForOrigin](../../frontend/src/services/search-origin.js#L132)<br>[H03371 searchCampusForOrigin](../../frontend/src/services/search-origin.js#L121)<br>[H01693 stepRoom](../../frontend/src/components/search/SearchMapWorkspace.jsx#L470)<br>[H01675 money](../../frontend/src/components/search/SearchMapWorkspace.jsx#L94)<br>[H03383 formatDistance](../../frontend/src/services/search-origin.js#L312) | — | `idx >= 0` · `room.imageUrl` · `room.availableRooms > 0` · `originLabel` |
| [H01693 stepRoom](../../frontend/src/components/search/SearchMapWorkspace.jsx#L470) | [H01692 RoomPopupCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L446) · [E02108](../../frontend/src/components/search/SearchMapWorkspace.jsx#L487) · [E02109](../../frontend/src/components/search/SearchMapWorkspace.jsx#L498) | `delta` | — | — | — | — |
| [H01694 SearchMapCanvas](../../frontend/src/components/search/SearchMapWorkspace.jsx#L564) | — | `{ google, children }` | `Identifier` · `JSXElement` | — | — | `!google` |
| [H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) | — | `{ rooms = [], loading = false, origin = null, selectedLocation = null, radiusKm = null, pickMode = false, onExitPickMode = null, onMapPickLocation` | `Identifier` · `ArrowFunctionExpression` · `CallExpression` · `ArrayExpression` · `JSXElement` | [H02866 filterRoomsInBounds](../../frontend/src/services/map-clustering.js#L148)<br>[H02862 groupRoomsByCoordinate](../../frontend/src/services/map-clustering.js#L20)<br>[H02863 clusterCoordinateGroups](../../frontend/src/services/map-clustering.js#L61)<br>[H03371 searchCampusForOrigin](../../frontend/src/services/search-origin.js#L121)<br>[H03372 predefinedLocationForOrigin](../../frontend/src/services/search-origin.js#L132)<br>[H01680 createSearchOriginIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L174)<br>[H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18)<br>[H03381 resolveGeolocationError](../../frontend/src/services/search-origin.js#L270)<br>[H02872 vietmapSatelliteUrl](../../frontend/src/services/map-provider.js#L45)<br>[H02865 formatPinPriceLabel](../../frontend/src/services/map-clustering.js#L136)<br>[H03378 nextSuggestedRadii](../../frontend/src/services/search-origin.js#L225)<br>[H03384 formatRadiusValue](../../frontend/src/services/search-origin.js#L321)<br>[H01710 handleSelectCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L842)<br>[H03383 formatDistance](../../frontend/src/services/search-origin.js#L312) … | — | `(useVietmap &#124;&#124; satelliteAvailable) && import.meta.env.VITE_MAP_DEFAULT_VIEW === 'satellite'` · `!pickMode` · `showGoogleMap` · `!expanded` · `activeBounds` · `origin` · `originPoint && radiusKm` · `originPoint` … |
| [H01696 roomIdsSignature](../../frontend/src/components/search/SearchMapWorkspace.jsx#L670) | — | — | `CallExpression` | — | — | — |
| [H01697 onKey](../../frontend/src/components/search/SearchMapWorkspace.jsx#L687) | — | `event` | — | — | — | `event.key === 'Escape' && !expanded` |
| [H01698 onKey](../../frontend/src/components/search/SearchMapWorkspace.jsx#L705) | — | `event` | — | — | — | `event.key === 'Escape'` |
| [H01699 locatedRooms](../../frontend/src/components/search/SearchMapWorkspace.jsx#L717) | — | — | `CallExpression` | — | — | — |
| [H01700 visibleRooms](../../frontend/src/components/search/SearchMapWorkspace.jsx#L723) | — | — | `ConditionalExpression` | — | — | `activeBounds` |
| [H01701 groups](../../frontend/src/components/search/SearchMapWorkspace.jsx#L730) | — | — | `CallExpression` | — | — | — |
| [H01702 clusters](../../frontend/src/components/search/SearchMapWorkspace.jsx#L733) | — | — | `CallExpression` | — | — | — |
| [H01703 roomToGroupKey](../../frontend/src/components/search/SearchMapWorkspace.jsx#L737) | — | — | `Identifier` | — | — | — |
| [H01704 selectedRoom](../../frontend/src/components/search/SearchMapWorkspace.jsx#L749) | — | — | `LogicalExpression` | — | — | — |
| [H01705 propertyCount](../../frontend/src/components/search/SearchMapWorkspace.jsx#L756) | — | — | `MemberExpression` | — | — | — |
| [H01706 originMarkerIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L771) | — | — | `ConditionalExpression` | — | — | `originPoint` |
| [H01707 fitPoints](../../frontend/src/components/search/SearchMapWorkspace.jsx#L799) | — | — | `CallExpression` · `ArrayExpression` | — | — | `origin && radiusKm` · `origin` |
| [H01708 handleMapReady](../../frontend/src/components/search/SearchMapWorkspace.jsx#L814) | [E02133](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1347) | `map` | — | — | — | — |
| [H01709 handleUserViewportMoved](../../frontend/src/components/search/SearchMapWorkspace.jsx#L825) | [E02131](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1344) | `bounds` | — | — | — | `!bounds` |
| [H01710 handleSelectCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L842) | [H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) · [E02124](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1206) | `room` | — | — | — | `point && groupId` |
| [H01711 handleMarkerClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L869) | [H01718 onMarkerSelect](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1033)<br>[H01723 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1515) | `group` | — | — | — | `alreadyInGroup` · `cardEl` · `reduceMotion` |
| [H01712 handleClusterClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L889) | [H01722 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1485) | `cluster` | — | — | — | `!map` |
| [H01713 handleLocateUser](../../frontend/src/components/search/SearchMapWorkspace.jsx#L910) | [E02136](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1547) | `map` | — | — | — | `!navigator.geolocation` · `typeof window !== 'undefined' && window.isSecureContext === false` |
| [H01714 startTileLoading](../../frontend/src/components/search/SearchMapWorkspace.jsx#L954) | [H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581) · [E02143](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1665) | — | — | — | — | `vietmapActive` · `view === 'satellite'` |
| [H01715 tileEvents](../../frontend/src/components/search/SearchMapWorkspace.jsx#L970) | — | — | `ObjectExpression` | — | — | — |
| [H01716 load](../../frontend/src/components/search/SearchMapWorkspace.jsx#L978) | — | — | — | — | — | `tileFailuresRef.current` |
| [H01717 tileerror](../../frontend/src/components/search/SearchMapWorkspace.jsx#L987) | — | — | — | — | — | `vietmapActive` · `view === 'satellite'` |
| [H01718 onMarkerSelect](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1033) | — | `id` | — | [H01711 handleMarkerClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L869) | — | `group` |
| [H01719 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1391) | — | `event` | — | — | — | — |
| [H01720 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1420) | — | `event` | — | — | — | — |
| [H01721 dragend](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1428) | — | `event` | — | — | — | — |
| [H01722 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1485) | — | `event` | — | [H01712 handleClusterClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L889) | — | — |
| [H01723 click](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1515) | — | `event` | — | [H01711 handleMarkerClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L869) | — | — |

## [frontend/src/pages/public/MapSearchPage.jsx](../../frontend/src/pages/public/MapSearchPage.jsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02403 MapSearchPage](../../frontend/src/pages/public/MapSearchPage.jsx#L12) | — | — | `JSXElement` | — | — | — |

## [frontend/src/services/location-lookup.js](../../frontend/src/services/location-lookup.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02859 normalize](../../frontend/src/services/location-lookup.js#L16) | [H02861 locationFromGoogle](../../frontend/src/services/location-lookup.js#L52) | `value` | `CallExpression` | — | — | — |
| [H02860 parseLocationInput](../../frontend/src/services/location-lookup.js#L24) | [H00728 apply](../../frontend/src/components/PropertyAddressLookup.jsx#L152)<br>[H02860 parseLocationInput](../../frontend/src/services/location-lookup.js#L24) | `raw` | `ObjectExpression` · `CallExpression` | [H02860 parseLocationInput](../../frontend/src/services/location-lookup.js#L24)<br>[H02993 parsePropertyCoordinates](../../frontend/src/services/property-registration.js#L24) | — | `text.length<5&#124;&#124;text.length>1500` · `links?.length` · `!url` · `['maps.app.goo.gl','goo.gl'].includes(url.hostname)` · `url.username&#124;&#124;url.password&#124;&#124;url.protocol!=='https:'` · `placeId` · `point` · `query` … |
| [H02861 locationFromGoogle](../../frontend/src/services/location-lookup.js#L52) | — | `result` | `ObjectExpression` | [H02993 parsePropertyCoordinates](../../frontend/src/services/property-registration.js#L24)<br>[H02859 normalize](../../frontend/src/services/location-lookup.js#L16) | — | `typeof position?.lat==='function'` · `typeof position?.lng==='function'` · `!point&#124;&#124;!result.formatted_address` · `address.length>255` · `candidates.length===1` · `Error` |

## [frontend/src/services/map-location.js](../../frontend/src/services/map-location.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18) | [H00354 RoomLocationMap](../../frontend/src/components/AccommodationMap.jsx#L253)<br>[H00355 SelectedRoomFocus](../../frontend/src/components/AccommodationMap.jsx#L266)<br>[H00359 RoomsMap](../../frontend/src/components/AccommodationMap.jsx#L327)<br>[H00720 PropertyAddressLookup](../../frontend/src/components/PropertyAddressLookup.jsx#L43)<br>[H00724 receive](../../frontend/src/components/PropertyAddressLookup.jsx#L87)<br>[H00725 search](../../frontend/src/components/PropertyAddressLookup.jsx#L97)<br>[H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581)<br>[H02380 DetailPrototype](../../frontend/src/pages/public/DetailPrototype.jsx#L41)<br>[H02862 groupRoomsByCoordinate](../../frontend/src/services/map-clustering.js#L20)<br>[H02866 filterRoomsInBounds](../../frontend/src/services/map-clustering.js#L148)<br>[H02868 directionsUrl](../../frontend/src/services/map-location.js#L31)<br>[H02989 lookupPropertyLocation](../../frontend/src/services/property-location.js#L21)<br>[H02990 nearbyPlaces](../../frontend/src/services/property-location.js#L36)<br>[H02992 applyLocationSuggestion](../../frontend/src/services/property-location.js#L67) … | `room` | `ConditionalExpression` · `CallExpression` | [H02993 parsePropertyCoordinates](../../frontend/src/services/property-registration.js#L24) | — | `typeof latitude === 'number' && typeof longitude === 'number'` · `biểu thức tại dòng 6` |
| [H02868 directionsUrl](../../frontend/src/services/map-location.js#L31) | [H00354 RoomLocationMap](../../frontend/src/components/AccommodationMap.jsx#L253)<br>[H00678 NearbyMapPlaces](../../frontend/src/components/NearbyMapPlaces.jsx#L60) · [E00036](../../frontend/src/components/AccommodationMap.jsx#L257) · [E00469](../../frontend/src/components/NearbyMapPlaces.jsx#L100) · [E00470](../../frontend/src/components/NearbyMapPlaces.jsx#L103) | `latitude, longitude` | `ConditionalExpression` | [H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18) | — | `point` |
| [H02869 accommodationDetailUrl](../../frontend/src/services/map-location.js#L40) | [H00357 RoomPinPopup](../../frontend/src/components/AccommodationMap.jsx#L296)<br>[H00358 SelectedRoomSummary](../../frontend/src/components/AccommodationMap.jsx#L315)<br>[H00364 RecommendationCard](../../frontend/src/components/AccommodationRecommendations.jsx#L199)<br>[H00990 SearchPrototypeCard](../../frontend/src/components/SearchPrototypeCard.jsx#L35)<br>[H01366 PropertyRoomTypes](../../frontend/src/components/detail/PropertyRoomTypes.jsx#L24)<br>[H01369 RoomFavoriteCard](../../frontend/src/components/favorites/RoomFavoriteCard.jsx#L43)<br>[H01692 RoomPopupCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L446)<br>[H01695 SearchMapWorkspace](../../frontend/src/components/search/SearchMapWorkspace.jsx#L581)<br>[H02421 RoomComparisonPage](../../frontend/src/pages/public/RoomComparisonPage.jsx#L151)<br>[H02980 buildPostTemplate](../../frontend/src/services/post-templates.js#L19) · [E00039](../../frontend/src/components/AccommodationMap.jsx#L304) · [E00040](../../frontend/src/components/AccommodationMap.jsx#L318) · [E01579](../../frontend/src/components/detail/PropertyRoomTypes.jsx#L40) · [E02145](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1709) | `room` | `TemplateLiteral` | — | — | — |

## [frontend/src/services/property-location.js](../../frontend/src/services/property-location.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H02989 lookupPropertyLocation](../../frontend/src/services/property-location.js#L21) | — | `input, signal` | `Identifier` | [H02659 request](../../frontend/src/services/auth.js#L60)<br>[H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18) | — | `!roomCoordinates(data)&#124;&#124;!Array.isArray(data.places)&#124;&#124;!Array.isArray(data.warnings)` · `ApiError` |
| [H02990 nearbyPlaces](../../frontend/src/services/property-location.js#L36) | [H00679 load](../../frontend/src/components/NearbyMapPlaces.jsx#L78) | `latitude, longitude, signal` | `Identifier` · `NewExpression` | [H02659 request](../../frontend/src/services/auth.js#L60)<br>[H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18)<br>[H02991 abort](../../frontend/src/services/property-location.js#L53) | — | `!entry&#124;&#124;entry.expires<Date.now()` · `wait` · `biểu thức tại dòng 21` · `nearbyCache.size>=64` · `nearbyCache.get(key)===entry` · `ApiError` |
| [H02991 abort](../../frontend/src/services/property-location.js#L53) | [H02990 nearbyPlaces](../../frontend/src/services/property-location.js#L36) | — | `CallExpression` | — | — | — |
| [H02992 applyLocationSuggestion](../../frontend/src/services/property-location.js#L67) | [H01606 applyLookup](../../frontend/src/components/property-registration/RegistrationWizard.jsx#L289)<br>[H02153 Editor](../../frontend/src/pages/host/HostPropertyEditForm.jsx#L76) · [E02750](../../frontend/src/pages/host/HostPropertyEditForm.jsx#L189) | `form, data, editableFields` | `Identifier` | [H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18)<br>[H02994 stripAddressPlusCode](../../frontend/src/services/property-registration.js#L42) | — | `allowed.has('latitude')&&allowed.has('longitude')&&roomCoordinates(data)` · `allowed.has('addressDetail') && typeof data.addressDetail === 'string'` · `address.trim()` · `allowed.has(field)&&typeof data[field]==='string'&&data[field].trim()` |

## [frontend/src/services/public-location.js](../../frontend/src/services/public-location.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03020 readCache](../../frontend/src/services/public-location.js#L23) | [H03024 publicLocationApi.search](../../frontend/src/services/public-location.js#L72)<br>[H03025 publicLocationApi.place](../../frontend/src/services/public-location.js#L108)<br>[H03026 publicLocationApi.reverse](../../frontend/src/services/public-location.js#L136) | `key` | `NullLiteral` · `MemberExpression` | — | — | `!entry` · `Date.now() - entry.at > CACHE_TTL_MS` |
| [H03021 writeCache](../../frontend/src/services/public-location.js#L42) | [H03024 publicLocationApi.search](../../frontend/src/services/public-location.js#L72)<br>[H03025 publicLocationApi.place](../../frontend/src/services/public-location.js#L108)<br>[H03026 publicLocationApi.reverse](../../frontend/src/services/public-location.js#L136) | `key, value` | — | — | — | `responseCache.has(key)` · `responseCache.size > MAX_CACHE_SIZE` |
| [H03022 clearPublicLocationCache](../../frontend/src/services/public-location.js#L51) | — | — | — | — | — | — |
| [H03023 publicLocationRequest](../../frontend/src/services/public-location.js#L61) | [H03024 publicLocationApi.search](../../frontend/src/services/public-location.js#L72)<br>[H03025 publicLocationApi.place](../../frontend/src/services/public-location.js#L108)<br>[H03026 publicLocationApi.reverse](../../frontend/src/services/public-location.js#L136) | `path, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | — |
| [H03024 publicLocationApi.search](../../frontend/src/services/public-location.js#L72) | — | `query, focusPoint, signal` | `ArrayExpression` · `Identifier` | [H03020 readCache](../../frontend/src/services/public-location.js#L23)<br>[H03023 publicLocationRequest](../../frontend/src/services/public-location.js#L61)<br>[H03021 writeCache](../../frontend/src/services/public-location.js#L42) | `A00003` | `text.length < 2` · `Array.isArray(focusPoint) && focusPoint.length === 2` · `cached` · `!Array.isArray(data)` · `typeof item.refId === 'string'` · `Number.isFinite(item.latitude)` · `Number.isFinite(item.longitude)` · `typeof item.commune === 'string'` … |
| [H03025 publicLocationApi.place](../../frontend/src/services/public-location.js#L108) | [H01670 pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L280) | `refId, signal` | `Identifier` | [H03020 readCache](../../frontend/src/services/public-location.js#L23)<br>[H03023 publicLocationRequest](../../frontend/src/services/public-location.js#L61)<br>[H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18)<br>[H03021 writeCache](../../frontend/src/services/public-location.js#L42) | `A00004` | `!key` · `cached` · `!point` · `typeof data.display === 'string' && data.display.trim()` · `typeof data.commune === 'string'` · `typeof data.attribution === 'string'` · `Error` |
| [H03026 publicLocationApi.reverse](../../frontend/src/services/public-location.js#L136) | — | `latitude, longitude, signal` | `ObjectExpression` · `Identifier` | [H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18)<br>[H03020 readCache](../../frontend/src/services/public-location.js#L23)<br>[H03023 publicLocationRequest](../../frontend/src/services/public-location.js#L61)<br>[H03021 writeCache](../../frontend/src/services/public-location.js#L42) | `A00005` | `!point` · `cached` · `typeof data?.display === 'string' && data.display.trim()` · `typeof data?.commune === 'string'` · `typeof data?.attribution === 'string'` · `resolved.display` |

## [frontend/src/services/vietmap-location.js](../../frontend/src/services/vietmap-location.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03550 call](../../frontend/src/services/vietmap-location.js#L18) | [H03552 vietmapLocation.status](../../frontend/src/services/vietmap-location.js#L37)<br>[H03553 vietmapLocation.autocomplete](../../frontend/src/services/vietmap-location.js#L46)<br>[H03554 vietmapLocation.place](../../frontend/src/services/vietmap-location.js#L53)<br>[H03555 vietmapLocation.reverse](../../frontend/src/services/vietmap-location.js#L60) | `path, body, signal` | `CallExpression` | [H02659 request](../../frontend/src/services/auth.js#L60) | — | `body` |
| [H03551 location](../../frontend/src/services/vietmap-location.js#L27) | [H03554 vietmapLocation.place](../../frontend/src/services/vietmap-location.js#L53)<br>[H03555 vietmapLocation.reverse](../../frontend/src/services/vietmap-location.js#L60) | `data` | `Identifier` | [H02867 roomCoordinates](../../frontend/src/services/map-location.js#L18) | — | `!roomCoordinates(data)&#124;&#124;!Array.isArray(data?.warnings)&#124;&#124;!Array.isArray(data?.places)` · `ApiError` |
| [H03552 vietmapLocation.status](../../frontend/src/services/vietmap-location.js#L37) | [H00720 PropertyAddressLookup](../../frontend/src/components/PropertyAddressLookup.jsx#L43) | `signal` | `Identifier` | [H03550 call](../../frontend/src/services/vietmap-location.js#L18) | `A00263` | `typeof data?.enabled!=='boolean'` · `ApiError` |
| [H03553 vietmapLocation.autocomplete](../../frontend/src/services/vietmap-location.js#L46) | [H00725 search](../../frontend/src/components/PropertyAddressLookup.jsx#L97) | `text, point, signal` | `Identifier` | [H03550 call](../../frontend/src/services/vietmap-location.js#L18) | `A00264` | `point` · `biểu thức tại dòng 7` · `ApiError` |
| [H03554 vietmapLocation.place](../../frontend/src/services/vietmap-location.js#L53) | [H00726 choose](../../frontend/src/components/PropertyAddressLookup.jsx#L119) | `refId, signal` | `CallExpression` | [H03551 location](../../frontend/src/services/vietmap-location.js#L27)<br>[H03550 call](../../frontend/src/services/vietmap-location.js#L18) | `A00265` | — |
| [H03555 vietmapLocation.reverse](../../frontend/src/services/vietmap-location.js#L60) | [H00727 reverse](../../frontend/src/components/PropertyAddressLookup.jsx#L133) | `point, signal` | `CallExpression` | [H03551 location](../../frontend/src/services/vietmap-location.js#L27)<br>[H03550 call](../../frontend/src/services/vietmap-location.js#L18) | `A00266` | — |

## [frontend/tests/location-lookup.test.js](../../frontend/tests/location-lookup.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03673 result](../../frontend/tests/location-lookup.test.js#L23) | — | — | `ObjectExpression` | — | — | — |
| [H03674 lat](../../frontend/tests/location-lookup.test.js#L23) | — | — | `NumericLiteral` | — | — | — |
| [H03675 lng](../../frontend/tests/location-lookup.test.js#L23) | — | — | `NumericLiteral` | — | — | — |

## [frontend/tests/property-location.test.js](../../frontend/tests/property-location.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03701 getItem](../../frontend/tests/property-location.test.js#L52) | — | — | `NullLiteral` | — | — | — |
| [H03702 getItem](../../frontend/tests/property-location.test.js#L52) | — | — | `NullLiteral` | — | — | — |

## [frontend/tests/vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H03807 getItem](../../frontend/tests/vietmap-location.test.js#L13) | — | — | `StringLiteral` | — | — | — |
| [H03808 getItem](../../frontend/tests/vietmap-location.test.js#L13) | — | — | `NullLiteral` | — | — | — |

## [mobile/src/components/host/registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04617 systemMapUrl](../../mobile/src/components/host/registration-location-map.native.tsx#L28) | — | — | `NullLiteral` · `TemplateLiteral` | [H05041 getApiBase](../../mobile/src/services/accommodations.ts#L85) | — | `configured` · `__DEV__` · `!url?.hostname &#124;&#124; url.origin.includes('@') &#124;&#124; !url.pathname.endsWith(mapPage)` · `url.protocol !== 'https:' && !(__DEV__ && url.protocol === 'http:')` · `catch` |
| [H04618 RegistrationLocationMap](../../mobile/src/components/host/registration-location-map.native.tsx#L50) | — | `{ point, onSelect }: RegistrationMapProps` | `NullLiteral` · `ObjectExpression` · `ArrowFunctionExpression` · `JSXElement` | [H04619 markFailed](../../mobile/src/components/host/registration-location-map.native.tsx#L77) | — | `!page` · `point` · `!source` · `systemMap && source` |
| [H04619 markFailed](../../mobile/src/components/host/registration-location-map.native.tsx#L77) | [H04618 RegistrationLocationMap](../../mobile/src/components/host/registration-location-map.native.tsx#L50) · [E05271](../../mobile/src/components/host/registration-location-map.native.tsx#L99) · [E05272](../../mobile/src/components/host/registration-location-map.native.tsx#L100) · [E05273](../../mobile/src/components/host/registration-location-map.native.tsx#L103) | — | — | — | — | `timer.current` |
| [H04620 DeviceMap](../../mobile/src/components/host/registration-location-map.native.tsx#L153) | — | `{ point, onSelect }: RegistrationMapProps` | `JSXElement` | — | — | `biểu thức tại dòng 119` |

## [mobile/src/components/host/registration-location-map.tsx](../../mobile/src/components/host/registration-location-map.tsx)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H04621 RegistrationLocationMap](../../mobile/src/components/host/registration-location-map.tsx#L24) | — | `_props: RegistrationMapProps` | `JSXElement` | — | — | — |

## [src/main/java/org/hlrcs/controller/PropertyLocationController.java](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H06338 PropertyLocationController.status](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L39) | — | — | `ApiResponse<VietmapLocationService.Status>` | [H09166 VietmapLocationService.status](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L63) | `A00263` | — |
| [H06339 PropertyLocationController.autocomplete](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L49) | — | `input · Search @Valid @RequestBody` | `ApiResponse<List<VietmapLocationService.Suggestion>>` | [H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161) | `A00264` | — |
| [H06340 PropertyLocationController.place](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L59) | — | `input · Place @Valid @RequestBody` | `ApiResponse<PropertyLocationService.Location>` | [H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182) | `A00265` | — |
| [H06341 PropertyLocationController.reverse](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L69) | — | `input · Pin @Valid @RequestBody` | `ApiResponse<PropertyLocationService.Location>` | [H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196) | `A00266` | — |

## [src/main/java/org/hlrcs/service/PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H08400 PropertyLocationService.setVietmap](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L37) | — | `vietmap · VietmapLocationService` | `void` | — | — | — |
| [H08401 PropertyLocationService.PropertyLocationService](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L70) | — | `json · ObjectMapper` · `reverseUrl · String @Value("${app.maps.reverse-url:}")` · `nearbyUrl · String @Value("${app.maps.nearby-url:https://overpass-api.de/api/interpreter}")` · `userAgent · String @Value("${app.maps.user-agent:NestHub/1.0 (property location lookup)}")` · `provider · String @Value("${app.maps.provider:nominatim}")` | — | — | — | — |
| [H08402 PropertyLocationService.PropertyLocationService](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L85) | — | `json · ObjectMapper` · `reverseUrl · String` · `nearbyUrl · String` · `userAgent · String` · `provider · String` · `http · HttpClient` | — | — | — | — |
| [H08403 PropertyLocationService.validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L97) | [H08406 PropertyLocationService.parseCoordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L132)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `lat · double` · `lng · double` | `void` | — | — | `(!Double.isFinite(lat) &#124;&#124; !Double.isFinite(lng) &#124;&#124; Math.abs(lat) > 90 &#124;&#124; Math.abs(lng) > 180) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H08404 PropertyLocationService.googleUri](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L108) | [H08406 PropertyLocationService.parseCoordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L132)<br>[H08408 PropertyLocationService.resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L183) | `value · String` | `URI` | — | — | `IllegalArgumentException, BadRequestException` |
| [H08405 PropertyLocationService.coordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L123) | [H08408 PropertyLocationService.resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L183) | `value · String` | `double[]` | [H08406 PropertyLocationService.parseCoordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L132) | — | `BadRequestException` |
| [H08406 PropertyLocationService.parseCoordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L132) | [H08405 PropertyLocationService.coordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L123) | `value · String` | `double[]` | [H08403 PropertyLocationService.validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L97)<br>[H08404 PropertyLocationService.googleUri](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L108) | — | — |
| [H08407 PropertyLocationService.mapAddressQuery](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L155) | [H08408 PropertyLocationService.resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L183) | `uri · URI` | `String` | — | — | `(!….equals(host) && (!Set.of(…, …).contains(host) &#124;&#124; !(….equals(path) &#124;&#124; path.startsWith(…)))) → trả về sớm` · `(entry.length != 2 &#124;&#124; !Set.of(…, …).contains(entry[0])) → bỏ qua lượt này` |
| [H08408 PropertyLocationService.resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L183) | [H08409 PropertyLocationService.lookupMobile](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L217)<br>[H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307) | `input · String` · `allowAddressQuery · boolean` | `MapTarget` | [H08405 PropertyLocationService.coordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L123)<br>[H08404 PropertyLocationService.googleUri](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L108)<br>[H08407 PropertyLocationService.mapAddressQuery](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L155) | — | `(input == null &#124;&#124; input.trim().length() < 3 &#124;&#124; input.length() > 1500) → dừng bằng ngoại lệ` · `(point != null) → trả về sớm` · `(query != null) → trả về sớm` · `(!Set.of(…, …).contains(uri.getHost())) → dừng bằng ngoại lệ` · `(response.statusCode() < 300 &#124;&#124; response.statusCode() >= 400) → thoát khối` · `(location == null) → thoát khối` · `BadRequestException` |
| [H08409 PropertyLocationService.lookupMobile](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L217) | [H06209 HostOnboardingController.resolveMobileLocation](../../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L78)<br>[H06343 PropertyRegistrationController.resolveMobileLocation](../../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L62) | `input · String` | `MobileLookup` | [H08408 PropertyLocationService.resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L183)<br>[H08416 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L295)<br>[H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307) | — | `(target.addressQuery() != null) → trả về sớm` · `(Thread.currentThread().isInterrupted()) → dừng bằng ngoại lệ` · `AppException` |
| [H08410 PropertyLocationService.fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L244) | [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `uri · URI` · `body · String` | `JsonNode` | — | — | `(response.statusCode() != 200) → dừng bằng ngoại lệ` · `(bytes.length > 1000000) → dừng bằng ngoại lệ` · `IOException` |
| [H08411 PropertyLocationService.cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L260) | [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `key · String` | `Object` | — | — | — |
| [H08412 PropertyLocationService.remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L266) | [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `key · String` · `value · Object` | `void` | — | — | — |
| [H08413 PropertyLocationService.key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L273) | [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `lat · double` · `lng · double` | `String` | — | — | — |
| [H08414 PropertyLocationService.text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L280) | [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `node · JsonNode` · `field · String` | `String` | — | — | — |
| [H08415 PropertyLocationService.normalize](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L287) | [H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416) | `value · String` | `String` | — | — | — |
| [H08416 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L295) | [H06208 HostOnboardingController.location](../../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L67)<br>[H06342 PropertyRegistrationController.resolveLocation](../../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L48)<br>[H08409 PropertyLocationService.lookupMobile](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L217)<br>[H08416 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L295) | `input · String` | `Location` | [H08416 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L295)<br>[H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307) | — | — |
| [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307) | [H06208 HostOnboardingController.location](../../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L67)<br>[H06342 PropertyRegistrationController.resolveLocation](../../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L48)<br>[H08409 PropertyLocationService.lookupMobile](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L217)<br>[H08416 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L295) | `input · String` · `resolvedPoint · double[]` | `Location` | [H08411 PropertyLocationService.cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L260)<br>[H08408 PropertyLocationService.resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L183)<br>[H08412 PropertyLocationService.remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L266)<br>[H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57)<br>[H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196)<br>[H08413 PropertyLocationService.key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L273)<br>[H08410 PropertyLocationService.fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L244)<br>[H08414 PropertyLocationService.text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L280)<br>[H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360) | — | `(known instanceof Location result) → trả về sớm` · `(vietmap != null && vietmap.enabled()) → trả về sớm` · `AppException` |
| [H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360) | [H06077 AccommodationController.nearby](../../src/main/java/org/hlrcs/controller/AccommodationController.java#L60)<br>[H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307) | `lat · double` · `lng · double` | `Nearby` | [H08403 PropertyLocationService.validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L97)<br>[H08413 PropertyLocationService.key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L273)<br>[H08411 PropertyLocationService.cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L260)<br>[H08410 PropertyLocationService.fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L244)<br>[H08414 PropertyLocationService.text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L280)<br>[H08419 PropertyLocationService.distance](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L403)<br>[H08412 PropertyLocationService.remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L266)<br>[H08415 PropertyLocationService.normalize](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L287) | — | `(known instanceof Nearby result) → trả về sớm` · `(System.currentTimeMillis() - lastNearby < 1500) → dừng bằng ngoại lệ` · `(!data.path(…).isArray()) → dừng bằng ngoại lệ` · `(name.isBlank() &#124;&#124; name.length() > 180 &#124;&#124; coords.size() < 2 &#124;&#124; !coords.get(0).isNumber() &#124;&#124; !coords.get(1).isNumber()) → bỏ qua lượt này` · `(!Double.isFinite(plat) &#124;&#124; !Double.isFinite(plng) &#124;&#124; Math.abs(plat) > 90 &#124;&#124; Math.abs(plng) > 180) → bỏ qua lượt này` · `(data.has(…) &#124;&#124; !data.path(…).isArray()) → dừng bằng ngoại lệ` · `(name.isBlank() &#124;&#124; name.length() > 180) → bỏ qua lượt này` · `(!center.path(…).isNumber() &#124;&#124; !center.path(…).isNumber()) → bỏ qua lượt này` … |
| [H08419 PropertyLocationService.distance](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L403) | [H08418 PropertyLocationService.nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L360) | `lat · double` · `lng · double` · `plat · double` · `plng · double` | `long` | — | — | — |
| [H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416) | [H06078 AccommodationController.searchLocation](../../src/main/java/org/hlrcs/controller/AccommodationController.java#L73) | `rawQuery · String` · `focusLat · Double` · `focusLng · Double` | `List<SearchSuggestion>` | [H08403 PropertyLocationService.validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L97)<br>[H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57)<br>[H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161)<br>[H08423 PropertyLocationService.photonSearchUrl](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L561)<br>[H08415 PropertyLocationService.normalize](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L287)<br>[H08413 PropertyLocationService.key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L273)<br>[H08411 PropertyLocationService.cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L260)<br>[H08410 PropertyLocationService.fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L244)<br>[H08414 PropertyLocationService.text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L280)<br>[H08412 PropertyLocationService.remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L266) | — | `(query.length() > 200) → dừng bằng ngoại lệ` · `((focusLat == null) != (focusLng == null)) → dừng bằng ngoại lệ` · `(query.length() < 2) → trả về sớm` · `(query.length() < 3) → trả về sớm` · `(searchBase == null) → trả về sớm` · `(coords.size() < 2 &#124;&#124; !coords.get(0).isNumber() &#124;&#124; !coords.get(1).isNumber()) → bỏ qua lượt này` · `(!Double.isFinite(plat) &#124;&#124; !Double.isFinite(plng) &#124;&#124; Math.abs(plat) > 90 &#124;&#124; Math.abs(plng) > 180) → bỏ qua lượt này` · `(display.isBlank()) → bỏ qua lượt này` … |
| [H08421 PropertyLocationService.resolvePublicPlace](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L490) | [H06079 AccommodationController.resolveLocation](../../src/main/java/org/hlrcs/controller/AccommodationController.java#L89) | `refId · String` | `ResolvedPlace` | [H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57)<br>[H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182) | — | `(vietmap == null &#124;&#124; !vietmap.enabled()) → dừng bằng ngoại lệ` · `AppException` |
| [H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | [H06080 AccommodationController.reverseLocation](../../src/main/java/org/hlrcs/controller/AccommodationController.java#L102) | `latitude · double` · `longitude · double` | `ResolvedPlace` | [H08403 PropertyLocationService.validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L97)<br>[H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57)<br>[H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196)<br>[H08413 PropertyLocationService.key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L273)<br>[H08411 PropertyLocationService.cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L260)<br>[H08410 PropertyLocationService.fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L244)<br>[H08414 PropertyLocationService.text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L280)<br>[H08412 PropertyLocationService.remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L266) | — | `(Thread.currentThread().isInterrupted()) → dừng bằng ngoại lệ` · `(reverseUrl.isBlank()) → trả về sớm` · `(stored instanceof ResolvedPlace resolved) → trả về sớm` · `AppException` |
| [H08423 PropertyLocationService.photonSearchUrl](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L561) | [H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416) | — | `String` | — | — | `(!….equals(provider) &#124;&#124; reverseUrl.isBlank()) → trả về sớm` · `(reverseUrl.endsWith(…)) → trả về sớm` |

## [src/main/java/org/hlrcs/service/VietmapLocationService.java](../../src/main/java/org/hlrcs/service/VietmapLocationService.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H09164 VietmapLocationService.VietmapLocationService](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L46) | — | `json · ObjectMapper` · `enabled · boolean @Value("${app.maps.vietmap.enabled:false}")` · `key · String @Value("${app.maps.vietmap.api-key:}")` · `base · String @Value("${app.maps.vietmap.base-url:https://maps.vietmap.vn/api}")` · `maximum · int @Value("${app.maps.vietmap.requests-per-minute:120}")` | — | — | — | — |
| [H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57) | [H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416)<br>[H08421 PropertyLocationService.resolvePublicPlace](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L490)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506)<br>[H09166 VietmapLocationService.status](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L63)<br>[H09167 VietmapLocationService.requireConfigured](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L70) | — | `boolean` | — | — | — |
| [H09166 VietmapLocationService.status](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L63) | [H06338 PropertyLocationController.status](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L39) | — | `Status` | [H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57) | — | — |
| [H09167 VietmapLocationService.requireConfigured](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L70) | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99)<br>[H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161) | — | `void` | [H09165 VietmapLocationService.enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L57) | — | `(!enabled()) → dừng bằng ngoại lệ` · `AppException` |
| [H09168 VietmapLocationService.cached](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L77) | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99) | `id · String` | `JsonNode` | — | — | — |
| [H09169 VietmapLocationService.remember](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L83) | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99) | `id · String` · `value · JsonNode` | `void` | — | — | — |
| [H09170 VietmapLocationService.budget](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L90) | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99) | — | `void` | — | — | `(++calls > maximum) → dừng bằng ngoại lệ` · `AppException` |
| [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99) | [H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161)<br>[H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182)<br>[H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196) | `endpoint · String` · `parameters · Map<String, String>` | `JsonNode` | [H09167 VietmapLocationService.requireConfigured](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L70)<br>[H09168 VietmapLocationService.cached](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L77)<br>[H09170 VietmapLocationService.budget](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L90)<br>[H09172 VietmapLocationService.encode](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L124)<br>[H09180 VietmapLocationService.malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L221)<br>[H09169 VietmapLocationService.remember](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L83) | — | `(previous != null) → trả về sớm` · `(response.statusCode() == 401) → dừng bằng ngoại lệ` · `(response.statusCode() == 423 &#124;&#124; response.statusCode() == 429) → dừng bằng ngoại lệ` · `(response.statusCode() != 200) → dừng bằng ngoại lệ` · `(bytes.length > 512000) → dừng bằng ngoại lệ` · `(data == null) → dừng bằng ngoại lệ` · `(endpoint.startsWith(…) ? (!data.isObject() &#124;&#124; !data.path(…).isNumber() &#124;&#124; !data.path(…).isNumber()) : !data.isArray()) → dừng bằng ngoại lệ` · `AppException, java.io.IOException` |
| [H09172 VietmapLocationService.encode](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L124) | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99) | `value · String` | `String` | — | — | — |
| [H09173 VietmapLocationService.text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L131) | [H09175 VietmapLocationService.areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L145)<br>[H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161)<br>[H09179 VietmapLocationService.location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L209) | `node · JsonNode` · `field · String` | `String` | — | — | — |
| [H09174 VietmapLocationService.clipped](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L138) | [H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161)<br>[H09179 VietmapLocationService.location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L209) | `value · String` · `length · int` | `String` | — | — | — |
| [H09175 VietmapLocationService.areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L145) | [H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161)<br>[H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182)<br>[H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196) | `value · JsonNode` | `List<String>` | [H09173 VietmapLocationService.text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L131) | — | — |
| [H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161) | [H06339 PropertyLocationController.autocomplete](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L49)<br>[H08420 PropertyLocationService.searchPublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L416) | `input · String` · `latitude · Double` · `longitude · Double` | `List<Suggestion>` | [H09167 VietmapLocationService.requireConfigured](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L70)<br>[H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99)<br>[H09180 VietmapLocationService.malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L221)<br>[H09173 VietmapLocationService.text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L131)<br>[H09175 VietmapLocationService.areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L145)<br>[H09174 VietmapLocationService.clipped](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L138) | — | `(query.length() < 3) → trả về sớm` · `(query.length() > 200) → dừng bằng ngoại lệ` · `((latitude == null) != (longitude == null)) → dừng bằng ngoại lệ` · `(!data.isArray()) → dừng bằng ngoại lệ` · `(ref.isBlank() &#124;&#124; ref.length() > 4096 &#124;&#124; display.isBlank()) → bỏ qua lượt này` · `(result.size() == 10) → thoát khối` · `BadRequestException` |
| [H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182) | [H06340 PropertyLocationController.place](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L59)<br>[H08421 PropertyLocationService.resolvePublicPlace](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L490) | `ref · String` | `PropertyLocationService.Location` | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99)<br>[H09180 VietmapLocationService.malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L221)<br>[H09175 VietmapLocationService.areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L145)<br>[H09179 VietmapLocationService.location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L209) | — | `(ref == null &#124;&#124; ref.length() > 4096 &#124;&#124; !ref.matches(…)) → dừng bằng ngoại lệ` · `(!data.isObject() &#124;&#124; !data.path(…).isNumber() &#124;&#124; !data.path(…).isNumber()) → dừng bằng ngoại lệ` · `BadRequestException` |
| [H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196) | [H06341 PropertyLocationController.reverse](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L69)<br>[H08417 PropertyLocationService.lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L307)<br>[H08422 PropertyLocationService.reversePublic](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L506) | `latitude · double` · `longitude · double` | `PropertyLocationService.Location` | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99)<br>[H09180 VietmapLocationService.malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L221)<br>[H09179 VietmapLocationService.location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L209)<br>[H09175 VietmapLocationService.areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L145) | — | `(!data.isArray()) → dừng bằng ngoại lệ` |
| [H09179 VietmapLocationService.location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L209) | [H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182)<br>[H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196) | `lat · double` · `lng · double` · `data · JsonNode` · `names · List<String>` | `PropertyLocationService.Location` | [H09173 VietmapLocationService.text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L131)<br>[H09174 VietmapLocationService.clipped](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L138) | — | — |
| [H09180 VietmapLocationService.malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L221) | [H09171 VietmapLocationService.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L99)<br>[H09176 VietmapLocationService.autocomplete](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L161)<br>[H09177 VietmapLocationService.place](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L182)<br>[H09178 VietmapLocationService.reverse](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L196) | — | `AppException` | — | — | — |

## [src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10312 PropertyLocationServiceTests.start](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L33) | — | — | `void` | — | — | — |
| [H10313 PropertyLocationServiceTests.stop](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L49) | — | — | `void` | — | — | — |
| [H10314 PropertyLocationServiceTests.service](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L55) | [H10316 PropertyLocationServiceTests.returnsProviderSuggestionsAndCachesUserTriggeredLookups](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L67) | — | `PropertyLocationService` | — | — | — |
| [H10315 PropertyLocationServiceTests.parsesOnlyExactCoordinatesAndRejectsArbitraryOutboundTargets](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L58) | — | — | `void` | — | — | — |
| [H10316 PropertyLocationServiceTests.returnsProviderSuggestionsAndCachesUserTriggeredLookups](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L67) | — | — | `void` | [H10314 PropertyLocationServiceTests.service](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L55) | — | — |
| [H10317 PropertyLocationServiceTests.shortGoogleLinkCanReturnAnAddressWithoutInventingACoordinate](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L76) | — | — | `void` | — | — | — |
| [H10318 PropertyLocationServiceTests.providerFailureDoesNotLoseTheSelectedCoordinatesOrInventAddress](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L95) | — | — | `void` | — | — | — |
| [H10319 PropertyLocationServiceTests.photonUsesStreetAndAdministrativeFieldsInsteadOfInventingAHouseAddress](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L102) | — | — | `void` | — | — | — |
| [H10320 PropertyLocationServiceTests.luxuryLivingGoogleLinkFillsHaBangFromCurrentPhotonAdministrativeName](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L116) | — | — | `void` | — | — | — |
| [H10321 PropertyLocationServiceTests.administrativeAreaMatchingSupportsCurrentNamesWithoutGuessingAmbiguousAreas](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L136) | — | — | `void` | — | — | — |
| [H10322 PropertyLocationServiceTests.registrationAcceptsTheAreasSuggestedByCurrentMapData](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L146) | — | — | `void` | — | — | — |
| [H10323 PropertyLocationServiceTests.publicSearchAndReverseUsePhotonCacheAndFailSafely](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L158) | — | — | `void` | — | — | — |

## [src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java)

| Hàm | Nơi gọi và UI | Đầu vào | Kết quả | Đi tiếp | API hoặc bảng | Nhánh dừng, lỗi |
| --- | --- | --- | --- | --- | --- | --- |
| [H10478 VietmapLocationServiceTests.start](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L26) | — | — | `void` | — | — | — |
| [H10479 VietmapLocationServiceTests.stop](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L38) | — | — | `void` | — | — | — |
| [H10480 VietmapLocationServiceTests.service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L45) | [H10481 VietmapLocationServiceTests.autocompletePlaceCachesAndMapsOldAreaWithoutGuessingFromPoiName](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L47)<br>[H10482 VietmapLocationServiceTests.reverseKeepsExactChosenPinAndGoogleLinkResolverUsesSameAdapter](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L54)<br>[H10483 VietmapLocationServiceTests.missingOrAmbiguousAreasRemainUnknownAndEmptyResultsKeepPin](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L62)<br>[H10484 VietmapLocationServiceTests.badKeyQuotaMalformedResponsesAndRateLimitHaveSafeErrors](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L68)<br>[H10485 VietmapLocationServiceTests.unconfiguredAndInvalidInputsDoNotMakeProviderRequests](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L74) | `maximum · int` | `VietmapLocationService` | — | — | — |
| [H10481 VietmapLocationServiceTests.autocompletePlaceCachesAndMapsOldAreaWithoutGuessingFromPoiName](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L47) | — | — | `void` | [H10480 VietmapLocationServiceTests.service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L45) | — | — |
| [H10482 VietmapLocationServiceTests.reverseKeepsExactChosenPinAndGoogleLinkResolverUsesSameAdapter](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L54) | — | — | `void` | [H10480 VietmapLocationServiceTests.service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L45) | — | — |
| [H10483 VietmapLocationServiceTests.missingOrAmbiguousAreasRemainUnknownAndEmptyResultsKeepPin](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L62) | — | — | `void` | [H10480 VietmapLocationServiceTests.service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L45) | — | — |
| [H10484 VietmapLocationServiceTests.badKeyQuotaMalformedResponsesAndRateLimitHaveSafeErrors](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L68) | — | — | `void` | [H10480 VietmapLocationServiceTests.service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L45) | — | — |
| [H10485 VietmapLocationServiceTests.unconfiguredAndInvalidInputsDoNotMakeProviderRequests](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L74) | — | — | `void` | [H10480 VietmapLocationServiceTests.service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L45) | — | — |

## Nhánh if và lệnh trong thân hàm

Mở dòng nguồn để xem đủ hai vế nếu biểu thức bị rút gọn. Mỗi dòng chỉ gắn vào hàm bao gần nhất tìm được.

| Mã | Hàm | Biểu thức điều kiện | Nhánh đầu | Có nhánh thay thế |
| --- | --- | --- | --- | --- |
| [I00202](../../frontend/scripts/check-google-location.cjs#L37) | `H00108` | `query.address?.includes(…)` | `ExpressionStatement` | Không |
| [I00203](../../frontend/scripts/check-google-location.cjs#L37) | `H00108` | `query.address?.includes(…)` | `ThrowStatement` | Không |
| [I00204](../../frontend/scripts/check-google-location.cjs#L37) | `H00108` | `query.address?.includes(…)` | `ReturnStatement` | Không |
| [I00205](../../frontend/scripts/check-google-location.cjs#L37) | `H00108` | `query.address?.includes(…)` | `BlockStatement` | Không |
| [I00206](../../frontend/scripts/check-google-location.cjs#L42) | `H00099` | `url===…` | `ExpressionStatement` | Có |
| [I00207](../../frontend/scripts/check-google-location.cjs#L43) | `H00099` | `url===…` | `ExpressionStatement` | Có |
| [I00208](../../frontend/scripts/check-google-location.cjs#L44) | `H00099` | `url===…` | `ExpressionStatement` | Có |
| [I00209](../../frontend/scripts/check-google-location.cjs#L72) | `H00111` | `width!==768` | `ExpressionStatement` | Không |
| [I00347](../../frontend/scripts/check-location-search-ai.cjs#L36) | `H00195` | `window === window.top && location.origin === origin` | `ExpressionStatement` | Không |
| [I00348](../../frontend/scripts/check-location-search-ai.cjs#L52) | `H00195` | `url.pathname === …` | `ReturnStatement` | Không |
| [I00349](../../frontend/scripts/check-location-search-ai.cjs#L53) | `H00195` | `url.pathname.endsWith(…)` | `ReturnStatement` | Không |
| [I00350](../../frontend/scripts/check-location-search-ai.cjs#L54) | `H00195` | `url.pathname === …` | `BlockStatement` | Không |
| [I00351](../../frontend/scripts/check-location-search-ai.cjs#L59) | `H00195` | `url.pathname === …` | `BlockStatement` | Không |
| [I00352](../../frontend/scripts/check-location-search-ai.cjs#L62) | `H00195` | `aiMode === …` | `ReturnStatement` | Không |
| [I00353](../../frontend/scripts/check-location-search-ai.cjs#L63) | `H00195` | `aiMode === …` | `ReturnStatement` | Không |
| [I00354](../../frontend/scripts/check-location-search-ai.cjs#L64) | `H00195` | `aiMode === …` | `ReturnStatement` | Không |
| [I00355](../../frontend/scripts/check-location-search-ai.cjs#L70) | `H00195` | `url.pathname.endsWith(…)` | `BlockStatement` | Không |
| [I00356](../../frontend/scripts/check-location-search-ai.cjs#L76) | `H00195` | `/\/favorites\/[78]$/.test(url.pathname)` | `BlockStatement` | Không |
| [I00357](../../frontend/scripts/check-location-search-ai.cjs#L82) | `H00195` | `url.pathname.endsWith(…)` | `ReturnStatement` | Không |
| [I00358](../../frontend/scripts/check-location-search-ai.cjs#L85) | `H00195` | `url.pathname.includes(…)` | `ReturnStatement` | Không |
| [I00359](../../frontend/scripts/check-location-search-ai.cjs#L151) | `H00195` | `document.documentElement.scrollWidth <= innerWidth + 1` | `ReturnStatement` | Không |
| [I00484](../../frontend/scripts/check-property-location.cjs#L24) | — | `url.pathname===…` | `ExpressionStatement` | Có |
| [I00485](../../frontend/scripts/check-property-location.cjs#L25) | — | `url.pathname===…` | `ExpressionStatement` | Có |
| [I00486](../../frontend/scripts/check-property-location.cjs#L26) | — | `url.pathname===…` | `ExpressionStatement` | Có |
| [I00487](../../frontend/scripts/check-property-location.cjs#L27) | — | `url.pathname.endsWith(…)` | `ExpressionStatement` | Có |
| [I00488](../../frontend/scripts/check-property-location.cjs#L28) | — | `url.pathname.endsWith(…)` | `ExpressionStatement` | Có |
| [I00489](../../frontend/scripts/check-property-location.cjs#L29) | — | `url.pathname.endsWith(…)` | `BlockStatement` | Có |
| [I00490](../../frontend/scripts/check-property-location.cjs#L31) | — | `mode===…` | `ReturnStatement` | Không |
| [I00491](../../frontend/scripts/check-property-location.cjs#L32) | — | `mode===…` | `ExpressionStatement` | Không |
| [I00492](../../frontend/scripts/check-property-location.cjs#L34) | — | `url.pathname.endsWith(…)` | `BlockStatement` | Có |
| [I00895](../../frontend/scripts/check-vietmap-location.cjs#L21) | — | `p===…` | `ReturnStatement` | Không |
| [I00896](../../frontend/scripts/check-vietmap-location.cjs#L22) | — | `p===…` | `ReturnStatement` | Không |
| [I00897](../../frontend/scripts/check-vietmap-location.cjs#L23) | — | `p.endsWith(…)` | `ReturnStatement` | Không |
| [I00898](../../frontend/scripts/check-vietmap-location.cjs#L24) | — | `p===…` | `BlockStatement` | Không |
| [I00899](../../frontend/scripts/check-vietmap-location.cjs#L25) | — | `body.text.includes(…)` | `ExpressionStatement` | Không |
| [I00900](../../frontend/scripts/check-vietmap-location.cjs#L28) | — | `p===…` | `BlockStatement` | Không |
| [I00901](../../frontend/scripts/check-vietmap-location.cjs#L29) | — | `p===…` | `BlockStatement` | Không |
| [I00902](../../frontend/scripts/check-vietmap-location.cjs#L30) | — | `mode===…` | `ExpressionStatement` | Không |
| [I00903](../../frontend/scripts/check-vietmap-location.cjs#L31) | — | `mode===…` | `ReturnStatement` | Không |
| [I00904](../../frontend/scripts/check-vietmap-location.cjs#L37) | — | `p.endsWith(…)` | `ReturnStatement` | Không |
| [I00905](../../frontend/scripts/check-vietmap-location.cjs#L38) | — | `p===…` | `ReturnStatement` | Không |
| [I00906](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | `width===1440` | `BlockStatement` | Không |
| [I00907](../../frontend/scripts/check-vietmap.cjs#L19) | — | `new URL(r.url()).hostname===…` | `ExpressionStatement` | Không |
| [I00908](../../frontend/scripts/check-vietmap.cjs#L20) | — | `r.url().includes(…)&&r.status()===200` | `ExpressionStatement` | Không |
| [I00909](../../frontend/scripts/check-vietmap.cjs#L30) | — | `u.pathname===…` | `ExpressionStatement` | Có |
| [I00910](../../frontend/scripts/check-vietmap.cjs#L31) | — | `u.pathname===…` | `ExpressionStatement` | Có |
| [I00911](../../frontend/scripts/check-vietmap.cjs#L32) | — | `u.pathname===…` | `ExpressionStatement` | Có |
| [I00912](../../frontend/scripts/check-vietmap.cjs#L33) | — | `u.pathname.endsWith(…)` | `ExpressionStatement` | Có |
| [I00913](../../frontend/scripts/check-vietmap.cjs#L34) | — | `u.pathname.endsWith(…)` | `ExpressionStatement` | Có |
| [I00914](../../frontend/scripts/check-vietmap.cjs#L35) | — | `u.pathname.endsWith(…)` | `ExpressionStatement` | Có |
| [I00915](../../frontend/scripts/check-vietmap.cjs#L36) | — | `u.pathname.endsWith(…)` | `ExpressionStatement` | Có |
| [I00916](../../frontend/scripts/check-vietmap.cjs#L37) | — | `u.pathname===…` | `ExpressionStatement` | Có |
| [I01195](../../frontend/src/components/GoogleMapCanvas.jsx#L124) | `H00526` | `!r` | `ReturnStatement` | Không |
| [I01196](../../frontend/src/components/GoogleMapCanvas.jsx#L127) | `H00526` | `values.length===1` | `BlockStatement` | Có |
| [I01197](../../frontend/src/components/GoogleMapCanvas.jsx#L128) | `H00526` | `values.length` | `BlockStatement` | Không |
| [I01198](../../frontend/src/components/GoogleMapCanvas.jsx#L133) | `H00523` | `failed` | `ReturnStatement` | Không |
| [I01199](../../frontend/src/components/GoogleMapCanvas.jsx#L141) | `H00527` | `active` | `ExpressionStatement` | Không |
| [I01200](../../frontend/src/components/GoogleMapCanvas.jsx#L147) | `H00523` | `!active` | `ReturnStatement` | Không |
| [I01201](../../frontend/src/components/GoogleMapCanvas.jsx#L148) | `H00523` | `!host.current&#124;&#124;!points.length` | `BlockStatement` | Không |
| [I01202](../../frontend/src/components/GoogleMapCanvas.jsx#L152) | `H00523` | `e.latLng&&!e.placeId` | `ExpressionStatement` | Không |
| [I01203](../../frontend/src/components/GoogleMapCanvas.jsx#L153) | `H00523` | `active` | `BlockStatement` | Không |
| [I01204](../../frontend/src/components/GoogleMapCanvas.jsx#L154) | `H00523` | `host.current?.querySelector(…)` | `ExpressionStatement` | Không |
| [I01205](../../frontend/src/components/GoogleMapCanvas.jsx#L156) | `H00523` | `active` | `ExpressionStatement` | Không |
| [I01206](../../frontend/src/components/GoogleMapCanvas.jsx#L165) | `H00523` | `r` | `BlockStatement` | Không |
| [I01207](../../frontend/src/components/GoogleMapCanvas.jsx#L170) | `H00523` | `ready` | `ExpressionStatement` | Không |
| [I01208](../../frontend/src/components/GoogleMapCanvas.jsx#L173) | `H00523` | `!r&#124;&#124;!ready&#124;&#124;failed` | `ReturnStatement` | Không |
| [I01209](../../frontend/src/components/GoogleMapCanvas.jsx#L176) | `H00523` | `!keys.has(key)` | `BlockStatement` | Không |
| [I01210](../../frontend/src/components/GoogleMapCanvas.jsx#L179) | `H00523` | `!item` | `BlockStatement` | Không |
| [I01211](../../frontend/src/components/GoogleMapCanvas.jsx#L189) | `H00528` | `!current` | `ReturnStatement` | Không |
| [I01212](../../frontend/src/components/GoogleMapCanvas.jsx#L191) | `H00528` | `current.popup` | `BlockStatement` | Không |
| [I01213](../../frontend/src/components/GoogleMapCanvas.jsx#L198) | `H00529` | `!position` | `ReturnStatement` | Không |
| [I01214](../../frontend/src/components/GoogleMapCanvas.jsx#L200) | `H00529` | `Number.isFinite(lat)&&Number.isFinite(lng)` | `ExpressionStatement` | Không |
| [I01215](../../frontend/src/components/GoogleMapCanvas.jsx#L207) | `H00523` | `data.price` | `ExpressionStatement` | Có |
| [I01216](../../frontend/src/components/GoogleMapCanvas.jsx#L208) | `H00523` | `!item.content.firstElementChild` | `ExpressionStatement` | Không |
| [I01217](../../frontend/src/components/GoogleMapCanvas.jsx#L213) | `H00523` | `r&&ready&&!failed&&focusRequest&&p` | `ExpressionStatement` | Không |
| [I01218](../../frontend/src/components/GoogleMapCanvas.jsx#L214) | `H00523` | `failed` | `ReturnStatement` | Không |
| [I02009](../../frontend/src/components/VietMapLayer.jsx#L54) | `H01140` | `!active &#124;&#124; failed` | `ReturnStatement` | Không |
| [I02010](../../frontend/src/components/VietMapLayer.jsx#L64) | `H01141` | `!active &#124;&#124; failed` | `ReturnStatement` | Không |
| [I02011](../../frontend/src/components/VietMapLayer.jsx#L79) | `H01143` | `!loaded &#124;&#124; [401,403,423,429].includes(status) &#124;&#124; /\/tiles\//.test(event.error?.message &#124;&#124; …)` | `ExpressionStatement` | Không |
| [I02012](../../frontend/src/components/VietMapLayer.jsx#L86) | `H01139` | `!active` | `ReturnStatement` | Không |
| [I02013](../../frontend/src/components/VietMapLayer.jsx#L106) | `H01139` | `layer && map.hasLayer(layer)` | `ExpressionStatement` | Không |
| [I02830](../../frontend/src/components/search/SearchLocationFilter.jsx#L102) | `H01665` | `prevRadiusKmRef.current === radiusKm` | `ReturnStatement` | Không |
| [I02831](../../frontend/src/components/search/SearchLocationFilter.jsx#L104) | `H01665` | `radiusKm == null &#124;&#124; RADIUS_PRESETS.includes(radiusKm)` | `BlockStatement` | Có |
| [I02832](../../frontend/src/components/search/SearchLocationFilter.jsx#L121) | `H01665` | `selectedLocation` | `ExpressionStatement` | Không |
| [I02833](../../frontend/src/components/search/SearchLocationFilter.jsx#L127) | `H01665` | `!dropdownOpen` | `ReturnStatement` | Không |
| [I02834](../../frontend/src/components/search/SearchLocationFilter.jsx#L135) | `H01666` | `comboboxRef.current && !comboboxRef.current.contains(event.target)` | `BlockStatement` | Không |
| [I02835](../../frontend/src/components/search/SearchLocationFilter.jsx#L153) | `H01665` | `!trimmedQuery` | `ReturnStatement` | Không |
| [I02836](../../frontend/src/components/search/SearchLocationFilter.jsx#L160) | `H01665` | `!dropdownOpen &#124;&#124; trimmedQuery.length < 2 &#124;&#124; coordinateMatch` | `BlockStatement` | Không |
| [I02837](../../frontend/src/components/search/SearchLocationFilter.jsx#L176) | `H01665` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I02838](../../frontend/src/components/search/SearchLocationFilter.jsx#L182) | `H01665` | `!controller.signal.aborted` | `BlockStatement` | Không |
| [I02839](../../frontend/src/components/search/SearchLocationFilter.jsx#L203) | `H01665` | `coordinateMatch` | `BlockStatement` | Không |
| [I02840](../../frontend/src/components/search/SearchLocationFilter.jsx#L226) | `H01665` | `localLabels.has(item.display.toLowerCase())` | `ContinueStatement` | Không |
| [I02841](../../frontend/src/components/search/SearchLocationFilter.jsx#L248) | `H01665` | `!customMode` | `ReturnStatement` | Không |
| [I02842](../../frontend/src/components/search/SearchLocationFilter.jsx#L250) | `H01665` | `!raw` | `BlockStatement` | Không |
| [I02843](../../frontend/src/components/search/SearchLocationFilter.jsx#L255) | `H01665` | `!parsed.valid` | `BlockStatement` | Không |
| [I02844](../../frontend/src/components/search/SearchLocationFilter.jsx#L260) | `H01665` | `!selectedLocation` | `BlockStatement` | Không |
| [I02845](../../frontend/src/components/search/SearchLocationFilter.jsx#L264) | `H01665` | `parsed.value === radiusKm` | `ReturnStatement` | Không |
| [I02846](../../frontend/src/components/search/SearchLocationFilter.jsx#L282) | `H01670` | `item.kind === …` | `BlockStatement` | Không |
| [I02847](../../frontend/src/components/search/SearchLocationFilter.jsx#L295) | `H01670` | `item.kind === … &#124;&#124; (Number.isFinite(item.originLat) && Number.isFinite(item.originLng))` | `BlockStatement` | Không |
| [I02848](../../frontend/src/components/search/SearchLocationFilter.jsx#L308) | `H01670` | `item.refId` | `BlockStatement` | Không |
| [I02849](../../frontend/src/components/search/SearchLocationFilter.jsx#L338) | `H01671` | `!dropdownOpen && (event.key === … &#124;&#124; event.key === …)` | `BlockStatement` | Không |
| [I02850](../../frontend/src/components/search/SearchLocationFilter.jsx#L342) | `H01671` | `event.key === …` | `BlockStatement` | Không |
| [I02851](../../frontend/src/components/search/SearchLocationFilter.jsx#L346) | `H01671` | `!dropdownOpen` | `ReturnStatement` | Không |
| [I02852](../../frontend/src/components/search/SearchLocationFilter.jsx#L347) | `H01671` | `event.key === …` | `BlockStatement` | Có |
| [I02853](../../frontend/src/components/search/SearchLocationFilter.jsx#L350) | `H01671` | `combinedSuggestions.length` | `BlockStatement` | Không |
| [I02854](../../frontend/src/components/search/SearchLocationFilter.jsx#L353) | `H01671` | `event.key === …` | `BlockStatement` | Có |
| [I02855](../../frontend/src/components/search/SearchLocationFilter.jsx#L356) | `H01671` | `combinedSuggestions.length` | `BlockStatement` | Không |
| [I02856](../../frontend/src/components/search/SearchLocationFilter.jsx#L359) | `H01671` | `event.key === …` | `BlockStatement` | Không |
| [I02857](../../frontend/src/components/search/SearchLocationFilter.jsx#L360) | `H01671` | `highlightedIndex >= 0 && combinedSuggestions[highlightedIndex]` | `BlockStatement` | Có |
| [I02858](../../frontend/src/components/search/SearchLocationFilter.jsx#L364) | `H01671` | `combinedSuggestions.length === 1` | `BlockStatement` | Không |
| [I02859](../../frontend/src/components/search/SearchLocationFilter.jsx#L383) | `H01672` | `!selectedLocation` | `BlockStatement` | Không |
| [I02860](../../frontend/src/components/search/SearchLocationFilter.jsx#L400) | `H01673` | `!selectedLocation` | `BlockStatement` | Không |
| [I02861](../../frontend/src/components/search/SearchMapWorkspace.jsx#L101) | `H01676` | `el` | `BlockStatement` | Không |
| [I02862](../../frontend/src/components/search/SearchMapWorkspace.jsx#L198) | `H01681` | `points.length === 1` | `BlockStatement` | Có |
| [I02863](../../frontend/src/components/search/SearchMapWorkspace.jsx#L200) | `H01681` | `points.length > 1` | `BlockStatement` | Có |
| [I02864](../../frontend/src/components/search/SearchMapWorkspace.jsx#L220) | `H01682` | `!target &#124;&#124; typeof target.closest !== …` | `ReturnStatement` | Không |
| [I02865](../../frontend/src/components/search/SearchMapWorkspace.jsx#L273) | `H01685` | `!pickModeRef.current &#124;&#124; !onMapPickRef.current` | `ReturnStatement` | Không |
| [I02866](../../frontend/src/components/search/SearchMapWorkspace.jsx#L274) | `H01685` | `isInteractiveMapTarget(event.originalEvent?.target)` | `ReturnStatement` | Không |
| [I02867](../../frontend/src/components/search/SearchMapWorkspace.jsx#L284) | `H01686` | `programmaticMoveRef.current` | `BlockStatement` | Không |
| [I02868](../../frontend/src/components/search/SearchMapWorkspace.jsx#L327) | `H01683` | `!cardSelectSignal?.seq &#124;&#124; !cardSelectSignal.point` | `ReturnStatement` | Không |
| [I02869](../../frontend/src/components/search/SearchMapWorkspace.jsx#L335) | `H01683` | `marker` | `ExpressionStatement` | Không |
| [I02870](../../frontend/src/components/search/SearchMapWorkspace.jsx#L428) | `H01691` | `!room.imageUrl &#124;&#124; failed` | `BlockStatement` | Không |
| [I02871](../../frontend/src/components/search/SearchMapWorkspace.jsx#L454) | `H01692` | `idx >= 0` | `ExpressionStatement` | Không |
| [I02872](../../frontend/src/components/search/SearchMapWorkspace.jsx#L565) | `H01694` | `!google` | `ReturnStatement` | Không |
| [I02873](../../frontend/src/components/search/SearchMapWorkspace.jsx#L680) | `H01695` | `!pickMode` | `ReturnStatement` | Không |
| [I02874](../../frontend/src/components/search/SearchMapWorkspace.jsx#L681) | `H01695` | `showGoogleMap` | `ExpressionStatement` | Không |
| [I02875](../../frontend/src/components/search/SearchMapWorkspace.jsx#L688) | `H01697` | `event.key === … && !expanded` | `ExpressionStatement` | Không |
| [I02876](../../frontend/src/components/search/SearchMapWorkspace.jsx#L697) | `H01695` | `!expanded` | `ReturnStatement` | Không |
| [I02877](../../frontend/src/components/search/SearchMapWorkspace.jsx#L706) | `H01698` | `event.key === …` | `ExpressionStatement` | Không |
| [I02878](../../frontend/src/components/search/SearchMapWorkspace.jsx#L800) | `H01695` | `origin && radiusKm` | `BlockStatement` | Không |
| [I02879](../../frontend/src/components/search/SearchMapWorkspace.jsx#L805) | `H01695` | `origin` | `ReturnStatement` | Không |
| [I02880](../../frontend/src/components/search/SearchMapWorkspace.jsx#L826) | `H01695` | `!bounds` | `ReturnStatement` | Không |
| [I02881](../../frontend/src/components/search/SearchMapWorkspace.jsx#L848) | `H01695` | `point && groupId` | `BlockStatement` | Không |
| [I02882](../../frontend/src/components/search/SearchMapWorkspace.jsx#L875) | `H01695` | `cardEl` | `BlockStatement` | Không |
| [I02883](../../frontend/src/components/search/SearchMapWorkspace.jsx#L892) | `H01695` | `!map` | `ReturnStatement` | Không |
| [I02884](../../frontend/src/components/search/SearchMapWorkspace.jsx#L912) | `H01695` | `!navigator.geolocation` | `BlockStatement` | Không |
| [I02885](../../frontend/src/components/search/SearchMapWorkspace.jsx#L916) | `H01695` | `typeof window !== … && window.isSecureContext === false` | `BlockStatement` | Không |
| [I02886](../../frontend/src/components/search/SearchMapWorkspace.jsx#L959) | `H01695` | `vietmapActive` | `BlockStatement` | Có |
| [I02887](../../frontend/src/components/search/SearchMapWorkspace.jsx#L961) | `H01695` | `view === …` | `ExpressionStatement` | Không |
| [I02888](../../frontend/src/components/search/SearchMapWorkspace.jsx#L990) | `H01717` | `vietmapActive` | `BlockStatement` | Có |
| [I02889](../../frontend/src/components/search/SearchMapWorkspace.jsx#L992) | `H01717` | `view === …` | `ExpressionStatement` | Không |
| [I02890](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1035) | `H01718` | `group` | `ExpressionStatement` | Không |
| [I02891](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1193) | `H01695` | `node` | `ExpressionStatement` | Có |
| [I02892](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1472) | `H01695` | `item.kind === …` | `BlockStatement` | Không |
| [I02893](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1503) | `H01695` | `node` | `ExpressionStatement` | Có |
| [I02894](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1560) | `H01695` | `view !== …` | `BlockStatement` | Không |
| [I02895](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1575) | `H01695` | `view !== …` | `BlockStatement` | Không |
| [I04510](../../frontend/src/services/location-lookup.js#L26) | `H02860` | `text.length<5&#124;&#124;text.length>1500` | `ThrowStatement` | Không |
| [I04511](../../frontend/src/services/location-lookup.js#L28) | `H02860` | `links?.length` | `BlockStatement` | Không |
| [I04512](../../frontend/src/services/location-lookup.js#L30) | `H02860` | `!url` | `ThrowStatement` | Không |
| [I04513](../../frontend/src/services/location-lookup.js#L31) | `H02860` | `[…,…].includes(url.hostname)` | `ThrowStatement` | Không |
| [I04514](../../frontend/src/services/location-lookup.js#L32) | `H02860` | `url.username&#124;&#124;url.password&#124;&#124;url.protocol!==…` | `ThrowStatement` | Không |
| [I04515](../../frontend/src/services/location-lookup.js#L34) | `H02860` | `placeId` | `ReturnStatement` | Không |
| [I04516](../../frontend/src/services/location-lookup.js#L36) | `H02860` | `query` | `ReturnStatement` | Không |
| [I04517](../../frontend/src/services/location-lookup.js#L38) | `H02860` | `place` | `ReturnStatement` | Không |
| [I04518](../../frontend/src/services/location-lookup.js#L42) | `H02860` | `coordinates` | `BlockStatement` | Không |
| [I04519](../../frontend/src/services/location-lookup.js#L42) | `H02860` | `!point` | `ThrowStatement` | Không |
| [I04520](../../frontend/src/services/location-lookup.js#L57) | `H02861` | `!point&#124;&#124;!result.formatted_address` | `ThrowStatement` | Không |
| [I04521](../../frontend/src/services/location-lookup.js#L59) | `H02861` | `address.length>255` | `ThrowStatement` | Không |
| [I04532](../../frontend/src/services/map-location.js#L20) | `H02867` | `typeof latitude === … && typeof longitude === …` | `ReturnStatement` | Không |
| [I04605](../../frontend/src/services/property-location.js#L23) | `H02989` | `!roomCoordinates(data)&#124;&#124;!Array.isArray(data.places)&#124;&#124;!Array.isArray(data.warnings)` | `ThrowStatement` | Không |
| [I04606](../../frontend/src/services/property-location.js#L39) | `H02990` | `!entry&#124;&#124;entry.expires<Date.now()` | `BlockStatement` | Không |
| [I04607](../../frontend/src/services/property-location.js#L42) | `H02990` | `wait` | `ExpressionStatement` | Không |
| [I04608](../../frontend/src/services/property-location.js#L45) | `H02990` | `!Array.isArray(data?.places)&#124;&#124;!data.places.every(place=>roomCoordinates(place)&&typeof place.name===…&&Number.isFinite(place.distanceMeters))` | `ThrowStatement` | Không |
| [I04609](../../frontend/src/services/property-location.js#L48) | `H02990` | `nearbyCache.size>=64` | `ExpressionStatement` | Không |
| [I04610](../../frontend/src/services/property-location.js#L49) | `H02990` | `nearbyCache.get(key)===entry` | `ExpressionStatement` | Không |
| [I04611](../../frontend/src/services/property-location.js#L54) | `H02990` | `signal?.aborted` | `BlockStatement` | Không |
| [I04612](../../frontend/src/services/property-location.js#L56) | `H02990` | `!signal?.aborted` | `ExpressionStatement` | Không |
| [I04613](../../frontend/src/services/property-location.js#L70) | `H02992` | `allowed.has(…)&&allowed.has(…)&&roomCoordinates(data)` | `BlockStatement` | Không |
| [I04614](../../frontend/src/services/property-location.js#L73) | `H02992` | `allowed.has(…) && typeof data.addressDetail === …` | `BlockStatement` | Không |
| [I04615](../../frontend/src/services/property-location.js#L75) | `H02992` | `address.trim()` | `ExpressionStatement` | Không |
| [I04616](../../frontend/src/services/property-location.js#L77) | `H02992` | `allowed.has(field)&&typeof data[field]===…&&data[field].trim()` | `ExpressionStatement` | Không |
| [I04659](../../frontend/src/services/public-location.js#L25) | `H03020` | `!entry` | `ReturnStatement` | Không |
| [I04660](../../frontend/src/services/public-location.js#L26) | `H03020` | `Date.now() - entry.at > CACHE_TTL_MS` | `BlockStatement` | Không |
| [I04661](../../frontend/src/services/public-location.js#L43) | `H03021` | `responseCache.has(key)` | `ExpressionStatement` | Không |
| [I04662](../../frontend/src/services/public-location.js#L45) | `H03021` | `responseCache.size > MAX_CACHE_SIZE` | `BlockStatement` | Không |
| [I04663](../../frontend/src/services/public-location.js#L74) | `H03024` | `text.length < 2` | `ReturnStatement` | Không |
| [I04664](../../frontend/src/services/public-location.js#L76) | `H03024` | `Array.isArray(focusPoint) && focusPoint.length === 2` | `BlockStatement` | Không |
| [I04665](../../frontend/src/services/public-location.js#L82) | `H03024` | `cached` | `ReturnStatement` | Không |
| [I04666](../../frontend/src/services/public-location.js#L84) | `H03024` | `!Array.isArray(data)` | `ReturnStatement` | Không |
| [I04667](../../frontend/src/services/public-location.js#L110) | `H03025` | `!key` | `ThrowStatement` | Không |
| [I04668](../../frontend/src/services/public-location.js#L113) | `H03025` | `cached` | `ReturnStatement` | Không |
| [I04669](../../frontend/src/services/public-location.js#L117) | `H03025` | `!point` | `ThrowStatement` | Không |
| [I04670](../../frontend/src/services/public-location.js#L138) | `H03026` | `!point` | `ReturnStatement` | Không |
| [I04671](../../frontend/src/services/public-location.js#L141) | `H03026` | `cached` | `ReturnStatement` | Không |
| [I04672](../../frontend/src/services/public-location.js#L154) | `H03026` | `resolved.display` | `ExpressionStatement` | Không |
| [I05379](../../frontend/src/services/vietmap-location.js#L27) | `H03551` | `!roomCoordinates(data)&#124;&#124;!Array.isArray(data?.warnings)&#124;&#124;!Array.isArray(data?.places)` | `ThrowStatement` | Không |
| [I05380](../../frontend/src/services/vietmap-location.js#L37) | `H03552` | `typeof data?.enabled!==…` | `ThrowStatement` | Không |
| [I05381](../../frontend/src/services/vietmap-location.js#L46) | `H03553` | `!Array.isArray(data)&#124;&#124;!data.every(item=>typeof item.refId===…&&typeof item.display===…)` | `ThrowStatement` | Không |
| [I06683](../../mobile/src/components/host/registration-location-map.native.tsx#L34) | `H04617` | `!url?.hostname &#124;&#124; url.origin.includes(…) &#124;&#124; !url.pathname.endsWith(mapPage)` | `ReturnStatement` | Không |
| [I06684](../../mobile/src/components/host/registration-location-map.native.tsx#L35) | `H04617` | `url.protocol !== … && !(__DEV__ && url.protocol === …)` | `ReturnStatement` | Không |
| [I06685](../../mobile/src/components/host/registration-location-map.native.tsx#L53) | `H04618` | `!page` | `ReturnStatement` | Không |
| [I06686](../../mobile/src/components/host/registration-location-map.native.tsx#L65) | `H04618` | `!source` | `ReturnStatement` | Không |
| [I06687](../../mobile/src/components/host/registration-location-map.native.tsx#L78) | `H04619` | `timer.current` | `ExpressionStatement` | Không |
| [I06688](../../mobile/src/components/host/registration-location-map.native.tsx#L101) | `H04618` | `event.nativeEvent.url.split(/[?#]/)[0] === page` | `ExpressionStatement` | Không |
| [I06689](../../mobile/src/components/host/registration-location-map.native.tsx#L104) | `H04618` | `event.nativeEvent.url.split(/[?#]/)[0] !== page` | `ReturnStatement` | Không |
| [I06690](../../mobile/src/components/host/registration-location-map.native.tsx#L107) | `H04618` | `type === …` | `BlockStatement` | Có |
| [I06691](../../mobile/src/components/host/registration-location-map.native.tsx#L108) | `H04618` | `timer.current` | `ExpressionStatement` | Không |
| [I06692](../../mobile/src/components/host/registration-location-map.native.tsx#L110) | `H04618` | `type === …` | `BlockStatement` | Có |
| [I06693](../../mobile/src/components/host/registration-location-map.native.tsx#L112) | `H04618` | `type === … && Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180` | `BlockStatement` | Không |
| [I06694](../../mobile/src/components/host/registration-location-map.native.tsx#L154) | `H04620` | `Platform.OS === … && Constants.executionEnvironment !== … && Constants.expoConfig?.extra?.androidRegistrationMap !== true` | `BlockStatement` | Không |
| [I10660](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L98) | `H08403` | `(!Double.isFinite(lat) &#124;&#124; !Double.isFinite(lng) &#124;&#124; Math.abs(lat) > 90 &#124;&#124; Math.abs(lng) > 180)` | `THROW` | Không |
| [I10661](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L111) | `H08404` | `(!….equalsIgnoreCase(uri.getScheme()) &#124;&#124; uri.getHost() == null &#124;&#124; !HOSTS.contains(uri.getHost()) &#124;&#124; uri.getUserInfo() != null &#124;&#124; (uri.getPort() != -1 && uri.getPort() != 443))` | `THROW` | Không |
| [I10662](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L134) | `H08406` | `(pair.matches())` | `VARIABLE` | Không |
| [I10663](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L138) | `H08406` | `(point.find())` | `VARIABLE` | Không |
| [I10664](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L141) | `H08406` | `(entry.length == 2 && Set.of(…, …, …).contains(entry[0]))` | `VARIABLE` | Không |
| [I10665](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L143) | `H08406` | `(match.matches())` | `VARIABLE` | Không |
| [I10666](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L158) | `H08407` | `(!….equals(host) && (!Set.of(…, …).contains(host) &#124;&#124; !(….equals(path) &#124;&#124; path.startsWith(…))))` | `RETURN` | Không |
| [I10667](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L165) | `H08407` | `(entry.length != 2 &#124;&#124; !Set.of(…, …).contains(entry[0]))` | `CONTINUE` | Không |
| [I10668](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L167) | `H08407` | `(query.length() >= 3 && query.length() <= 200 && query.codePoints().anyMatch(Character::isLetter) && query.codePoints().noneMatch(Character::isISOControl) && !query.contains(…))` | `RETURN` | Không |
| [I10669](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L184) | `H08408` | `(input == null &#124;&#124; input.trim().length() < 3 &#124;&#124; input.length() > 1500)` | `THROW` | Không |
| [I10670](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L185) | `H08408` | `(point != null)` | `RETURN` | Không |
| [I10671](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L187) | `H08408` | `(allowAddressQuery)` | `VARIABLE` | Không |
| [I10672](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L189) | `H08408` | `(query != null)` | `RETURN` | Không |
| [I10673](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L191) | `H08408` | `(!Set.of(…, …).contains(uri.getHost()))` | `THROW` | Không |
| [I10674](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L195) | `H08408` | `(response.statusCode() < 300 &#124;&#124; response.statusCode() >= 400)` | `BREAK` | Không |
| [I10675](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L197) | `H08408` | `(location == null)` | `BREAK` | Không |
| [I10676](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L199) | `H08408` | `(point != null)` | `RETURN` | Không |
| [I10677](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L200) | `H08408` | `(allowAddressQuery)` | `VARIABLE` | Không |
| [I10678](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L202) | `H08408` | `(query != null)` | `RETURN` | Không |
| [I10679](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L220) | `H08409` | `(target.addressQuery() != null)` | `RETURN` | Không |
| [I10680](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L225) | `H08409` | `(Thread.currentThread().isInterrupted())` | `THROW` | Không |
| [I10681](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L246) | `H08410` | `(body == null)` | `EXPRESSION_STATEMENT` | Có |
| [I10682](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L249) | `H08410` | `(response.statusCode() != 200)` | `THROW` | Không |
| [I10683](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L250) | `H08410` | `(bytes.length > 1000000)` | `THROW` | Không |
| [I10684](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L266) | `H08412` | `(cache.size() >= 256)` | `EXPRESSION_STATEMENT` | Không |
| [I10685](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L309) | `H08417` | `(known instanceof Location result)` | `RETURN` | Không |
| [I10686](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L312) | `H08417` | `(point == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10687](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L313) | `H08417` | `(vietmap != null && vietmap.enabled())` | `RETURN` | Không |
| [I10688](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L314) | `H08417` | `(!reverseUrl.isBlank())` | `TRY` | Có |
| [I10689](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L317) | `H08417` | `(stored instanceof JsonNode node)` | `EXPRESSION_STATEMENT` | Có |
| [I10690](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L318) | `H08417` | `(wait > 0)` | `EXPRESSION_STATEMENT` | Không |
| [I10691](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L327) | `H08417` | `(data.path(…).isArray() && !data.path(…).isEmpty())` | `VARIABLE` | Không |
| [I10692](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L330) | `H08417` | `(!part.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10693](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L333) | `H08417` | `(text(properties, …).isBlank() && text(properties, …).isBlank() && text(properties, …).isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10694](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L334) | `H08417` | `(!display.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10695](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L336) | `H08417` | `(address == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10696](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L337) | `H08417` | `(commune == null)` | `EXPRESSION_STATEMENT` | Không |
| [I10697](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L342) | `H08417` | `(places.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I10698](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L344) | `H08417` | `(summary != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10699](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L347) | `H08417` | `(warnings.isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I10700](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L361) | `H08418` | `(known instanceof Nearby result)` | `RETURN` | Không |
| [I10701](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L362) | `H08418` | `(System.currentTimeMillis() - lastNearby < 1500)` | `THROW` | Không |
| [I10702](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L368) | `H08418` | `(….equals(provider))` | `VARIABLE` | Không |
| [I10703](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L369) | `H08418` | `(wait > 0)` | `EXPRESSION_STATEMENT` | Không |
| [I10704](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L371) | `H08418` | `(!data.path(…).isArray())` | `THROW` | Không |
| [I10705](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L375) | `H08418` | `(name.isBlank() &#124;&#124; name.length() > 180 &#124;&#124; coords.size() < 2 &#124;&#124; !coords.get(0).isNumber() &#124;&#124; !coords.get(1).isNumber())` | `CONTINUE` | Không |
| [I10706](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L377) | `H08418` | `(!Double.isFinite(plat) &#124;&#124; !Double.isFinite(plng) &#124;&#124; Math.abs(plat) > 90 &#124;&#124; Math.abs(plng) > 180)` | `CONTINUE` | Không |
| [I10707](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L378) | `H08418` | `(meters <= 1500)` | `EXPRESSION_STATEMENT` | Không |
| [I10708](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L383) | `H08418` | `(data.has(…) &#124;&#124; !data.path(…).isArray())` | `THROW` | Không |
| [I10709](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L386) | `H08418` | `(name.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10710](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L386) | `H08418` | `(name.isBlank() &#124;&#124; name.length() > 180)` | `CONTINUE` | Không |
| [I10711](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L387) | `H08418` | `(!center.path(…).isNumber() &#124;&#124; !center.path(…).isNumber())` | `CONTINUE` | Không |
| [I10712](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L389) | `H08418` | `(distance > 1500)` | `CONTINUE` | Không |
| [I10713](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L390) | `H08418` | `(category.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10714](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L390) | `H08418` | `(category.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10715](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L391) | `H08418` | `(names.add(normalize(name) + … + key(plat, plng)))` | `EXPRESSION_STATEMENT` | Không |
| [I10716](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L418) | `H08420` | `(query.length() > 200)` | `THROW` | Không |
| [I10717](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L419) | `H08420` | `((focusLat == null) != (focusLng == null))` | `THROW` | Không |
| [I10718](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L423) | `H08420` | `(query.length() < 2)` | `RETURN` | Không |
| [I10719](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L424) | `H08420` | `(vietmap != null && vietmap.enabled())` | `IF` | Không |
| [I10720](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L425) | `H08420` | `(query.length() < 3)` | `RETURN` | Không |
| [I10721](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L431) | `H08420` | `(searchBase == null)` | `RETURN` | Không |
| [I10722](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L434) | `H08420` | `(stored instanceof List<?> list)` | `VARIABLE` | Không |
| [I10723](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L441) | `H08420` | `(wait > 0)` | `EXPRESSION_STATEMENT` | Không |
| [I10724](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L448) | `H08420` | `(data.path(…).isArray())` | `VARIABLE` | Không |
| [I10725](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L453) | `H08420` | `(coords.size() < 2 &#124;&#124; !coords.get(0).isNumber() &#124;&#124; !coords.get(1).isNumber())` | `CONTINUE` | Không |
| [I10726](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L455) | `H08420` | `(!Double.isFinite(plat) &#124;&#124; !Double.isFinite(plng) &#124;&#124; Math.abs(plat) > 90 &#124;&#124; Math.abs(plng) > 180)` | `CONTINUE` | Không |
| [I10727](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L459) | `H08420` | `(!part.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10728](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L462) | `H08420` | `(display.isBlank())` | `CONTINUE` | Không |
| [I10729](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L463) | `H08420` | `(display.length() > 255)` | `EXPRESSION_STATEMENT` | Không |
| [I10730](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L468) | `H08420` | `(results.size() >= 6)` | `BREAK` | Không |
| [I10731](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L491) | `H08421` | `(vietmap == null &#124;&#124; !vietmap.enabled())` | `THROW` | Không |
| [I10732](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L508) | `H08422` | `(vietmap != null && vietmap.enabled())` | `TRY` | Không |
| [I10733](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L513) | `H08422` | `(Thread.currentThread().isInterrupted())` | `THROW` | Không |
| [I10734](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L517) | `H08422` | `(reverseUrl.isBlank())` | `RETURN` | Không |
| [I10735](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L520) | `H08422` | `(stored instanceof ResolvedPlace resolved)` | `RETURN` | Không |
| [I10736](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L523) | `H08422` | `(wait > 0)` | `EXPRESSION_STATEMENT` | Không |
| [I10737](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L532) | `H08422` | `(data.path(…).isArray() && !data.path(…).isEmpty())` | `VARIABLE` | Không |
| [I10738](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L537) | `H08422` | `(!part.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I10739](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L545) | `H08422` | `(address != null)` | `EXPRESSION_STATEMENT` | Không |
| [I10740](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L562) | `H08423` | `(!….equals(provider) &#124;&#124; reverseUrl.isBlank())` | `RETURN` | Không |
| [I10741](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L563) | `H08423` | `(reverseUrl.endsWith(…))` | `RETURN` | Không |
| [I12060](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L70) | `H09167` | `(!enabled())` | `THROW` | Không |
| [I12061](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L83) | `H09169` | `(cache.size() >= 256)` | `EXPRESSION_STATEMENT` | Không |
| [I12062](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L90) | `H09170` | `(window != minute)` | `EXPRESSION_STATEMENT` | Không |
| [I12063](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L90) | `H09170` | `(++calls > maximum)` | `THROW` | Không |
| [I12064](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L100) | `H09171` | `(previous != null)` | `RETURN` | Không |
| [I12065](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L105) | `H09171` | `(response.statusCode() == 401)` | `THROW` | Không |
| [I12066](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L106) | `H09171` | `(response.statusCode() == 423 &#124;&#124; response.statusCode() == 429)` | `THROW` | Không |
| [I12067](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L107) | `H09171` | `(response.statusCode() != 200)` | `THROW` | Không |
| [I12068](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L108) | `H09171` | `(bytes.length > 512000)` | `THROW` | Không |
| [I12069](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L110) | `H09171` | `(data == null)` | `THROW` | Không |
| [I12070](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L111) | `H09171` | `(endpoint.startsWith(…) ? (!data.isObject() &#124;&#124; !data.path(…).isNumber() &#124;&#124; !data.path(…).isNumber()) : !data.isArray())` | `THROW` | Không |
| [I12071](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L148) | `H09175` | `(!text(node, …).isEmpty())` | `EXPRESSION_STATEMENT` | Không |
| [I12072](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L149) | `H09175` | `(node.path(…).isArray())` | `ENHANCED_FOR_LOOP` | Không |
| [I12073](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L149) | `H09175` | `(boundary.path(…).asInt(-1) == 2)` | `EXPRESSION_STATEMENT` | Không |
| [I12074](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L163) | `H09176` | `(query.length() < 3)` | `RETURN` | Không |
| [I12075](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L163) | `H09176` | `(query.length() > 200)` | `THROW` | Không |
| [I12076](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L164) | `H09176` | `((latitude == null) != (longitude == null))` | `THROW` | Không |
| [I12077](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L167) | `H09176` | `(!data.isArray())` | `THROW` | Không |
| [I12078](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L168) | `H09176` | `(ref.isBlank() &#124;&#124; ref.length() > 4096 &#124;&#124; display.isBlank())` | `CONTINUE` | Không |
| [I12079](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L169) | `H09176` | `(administrativeHints.size() >= 256)` | `EXPRESSION_STATEMENT` | Không |
| [I12080](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L170) | `H09176` | `(result.size() == 10)` | `BREAK` | Không |
| [I12081](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L183) | `H09177` | `(ref == null &#124;&#124; ref.length() > 4096 &#124;&#124; !ref.matches(…))` | `THROW` | Không |
| [I12082](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L185) | `H09177` | `(!data.isObject() &#124;&#124; !data.path(…).isNumber() &#124;&#124; !data.path(…).isNumber())` | `THROW` | Không |
| [I12083](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L199) | `H09178` | `(!data.isArray())` | `THROW` | Không |
| [I12084](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L211) | `H09179` | `(address.isBlank())` | `EXPRESSION_STATEMENT` | Không |
| [I12085](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L212) | `H09179` | `(area == null)` | `EXPRESSION_STATEMENT` | Không |
| [I12086](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L213) | `H09179` | `(address.length() > 255)` | `EXPRESSION_STATEMENT` | Không |
| [I12691](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L31) | `H10478` | `(path.contains(…))` | `EXPRESSION_STATEMENT` | Không |
| [I12692](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L32) | `H10478` | `(path.contains(…))` | `EXPRESSION_STATEMENT` | Không |

## Callback và lambda

| Mã | Hàm chứa | Tham số | Điểm nhận | Dòng kết thúc |
| --- | --- | --- | --- | --- |
| [L00299 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L21) | `H00099` | — | `page.addInitScript` | 39 |
| [L00300 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L37) | `H00108` | `resolve` | `Promise` | 37 |
| [L00301 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L40) | `H00099` | `route` | `page.route` | 47 |
| [L00302 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L48) | `H00099` | — | `page.waitForFunction` | 48 |
| [L00303 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L57) | `H00111` | `error` | `page.on` | 57 |
| [L00304 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L58) | `H00111` | — | `page.evaluate` | 58 |
| [L00305 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L59) | `H00111` | `element` | `page.locator(…).evaluate` | 59 |
| [L00306 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L60) | `H00111` | — | `page.waitForFunction` | 60 |
| [L00307 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L61) | `H00111` | — | `page.evaluate` | 61 |
| [L00308 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L66) | `H00111` | — | `page.waitForFunction` | 66 |
| [L00309 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L67) | `H00111` | — | `page.waitForFunction` | 67 |
| [L00310 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L67) | `H00111` | — | `page.evaluate` | 67 |
| [L00311 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L70) | `H00111` | — | `page.evaluate` | 70 |
| [L00312 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L71) | `H00111` | — | `page.evaluate` | 71 |
| [L00313 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L72) | `H00111` | — | `page.evaluate` | 72 |
| [L00314 check-google-location.cjs](../../frontend/scripts/check-google-location.cjs#L76) | — | `error` | `main().catch` | 76 |
| [L00577 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L34) | `H00195` | `error` | `page.on` | 34 |
| [L00578 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L35) | `H00195` | `{ origin, token }` | `page.addInitScript` | 37 |
| [L00579 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L38) | `H00195` | `route` | `page.route` | 38 |
| [L00580 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L39) | `H00195` | `route` | `page.route` | 41 |
| [L00581 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L43) | `H00195` | `route` | `page.route` | 87 |
| [L00582 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L99) | `H00195` | `image` | `aiButton.locator(…).evaluate` | 99 |
| [L00583 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L103) | `H00195` | — | `page.evaluate` | 103 |
| [L00584 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L105) | `H00195` | `el` | `button.evaluate` | 105 |
| [L00585 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L105) | `H00195` | `el` | `button.evaluate` | 105 |
| [L00586 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L107) | `H00195` | — | `page.evaluate` | 107 |
| [L00587 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L115) | `H00195` | — | `page.evaluate` | 115 |
| [L00588 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L116) | `H00195` | `dialog` | `picker.evaluate` | 116 |
| [L00589 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L117) | `H00195` | — | `page.evaluate` | 117 |
| [L00590 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L123) | `H00195` | `response` | `page.waitForResponse` | 126 |
| [L00591 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L129) | `H00195` | `url` | `page.waitForURL` | 129 |
| [L00592 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L136) | `H00195` | `key` | `Object.keys(origin).map` | 136 |
| [L00593 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L147) | `H00195` | `trigger` | `changeOrigin.evaluate` | 147 |
| [L00594 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L150) | `H00195` | — | `page.evaluate` | 154 |
| [L00595 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L152) | `H00195` | `node` | `[...document.querySelectorAll(…)].filter` | 152 |
| [L00596 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L152) | `H00195` | `node` | `[...document.querySelectorAll(…)].filter(node => node instanceof HTMLElement && node.getBoundingClientRect().right > innerWidth + 1).slice(0, 12).` | 152 |
| [L00597 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L163) | `H00195` | — | `page.evaluate` | 163 |
| [L00598 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L192) | `H00195` | `field` | `description.evaluate` | 192 |
| [L00599 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L200) | `H00195` | `button` | `sample.evaluate` | 200 |
| [L00600 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L203) | `H00195` | — | `page.evaluate` | 203 |
| [L00601 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L204) | `H00195` | `button` | `sample.evaluate` | 204 |
| [L00602 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L205) | `H00195` | — | `page.evaluate` | 205 |
| [L00603 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L209) | `H00195` | `field` | `description.evaluate` | 209 |
| [L00604 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L224) | `H00197` | `dialog` | `ai.evaluate` | 229 |
| [L00605 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L228) | `H00197` | `element` | `[body, alert, button].map` | 228 |
| [L00606 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L230) | `H00197` | `value` | `insets.every` | 230 |
| [L00607 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L241) | `H00195` | `dialog` | `ai.evaluate` | 241 |
| [L00608 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L243) | `H00195` | — | `page.evaluate` | 243 |
| [L00609 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L245) | `H00195` | — | `page.evaluate` | 245 |
| [L00610 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L253) | `H00195` | `trigger` | `aiTrigger.evaluate` | 253 |
| [L00611 check-location-search-ai.cjs](../../frontend/scripts/check-location-search-ai.cjs#L279) | — | `error` | `check().catch` | 279 |
| [L00826 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L11) | — | — | `async()=>{ const browser=await chromium.launch({channel:…,headless:true});const output=path.resolve(__dirname,…);fs.mkdirSync(output,{recursive:tr` | 67 |
| [L00827 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L14) | — | `e` | `page.on` | 14 |
| [L00828 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L15) | — | — | `page.addInitScript` | 15 |
| [L00829 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L20) | — | `r` | `page.route` | 20 |
| [L00830 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L21) | — | `r` | `page.route` | 21 |
| [L00831 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L22) | — | `route` | `page.route` | 37 |
| [L00832 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L32) | — | `resolve` | `Promise` | 32 |
| [L00833 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L36) | — | — | `route.fulfill({json:{success:true,data}}).catch` | 36 |
| [L00834 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L44) | `H00244` | — | `page.evaluate` | 44 |
| [L00835 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L49) | — | — | `page.waitForFunction` | 49 |
| [L00836 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L55) | — | — | `page.evaluate` | 55 |
| [L00837 check-property-location.cjs](../../frontend/scripts/check-property-location.cjs#L67) | — | `error` | `(async()=>{ const browser=await chromium.launch({channel:…,headless:true});const output=path.resolve(__dirname,…);fs.mkdirSync(output,{recursive:t` | 67 |
| [L01550 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L11) | — | — | `async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const out=path.resolve(__dirname,…);fs.mkdirSync(out,{recursive:true` | 75 |
| [L01551 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L14) | — | `e` | `page.on` | 14 |
| [L01552 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L17) | — | — | `page.addInitScript` | 17 |
| [L01553 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L18) | — | `r` | `page.route` | 18 |
| [L01554 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L19) | — | `r` | `page.route` | 40 |
| [L01555 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L19) | `H00324` | — | `r.fulfill({json:{success:true,data}}).catch` | 19 |
| [L01556 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L25) | — | `resolve` | `Promise` | 25 |
| [L01557 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L30) | — | `resolve` | `Promise` | 30 |
| [L01558 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L31) | — | — | `r.fulfill({status:503,json:{success:false,message:…}}).catch` | 31 |
| [L01559 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L47) | `H00326` | — | `page.evaluate` | 47 |
| [L01560 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L51) | — | — | `page.waitForFunction` | 51 |
| [L01561 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L53) | — | — | `page.waitForFunction` | 53 |
| [L01562 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | `e` | `page.getByRole(…,{name:…}).getByRole(…).waitFor({timeout:6000}).catch` | 57 |
| [L01563 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | — | `page.evaluate` | 57 |
| [L01564 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | — | `page.evaluate` | 57 |
| [L01565 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | — | `page.evaluate` | 57 |
| [L01566 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | `el` | `page.locator(…).evaluate` | 57 |
| [L01567 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | `el` | `page.locator(…).evaluate` | 57 |
| [L01568 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | `n` | `[...el.querySelectorAll(…)].map` | 57 |
| [L01569 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | `n` | `[...el.querySelectorAll(…)].map(n=>({tag:n.tagName,cls:n.className,client:n.clientWidth,scroll:n.scrollWidth,width:n.getBoundingClientRect().width` | 57 |
| [L01570 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L57) | — | — | `page.evaluate` | 57 |
| [L01571 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L62) | — | — | `page.waitForFunction` | 62 |
| [L01572 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L68) | — | — | `page.waitForFunction` | 68 |
| [L01573 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L72) | — | — | `page.evaluate` | 72 |
| [L01574 check-vietmap-location.cjs](../../frontend/scripts/check-vietmap-location.cjs#L75) | — | `e` | `(async()=>{const browser=await chromium.launch({channel:…,headless:true});try{ const out=path.resolve(__dirname,…);fs.mkdirSync(out,{recursive:tru` | 75 |
| [L01575 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L12) | — | — | `async()=>{ const browser=await chromium.launch({channel:…,headless:true,args:[…]}); const output=path.resolve(__dirname,…);fs.mkdirSync(output,{re` | 83 |
| [L01576 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L18) | — | `e` | `page.on` | 18 |
| [L01577 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L19) | — | `r` | `page.on` | 19 |
| [L01578 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L20) | — | `r` | `page.on` | 20 |
| [L01579 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L21) | — | `r` | `page.route` | 21 |
| [L01580 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L23) | — | `r` | `page.route` | 23 |
| [L01581 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L24) | — | `r` | `page.route` | 24 |
| [L01582 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L27) | — | `r` | `page.route` | 40 |
| [L01583 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L56) | — | — | `page.evaluate` | 56 |
| [L01584 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L63) | — | — | `page.evaluate` | 63 |
| [L01585 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L63) | — | — | `page.evaluate` | 63 |
| [L01586 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L66) | — | — | `page.evaluate` | 66 |
| [L01587 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L78) | — | — | `page.waitForFunction` | 78 |
| [L01588 check-vietmap.cjs](../../frontend/scripts/check-vietmap.cjs#L83) | — | `e` | `(async()=>{ const browser=await chromium.launch({channel:…,headless:true,args:[…]}); const output=path.resolve(__dirname,…);fs.mkdirSync(output,{r` | 83 |
| [L02150 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L63) | `H00521` | `listener` | `item.listeners.forEach` | 63 |
| [L02151 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L63) | `H00521` | — | `release` | 63 |
| [L02152 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L63) | `H00521` | — | `release` | 63 |
| [L02153 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L126) | `H00526` | — | `attempt` | 129 |
| [L02154 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L128) | `H00526` | `p` | `values.forEach` | 128 |
| [L02155 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L132) | `H00523` | — | `useEffect` | 167 |
| [L02156 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L143) | `H00523` | — | `async()=>{ try{ const maps=await loadGoogleMaps(); const [{Map:GoogleMap,InfoWindow},{AdvancedMarkerElement}]=await Promise.all([maps.importLibrar` | 160 |
| [L02157 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L152) | `H00523` | `e` | `map.addListener` | 152 |
| [L02158 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L152) | `H00523` | — | `attempt` | 152 |
| [L02159 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L153) | `H00523` | — | `map.addListener` | 153 |
| [L02160 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L154) | `H00523` | — | `MutationObserver` | 154 |
| [L02161 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L156) | `H00523` | — | `ResizeObserver` | 156 |
| [L02162 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L156) | `H00523` | — | `attempt` | 156 |
| [L02163 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L161) | `H00523` | — | — | 166 |
| [L02164 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L163) | `H00523` | — | `release` | 163 |
| [L02165 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L163) | `H00523` | — | `release` | 163 |
| [L02166 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L165) | `H00523` | — | `release` | 165 |
| [L02167 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L165) | `H00523` | — | `release` | 165 |
| [L02168 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L170) | `H00523` | — | `useEffect` | 170 |
| [L02169 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L172) | `H00523` | — | `useEffect` | 211 |
| [L02170 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L174) | `H00523` | — | `attempt` | 210 |
| [L02171 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L175) | `H00523` | `m` | `markers.map` | 175 |
| [L02172 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L176) | `H00523` | `item, key` | `r.items.forEach` | 176 |
| [L02173 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L188) | `H00528` | — | `attempt` | 192 |
| [L02174 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L189) | `H00528` | `m` | `latest.current.markers.find` | 189 |
| [L02175 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L197) | `H00529` | — | `attempt` | 201 |
| [L02176 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L213) | `H00523` | — | `useEffect` | 213 |
| [L02177 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L213) | `H00523` | — | `attempt` | 213 |
| [L02178 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L218) | `H00523` | — | — | 218 |
| [L02179 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L218) | `H00523` | — | `attempt` | 218 |
| [L02180 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L219) | `H00523` | — | — | 219 |
| [L02181 GoogleMapCanvas.jsx](../../frontend/src/components/GoogleMapCanvas.jsx#L219) | `H00523` | — | `attempt` | 219 |
| [L03883 VietMapLayer.jsx](../../frontend/src/components/VietMapLayer.jsx#L26) | `H01138` | `error` | `Promise.all([ import(…), import(…), ]).catch` | 26 |
| [L03884 VietMapLayer.jsx](../../frontend/src/components/VietMapLayer.jsx#L43) | `H01139` | — | `useEffect` | 109 |
| [L03885 VietMapLayer.jsx](../../frontend/src/components/VietMapLayer.jsx#L83) | `H01139` | — | `async () => { try { await loadSdk(); if (!active) return; layer = L.vietmapGL({ style: vietmapStyleUrl(VIETMAP_KEY, view), interactive: false });` | 102 |
| [L03886 VietMapLayer.jsx](../../frontend/src/components/VietMapLayer.jsx#L91) | `H01139` | `leafletMap` | — | 94 |
| [L03887 VietMapLayer.jsx](../../frontend/src/components/VietMapLayer.jsx#L103) | `H01139` | — | — | 108 |
| [L05024 PropertyLocationStep.jsx](../../frontend/src/components/property-registration/PropertyLocationStep.jsx#L84) | `H01594` | `area` | `AREAS.map` | 88 |
| [L05185 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L89) | `H01665` | — | `useState` | 89 |
| [L05186 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L91) | `H01665` | — | `useState` | 91 |
| [L05187 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L101) | `H01665` | — | `useEffect` | 116 |
| [L05188 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L110) | `H01665` | `prev` | `setCustomInput` | 113 |
| [L05189 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L120) | `H01665` | — | `useEffect` | 122 |
| [L05190 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L126) | `H01665` | — | `useEffect` | 141 |
| [L05191 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L140) | `H01665` | — | — | 140 |
| [L05192 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L146) | `H01665` | — | `useMemo` | 146 |
| [L05193 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L152) | `H01665` | — | `useMemo` | 155 |
| [L05194 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L159) | `H01665` | — | `useEffect` | 193 |
| [L05195 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L172) | `H01665` | — | `setTimeout` | 188 |
| [L05196 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L175) | `H01665` | `items` | `publicLocationApi .search(trimmedQuery, focus, controller.signal) .then` | 180 |
| [L05197 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L181) | `H01665` | `err` | `publicLocationApi .search(trimmedQuery, focus, controller.signal) .then(items => { if (!controller.signal.aborted) { setRemoteSuggestions(items);` | 187 |
| [L05198 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L189) | `H01665` | — | — | 192 |
| [L05199 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L201) | `H01665` | — | `useMemo` | 238 |
| [L05200 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L224) | `H01665` | `item` | `localMatches.map` | 224 |
| [L05201 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L241) | `H01665` | — | `useEffect` | 243 |
| [L05202 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L247) | `H01665` | — | `useEffect` | 269 |
| [L05203 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L265) | `H01665` | — | `setTimeout` | 267 |
| [L05204 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L268) | `H01665` | — | — | 268 |
| [L05205 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L351) | `H01671` | `prev` | `setHighlightedIndex` | 351 |
| [L05206 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L357) | `H01671` | `prev` | `setHighlightedIndex` | 357 |
| [L05207 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L403) | `H01673` | — | `requestAnimationFrame` | 403 |
| [L05208 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L515) | `H01665` | — | — | 515 |
| [L05209 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L516) | `H01665` | `event` | — | 519 |
| [L05210 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L527) | `H01665` | — | — | 531 |
| [L05211 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L553) | `H01665` | `item, idx` | `combinedSuggestions.map` | 576 |
| [L05212 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L565) | `H01665` | — | — | 565 |
| [L05213 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L630) | `H01665` | `place` | `PREDEFINED_LOCATIONS.map` | 657 |
| [L05214 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L639) | `H01665` | — | — | 650 |
| [L05215 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L666) | `H01665` | `km` | `RADIUS_PRESETS.map` | 679 |
| [L05216 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L674) | `H01665` | — | — | 674 |
| [L05217 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L684) | `H01665` | — | — | 684 |
| [L05218 SearchLocationFilter.jsx](../../frontend/src/components/search/SearchLocationFilter.jsx#L714) | `H01665` | `event` | — | 714 |
| [L05219 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L251) | `H01683` | — | `useMemo` | 251 |
| [L05220 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L262) | `H01683` | — | `useEffect` | 264 |
| [L05221 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L306) | `H01683` | — | `useEffect` | 314 |
| [L05222 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L310) | `H01683` | — | `setTimeout` | 312 |
| [L05223 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L313) | `H01683` | — | — | 313 |
| [L05224 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L317) | `H01683` | — | `useEffect` | 323 |
| [L05225 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L318) | `H01683` | — | `ResizeObserver` | 320 |
| [L05226 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L322) | `H01683` | — | — | 322 |
| [L05227 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L326) | `H01683` | — | `useEffect` | 342 |
| [L05228 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L333) | `H01683` | — | `setTimeout` | 339 |
| [L05229 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L336) | `H01683` | — | `setTimeout` | 338 |
| [L05230 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L341) | `H01683` | — | — | 341 |
| [L05231 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L372) | `H01690` | — | — | 372 |
| [L05232 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L381) | `H01690` | — | — | 384 |
| [L05233 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L402) | `H01690` | — | — | 402 |
| [L05234 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L410) | `H01690` | — | — | 410 |
| [L05235 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L435) | `H01691` | — | — | 435 |
| [L05236 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L447) | `H01692` | `room` | `group.rooms.findIndex` | 447 |
| [L05237 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L452) | `H01692` | — | `useEffect` | 455 |
| [L05238 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L453) | `H01692` | `room` | `group.rooms.findIndex` | 453 |
| [L05239 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L487) | `H01692` | `e` | — | 491 |
| [L05240 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L498) | `H01692` | `e` | — | 502 |
| [L05241 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L516) | `H01692` | `event` | — | 518 |
| [L05242 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L664) | `H01695` | — | `useEffect` | 664 |
| [L05243 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L664) | `H01695` | — | — | 664 |
| [L05244 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L670) | `H01695` | — | `useMemo` | 670 |
| [L05245 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L670) | `H01695` | `r` | `rooms.map` | 670 |
| [L05246 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L672) | `H01695` | — | `useEffect` | 675 |
| [L05247 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L679) | `H01695` | — | `useEffect` | 692 |
| [L05248 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L691) | `H01695` | — | — | 691 |
| [L05249 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L696) | `H01695` | — | `useEffect` | 713 |
| [L05250 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L709) | `H01695` | — | — | 712 |
| [L05251 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L717) | `H01695` | — | `useMemo` | 717 |
| [L05252 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L724) | `H01695` | — | `useMemo` | 724 |
| [L05253 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L730) | `H01695` | — | `useMemo` | 730 |
| [L05254 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L733) | `H01695` | — | `useMemo` | 733 |
| [L05255 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L737) | `H01695` | — | `useMemo` | 745 |
| [L05256 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L750) | `H01695` | — | `useMemo` | 750 |
| [L05257 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L750) | `H01695` | `room` | `locatedRooms.find` | 750 |
| [L05258 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L757) | `H01695` | — | `useMemo` | 757 |
| [L05259 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L757) | `H01695` | `room` | `visibleRooms.map` | 757 |
| [L05260 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L772) | `H01695` | — | `useMemo` | 772 |
| [L05261 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L775) | `H01695` | `place` | `PREDEFINED_LOCATIONS.map` | 793 |
| [L05262 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L787) | `H01695` | — | — | 787 |
| [L05263 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L799) | `H01695` | — | `useMemo` | 807 |
| [L05264 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L802) | `H01695` | `{ lat, lng }` | `[bounds.getSouthWest(), bounds.getNorthEast()].map` | 802 |
| [L05265 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L804) | `H01695` | `group` | `groups.map` | 804 |
| [L05266 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L806) | `H01695` | `school` | `SEARCH_CAMPUSES.map` | 806 |
| [L05267 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L814) | `H01695` | `map` | `useCallback` | 816 |
| [L05268 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L825) | `H01695` | `bounds` | `useCallback` | 833 |
| [L05269 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L843) | `H01695` | `room` | `useCallback` | 857 |
| [L05270 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L849) | `H01695` | `prev` | `setCardSelectSignal` | 854 |
| [L05271 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L870) | `H01695` | `group` | `useCallback` | 878 |
| [L05272 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L871) | `H01695` | `r` | `group.rooms.find` | 871 |
| [L05273 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L890) | `H01695` | `cluster` | `useCallback` | 899 |
| [L05274 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L911) | `H01695` | `map` | `useCallback` | 940 |
| [L05275 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L923) | `H01695` | `pos` | `navigator.geolocation.getCurrentPosition` | 933 |
| [L05276 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L934) | `H01695` | `err` | `navigator.geolocation.getCurrentPosition` | 937 |
| [L05277 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L954) | `H01695` | — | `useCallback` | 966 |
| [L05278 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L958) | `H01695` | — | `setTimeout` | 965 |
| [L05279 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L960) | `H01695` | `prev` | `setVietmapFailed` | 960 |
| [L05280 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L971) | `H01695` | — | `useMemo` | 998 |
| [L05281 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L991) | `H01717` | `prev` | `setVietmapFailed` | 991 |
| [L05282 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1019) | `H01695` | `group` | `groups.map` | 1025 |
| [L05283 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1034) | `H01718` | `item` | `groups.find` | 1034 |
| [L05284 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1058) | `H01695` | — | — | 1058 |
| [L05285 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1058) | `H01695` | `value` | `setShowGoogleMap` | 1058 |
| [L05286 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1073) | `H01695` | — | — | 1073 |
| [L05287 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1073) | `H01695` | `v` | `setMobileSheetOpen` | 1073 |
| [L05288 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1105) | `H01695` | — | — | 1108 |
| [L05289 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1129) | `H01695` | `nextKm` | `suggestedRadii.map` | 1138 |
| [L05290 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1134) | `H01695` | — | — | 1134 |
| [L05291 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1164) | `H01695` | — | — | 1167 |
| [L05292 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1184) | `H01695` | `room` | `visibleRooms.map` | 1275 |
| [L05293 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1192) | `H01695` | `node` | — | 1195 |
| [L05294 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1198) | `H01695` | — | — | 1198 |
| [L05295 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1199) | `H01695` | — | — | 1199 |
| [L05296 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1199) | `H01695` | `prev` | `setHoveredGroupId` | 1199 |
| [L05297 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1206) | `H01695` | — | — | 1206 |
| [L05298 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1264) | `H01695` | `event` | — | 1268 |
| [L05299 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1308) | `H01695` | — | — | 1308 |
| [L05300 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1309) | `H01695` | — | — | 1309 |
| [L05301 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1310) | `H01695` | — | — | 1313 |
| [L05302 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1311) | `H01695` | `prev` | `setVietmapFailed` | 1311 |
| [L05303 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1367) | `H01695` | `marker` | `campusMarkers .filter` | 1367 |
| [L05304 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1368) | `H01695` | `marker` | `campusMarkers .filter(marker => !marker.active) .map` | 1403 |
| [L05305 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1471) | `H01695` | `item` | `clusters.map` | 1539 |
| [L05306 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1496) | `H01695` | `r` | `group.rooms.some` | 1496 |
| [L05307 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1502) | `H01695` | `node` | — | 1505 |
| [L05308 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1534) | `H01695` | `id` | — | 1534 |
| [L05309 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1546) | `H01695` | — | — | 1546 |
| [L05310 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1546) | `H01695` | `v` | `setExpanded` | 1546 |
| [L05311 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1559) | `H01695` | — | — | 1564 |
| [L05312 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1574) | `H01695` | — | — | 1579 |
| [L05313 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1589) | `H01695` | — | — | 1589 |
| [L05314 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1589) | `H01695` | `v` | `setShowLabels` | 1589 |
| [L05315 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1614) | `H01695` | — | — | 1614 |
| [L05316 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1629) | `H01695` | — | — | 1632 |
| [L05317 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1652) | `H01695` | — | — | 1652 |
| [L05318 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1665) | `H01695` | — | — | 1668 |
| [L05319 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1667) | `H01695` | `v` | `setTileRevision` | 1667 |
| [L05320 SearchMapWorkspace.jsx](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1675) | `H01695` | — | — | 1678 |
| [L08006 location-lookup.js](../../frontend/src/services/location-lookup.js#L29) | `H02860` | `link` | `links.map` | 29 |
| [L08007 location-lookup.js](../../frontend/src/services/location-lookup.js#L29) | `H02860` | `url` | `links.map(link=>new URL(link)).find` | 29 |
| [L08008 location-lookup.js](../../frontend/src/services/location-lookup.js#L60) | `H02861` | `item` | `components.map` | 60 |
| [L08009 location-lookup.js](../../frontend/src/services/location-lookup.js#L61) | `H02861` | `area` | `AREAS.filter` | 61 |
| [L08080 property-location.js](../../frontend/src/services/property-location.js#L41) | `H02990` | — | `nearbyQueue.catch` | 41 |
| [L08081 property-location.js](../../frontend/src/services/property-location.js#L41) | `H02990` | — | `nearbyQueue.catch(()=>{}).then` | 47 |
| [L08082 property-location.js](../../frontend/src/services/property-location.js#L42) | `H02990` | `resolve` | `Promise` | 42 |
| [L08083 property-location.js](../../frontend/src/services/property-location.js#L45) | `H02990` | `place` | `data.places.every` | 45 |
| [L08084 property-location.js](../../frontend/src/services/property-location.js#L49) | `H02990` | — | `promise.catch` | 49 |
| [L08085 property-location.js](../../frontend/src/services/property-location.js#L49) | `H02990` | — | `promise.then` | 49 |
| [L08086 property-location.js](../../frontend/src/services/property-location.js#L49) | `H02990` | — | `promise.then` | 49 |
| [L08087 property-location.js](../../frontend/src/services/property-location.js#L51) | `H02990` | `resolve, reject` | `Promise` | 57 |
| [L08088 property-location.js](../../frontend/src/services/property-location.js#L56) | `H02990` | `data` | `entry.promise.then` | 56 |
| [L08089 property-location.js](../../frontend/src/services/property-location.js#L56) | `H02990` | `error` | `entry.promise.then` | 56 |
| [L08108 public-location.js](../../frontend/src/services/public-location.js#L86) | `H03024` | `item` | `data .filter` | 86 |
| [L08109 public-location.js](../../frontend/src/services/public-location.js#L87) | `H03024` | `item` | `data .filter(item => item && typeof item.display === … && item.display.trim()) .map` | 95 |
| [L08448 vietmap-location.js](../../frontend/src/services/vietmap-location.js#L46) | `H03553` | `item` | `data.every` | 46 |
| [L08906 location-lookup.test.js](../../frontend/tests/location-lookup.test.js#L12) | — | — | `test` | 18 |
| [L08907 location-lookup.test.js](../../frontend/tests/location-lookup.test.js#L19) | — | — | `test` | 21 |
| [L08908 location-lookup.test.js](../../frontend/tests/location-lookup.test.js#L20) | — | — | `assert.throws` | 20 |
| [L08909 location-lookup.test.js](../../frontend/tests/location-lookup.test.js#L24) | — | — | `test` | 30 |
| [L08910 location-lookup.test.js](../../frontend/tests/location-lookup.test.js#L28) | — | — | `assert.throws` | 28 |
| [L08911 location-lookup.test.js](../../frontend/tests/location-lookup.test.js#L29) | — | — | `assert.throws` | 29 |
| [L08920 map-location.test.js](../../frontend/tests/map-location.test.js#L11) | — | — | `test` | 16 |
| [L08921 map-location.test.js](../../frontend/tests/map-location.test.js#L17) | — | — | `test` | 25 |
| [L08922 map-location.test.js](../../frontend/tests/map-location.test.js#L26) | — | — | `test` | 29 |
| [L09044 property-location.test.js](../../frontend/tests/property-location.test.js#L13) | — | — | `after` | 13 |
| [L09045 property-location.test.js](../../frontend/tests/property-location.test.js#L15) | — | — | `test` | 23 |
| [L09046 property-location.test.js](../../frontend/tests/property-location.test.js#L25) | — | — | `test` | 33 |
| [L09047 property-location.test.js](../../frontend/tests/property-location.test.js#L35) | — | — | `test` | 50 |
| [L09048 property-location.test.js](../../frontend/tests/property-location.test.js#L51) | — | — | `test` | 58 |
| [L09049 property-location.test.js](../../frontend/tests/property-location.test.js#L54) | — | `url, options` | — | 54 |
| [L09050 property-location.test.js](../../frontend/tests/property-location.test.js#L56) | — | `url, options` | — | 56 |
| [L09051 property-location.test.js](../../frontend/tests/property-location.test.js#L60) | — | — | `test` | 70 |
| [L09052 property-location.test.js](../../frontend/tests/property-location.test.js#L62) | — | — | — | 62 |
| [L09053 property-location.test.js](../../frontend/tests/property-location.test.js#L66) | — | `error` | `assert.rejects` | 66 |
| [L09604 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L12) | — | — | `after` | 12 |
| [L09605 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L14) | — | — | `test` | 17 |
| [L09606 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L15) | — | `url, options` | — | 15 |
| [L09607 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L18) | — | — | `test` | 24 |
| [L09608 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L20) | — | `url, options` | — | 20 |
| [L09609 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L22) | — | `url, options` | — | 22 |
| [L09610 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L25) | — | — | `test` | 29 |
| [L09611 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L26) | — | — | — | 26 |
| [L09612 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L26) | — | `error` | `assert.rejects` | 26 |
| [L09613 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L27) | — | — | — | 27 |
| [L09614 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L27) | — | `error` | `assert.rejects` | 27 |
| [L09615 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L28) | — | — | — | 28 |
| [L09616 vietmap-location.test.js](../../frontend/tests/vietmap-location.test.js#L28) | — | `error` | `assert.rejects` | 28 |
| [L12242 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L52) | `H04618` | — | `useState` | 55 |
| [L12243 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L64) | `H04618` | — | `useEffect` | 69 |
| [L12244 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L66) | `H04618` | — | `setTimeout` | 66 |
| [L12245 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L68) | `H04618` | — | — | 68 |
| [L12246 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L98) | `H04618` | `request` | — | 98 |
| [L12247 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L100) | `H04618` | `event` | — | 102 |
| [L12248 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L103) | `H04618` | `event` | — | 119 |
| [L12249 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L177) | `H04620` | `event` | — | 177 |
| [L12250 registration-location-map.native.tsx](../../mobile/src/components/host/registration-location-map.native.tsx#L183) | `H04620` | `event` | — | 183 |
| [L14653 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L326) | `H08417` | `/*missing*/ field` | — | 326 |
| [L14654 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L332) | `H08417` | `/*missing*/ field` | — | 332 |
| [L14655 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L343) | `H08417` | `/*missing*/ place` | — | 343 |
| [L14656 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L343) | `H08417` | `/*missing*/ a, /*missing*/ b` | — | 343 |
| [L14657 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L427) | `H08420` | `/*missing*/ item` | — | 427 |
| [L14658 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L465) | `H08420` | `/*missing*/ f` | — | 465 |
| [L14659 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L531) | `H08422` | `/*missing*/ field` | — | 531 |
| [L14660 PropertyLocationService.java](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L540) | `H08422` | `/*missing*/ field` | — | 540 |
| [L15042 VietmapLocationService.java](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L101) | `H09171` | `/*missing*/ name, /*missing*/ value` | — | 101 |
| [L15635 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L35) | `H10312` | `/*missing*/ exchange` | — | 39 |
| [L15636 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L40) | `H10312` | `/*missing*/ exchange` | — | 45 |
| [L15637 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L64) | `H10315` | — | — | 64 |
| [L15638 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L80) | `H10317` | `/*missing*/ call` | — | 80 |
| [L15639 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L83) | `H10317` | `/*missing*/ name, /*missing*/ value` | — | 83 |
| [L15640 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L91) | `H10317` | — | — | 91 |
| [L15641 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L92) | `H10317` | — | — | 92 |
| [L15642 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L99) | `H10318` | — | — | 99 |
| [L15643 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L103) | `H10319` | `/*missing*/ exchange` | — | 106 |
| [L15644 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L117) | `H10320` | `/*missing*/ exchange` | — | 126 |
| [L15645 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L132) | `H10320` | `/*missing*/ warning` | — | 132 |
| [L15646 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L153) | `H10322` | — | — | 153 |
| [L15647 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L160) | `H10323` | `/*missing*/ exchange` | — | 169 |
| [L15648 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L170) | `H10323` | `/*missing*/ exchange` | — | 177 |
| [L15649 PropertyLocationServiceTests.java](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L187) | `H10323` | — | — | 187 |
| [L15771 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L28) | `H10478` | `/*missing*/ exchange` | — | 35 |
| [L15772 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L69) | `H10484` | — | — | 69 |
| [L15773 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L70) | `H10484` | — | — | 70 |
| [L15774 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L71) | `H10484` | — | — | 71 |
| [L15775 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L75) | `H10485` | — | — | 75 |
| [L15776 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L75) | `H10485` | — | — | 75 |
| [L15777 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L75) | `H10485` | — | — | 75 |
| [L15778 VietmapLocationServiceTests.java](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L76) | `H10485` | — | — | 76 |

## Tham số truyền giữa các hàm

Chọn các lời gọi nội bộ phân giải được hoặc thao tác lưu, phát sự kiện và điều hướng. Không ghi giá trị literal của đối số.

| Trong hàm | Điểm gọi | Đối số rút gọn |
| --- | --- | --- |
| H00108 | [result](../../frontend/scripts/check-google-location.cjs#L37) | — |
| H00108 | [result](../../frontend/scripts/check-google-location.cjs#L37) | `…, 21.0285` |
| H00108 | [result](../../frontend/scripts/check-google-location.cjs#L37) | — |
| H00108 | [result](../../frontend/scripts/check-google-location.cjs#L37) | — |
| H00111 | [setup](../../frontend/scripts/check-google-location.cjs#L57) | `page` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L52) | `{ userId: 7, role: …, fullName: … }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L53) | `{ places: [] }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L56) | `{ items: [room, { ...room, roomTypeId: 35 }], page: Number(lastSearch.get(…)), size: 6, totalElements: 8, totalPages: 2 }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L62) | `{ status: …, question: …, items: [] }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L64) | `{ status: …, criteria, items: [] }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L66) | `{ status: …, criteria, items: [{ ...room, match: { score: 7.5, matchedCriteria: […, …, …], unmatchedCriteria: […], } }] }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L72) | `{ summary: room, gallery: [], propertyGallery: [], roomTypes: [], amenities: [], propertyAmenities: [], selectedRules: [], similar: [], publicCont` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L79) | `{ favoriteId, roomTypeId: accommodation.roomTypeId, createdAt: …, available: true, accommodation }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L82) | `{ items: [ { favoriteId: 7, roomTypeId: 34 }, { favoriteId: 8, roomTypeId: 35 }, ], total: 2 }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L85) | `{ items: [], totalElements: 0, totalPages: 0, page: 0, size: 12 }` |
| H00195 | [respond](../../frontend/scripts/check-location-search-ai.cjs#L86) | `[]` |
| H00195 | [checkDialogPadding](../../frontend/scripts/check-location-search-ai.cjs#L232) | `…` |
| H00195 | [checkDialogPadding](../../frontend/scripts/check-location-search-ai.cjs#L261) | `…` |
| H00521 | [release](../../frontend/src/components/GoogleMapCanvas.jsx#L63) | `()=>listener.remove()` |
| H00521 | [release](../../frontend/src/components/GoogleMapCanvas.jsx#L63) | `()=>{item.marker.map=null;}` |
| H00523 | [loadGoogleMaps](../../frontend/src/components/GoogleMapCanvas.jsx#L145) | — |
| H00523 | [fail](../../frontend/src/components/GoogleMapCanvas.jsx#L148) | — |
| H00523 | [fit](../../frontend/src/components/GoogleMapCanvas.jsx#L151) | — |
| H00523 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L152) | `()=>{if(e.latLng&&!e.placeId)latest.current.onSelect?.(e.latLng.lat(),e.latLng.lng());}` |
| H00523 | [fail](../../frontend/src/components/GoogleMapCanvas.jsx#L154) | — |
| H00523 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L156) | `()=>maps.event.trigger(map,…)` |
| H00523 | [fail](../../frontend/src/components/GoogleMapCanvas.jsx#L159) | — |
| H00523 | [release](../../frontend/src/components/GoogleMapCanvas.jsx#L163) | `()=>idle?.remove()` |
| H00523 | [release](../../frontend/src/components/GoogleMapCanvas.jsx#L163) | `()=>click?.remove()` |
| H00523 | [release](../../frontend/src/components/GoogleMapCanvas.jsx#L165) | `()=>r.info?.close()` |
| H00523 | [release](../../frontend/src/components/GoogleMapCanvas.jsx#L165) | `()=>r.maps.event.clearInstanceListeners(r.map)` |
| H00523 | [fit](../../frontend/src/components/GoogleMapCanvas.jsx#L170) | — |
| H00523 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L174) | `()=>{ const keys=new Set(markers.map(m=>m.id)); r.items.forEach((item,key)=>{if(!keys.has(key)){disposeMarker(item);r.items.delete(key);}}); for(c` |
| H00523 | [disposeMarker](../../frontend/src/components/GoogleMapCanvas.jsx#L176) | `item` |
| H00523 | [r.items.delete](../../frontend/src/components/GoogleMapCanvas.jsx#L176) | `key` |
| H00523 | [createHouseIcon](../../frontend/src/components/GoogleMapCanvas.jsx#L208) | — |
| H00523 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L213) | `()=>{r.info?.close();r.map.setCenter({lat:p[0],lng:p[1]});r.map.setZoom(Math.max(15,r.map.getZoom()));}` |
| H00523 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L218) | `()=>{runtime.current?.map.setMapTypeId(…);setView(…);}` |
| H00523 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L219) | `()=>{runtime.current?.map.setMapTypeId(…);setView(…);}` |
| H00525 | [markFailed](../../frontend/src/components/GoogleMapCanvas.jsx#L116) | — |
| H00526 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L126) | `()=>{ if(values.length===1){r.map.setCenter({lat:values[0][0],lng:values[0][1]});r.map.setZoom(16);} else if(values.length){const bounds=new r.map` |
| H00527 | [markFailed](../../frontend/src/components/GoogleMapCanvas.jsx#L141) | — |
| H00528 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L188) | `()=>{ const current=latest.current.markers.find(m=>m.id===data.id);if(!current)return; latest.current.onMarkerSelect?.(current.id); if(current.pop` |
| H00529 | [attempt](../../frontend/src/components/GoogleMapCanvas.jsx#L197) | `()=>{ const position=marker.position;if(!position)return; const lat=typeof position.lat===…?position.lat():position.lat,lng=typeof position.lng===` |
| H01137 | [verificationLocation](../../frontend/src/components/VerificationLocationMap.jsx#L19) | `summary, submission` |
| H01139 | [loadSdk](../../frontend/src/components/VietMapLayer.jsx#L85) | — |
| H01139 | [vietmapStyleUrl](../../frontend/src/components/VietMapLayer.jsx#L87) | `VIETMAP_KEY, view` |
| H01139 | [fail](../../frontend/src/components/VietMapLayer.jsx#L101) | — |
| H01142 | [fail](../../frontend/src/components/VietMapLayer.jsx#L70) | — |
| H01143 | [fail](../../frontend/src/components/VietMapLayer.jsx#L79) | `status` |
| H01665 | [parseRadiusKm](../../frontend/src/components/search/SearchLocationFilter.jsx#L111) | `prev` |
| H01665 | [parseCoordinatePair](../../frontend/src/components/search/SearchLocationFilter.jsx#L146) | `trimmedQuery` |
| H01665 | [matchPredefinedLocations](../../frontend/src/components/search/SearchLocationFilter.jsx#L154) | `trimmedQuery` |
| H01665 | [parseRadiusKm](../../frontend/src/components/search/SearchLocationFilter.jsx#L254) | `raw` |
| H01665 | [describeSelectedLocation](../../frontend/src/components/search/SearchLocationFilter.jsx#L423) | `selectedLocation, radiusKm` |
| H01665 | [pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L565) | `item` |
| H01665 | [handlePresetRadiusClick](../../frontend/src/components/search/SearchLocationFilter.jsx#L674) | `km` |
| H01665 | [handlePresetRadiusClick](../../frontend/src/components/search/SearchLocationFilter.jsx#L684) | `null` |
| H01670 | [publicLocationApi.place](../../frontend/src/components/search/SearchLocationFilter.jsx#L311) | `item.refId` |
| H01671 | [pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L363) | `combinedSuggestions[highlightedIndex]` |
| H01671 | [pickSuggestion](../../frontend/src/components/search/SearchLocationFilter.jsx#L367) | `combinedSuggestions[0]` |
| H01677 | [formatPinPriceLabel](../../frontend/src/components/search/SearchMapWorkspace.jsx#L115) | `group.rooms` |
| H01678 | [formatShortPrice](../../frontend/src/components/search/SearchMapWorkspace.jsx#L147) | `cluster.minPrice` |
| H01680 | [escapeHtml](../../frontend/src/components/search/SearchMapWorkspace.jsx#L179) | `shortLabel` |
| H01683 | [focusMapPoints](../../frontend/src/components/search/SearchMapWorkspace.jsx#L308) | `map, latestPoints.current, false` |
| H01685 | [isInteractiveMapTarget](../../frontend/src/components/search/SearchMapWorkspace.jsx#L274) | `event.originalEvent?.target` |
| H01690 | [focusMapPoints](../../frontend/src/components/search/SearchMapWorkspace.jsx#L383) | `map, points, !reduce` |
| H01692 | [withSearchOrigin](../../frontend/src/components/search/SearchMapWorkspace.jsx#L459) | `accommodationDetailUrl(room), origin` |
| H01692 | [accommodationDetailUrl](../../frontend/src/components/search/SearchMapWorkspace.jsx#L459) | `room` |
| H01692 | [predefinedLocationForOrigin](../../frontend/src/components/search/SearchMapWorkspace.jsx#L460) | `origin` |
| H01692 | [searchCampusForOrigin](../../frontend/src/components/search/SearchMapWorkspace.jsx#L461) | `origin` |
| H01692 | [stepRoom](../../frontend/src/components/search/SearchMapWorkspace.jsx#L490) | `-1` |
| H01692 | [stepRoom](../../frontend/src/components/search/SearchMapWorkspace.jsx#L501) | `1` |
| H01692 | [money](../../frontend/src/components/search/SearchMapWorkspace.jsx#L534) | `room.price` |
| H01692 | [formatDistance](../../frontend/src/components/search/SearchMapWorkspace.jsx#L546) | `room.distanceKm` |
| H01695 | [filterRoomsInBounds](../../frontend/src/components/search/SearchMapWorkspace.jsx#L724) | `locatedRooms, activeBounds` |
| H01695 | [groupRoomsByCoordinate](../../frontend/src/components/search/SearchMapWorkspace.jsx#L730) | `visibleRooms` |
| H01695 | [clusterCoordinateGroups](../../frontend/src/components/search/SearchMapWorkspace.jsx#L733) | `groups, mapZoom` |
| H01695 | [searchCampusForOrigin](../../frontend/src/components/search/SearchMapWorkspace.jsx#L761) | `origin` |
| H01695 | [predefinedLocationForOrigin](../../frontend/src/components/search/SearchMapWorkspace.jsx#L762) | `origin` |
| H01695 | [createSearchOriginIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L772) | `activeLocationLabel` |
| H01695 | [roomCoordinates](../../frontend/src/components/search/SearchMapWorkspace.jsx#L844) | `room` |
| H01695 | [resolveGeolocationError](../../frontend/src/components/search/SearchMapWorkspace.jsx#L913) | `null, { supported: false }` |
| H01695 | [resolveGeolocationError](../../frontend/src/components/search/SearchMapWorkspace.jsx#L917) | `null, { supported: true, isSecureContext: false }` |
| H01695 | [resolveGeolocationError](../../frontend/src/components/search/SearchMapWorkspace.jsx#L936) | `err, { supported: true, isSecureContext: true }` |
| H01695 | [vietmapSatelliteUrl](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1005) | `VIETMAP_KEY` |
| H01695 | [formatPinPriceLabel](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1023) | `group.rooms` |
| H01695 | [nextSuggestedRadii](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1043) | `radiusKm` |
| H01695 | [formatRadiusValue](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1054) | `radiusKm` |
| H01695 | [formatRadiusValue](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1124) | `radiusKm` |
| H01695 | [cardRefs.current.delete](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1194) | `room.roomTypeId` |
| H01695 | [handleSelectCard](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1206) | `room` |
| H01695 | [formatDistance](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1238) | `room.distanceKm` |
| H01695 | [money](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1247) | `room.price` |
| H01695 | [formatRadiusValue](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1439) | `radiusKm` |
| H01695 | [createClusterIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1477) | `item` |
| H01695 | [markerRefs.current.delete](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1504) | `group.id` |
| H01695 | [createPropertyPinIcon](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1507) | `group, { selected: isSelected, hovered: isHovered }` |
| H01695 | [roomCoordinates](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1541) | `selectedRoom` |
| H01695 | [startTileLoading](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1666) | — |
| H01695 | [money](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1704) | `selectedRoom.price` |
| H01695 | [withSearchOrigin](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1709) | `accommodationDetailUrl(selectedRoom), origin` |
| H01695 | [accommodationDetailUrl](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1709) | `selectedRoom` |
| H01718 | [handleMarkerClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1035) | `group` |
| H01722 | [handleClusterClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1488) | `item` |
| H01723 | [handleMarkerClick](../../frontend/src/components/search/SearchMapWorkspace.jsx#L1518) | `group` |
| H02860 | [parseLocationInput](../../frontend/src/services/location-lookup.js#L36) | `query` |
| H02860 | [parsePropertyCoordinates](../../frontend/src/services/location-lookup.js#L42) | `coordinates[1], coordinates[2]` |
| H02861 | [parsePropertyCoordinates](../../frontend/src/services/location-lookup.js#L56) | `lat, lng` |
| H02861 | [normalize](../../frontend/src/services/location-lookup.js#L60) | `[...components.map(item=>item.long_name),address].join(…)` |
| H02861 | [normalize](../../frontend/src/services/location-lookup.js#L61) | `area` |
| H02867 | [parsePropertyCoordinates](../../frontend/src/services/map-location.js#L23) | `latitude, longitude` |
| H02868 | [roomCoordinates](../../frontend/src/services/map-location.js#L32) | `{ latitude, longitude }` |
| H02989 | [request](../../frontend/src/services/property-location.js#L22) | `…, {basePath:…,method:…,body:{input},signal}` |
| H02989 | [roomCoordinates](../../frontend/src/services/property-location.js#L23) | `data` |
| H02990 | [request](../../frontend/src/services/property-location.js#L44) | `…, {basePath:…,authenticated:false}` |
| H02990 | [roomCoordinates](../../frontend/src/services/property-location.js#L45) | `place` |
| H02990 | [nearbyCache.delete](../../frontend/src/services/property-location.js#L48) | `nearbyCache.keys().next().value` |
| H02990 | [nearbyCache.delete](../../frontend/src/services/property-location.js#L49) | `key` |
| H02990 | [abort](../../frontend/src/services/property-location.js#L54) | — |
| H02992 | [roomCoordinates](../../frontend/src/services/property-location.js#L70) | `data` |
| H02992 | [stripAddressPlusCode](../../frontend/src/services/property-location.js#L74) | `data.addressDetail` |
| H03020 | [responseCache.delete](../../frontend/src/services/public-location.js#L27) | `key` |
| H03020 | [responseCache.delete](../../frontend/src/services/public-location.js#L30) | `key` |
| H03021 | [responseCache.delete](../../frontend/src/services/public-location.js#L43) | `key` |
| H03021 | [responseCache.delete](../../frontend/src/services/public-location.js#L46) | `responseCache.keys().next().value` |
| H03023 | [request](../../frontend/src/services/public-location.js#L62) | `path, { basePath: …, authenticated: false, signal }` |
| H03024 | [readCache](../../frontend/src/services/public-location.js#L81) | `cacheKey` |
| H03024 | [publicLocationRequest](../../frontend/src/services/public-location.js#L83) | `…, signal` |
| H03024 | [writeCache](../../frontend/src/services/public-location.js#L96) | `cacheKey, normalized` |
| H03025 | [readCache](../../frontend/src/services/public-location.js#L112) | `cacheKey` |
| H03025 | [publicLocationRequest](../../frontend/src/services/public-location.js#L115) | `…, signal` |
| H03025 | [roomCoordinates](../../frontend/src/services/public-location.js#L116) | `data` |
| H03025 | [writeCache](../../frontend/src/services/public-location.js#L125) | `cacheKey, resolved` |
| H03026 | [roomCoordinates](../../frontend/src/services/public-location.js#L137) | `{ latitude, longitude }` |
| H03026 | [readCache](../../frontend/src/services/public-location.js#L140) | `cacheKey` |
| H03026 | [publicLocationRequest](../../frontend/src/services/public-location.js#L146) | `…, signal` |
| H03026 | [writeCache](../../frontend/src/services/public-location.js#L154) | `cacheKey, resolved` |
| H03550 | [request](../../frontend/src/services/vietmap-location.js#L18) | `path, {basePath:…,method:body?…:…,body,signal}` |
| H03551 | [roomCoordinates](../../frontend/src/services/vietmap-location.js#L27) | `data` |
| H03552 | [call](../../frontend/src/services/vietmap-location.js#L37) | `…, undefined, signal` |
| H03553 | [call](../../frontend/src/services/vietmap-location.js#L46) | `…, {text,...(point?{latitude:point[0],longitude:point[1]}:{})}, signal` |
| H03554 | [location](../../frontend/src/services/vietmap-location.js#L53) | `await call(…,{refId},signal)` |
| H03554 | [call](../../frontend/src/services/vietmap-location.js#L53) | `…, {refId}, signal` |
| H03555 | [location](../../frontend/src/services/vietmap-location.js#L60) | `await call(…,{latitude:point[0],longitude:point[1]},signal)` |
| H03555 | [call](../../frontend/src/services/vietmap-location.js#L60) | `…, {latitude:point[0],longitude:point[1]}, signal` |
| H04617 | [getApiBase](../../mobile/src/components/host/registration-location-map.native.tsx#L33) | — |
| H04618 | [markFailed](../../mobile/src/components/host/registration-location-map.native.tsx#L101) | — |
| H04618 | [markFailed](../../mobile/src/components/host/registration-location-map.native.tsx#L111) | — |
| H06338 | [service.status](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L39) | — |
| H06339 | [service.autocomplete](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L49) | `input.text(), input.latitude(), input.longitude()` |
| H06340 | [service.place](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L59) | `input.refId()` |
| H06341 | [service.reverse](../../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L69) | `input.latitude(), input.longitude()` |
| H08405 | [parseCoordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L124) | `value` |
| H08406 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L134) | `lat, lng` |
| H08406 | [googleUri](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L135) | `value.trim()` |
| H08406 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L138) | `lat, lng` |
| H08406 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L143) | `lat, lng` |
| H08408 | [coordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L185) | `input` |
| H08408 | [googleUri](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L186) | `input.trim()` |
| H08408 | [mapAddressQuery](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L188) | `uri` |
| H08408 | [http.send](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L193) | `…, HttpResponse.BodyHandlers.ofInputStream()` |
| H08408 | [googleUri](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L198) | `uri.resolve(location).toString()` |
| H08408 | [coordinates](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L199) | `uri.toString()` |
| H08408 | [mapAddressQuery](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L201) | `uri` |
| H08409 | [resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L219) | `input, true` |
| H08409 | [lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L223) | `input, point` |
| H08410 | [http.send](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L247) | `builder.build(), HttpResponse.BodyHandlers.ofInputStream()` |
| H08416 | [lookup](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L296) | `input, null` |
| H08417 | [cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L309) | `inputKey` |
| H08417 | [cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L310) | `… + inputKey` |
| H08417 | [resolve](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L312) | `input, false` |
| H08417 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L313) | `… + inputKey, point` |
| H08417 | [vietmap.enabled](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L313) | — |
| H08417 | [vietmap.reverse](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L313) | `point[0], point[1]` |
| H08417 | [key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L316) | `point[0], point[1]` |
| H08417 | [cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L316) | `reverseKey` |
| H08417 | [fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L320) | `…, null` |
| H08417 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L321) | `reverseKey, data` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L323) | `data, …` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L326) | `addressData, field` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L330) | `properties, field` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L332) | `properties, field` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L333) | `properties, …` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L333) | `properties, …` |
| H08417 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L333) | `properties, …` |
| H08417 | [nearby](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L341) | `point[0], point[1]` |
| H08417 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L347) | `inputKey, result` |
| H08418 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L361) | `lat, lng` |
| H08418 | [key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L361) | `lat, lng` |
| H08418 | [cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L361) | `cacheKey` |
| H08418 | [fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L370) | `URI.create(nearbyUrl + (nearbyUrl.contains(…) ? … : …) + … + lat + … + lng + …), null` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L374) | `props, …` |
| H08418 | [distance](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L378) | `lat, lng, plat, plng` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L378) | `props, …` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L378) | `props, …` |
| H08418 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L380) | `cacheKey, result` |
| H08418 | [fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L382) | `URI.create(nearbyUrl), … + URLEncoder.encode(query, StandardCharsets.UTF_8)` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L386) | `tags, …` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L386) | `tags, …` |
| H08418 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L388) | `plat, plng` |
| H08418 | [distance](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L389) | `lat, lng, plat, plng` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L390) | `tags, …` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L390) | `tags, …` |
| H08418 | [normalize](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L391) | `name` |
| H08418 | [key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L391) | `plat, plng` |
| H08418 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L391) | `item, …` |
| H08418 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L393) | `cacheKey, result` |
| H08420 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L422) | `lat, lng` |
| H08420 | [vietmap.enabled](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L424) | — |
| H08420 | [vietmap.autocomplete](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L426) | `query, lat, lng` |
| H08420 | [photonSearchUrl](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L430) | — |
| H08420 | [normalize](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L432) | `query` |
| H08420 | [key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L432) | `lat, lng` |
| H08420 | [cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L433) | `cacheKey` |
| H08420 | [fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L446) | `uri, null` |
| H08420 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L458) | `props, field` |
| H08420 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L465) | `props, f` |
| H08420 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L466) | `props, …` |
| H08420 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L472) | `cacheKey, immutable` |
| H08421 | [vietmap.enabled](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L491) | — |
| H08421 | [vietmap.place](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L494) | `refId` |
| H08422 | [validate](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L507) | `latitude, longitude` |
| H08422 | [vietmap.enabled](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L508) | — |
| H08422 | [vietmap.reverse](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L510) | `latitude, longitude` |
| H08422 | [key](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L518) | `latitude, longitude` |
| H08422 | [cached](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L519) | `cacheKey` |
| H08422 | [fetch](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L525) | `…, null` |
| H08422 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L528) | `data, …` |
| H08422 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L531) | `addressData, field` |
| H08422 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L536) | `props, field` |
| H08422 | [text](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L540) | `props, field` |
| H08422 | [remember](../../src/main/java/org/hlrcs/service/PropertyLocationService.java#L545) | `cacheKey, resolved` |
| H09166 | [enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L63) | — |
| H09166 | [enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L63) | — |
| H09167 | [enabled](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L70) | — |
| H09171 | [requireConfigured](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L100) | — |
| H09171 | [cached](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L100) | `cacheKey` |
| H09171 | [budget](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L100) | — |
| H09171 | [encode](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L101) | `name` |
| H09171 | [encode](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L101) | `value` |
| H09171 | [encode](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L101) | `key` |
| H09171 | [http.send](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L103) | `…, HttpResponse.BodyHandlers.ofInputStream()` |
| H09171 | [malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L111) | — |
| H09171 | [remember](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L112) | `cacheKey, data` |
| H09171 | [malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L115) | — |
| H09175 | [text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L148) | `node, …` |
| H09175 | [text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L148) | `node, …` |
| H09175 | [text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L149) | `boundary, …` |
| H09176 | [requireConfigured](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L162) | — |
| H09176 | [get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L166) | `…, Map.of(…, query, …, lat + … + lng, …, …)` |
| H09176 | [malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L167) | — |
| H09176 | [text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L168) | `item, …` |
| H09176 | [text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L168) | `item, …` |
| H09176 | [areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L169) | `item` |
| H09176 | [clipped](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L170) | `display, 512` |
| H09177 | [get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L184) | `…, Map.of(…, ref)` |
| H09177 | [malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L185) | — |
| H09177 | [areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L186) | `data` |
| H09177 | [location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L187) | `data.path(…).asDouble(), data.path(…).asDouble(), data, names` |
| H09178 | [get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L198) | `…, Map.of(…, Double.toString(latitude), …, Double.toString(longitude), …, …)` |
| H09178 | [malformed](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L199) | — |
| H09178 | [location](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L201) | `latitude, longitude, data.isEmpty() ? json.createObjectNode() : data.get(0), data.isEmpty() ? List.of() : areas(data.get(0))` |
| H09178 | [data.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L201) | `0` |
| H09178 | [areas](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L201) | `data.get(0)` |
| H09178 | [data.get](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L201) | `0` |
| H09179 | [text](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L210) | `data, …` |
| H09179 | [clipped](../../src/main/java/org/hlrcs/service/VietmapLocationService.java#L214) | `address, 255` |
| H10316 | [service](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L68) | — |
| H10317 | [http.send](../../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L84) | `any(HttpRequest.class), org.mockito.ArgumentMatchers.<HttpResponse.BodyHandler<InputStream>>any()` |
| H10481 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L48) | `120` |
| H10482 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L55) | `120` |
| H10483 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L63) | `120` |
| H10483 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L65) | `120` |
| H10484 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L69) | `120` |
| H10484 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L70) | `120` |
| H10484 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L71) | `1` |
| H10485 | [service](../../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L75) | `120` |
